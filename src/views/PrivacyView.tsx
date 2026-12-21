import { Panel, PlainList } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { PageBand, WaveDivider } from '../components/SectionDivider';
import {
  DEVIANTART_URL,
  DISCORD_INVITE_URL,
  getRoutePath,
  handleSpaClick,
  INSTAGRAM_URL,
  PATREON_URL,
  RouteId,
  YOUTUBE_URL,
} from '../data/worbData';

interface PrivacyViewProps {
  onNavigate: (route: RouteId) => void;
}

const QUICK_FACTS = [
  {
    label: 'Accounts & Logins',
    value: 'None Required',
    detail: 'You can browse every page, artwork, and strategy dossier without creating an account.',
  },
  {
    label: 'Ad Trackers & Cookies',
    value: 'None Set by Us',
    detail: 'Project WoRB does not run advertising cookies, behavioural trackers, or sell personal data.',
  },
  {
    label: 'Contact Form',
    value: 'Email Client Only',
    detail: 'Submitting on /contact opens a mailto: draft in your own email app rather than a website database.',
  },
  {
    label: 'Third-Party Links',
    value: 'External Terms Apply',
    detail: 'Patreon, Discord, Instagram, DeviantArt, Google Fonts, and GitHub Pages operate under their own respective privacy policies.',
  },
];

