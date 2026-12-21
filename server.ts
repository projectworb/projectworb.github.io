import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_DONATION_AMOUNTS_AUD = new Set<number>([5, 10, 20, 50, 100]);
const SESSION_ID_PATTERN = /^cs_(test|live)_[a-zA-Z0-9]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOST_PATTERN = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/;

const stripeSecretKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';

const stripeClient = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2025-02-24.acacia' as Stripe.LatestApiVersion,
    })
  : null;

function resolveSafeBaseUrl(req: Request): string | null {
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl && configuredAppUrl !== 'MY_APP_URL') {
    try {
      const parsed = new URL(configuredAppUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      return null;
    }
  }

  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const rawHost = forwardedHost || req.get('host')?.trim() || '';
  if (!rawHost || !HOST_PATTERN.test(rawHost)) {
    return null;
  }

  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const protocol = forwardedProto === 'https' || req.secure ? 'https' : 'http';
  return `${protocol}://${rawHost}`;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Stripe webhook requires the raw request body before express.json() parses payloads.
  app.post(
    '/api/donations/webhook',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      if (!stripeClient || !stripeWebhookSecret) {
        res.status(503).json({ error: 'Stripe webhook is not configured.' });
        return;
      }

      const signature = req.headers['stripe-signature'];
      if (typeof signature !== 'string' || !signature) {
        res.status(400).json({ error: 'Missing Stripe signature header.' });
        return;
      }

      try {
        stripeClient.webhooks.constructEvent(req.body as Buffer, signature, stripeWebhookSecret);
        res.json({ received: true });
      } catch {
        res.status(400).json({ error: 'Webhook signature verification failed.' });
      }
    }
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/donations/config', (_req: Request, res: Response) => {
    res.json({
      configured: Boolean(stripeClient),
      currency: 'AUD',
      allowedAmounts: [5, 10, 20, 50, 100],
    });
  });

  app.post('/api/donations/create-checkout-session', async (req: Request, res: Response) => {
    const rawAmount = req.body?.amountAud;
    const amountAud = typeof rawAmount === 'number' ? rawAmount : Number(rawAmount);

    if (!Number.isInteger(amountAud) || !ALLOWED_DONATION_AMOUNTS_AUD.has(amountAud)) {
      res.status(400).json({
        error: 'Please choose one of the supported donation amounts: $5, $10, $20, $50, or $100 AUD.',
      });
      return;
    }

    const supporterName = sanitizeText(req.body?.supporterName, 80);
    const supporterEmail = sanitizeText(req.body?.supporterEmail, 120);
    const note = sanitizeText(req.body?.note, 300);

    if (supporterEmail && !EMAIL_PATTERN.test(supporterEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
      return;
    }

    if (!stripeClient) {
      res.status(503).json({
        configured: false,
        error:
          'Online card checkout is ready as soon as STRIPE_SECRET_KEY is configured in environment secrets.',
      });
      return;
    }

    const baseUrl = resolveSafeBaseUrl(req);
    if (!baseUrl) {
      res.status(400).json({ error: 'Unable to determine a valid application origin for checkout redirect.' });
      return;
    }

    try {
      const session = await stripeClient.checkout.sessions.create({
        mode: 'payment',
        submit_type: 'donate',
        customer_email: supporterEmail || undefined,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'aud',
              unit_amount: amountAud * 100,
              product_data: {
                name: `Donate to WoRB — $${amountAud} AUD`,
                description:
                  'Independent supporter contribution for Project WoRB (World of Rohan Baldua Cartoon Universe).',
              },
            },
          },
        ],
        metadata: {
          source: 'project-worb-donate',
          amountAud: String(amountAud),
          supporterName,
          note,
        },
        success_url: `${baseUrl}/donate?donate_status=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/donate?donate_status=cancelled`,
      });

      if (!session.url) {
        res.status(502).json({ error: 'Checkout session did not return a payment URL.' });
        return;
      }

      res.json({
        configured: true,
        url: session.url,
        sessionId: session.id,
      });
    } catch {
      res.status(502).json({ error: 'Unable to start Stripe Checkout right now. Please try again shortly.' });
    }
  });

  app.get('/api/donations/session-status', async (req: Request, res: Response) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';

    if (!SESSION_ID_PATTERN.test(sessionId)) {
      res.status(400).json({ error: 'Invalid checkout session identifier.' });
      return;
    }

    if (!stripeClient) {
      res.status(503).json({ error: 'Stripe is not configured on the server.' });
      return;
    }

    try {
      const session = await stripeClient.checkout.sessions.retrieve(sessionId);
      res.json({
        paymentStatus: session.payment_status,
        amountAud: typeof session.amount_total === 'number' ? Math.round(session.amount_total / 100) : null,
        currency: session.currency ? session.currency.toUpperCase() : 'AUD',
        supporterName: session.metadata?.supporterName || '',
      });
    } catch {
      res.status(404).json({ error: 'Could not verify this checkout session.' });
    }
  });

  app.get('/download-html', (_req: Request, res: Response) => {
    const publicExportPath = path.resolve(__dirname, 'public', 'project-worb-full.html');
    const distExportPath = path.resolve(__dirname, 'dist', 'project-worb-full.html');
    const exportPath = fs.existsSync(publicExportPath) ? publicExportPath : distExportPath;
    if (!fs.existsSync(exportPath)) {
      res.status(404).send('Standalone HTML export not generated yet. Run npm run build:html.');
      return;
    }
    res.download(exportPath, 'index.html');
  });

  app.get(/^\/([a-zA-Z0-9-]{8,128})\.txt$/, (req: Request, res: Response, next) => {
    const candidateKey = path.basename(req.path, '.txt');
    if (!/^[a-zA-Z0-9-]{8,128}$/.test(candidateKey)) {
      next();
      return;
    }
    const envKey = process.env.INDEXNOW_KEY?.trim() || '';
    if (envKey && envKey === candidateKey) {
      res.type('text/plain; charset=utf-8').send(envKey);
      return;
    }
    const keyFilePath = path.resolve(__dirname, `${candidateKey}.txt`);
    if (fs.existsSync(keyFilePath) && fs.statSync(keyFilePath).isFile()) {
      const fileKey = fs.readFileSync(keyFilePath, 'utf8').trim();
      if (fileKey === candidateKey) {
        res.type('text/plain; charset=utf-8').send(fileKey);
        return;
      }
    }
    next();
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(
      express.static(distDir, {
        redirect: false,
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('.html') ||
            filePath.endsWith('.xml') ||
            filePath.endsWith('robots.txt') ||
            filePath.includes(`${path.sep}site${path.sep}`)
          ) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          }
        },
      })
    );

    app.get(
      ['/projects/the-product', '/projects/the-product/', '/projects/the-product/index.html'],
      (_req: Request, res: Response) => {
        const productHtmlPath = path.join(distDir, 'projects', 'the-product', 'index.html');
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(fs.existsSync(productHtmlPath) ? productHtmlPath : path.join(distDir, 'index.html'));
      }
    );

    for (const routeName of ['about', 'projects', 'gallery', 'roadmap', 'donate', 'contact', 'privacy']) {
      app.get([`/${routeName}`, `/${routeName}/`, `/${routeName}/index.html`], (_req: Request, res: Response) => {
        const pageHtmlPath = path.join(distDir, routeName, 'index.html');
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(fs.existsSync(pageHtmlPath) ? pageHtmlPath : path.join(distDir, 'index.html'));
      });
    }

    app.get('*', (req: Request, res: Response) => {
      const reqPath = req.path || '/';
      if (reqPath.startsWith('/api/') || path.extname(reqPath) !== '') {
        res.status(404).end('Not found');
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.use(
      '/assets',
      express.static(path.resolve(__dirname, 'assets'), {
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}site${path.sep}`)) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          }
        },
      })
    );
    app.get(['/sitemap.xml', '/sitemap-:page.xml'], (req: Request, res: Response, next) => {
      const requestedName = path.basename(req.path);
      if (!/^sitemap(?:-[a-z-]+)?\.xml$/.test(requestedName)) {
        next();
        return;
      }
      const xmlPath = path.resolve(__dirname, requestedName);
      if (fs.existsSync(xmlPath)) {
        res.type('application/xml').sendFile(xmlPath);
        return;
      }
      next();
    });
    app.get('/robots.txt', (_req: Request, res: Response, next) => {
      const robotsPath = path.resolve(__dirname, 'robots.txt');
      if (fs.existsSync(robotsPath)) {
        res.type('text/plain').sendFile(robotsPath);
        return;
      }
      next();
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    const serveDevHtml = async (req: Request, res: Response, htmlPath: string) => {
      try {
        const rawHtml = fs.readFileSync(htmlPath, 'utf8');
        let devHtml = rawHtml
          .replace(
            /<link\s+rel="stylesheet"\s+href="\/assets\/site\/app\.css(?:\?[^"]*)?"\s*\/?>/i,
            ''
          )
          .replace(
            /<script[^>]*src="\/assets\/site\/app\.js(?:\?[^"]*)?"[^>]*><\/script>/i,
            '<script type="module" src="/src/main.tsx"></script>'
          );
        const projectQuery =
          typeof req.query.project === 'string' ? req.query.project.toLowerCase() : '';
        const normalizedReqPath = req.path
          .replace(/\/index\.html$/i, '')
          .replace(/\/+$/, '')
          .toLowerCase();
        if (projectQuery === 'the-product' || normalizedReqPath === '/projects/the-product') {
          const theProductDescription =
            'Atary Niatzon, a 14-year-old CEO in Roahnland, launches an experimental AI chatbot — sparking a cyber-hijack, global scandal, and an international manhunt.';
          const theProductCanonical = 'https://projectworb.com/projects/the-product';
          devHtml = devHtml
            .replace(/<title>[\s\S]*?<\/title>/i, '<title>The Product - Webcomic</title>')
            .replace(
              /(<meta\s+name="description"\s+content=")[^"]*(")/i,
              `$1${theProductDescription}$2`
            )
            .replace(
              /(<link\s+rel="canonical"\s+href=")[^"]*(")/i,
              `$1${theProductCanonical}$2`
            )
            .replace(
              /(<meta\s+property="og:title"\s+content=")[^"]*(")/i,
              '$1The Product - Webcomic$2'
            )
            .replace(
              /(<meta\s+property="og:description"\s+content=")[^"]*(")/i,
              `$1${theProductDescription}$2`
            )
            .replace(
              /(<meta\s+property="og:url"\s+content=")[^"]*(")/i,
              `$1${theProductCanonical}$2`
            );
        }
        const transformed = await vite.transformIndexHtml(req.originalUrl, devHtml);
        res
          .status(200)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            Pragma: 'no-cache',
            Expires: '0',
          })
          .end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        res.status(500).end((err as Error).message);
      }
    };

    app.get(['/', '/index.html'], (req: Request, res: Response, next) => {
      const rootHtmlPath = path.resolve(__dirname, 'index.html');
      if (fs.existsSync(rootHtmlPath)) {
        void serveDevHtml(req, res, rootHtmlPath);
        return;
      }
      next();
    });

    app.get(
      ['/projects/the-product', '/projects/the-product/', '/projects/the-product/index.html'],
      (req: Request, res: Response, next) => {
        const productHtmlPath = path.resolve(__dirname, 'projects', 'the-product', 'index.html');
        if (fs.existsSync(productHtmlPath)) {
          void serveDevHtml(req, res, productHtmlPath);
          return;
        }
        const projectsHtmlPath = path.resolve(__dirname, 'projects', 'index.html');
        if (fs.existsSync(projectsHtmlPath)) {
          void serveDevHtml(req, res, projectsHtmlPath);
          return;
        }
        next();
      }
    );

    for (const routeName of ['about', 'projects', 'gallery', 'roadmap', 'donate', 'contact', 'privacy']) {
      app.get([`/${routeName}`, `/${routeName}/`, `/${routeName}/index.html`], (req: Request, res: Response, next) => {
        const pageHtmlPath = path.resolve(__dirname, routeName, 'index.html');
        if (fs.existsSync(pageHtmlPath)) {
          void serveDevHtml(req, res, pageHtmlPath);
          return;
        }
        next();
      });
    }

    app.use(vite.middlewares);

    app.get('*', (req: Request, res: Response, next) => {
      const reqPath = req.path || '/';
      if (
        reqPath.startsWith('/api/') ||
        reqPath.startsWith('/@') ||
        reqPath.startsWith('/src/') ||
        reqPath.startsWith('/node_modules/') ||
        path.extname(reqPath) !== ''
      ) {
        next();
        return;
      }
      const rootHtmlPath = path.resolve(__dirname, 'index.html');
      if (fs.existsSync(rootHtmlPath)) {
        void serveDevHtml(req, res, rootHtmlPath);
        return;
      }
      next();
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Project WoRB server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Project WoRB server:', err);
  process.exit(1);
});