export function PrivacyView({ onNavigate }: PrivacyViewProps) {
  return (
    <section className="worb-view-enter" aria-labelledby="privacy-title">
      {/* Hero Banner */}
      <div className="relative w-full overflow-hidden bg-[#041138] text-white border-b-2 border-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,104,214,0.34)_0%,rgba(4,17,56,0.92)_62%,rgba(2,9,34,1)_100%)]"
        />
        <div className="relative z-[1] max-w-[1060px] mx-auto px-5 pt-28 pb-12 sm:pt-32 sm:pb-14">
          <Reveal direction="up" distance={20} mode="mount">
            <p className="text-xs sm:text-sm tracking-[0.08em] uppercase text-[#a9c7ff] font-display mt-0 mb-2">
              Project WoRB · Legal &amp; Transparency
            </p>
            <h1
              id="privacy-title"
              className="text-[clamp(2.4rem,5.5vw,4.25rem)] leading-[1.02] text-white mt-0 mb-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
            >
              Privacy Policy
            </h1>
            <p className="text-[1.05rem] sm:text-[1.15rem] leading-[1.65] text-[#dce6ff] max-w-[66ch] mt-0 mb-5">
              This full disclosure explains what information is (and isn&apos;t) collected when
              you visit <strong className="text-white">projectworb.com</strong>, email Project
              WoRB, or follow links to our community and supporter platforms.
            </p>
            <p className="text-sm font-display tracking-[0.04em] text-[#a9c7ff] m-0">
              Effective &amp; Last Updated: December 5, 2026 &middot; Operator: Rohan Baldua
              (WoRB / Project WoRB)
            </p>
          </Reveal>
        </div>
      </div>

      {/* Summary Snapshot */}
      <PageBand tone="deep" isFirst>
        <Reveal direction="up" distance={22}>
          <h2 className="text-[clamp(1.6rem,3.4vw,2.2rem)] text-[#06184c] mt-0 mb-5">
            At a Glance
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_FACTS.map((fact) => (
              <div
                key={fact.label}
                className="rounded-[14px] border-2 border-[#3868d6] bg-white p-4 shadow-[4px_4px_0_#002e8b]"
              >
                <p className="text-xs font-display uppercase tracking-[0.08em] text-[#0a3ea8] mt-0 mb-1">
                  {fact.label}
                </p>
                <p className="font-display text-xl text-[#06184c] mt-0 mb-1.5">
                  {fact.value}
                </p>
                <p className="text-[0.92rem] leading-[1.5] text-[#1e356d] m-0">
                  {fact.detail}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </PageBand>

      <WaveDivider from="deep" to="navy" />

      {/* Detailed Sections */}
      <PageBand tone="navy" isLast>
        <div className="space-y-6">
          <Reveal direction="up" distance={20}>
            <Panel variant="royal">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                1. Who Operates This Website &amp; Scope
              </h2>
              <p className="text-[#1e356d] mb-3">
                <strong className="text-[#06184c]">Project WoRB</strong> is the organisation behind
                the <strong className="text-[#06184c]">WoRB</strong> brand and the home of the{' '}
                <strong className="text-[#06184c]">
                  World of Rohan Baldua Cartoon Universe
                </strong>{' '}
                (formally <strong className="text-[#06184c]">WoRB-CU</strong>), operated by creator
                Rohan Baldua (&ldquo;The Master Himself&rdquo;), based in Sydney, NSW, Australia.
              </p>
              <p className="text-[#1e356d] m-0">
                This Privacy Policy applies to all pages served under{' '}
                <strong className="text-[#06184c]">https://projectworb.com/</strong>, including
                Home, About, Projects, WoRB Gallery, Roadmap, Donate, Contact, and this Privacy
                Policy page.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="cobalt">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                2. Information You Send Directly (Contact &amp; Email)
              </h2>
              <p className="text-[#1e356d] mb-3">
                The form on our{' '}
                <a
                  href={getRoutePath('contact')}
                  onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  Contact page
                </a>{' '}
                does <strong className="text-[#06184c]">not</strong> submit or store your
                message in a website database. Instead, submitting the form composes a{' '}
                <code className="bg-[#dce6ff] text-[#06184c] px-1.5 py-0.5 rounded text-sm">
                  mailto:
                </code>{' '}
                draft that opens in your own email application.
              </p>
              <PlainList
                items={[
                  'When you choose to send an email to project.worb@gmail.com or rohan.baldua2@gmail.com, we receive the name, email address, optional phone number, and message content you include.',
                  'We use that correspondence solely to read and reply to your inquiry, feedback, partnership proposal, or creative pitch.',
                  'We do not add senders to automated marketing lists or share your email correspondence with third parties for advertising.',
                ]}
              />
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="royal">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                3. Static Hosting, Server Logs &amp; Technical Request Data
              </h2>
              <p className="text-[#1e356d] mb-3">
                The public website at <strong className="text-[#06184c]">projectworb.com</strong>{' '}
                is published as static files hosted through{' '}
                <strong className="text-[#06184c]">GitHub Pages</strong> (GitHub, Inc.). When
                your browser requests pages, artwork, or PDF dossiers, GitHub Pages and standard
                DNS/CDN network infrastructure automatically receive basic technical request metadata
                needed to deliver the site securely and prevent abuse:
              </p>
              <PlainList
                items={[
                  'Your public IP address and general network routing information',
                  'Browser type, operating system, and device viewport/user-agent string',
                  'Requested URLs, referring page, HTTP status, and timestamps',
                ]}
              />
              <p className="text-[#1e356d] mt-3 mb-0">
                Project WoRB does not independently harvest or combine these hosting logs into user
                profiles. GitHub&apos;s handling of visitor log data is governed by the{' '}
                <a
                  href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  GitHub General Privacy Statement
                </a>
                .
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="cobalt">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                4. Cookies, Tracking &amp; Fonts
              </h2>
              <PlainList
                items={[
                  'No advertising or behavioural analytics cookies: Project WoRB does not place tracking pixels, ad-network cookies, or third-party analytics scripts on your device.',
                  'No user accounts: You are never required to sign in or save personal profile data to explore the universe.',
                  'Google Fonts: Display and body typefaces (ABeeZee, Amaranth, Figtree, and Signika) are loaded from Google Fonts (fonts.googleapis.com and fonts.gstatic.com). Fetching those font files causes your browser to send standard HTTP request headers (such as IP address and browser version) to Google under Google’s Privacy Policy.',
                ]}
              />
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="royal">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                5. Donations &amp; Financial Support (Patreon)
              </h2>
              <p className="text-[#1e356d] m-0">
                Supporter memberships and ongoing contributions linked from our{' '}
                <a
                  href={getRoutePath('donate')}
                  onClick={(e) => handleSpaClick(e, 'donate', onNavigate)}
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  Donate page
                </a>{' '}
                and community banners direct you to{' '}
                <a
                  href={PATREON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  Patreon
                </a>
                . Billing details, payment processing, and membership records are handled directly
                by Patreon under Patreon&apos;s Privacy Policy—Project WoRB does not collect or
                store payment card information on this site.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="cobalt">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                6. External Community &amp; Platform Links
              </h2>
              <p className="text-[#1e356d] mb-3">
                Project WoRB includes outbound links to third-party services—including the official{' '}
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  WoRB Discord Community
                </a>
                ,{' '}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  Instagram
                </a>
                ,{' '}
                <a
                  href={PATREON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  Patreon
                </a>
                ,{' '}
                <a
                  href={DEVIANTART_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  DeviantArt
                </a>
                , and{' '}
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  YouTube
                </a>
                , as well as any external reference links included in our pages or dossiers.
              </p>
              <p className="text-[#1e356d] m-0">
                Once you leave <strong className="text-[#06184c]">projectworb.com</strong>, those
                external services operate independently under their own privacy policies and terms
                of service. Please review their disclosures before sharing personal information
                there.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="royal">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                7. Children&apos;s Privacy
              </h2>
              <p className="text-[#1e356d] m-0">
                Project WoRB is an informational creative portfolio and cartoon universe showcase and
                does not knowingly collect personal registration data from children under 13 (or the
                minimum digital consent age in your country). If a parent or guardian believes a
                child has sent personal details via email without permission, please contact us and
                we will promptly delete the correspondence.
              </p>
            </Panel>
          </Reveal>

          <Reveal direction="up" distance={20}>
            <Panel variant="deep">
              <h2 className="text-2xl sm:text-[1.75rem] text-[#06184c] mt-0 mb-3">
                8. Your Rights, Retention &amp; Contact for Privacy Requests
              </h2>
              <p className="text-[#1e356d] mb-4">
                We only retain direct emails for as long as needed to handle your inquiry or
                maintain ongoing creative correspondence. Depending on your jurisdiction (including
                Australia, the EU/UK, or California), you may request access to, correction of, or
                deletion of any personal correspondence you have sent us.
              </p>
              <PlainList
                items={[
                  'General Project WoRB Privacy Enquiries: project.worb@gmail.com',
                  'Direct to The Master Himself (Rohan Baldua): rohan.baldua2@gmail.com',
                ]}
              />
              <p className="text-[#1e356d] mt-4 mb-5">
                If we make material changes to how Project WoRB handles data—such as introducing new
                interactive community accounts or analytics—we will update this page and revise the
                effective date at the top before those features go live.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={getRoutePath('contact')}
                  onClick={(e) => handleSpaClick(e, 'contact', onNavigate)}
                  className="inline-block font-display text-lg bg-[#002e8b] text-white border-2 border-[#06184c] rounded-[10px] shadow-[3px_3px_0_#06184c] px-5 py-2 no-underline hover:bg-[#0a3ea8] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#06184c] transition-all"
                >
                  Contact Project WoRB
                </a>
                <a
                  href={getRoutePath('home')}
                  onClick={(e) => handleSpaClick(e, 'home', onNavigate)}
                  className="inline-block font-display text-lg bg-white text-[#06184c] border-2 border-[#3868d6] rounded-[10px] px-5 py-2 no-underline hover:bg-[#dce6ff] transition-colors"
                >
                  Back to Home
                </a>
              </div>
            </Panel>
          </Reveal>
        </div>
      </PageBand>
    </section>
  );
}
