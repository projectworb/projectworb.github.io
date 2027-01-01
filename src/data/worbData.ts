export type RouteId = 'home' | 'about' | 'projects' | 'gallery' | 'roadmap' | 'donate' | 'contact' | 'privacy';

export const VALID_ROUTES: RouteId[] = ['home', 'about', 'projects', 'gallery', 'roadmap', 'donate', 'contact', 'privacy'];

export interface RouteMeta {
  id: RouteId;
  path: string;
  title: string;
  description: string;
  canonicalUrl: string;
}

export const SITE_ORIGIN = 'https://projectworb.com';

export const ROUTE_META: Record<RouteId, RouteMeta> = {
  home: {
    id: 'home',
    path: '/',
    title: 'Project WoRB - The Home of WoRB',
    description:
      'Project WoRB is the organisation behind the WoRB brand and the World of Rohan Baldua Cartoon Universe (WoRB-CU) — stories, webcomics, gallery, and roadmap.',
    canonicalUrl: `${SITE_ORIGIN}/`,
  },
  about: {
    id: 'about',
    path: '/about',
    title: 'About — Project WoRB (World of Rohan Baldua)',
    description:
      'Discover the origins of Project WoRB, Roahnland satire, Rohan Baldua (The Master Himself), and the Atary Niatzon story.',
    canonicalUrl: `${SITE_ORIGIN}/about`,
  },
  projects: {
    id: 'projects',
    path: '/projects',
    title: 'Projects — Project WoRB (WoRB-CU)',
    description:
      'Explore Project WoRB webcomics, characters, and animated universe projects including The Product and Synworld.',
    canonicalUrl: `${SITE_ORIGIN}/projects`,
  },
  gallery: {
    id: 'gallery',
    path: '/gallery',
    title: 'WoRB Gallery — Project WoRB',
    description:
      'Browse official artwork, character sheets, concept sketches, and illustrations from the World of Rohan Baldua Cartoon Universe.',
    canonicalUrl: `${SITE_ORIGIN}/gallery`,
  },
  roadmap: {
    id: 'roadmap',
    path: '/roadmap',
    title: 'Roadmap — Project WoRB',
    description:
      'Follow Project WoRB’s multi-phase strategy dossiers, milestones, and expansion roadmap across comics, animation, and media.',
    canonicalUrl: `${SITE_ORIGIN}/roadmap`,
  },
  donate: {
    id: 'donate',
    path: '/donate',
    title: 'Donate — Project WoRB',
    description:
      'Support independent creative production for Project WoRB and the World of Rohan Baldua Cartoon Universe.',
    canonicalUrl: `${SITE_ORIGIN}/donate`,
  },
  contact: {
    id: 'contact',
    path: '/contact',
    title: 'Contact — Project WoRB',
    description:
      'Get in touch directly with Rohan Baldua (The Master Himself) or the Project WoRB team for inquiries and collaborations.',
    canonicalUrl: `${SITE_ORIGIN}/contact`,
  },
  privacy: {
    id: 'privacy',
    path: '/privacy',
    title: 'Privacy Policy — Project WoRB',
    description:
      'Full Privacy Policy disclosure for Project WoRB and the WoRB brand, covering direct email contact, GitHub Pages hosting, fonts, donations, and third-party links.',
    canonicalUrl: `${SITE_ORIGIN}/privacy`,
  },
};

export const THE_PRODUCT_META: RouteMeta = {
  id: 'projects',
  path: '/projects/the-product',
  title: 'The Product - Webcomic',
  description:
    'Atary Niatzon, a 14-year-old CEO in Roahnland, launches an experimental AI chatbot — sparking a cyber-hijack, global scandal, and an international manhunt.',
  canonicalUrl: `${SITE_ORIGIN}/projects/the-product`,
};

export function getRoutePath(route: RouteId): string {
  return ROUTE_META[route]?.path ?? '/';
}

export function syncDocumentMeta(route: RouteId, projectSlug?: string | null): void {
  if (typeof document === 'undefined') return;
  const normalizedSlug = projectSlug?.toLowerCase() ?? '';
  const meta =
    route === 'projects' && normalizedSlug === 'the-product'
      ? THE_PRODUCT_META
      : ROUTE_META[route];

  document.title = meta.title;

  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute('content', meta.description);

  const ogTitleEl = document.querySelector('meta[property="og:title"]');
  if (ogTitleEl) ogTitleEl.setAttribute('content', meta.title);

  const ogDescEl = document.querySelector('meta[property="og:description"]');
  if (ogDescEl) ogDescEl.setAttribute('content', meta.description);

  const ogUrlEl = document.querySelector('meta[property="og:url"]');
  if (ogUrlEl) ogUrlEl.setAttribute('content', meta.canonicalUrl);

  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute('href', meta.canonicalUrl);

  const imageUrl =
    route === 'projects' && normalizedSlug === 'the-product'
      ? `${SITE_ORIGIN}/assets/aistudio/image_82432ff9.png`
      : `${SITE_ORIGIN}/assets/aistudio/image_207fe95b.png`;

  const ogImageEl = document.querySelector('meta[property="og:image"]');
  if (ogImageEl) ogImageEl.setAttribute('content', imageUrl);

  const twitterImageEl = document.querySelector('meta[name="twitter:image"]');
  if (twitterImageEl) twitterImageEl.setAttribute('content', imageUrl);
}

export function handleSpaClick(
  e: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; button: number; preventDefault: () => void },
  route: RouteId,
  onNavigate: (route: RouteId) => void
): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  onNavigate(route);
}

export const PATREON_URL = 'https://www.patreon.com/cw/projectworb';
export const DISCORD_INVITE_URL = 'https://discord.com/invite/J5gNesaHVZ';
export const INSTAGRAM_URL = 'https://www.instagram.com/project.worb';
export const DEVIANTART_URL = 'https://www.deviantart.com/projectworb/gallery';
export const YOUTUBE_URL = 'https://www.youtube.com/@ProjectWoRB';

export const WORB_LORE_ABRIDGED_URL =
  'https://www.patreon.com/projectworb/posts/worb-abridged-176337040?utm_medium=clipboard_copy&utm_source=copyLink&utm_campaign=postshare_creator&utm_content=join_link';

export interface DossierSection {
  heading: string;
  body: string;
  points?: string[];
}

export interface DossierMetric {
  label: string;
  value: string;
  detail: string;
}

function buildDossierSlides(folder: string, count: number): string[] {
  return Array.from({ length: count }, (_, idx) => {
    const pageNum = String(idx + 1).padStart(2, '0');
    return `/assets/aistudio/dossiers/${folder}/page-${pageNum}.jpg`;
  });
}

function buildComicPages(folder: string, count: number): string[] {
  return Array.from({ length: count }, (_, idx) => {
    const pageNum = String(idx + 1).padStart(2, '0');
    return `/assets/aistudio/comics/${folder}/page-${pageNum}.jpg`;
  });
}

export interface ComicIssue {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  pageCount: number;
  pdfUrl: string;
  pdfDownloadName: string;
  slides: string[];
  coverImage: string;
  contentWarning?: string;
}

export const THE_PRODUCT_ISSUES: ComicIssue[] = [
  {
    id: 'the-product-ep1-pt1',
    code: 'Episode 1 · Part 1',
    title: 'The Creation (Pt. 1)',
    subtitle: 'Story and Illustrations by Rohan Baldua · Rotopia, April 2023',
    summary:
      'Opens in Rotopia inside Synworld Incorporation on Monday 17 April 2023, introducing Atary Niatzon, EO, Clover, Rosemary Sunshine, and Rajesh Mehta.',
    pageCount: 27,
    pdfUrl: '/assets/aistudio/Episode_1_The_Creation_Pt_1._f00b62be.pdf',
    pdfDownloadName: 'The-Product-Episode-1-The-Creation-Pt-1.pdf',
    slides: buildComicPages('the-product-ep1-pt1-v2', 27),
    coverImage: '/assets/aistudio/comics/the-product-ep1-pt1-v2/page-01.jpg',
    contentWarning:
      'This may include strong language, graphic violence, and mature themes.',
  },
  {
    id: 'the-product-ep2-pt2',
    code: 'Episode 2 · Part 2',
    title: 'The Creation (Pt. 2)',
    subtitle: 'Story and Illustrations by Rohan Baldua · Synworld Incorporation',
    summary:
      'After an all-nighter at Synworld, Rosemary Sunshine and Rajesh Mehta unveil the first working prototype of ChatBot TPI to Atary—and EO warns them about the authorities.',
    pageCount: 10,
    pdfUrl: '/assets/aistudio/Episode_2_The_Creation_Pt_2._6fe0e72e.pdf',
    pdfDownloadName: 'The-Product-Episode-2-The-Creation-Pt-2.pdf',
    slides: buildComicPages('the-product-ep2-pt2', 10),
    coverImage: '/assets/aistudio/comics/the-product-ep2-pt2/page-01.jpg',
  },
  {
    id: 'the-product-ep3',
    code: 'Episode 3',
    title: 'It Gets Even Better',
    subtitle: 'Story and Illustrations by Rohan Baldua · Synworld Incorporation',
    summary:
      'The next day, Atary tests ChatBot TPI with disastrous results—sparking an exploding desktop, a clash with Antoinette over the hacked bot, and rising tension over Roahnland’s hate-speech laws.',
    pageCount: 15,
    pdfUrl: '/assets/aistudio/Episode_3_It_Gets_Even_Better_04e59ab6.pdf',
    pdfDownloadName: 'The-Product-Episode-3-It-Gets-Even-Better.pdf',
    slides: buildComicPages('the-product-ep3-v2', 15),
    coverImage: '/assets/aistudio/comics/the-product-ep3-v2/page-01.jpg',
  },
  {
    id: 'the-product-ep4',
    code: 'Episode 4',
    title: 'Hierarchy of Control',
    subtitle: 'Story and Illustrations by Rohan Baldua · Synworld Incorporation',
    summary:
      'As ChatBot TPI compromises Synworld’s network, security officer Samuel confronts Atary, Antoinette traces the breach to online trolls, and a hallway safety poster inspires Atary’s drastic plan in the server room.',
    pageCount: 21,
    pdfUrl: '/assets/aistudio/Episode_4_Hierachy_of_Control_41f15f79.pdf',
    pdfDownloadName: 'The-Product-Episode-4-Hierarchy-of-Control.pdf',
    slides: buildComicPages('the-product-ep4', 21),
    coverImage: '/assets/aistudio/comics/the-product-ep4/page-01.jpg',
  },
  {
    id: 'the-product-ep5',
    code: 'Episode 5',
    title: 'Murphy’s Law',
    subtitle: 'Story and Illustrations by Rohan Baldua · Synworld Incorporation',
    summary:
      'Atary wipes Synworld’s servers to erase ChatBot TPI—only for EO to reveal the bot is back online across Roahnland just as S.Y.S.T.E.M.S. closes in on the building.',
    pageCount: 14,
    pdfUrl: '/assets/aistudio/Episode_5_Murphy_s_Law_51f50e8d.pdf',
    pdfDownloadName: 'The-Product-Episode-5-Murphys-Law.pdf',
    slides: buildComicPages('the-product-ep5', 14),
    coverImage: '/assets/aistudio/comics/the-product-ep5/page-01.jpg',
  },
];

export interface AtarySpot {
  x: number;
  y: number;
}

export interface RoadmapDossier {
  id: string;
  code: string;
  phaseLabel: string;
  title: string;
  subtitle: string;
  publishedLabel: string;
  pageCount: number;
  pdfUrl: string;
  pdfDownloadName: string;
  slides: string[];
  coverImage: string;
  coverAlt: string;
  coverWidth: number;
  coverHeight: number;
  atarySpot?: AtarySpot;
  summary: string;
  disclaimerNote: string;
  metrics?: DossierMetric[];
  sections: DossierSection[];
  keyGoals: string[];
}

export const ROADMAP_DOSSIERS: RoadmapDossier[] = [
  {
    id: 'phase-1-consolidation',
    code: 'Dossier 01',
    phaseLabel: 'Phase 1',
    title: 'The Consolidation of WoRB',
    subtitle: 'Establishing identity, tone, core webcomics, and WoRB’s foundational audience',
    publishedLabel: 'Published 12/11/2026',
    pageCount: 14,
    pdfUrl: '/assets/aistudio/The_Consolidation_of_WoRB__The_Consolidation_of_WoRB_a4698ff0.pdf',
    pdfDownloadName: 'Project-WoRB-Phase-1-The-Consolidation-of-WoRB.pdf',
    slides: buildDossierSlides('phase-1-consolidation', 14),
    coverImage:
      '/assets/aistudio/The_Consolidation_of_WoRB___The_Consolidation_of_WoRB_bf966d75.png',
    coverAlt:
      'Project WoRB: Phase 1 — The Consolidation of WoRB dossier cover featuring four WoRB characters on a park bench overlooking the city',
    coverWidth: 1920,
    coverHeight: 1080,
    atarySpot: { x: 28, y: 51 },
    summary:
      'Defines WoRB’s “foundation era”—moving Project WoRB into the public eye through primary webcomics, the WoRB encyclopedia, centralised community moderation, and grassroots awareness.',
    disclaimerNote:
      'Information in this dossier (published 12/11/2026) is not absolute and may be modified as circumstances evolve. Contact project.worb@gmail.com for enquiries.',
    sections: [
      {
        heading: 'The Nature of this Undertaking',
        body: 'Project WoRB is structured as a deliberate, multi-step undertaking rather than a rush toward rapid growth. Progression is governed by completed objectives—allowing momentum, infrastructure, and audience familiarity to build gradually—rather than fixed deadlines or target years.',
      },
      {
        heading: '1.1 WoRB As a Proof of Concept',
        body: 'Phase 1 prioritises materialising the World of Rohan Baldua Cartoon Universe (WoRB-CU) as a living fictional universe before scaling organisational overhead.',
        points: [
          'Drafting and publishing primary webcomic instalments: The Product and The Synworld Office.',
          'Operating primarily as a focused, story-first creative passion project.',
        ],
      },
      {
        heading: '1.2 Operation Brightstorm™ — Building WoRB’s Ecosystem',
        body: 'Initiates consistent public visibility across online channels so newcomers have a clear, user-friendly doorway into WoRB.',
        points: [
          'Launching the official Project WoRB website while raising foundational funds.',
          'Expanding social and art distribution to Instagram, Twitter/X, Pinterest, and DeviantArt.',
          'Preparing to launch a community wiki fandom page once recognition grows.',
        ],
      },
      {
        heading: '1.3 Developing the Early Fanbase',
        body: 'Launches the WoRB encyclopedia to clarify universe canon and sustain an ongoing creator-reader feedback loop ahead of expansion.',
        points: [
          'Public reference access including the WoRB-CU Main Sequence Dossier, Character Bible, Appendices, and WoRcyGloBedia articles.',
        ],
      },
      {
        heading: '1.4 Upholding Engagement & 1.5 Operation MECK MECK MECK™',
        body: 'Establishes a voluntary community backbone online while pairing digital outreach with real-world promotion.',
        points: [
          'Recruiting voluntary Discord moderators, event managers, and social media maintainers.',
          'Launching Operation MECK MECK MECK™ in the Sydney, NSW, Australia constituency: promotional materials, community events, partnership outreach, and branded apparel.',
        ],
      },
    ],
    keyGoals: [
      'Establish a dedicated Project WoRB bank account for organised funding',
      'Build consistent online presence (Website, Gallery, Patreon, Twitter, Instagram, YouTube)',
      'Continue and publish The Product and The Synworld Office on Webtoon & GlobalComix',
      'Complete structural WoRB encyclopedia material to power a future WoRB Wiki',
    ],
  },
  {
    id: 'operation-brightstorm',
    code: 'Dossier 02',
    phaseLabel: 'Phase 1 · Strategy',
    title: 'Operation Brightstorm',
    subtitle: 'Strategic supplement for solving discoverability and onboarding new readers',
    publishedLabel: 'Phase 1 Strategic Supplement',
    pageCount: 12,
    pdfUrl: '/assets/aistudio/1_d061f965.pdf',
    pdfDownloadName: 'Project-WoRB-Operation-Brightstorm.pdf',
    slides: buildDossierSlides('operation-brightstorm', 12),
    coverImage: '/assets/aistudio/operation_brightstorm_cover.png',
    coverAlt:
      'Operation Brightstorm — Phase 1 | The Consolidation of WoRB dossier cover slide',
    coverWidth: 3000,
    coverHeight: 1688,
    summary:
      'Diagnoses WoRB’s entry barrier—a deep, sprawling fictional universe cannot attract an audience by simply publishing comics alone—and lays out a five-principle discovery funnel.',
    disclaimerNote:
      'Companion Phase 1 strategic briefing for Project WoRB. Support and partnership enquiries can be sent to project.worb@gmail.com.',
    metrics: [
      {
        label: 'Principle 01',
        value: 'Discoverability',
        detail: 'Easy to locate via search engines, social channels, and online communities.',
      },
      {
        label: 'Principle 02',
        value: 'Accessibility',
        detail: 'Low barrier to entry anchored by a free debut comic introduction.',
      },
      {
        label: 'Principle 03',
        value: 'Curiosity',
        detail: 'Distinctive characters, terminology, humour, and institutions spark exploration.',
      },
      {
        label: 'Principle 04',
        value: 'Documentation',
        detail: 'Phase 1 dossiers, Wiki, and reference material explain lore without overloading comics.',
      },
      {
        label: 'Principle 05',
        value: 'Audience Expectation',
        detail: 'Identify which demographics and formats respond most strongly beyond initial circles.',
      },
    ],
    sections: [
      {
        heading: 'Defining the Problem',
        body: 'WoRB already possesses substantial lore—characters, locations, institutions, history, humour, political themes, memes, and internal mythology—yet entry complexity creates an obstacle. Operation Brightstorm addresses how to turn an obscure universe into something discoverable, approachable, and memorable.',
      },
      {
        heading: 'Core Initiatives',
        body: 'Operation Brightstorm builds visibility across multiple media and online discovery touchpoints rather than relying solely on webcomic uploads.',
        points: [
          'Launching a free WoRB debut comic as a zero-friction introduction.',
          'Establishing an active official online presence anchored by the Discord Community.',
          'Developing search visibility (SEO) around distinctive characters, icons, scenes, and keywords.',
          'Building a WoRB Encyclopedia as navigational reference for readers and development material.',
          'Using memorable characters, jokes, scenes, and memes as organic discovery hooks connected across The Master Himself’s wider media ecosystem.',
        ],
      },
      {
        heading: 'The Expected Conversion Path',
        body: 'A person encountering WoRB for the first time moves naturally along a five-step audience journey: Discoverability → Curiosity → First Read → Exploration → Fandom, establishing the public footprint needed for later phases.',
      },
    ],
    keyGoals: [
      'Lower the entry barrier so first-time visitors immediately grasp WoRB’s tone and cast',
      'Shift lore heavy-lifting into accessible companion references (dossiers & WoRB Encyclopedia)',
      'Monitor audience response to guide creative and outreach priorities across media channels',
    ],
  },
  {
    id: 'phase-1-5-preparing',
    code: 'Dossier 03',
    phaseLabel: 'Phase 1.5',
    title: 'Preparing for Something Bigger',
    subtitle: 'Transitioning from solo creator project to volunteer committees & $20,000 AUD preparation',
    publishedLabel: 'Published 12/11/2026',
    pageCount: 18,
    pdfUrl: '/assets/aistudio/Phase_1.5__Preparing_for_Something_Bigger_2d738cb1.pdf',
    pdfDownloadName: 'Project-WoRB-Phase-1.5-Preparing-for-Something-Bigger.pdf',
    slides: buildDossierSlides('phase-1-5-preparing', 18),
    coverImage: '/assets/aistudio/Phase_1.5___Preparing_for_Something_Bigger_060c7860.png',
    coverAlt:
      'Project WoRB: Phase 1.5 — Preparing for Something Bigger dossier cover illustration of a character waiting at a bus stop',
    coverWidth: 1920,
    coverHeight: 1080,
    summary:
      'The transitional bridge between Phase 1 and Phase 2—establishing the WoRB Committee, WoRB Fanbase Committee, custom financial calendar, and a $20,000 AUD seed campaign for the WoRB-HR Fund.',
    disclaimerNote:
      'Information in this dossier (published 12/11/2026) is not absolute and may be modified as circumstances evolve. Contact project.worb@gmail.com for enquiries.',
    metrics: [
      {
        label: 'Phase 1.5 Seed Target',
        value: '$20,000 AUD',
        detail: 'Funding target via donations, crowdfunding, and capital contributions.',
      },
      {
        label: 'Resource Reserve',
        value: 'WoRB-HR Fund',
        detail: 'Dedicated financial safety net to engage contractors and specialists for Phase 2.',
      },
      {
        label: 'WoRB Financial Year',
        value: '1 Dec – 30 Nov',
        detail: 'Custom operational calendar tailored to Project WoRB’s developmental cycles.',
      },
    ],
    sections: [
      {
        heading: '1.5.0 Expansion of WoRB-CU & the WoRB Financial Calendar',
        body: 'Sets the long-term ambition of growing WoRB-CU into a multimedia entertainment franchise spanning publishing, animation, digital media, and interactive formats—inviting collaborators early and adopting a custom financial year running December 1 to November 30.',
      },
      {
        heading: '1.5.1–1.5.2 The WoRB Committee & Fanbase Committee',
        body: 'Transitions Project WoRB toward a collective, volunteer-supported model ahead of future Pty Ltd incorporation.',
        points: [
          'Executive WoRB Committee: Deputy Chairperson, Secretary, Committee Treasurer, Communications & Publicity Coordinator, and Head of the Fanbase Committee working alongside The Master Himself.',
          'WoRB Fanbase Committee (unlimited volunteer membership across Discord & Reddit): Grassroots Ambassadors, Community Ambassadors, WoRB Enthusiasts, Greeters, Guides, and Community Hosts.',
        ],
      },
      {
        heading: '1.5.3 Financial & Resource Development ($20,000 AUD)',
        body: 'Plans a fundraising drive reaching $20,000 AUD—through donations, crowdfunding campaigns, and capital contributions—with a portion seeding the WoRB-HR Fund to cover human-resource expenditure and contracted talent.',
      },
      {
        heading: '1.5.4 Operation Homebrew™ & 1.5.5 WoRBulletin™',
        body: 'Two bonus ecosystem programs built for community-led creativity and regular universe journalism.',
        points: [
          'Operation Homebrew™: Fanbase Committee campaigns, contests, and events encouraging fans to create and share their own WoRB interpretations.',
          'WoRBulletin™: Official network newsletter, blog, and news platform staffed by volunteer Journalists and Announcement writers across email, Discord, and Reddit.',
        ],
      },
    ],
    keyGoals: [
      'Complete and execute remaining Phase 1 foundational initiatives',
      'Restructure into a volunteer-powered organisation via the WoRB & Fanbase Committees',
      'Reach $20,000 AUD and establish the WoRB-HR Fund ahead of Phase 2',
      'Launch Operation Homebrew™ and WoRBulletin™ to expand the ecosystem',
    ],
  },
  {
    id: 'prospects-phases-2-3-4',
    code: 'Dossier 04',
    phaseLabel: 'Phases 2, 3 & 4',
    title: 'Project WoRB Prospects',
    subtitle:
      'Comprehensively outlines Phase 2 (corporate production, $100,000 AUD allocation, constituencies & staffing), alongside brief initial outlines for Phases 3 and 4',
    publishedLabel: 'Future Horizons Briefing',
    pageCount: 24,
    pdfUrl:
      '/assets/aistudio/Copy_of_Copy_of_The_Consolidation_of_WoRB__The_Consolidation_of_WoRB_edcac1e7.pdf',
    pdfDownloadName: 'Project-WoRB-Prospects-Phases-2-3-and-4.pdf',
    slides: buildDossierSlides('prospects-phases-2-3-4', 24),
    coverImage:
      '/assets/aistudio/Copy_of_Copy_of_The_Consolidation_of_WoRB___The_Consolidation_of_WoRB_9cf1a4ab.png',
    coverAlt:
      'Project WoRB Prospects — Phases 2, 3, and 4 dossier cover depicting the futuristic Anantha Aerodistrict city skyline and central rail station',
    coverWidth: 1920,
    coverHeight: 1080,
    summary:
      'For the Project WoRB Prospects dossier, it has only comprehensively outlined Phase 2—detailing Pty Ltd incorporation, governance, a $100,000 AUD budget, recruitment, and convention plans—while offering brief high-level previews of Phases 3 and 4.',
    disclaimerNote:
      'Note: The Project WoRB Prospects dossier has only comprehensively outlined Phase 2; Phases 3 and 4 are only introduced briefly ahead of future planning. All figures and structures remain subject to review.',
    metrics: [
      {
        label: 'Phase 2 Target Fund',
        value: '$100,000 AUD',
        detail: 'Scaling from Phase 1.5’s $20,000 AUD reserve to fund formal studio operations.',
      },
      {
        label: '33% Allocation',
        value: 'WoRB-HR',
        detail: 'Wages and contracts for hired creative, technical, and production specialists.',
      },
      {
        label: '30% Allocation',
        value: 'Logistical Ops',
        detail: 'Workspace, travel, supplies, events, production logistics, and maintenance.',
      },
      {
        label: '22% · 15% Split',
        value: 'Experience & Reserve',
        detail: '22% WoRB Experience software/tools; 15% Reserve savings for future funds.',
      },
    ],
    sections: [
      {
        heading: 'Phase 2 — Corporate & Governance Framework (Pty Ltd)',
        body: 'Transitions Project WoRB into a separate legal entity operating as a Proprietary Limited Company (Pty Ltd) responsible for IP ownership, revenue, expenses, and worker engagement.',
        points: [
          'Governance Hierarchy: The Master Himself (Rohan Baldua, Founder & Creative Director) → Shareholders → Board of Directors → WoRB Committee → Employees & WoRB Fanbase Committee.',
          'Activated weekly WoRB Committee meetings led by Chairperson (initially The Master Himself), Deputy Chairperson, Secretary, and functional Coordinators.',
        ],
      },
      {
        heading: 'Phase 2 — Recruitment, Constituencies & Conventions',
        body: 'Introduces structured hiring alongside physical operational hubs anchored in Sydney, Australia, with international expansion via appointed Constituency Presidents.',
        points: [
          'Three engagement tiers: Contractors, Temporary Employees, and Casual Employees across Creative & Production, Technology & Digital Infrastructure, and Communications Personnel.',
          'Assessment criteria evaluate both domain competence and each candidate’s ability to “own WoRB”—genuine pride, initiative, and universe literacy.',
          'Convention & exhibition participation targeting major public events including Oz Comic Con.',
        ],
      },
      {
        heading: 'Phase 3 — The Expansion of WoRB (Brief Overview)',
        body: 'While the Project WoRB Prospects dossier has only comprehensively outlined Phase 2, it briefly previews Phase 3 as the transition into a staffed media organisation securing major screen-production milestones.',
        points: [
          'Target screen milestones: an independently produced animated pilot, short animated series, television/streaming adaptation, studio production partnership, or licensing agreement.',
          'WoRB Committee evolves into a salaried governance structure employing full-time, part-time, contracted specialist, and management staff.',
        ],
      },
      {
        heading: 'Phase 4 — The Legacy of WoRB (Brief Overview)',
        body: 'Introduced by name only alongside the brief Phase 3 preview—while Phase 2 remains the only phase comprehensively outlined in this dossier—signalling the fourth long-term horizon for sustaining WoRB-CU as an enduring cultural property.',
      },
    ],
    keyGoals: [
      'Incorporate as a Proprietary Limited Company (Pty Ltd) holding WoRB IP and contracts',
      'Establish the $100,000 AUD operational fund across HR (33%), Logistics (30%), Experience (22%), and Reserve (15%)',
      'Participate in public expos and conventions including Oz Comic Con',
      'Deliver a Phase 3 screen-production milestone (animated pilot, series, or studio partnership)',
    ],
  },
];

export type ProjectCategory =
  | 'Webcomics'
  | 'Written Stories'
  | 'Toons & Animation'
  | 'Worldbuilding';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Webcomics',
  'Written Stories',
  'Toons & Animation',
  'Worldbuilding',
];

export interface WorbProject {
  id: string;
  title: string;
  category: ProjectCategory;
  vibe: string;
  entryPoint: string;
  variant: 'cobalt' | 'royal' | 'deep';
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  posterImage?: string;
  posterAlt?: string;
  posterWidth?: number;
  posterHeight?: number;
  posterAtarySpot?: AtarySpot;
  summary: string;
  synopsis: string;
  highlights: string[];
  actionRoute: RouteId;
  actionLabel: string;
}

export const WORB_PROJECTS: WorbProject[] = [
  {
    id: 'the-product',
    title: 'The Product',
    category: 'Webcomics',
    vibe: 'Satirical Science Fiction',
    entryPoint: 'Ongoing Webcomic',
    variant: 'cobalt',
    image: '/assets/aistudio/Story_and_Illustrations_by_ROHAN_BALDUA_0626de8e.png',
    imageAlt:
      'The Product — Story and Illustrations by The Master Himself, featuring Charley riding an airborne rocket engine against a bright blue sky',
    imageWidth: 1800,
    imageHeight: 1349,
    posterImage: '/assets/aistudio/PR_DUCT.pdf_1fa2f5be.png',
    posterAlt:
      'Official vertical cover poster for The Product webcomic by The Master Himself, featuring Charley riding a rocket, flying purple locomotives, a bearded diplomat, and the Synworld crew',
    posterWidth: 1080,
    posterHeight: 1920,
    posterAtarySpot: { x: 50, y: 78 },
    summary:
      'Atary Niatzon, a 14-year-old CEO in Roahnland, launches an experimental AI chatbot—sparking a cyber-hijack, global scandal, and an international manhunt.',
    synopsis:
      'The Product follows the adventures of Atary Niatzon, a 14-year-old girl who also happens to be the CEO of Synworld Incorporation, a multinational technology company based in the fictional nation of Roahnland.\n\nSet in April 2023, Atary and her colleagues, Rajesh and Rosemary Sunshine, launch an experimental AI chatbot designed to challenge mainstream artificial intelligence platforms. What begins as a controversial technology project soon descends into chaos when the system is hacked and released to the public.\n\nAs the corrupted chatbot spreads extremist and hateful content across the internet, a worldwide scandal erupts. Blamed for the disaster, Atary and her friends find themselves pursued by governments, intelligence agencies, political leaders, journalists, and extremist organisations from around the globe.\n\nWhat follows is a chaotic international adventure that explores artificial intelligence, online culture, political extremism, censorship, accountability, and the unintended consequences of creating something far more powerful than expected.\n\nThe Product is an ongoing satirical science-fiction webcomic, with plans for future publication beyond Tapas and a free digital graphic novel release once the story is complete.',
    highlights: [
      'Story & illustrations by The Master Himself (Rohan Baldua) in the WoRB Cartoon Universe',
      'Starring 14-year-old Synworld CEO Atary Niatzon, Rajesh, and Rosemary Sunshine',
      'Ongoing satirical sci-fi webcomic with future publication beyond Tapas and a free digital graphic novel planned on completion',
    ],
    actionRoute: 'about',
    actionLabel: 'Read the Atary case study',
  },
];

export type WorbCharacterId =
  | 'atary-niatzon'
  | 'antoinette'
  | 'charley'
  | 'rosemary-sunshine'
  | 'samuel-dong'
  | 'rajesh'
  | 'johannes'
  | 'clover';

export interface WorbCharacterField {
  label: string;
  value: string;
}

export interface WorbCharacterDefinition {
  id: WorbCharacterId;
  fileCode: string;
  name: string;
  fullName: string;
  shortName: string;
  roleBadge: string;
  tagline: string;
  bio: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageFit?: 'contain' | 'cover';
  imagePositionClass?: string;
  sheetBgClass?: string;
  fields: WorbCharacterField[];
  primaryRoute?: RouteId;
  primaryRouteLabel?: string;
  patterns: RegExp[];
}

export const WORB_CHARACTERS: WorbCharacterDefinition[] = [
  {
    id: 'atary-niatzon',
    fileCode: 'File 01',
    name: 'Atary Niatzon',
    fullName: 'Atariana (Atary) Niatzon',
    shortName: 'Atary',
    roleBadge: 'Protagonist · Synworld CEO (Former)',
    tagline: '14-year-old Synworld CEO at the centre of The Product',
    bio: 'The central protagonist of The Product and a flagship figure across the WoRB Cartoon Universe. A resident of Rotopia, Roahnland and former 14-year-old CEO of Synworld Incorporations, Atary stands at the storm center of an international scandal sparked by a hijacked experimental AI chatbot.',
    image:
      '/assets/aistudio/Full_name_Atariana_Niatzon_Common_Name_Atary_Niatzon__frequency_95___Date_of_Birth_29062008_Pronouns_SheHer_Nationality_Roahnland_Heritage_Swiss_AmericanAshkenazi_5d934d6c.png',
    imageAlt: 'Official WoRB Character Profile sheet for Atariana (Atary) Niatzon',
    imageWidth: 3000,
    imageHeight: 1600,
    imageFit: 'contain',
    sheetBgClass: 'bg-[#0044b5]',
    fields: [
      { label: 'Full Name', value: 'Atariana Niatzon' },
      { label: 'Common Name', value: 'Atary Niatzon (frequency: 95%)' },
      { label: 'Date of Birth', value: '29/06/2008' },
      { label: 'Pronouns', value: 'She/Her' },
      { label: 'Nationality', value: 'Roahnland' },
      { label: 'Heritage', value: 'Swiss American / Ashkenazi' },
      { label: 'Languages', value: 'English, Dreamish, French, German' },
      { label: 'Occupation(s)', value: 'Synworld Incorporations CEO (former)' },
      { label: 'Places of Residence', value: 'Rotopia, Roahnland' },
    ],
    primaryRoute: 'projects',
    primaryRouteLabel: 'Explore The Product Webcomic →',
    patterns: [/\batary\b/i, /\batariana\b/i],
  },
  {
    id: 'antoinette',
    fileCode: 'File 02',
    name: 'Antoinette Bourdeux-Louanne',
    fullName: 'Antoinette Bourdeux-Louanne',
    shortName: 'Antoinette',
    roleBadge: 'SCED Representative · Synworld Order',
    tagline: 'Head of Synworld Order and former U.N.A.V.L undercover passive',
    bio: 'A sharp-eyed French-Canadian representative from ShimTown, Shimuria living in Rotopia, Roahnland. Formerly head of Synworld Order under SCED and an undercover passive for U.N.A.V.L, Antoinette steps into the middle of the ChatBot TPI crisis in The Product.',
    image: '/assets/aistudio/WoRB_Character_Profiles_1bc41eb8.png',
    imageAlt: 'Official WoRB Character Profile sheet for Antoinette Bourdeux-Louanne',
    imageWidth: 2250,
    imageHeight: 1200,
    imageFit: 'contain',
    sheetBgClass: 'bg-[#FF4593]',
    fields: [
      { label: 'Full Name', value: 'Antoinette Bourdeux-Louanne' },
      { label: 'Common Name', value: 'Antoinette' },
      { label: 'Date of Birth', value: '15/11/2008' },
      { label: 'Pronouns', value: 'She/Her' },
      { label: 'Nationality', value: 'Canadian' },
      { label: 'Heritage', value: 'French-Canadian (Quebec)' },
      { label: 'Languages', value: 'English, French, Dreamish' },
      {
        label: 'Occupation(s)',
        value: 'SCED Representative - Head of Synworld Order (former), U.N.A.V.L Undercover Passive (former)',
      },
      { label: 'Places of Residence', value: 'ShimTown - Shimuria, Rotopia - Roahnland' },
    ],
    primaryRoute: 'projects',
    primaryRouteLabel: 'Explore The Product Webcomic →',
    patterns: [/antoinette\s+bourdeux-louanne/i, /\bantoinette\b/i],
  },
  {
    id: 'charley',
    fileCode: 'File 03',
    name: "Charley A. B'wincha",
    fullName: "Charlotte (Charley) Ariz B'wincha",
    shortName: 'Charley',
    roleBadge: 'Synworld Order · Junior Apprentice (Former)',
    tagline: 'Signature WoRB character featured across The Product and ensemble art',
    bio: "A prominent cast member across the World of Rohan Baldua Cartoon Universe and The Product. A former Synworld Order junior apprentice and paid livestreamer from Roahnland, Charley is instantly recognizable by her red hair, yellow headband, and high-energy escapades alongside Atary Niatzon and Clover.",
    image: '/assets/aistudio/WoRB_Character_Profiles_2_19372399.png',
    imageAlt: "Official WoRB Character Profile sheet for Charlotte (Charley) Ariz B'wincha",
    imageWidth: 2250,
    imageHeight: 1200,
    imageFit: 'contain',
    sheetBgClass: 'bg-[#A10F00]',
    fields: [
      { label: 'Full Name', value: "Charlotte (Charley) Ariz B'wincha" },
      { label: 'Common Name', value: 'Charley' },
      { label: 'Date of Birth', value: '17/04/2009' },
      { label: 'Pronouns', value: 'She/Her' },
      { label: 'Nationality', value: 'Roahnland' },
      { label: 'Heritage', value: 'Dreamish (Ranbirian)' },
      { label: 'Languages', value: 'English, Dreamish' },
      {
        label: 'Occupation(s)',
        value: 'Synworld Order - Junior Apprentice (former), Paid livestreamer (former)',
      },
      { label: 'Places of Residence', value: "Rotopia - Roahnland, X'trapolis - Roahnland" },
    ],
    primaryRoute: 'projects',
    primaryRouteLabel: 'Explore The Product Webcomic →',
    patterns: [/charley\s+(?:a\.?\s+)?b['’]wincha/i, /\bcharley\b/i],
  },
  {
    id: 'rosemary-sunshine',
    fileCode: 'File 04',
    name: 'Rosemary Sunshine',
    fullName: 'Dr. Rosemary Sunshine',
    shortName: 'Rosemary',
    roleBadge: 'R.labs Synworld Chairman (Former)',
    tagline: 'Former Chairman of R.labs Synworld and quantum science scholar',
    bio: 'Dr. Rosemary Sunshine (known simply as Sunshine to Atary) served as Chairman of R.labs Synworld in Roahnland and is slated for the University of Roahnland’s Faculty of Quantum Science. Alongside Atary and Rajesh, she helps bring the experimental ChatBot TPI prototype to life in The Product.',
    image: '/assets/aistudio/WoRB_Character_Profiles_3_ccc55a66.png',
    imageAlt: 'Official WoRB Character Profile sheet for Dr. Rosemary Sunshine',
    imageWidth: 2250,
    imageHeight: 1200,
    imageFit: 'contain',
    sheetBgClass: 'bg-[#08530A]',
    fields: [
      { label: 'Full Name', value: 'Dr. Rosemary Sunshine' },
      { label: 'Common Name', value: 'Rosemary / Sunshine (Atary)' },
      { label: 'Date of Birth', value: '11/07/2010' },
      { label: 'Pronouns', value: 'She/Her' },
      { label: 'Nationality', value: 'Roahnland' },
      { label: 'Heritage', value: 'Anglo-Saxon / Luthrasian' },
      { label: 'Languages', value: 'English, Dreamish' },
      {
        label: 'Occupation(s)',
        value: 'University of Roahnland - Faculty of Quantum Science (TBD), Chairman of R.labs Synworld (former)',
      },
      {
        label: 'Places of Residence',
        value: "Rotopia - Roahnland, X'trapolis - Roahnland (former), Amsterdam - Netherlands (former)",
      },
    ],
    primaryRoute: 'projects',
    primaryRouteLabel: 'Explore The Product Webcomic →',
    patterns: [/rosemary\s+sunshine/i, /\brosemary\b/i],
  },
  {
    id: 'samuel-dong',
    fileCode: 'File 05',
    name: 'Samuel Dong',
    fullName: 'Samuel Dong',
    shortName: 'Samuel',
    roleBadge: 'Synworld Order Intel Officer (Former)',
    tagline: 'Former Synworld Order intel officer and Sahara agent',
    bio: 'A Singaporean-born intelligence officer who splits time between Singapore, Rotopia, and X’trapolis in Roahnland. Known as Sam to Atary and Sam Dong to Yoshidamake, Samuel formerly served as a Synworld Order Intel Officer and Sahara Agent before confronting the fallout of ChatBot TPI in The Product.',
    image: '/assets/aistudio/Samuel_Dong_Character_Profile_4df1013a.png',
    imageAlt: 'Official WoRB Character Profile sheet for Samuel Dong',
    imageWidth: 2250,
    imageHeight: 1200,
    imageFit: 'contain',
    sheetBgClass: 'bg-[#5F3E07]',
    fields: [
      { label: 'Full Name', value: 'Samuel Dong' },
      { label: 'Common Name', value: 'Samuel / Sam (Atary) / Sam Dong (Yoshidamake)' },
      { label: 'Date of Birth', value: '15/05/2008' },
      { label: 'Pronouns', value: 'He/Him' },
      { label: 'Nationality', value: 'Singapore' },
      { label: 'Heritage', value: 'Chinese' },
      { label: 'Languages', value: 'English, Singlish' },
      {
        label: 'Occupation(s)',
        value: 'Synworld Order Intel Officer (former), Sahara Agent (former)',
      },
      {
        label: 'Places of Residence',
        value: "Rotopia - Roahnland, Singapore, X'trapolis - Roahnland",
      },
    ],
    primaryRoute: 'projects',
    primaryRouteLabel: 'Explore The Product Webcomic →',
    patterns: [/samuel\s+dong/i, /\bsamuel\b/i],
  },
  {
    id: 'rajesh',
    fileCode: 'File 06',
    name: 'Rajesh Mehta',
    fullName: 'Rajesh Mehta',
    shortName: 'Rajesh',
    roleBadge: 'Synworld IT Support (Former)',
    tagline: 'Co-creator behind Synworld’s experimental AI chatbot in The Product',
    bio: 'A colleague of Atary Niatzon and Dr. Rosemary Sunshine at Synworld Incorporation in Roahnland, serving in Synworld IT Support. Alongside them in The Product, Rajesh helps unveil the first prototype of ChatBot TPI—only to be swept into a worldwide scandal and international manhunt when the system is compromised.',
    image: '/assets/aistudio/Rajesh-Mehta_8ec8dfdf.png',
    imageAlt: 'Official WoRB Character Profile sheet for Rajesh Mehta',
    imageWidth: 2250,
    imageHeight: 1200,
    imageFit: 'contain',
    sheetBgClass: 'bg-[#92562B]',
    fields: [
      { label: 'Full Name', value: 'Rajesh Mehta' },
      { label: 'Common Name', value: 'Rajesh' },
      { label: 'Date of Birth', value: '17/09/2008' },
      { label: 'Pronouns', value: 'He/Him' },
      { label: 'Nationality', value: 'Roahnland' },
      { label: 'Heritage', value: 'Indian (Gujarati)' },
      { label: 'Languages', value: 'English, Dreamish' },
      { label: 'Occupation(s)', value: 'Synworld IT Support (former)' },
      { label: 'Places of Residence', value: 'Rotopia - Roahnland, Seradepo - Roahnland' },
    ],
    primaryRoute: 'projects',
    primaryRouteLabel: 'Explore The Product Webcomic →',
    patterns: [/rajesh\s+mehta/i, /\brajesh\b/i],
  },
  {
    id: 'johannes',
    fileCode: 'File 07',
    name: 'Johannes Eisenhower',
    fullName: 'Johannes Eisenhower',
    shortName: 'Johannes',
    roleBadge: 'Core Cast · WoRB-CU',
    tagline: 'Recurring WoRB figure featured alongside Atary across signature illustrations',
    bio: 'A recurring character across the World of Rohan Baldua Cartoon Universe, prominently featured alongside Atary Niatzon in illustrations including Johannes and Atary (Original & Remake), Honeymoon, and the WoRB Ensemble.',
    image: '/assets/aistudio/Untitled_-_11_October_2026_22.07_ce4e559c.jpg',
    imageAlt: 'Johannes and Atary — Remake illustration by a mountain lake at sunset',
    imageWidth: 3170,
    imageHeight: 1984,
    imageFit: 'contain',
    fields: [
      { label: 'Name', value: 'Johannes Eisenhower' },
      { label: 'Universe', value: 'WoRB Cartoon Universe (WoRB-CU)' },
      { label: 'Key Artworks', value: 'Johannes and Atary (Original, Remake, Honeymoon)' },
      { label: 'Created By', value: 'Rohan Baldua' },
      { label: 'Dossier Status', value: 'WoRB Abridged · Full entry coming to WoRcyGloBedia' },
    ],
    primaryRoute: 'gallery',
    primaryRouteLabel: 'Browse Johannes in Gallery →',
    patterns: [/johannes\s+eisenhower/i, /\bjohannes\b/i],
  },
  {
    id: 'clover',
    fileCode: 'File 08',
    name: 'Clover',
    fullName: 'Clover',
    shortName: 'Clover',
    roleBadge: 'Robot Companion · Core Cast',
    tagline: 'Green-winged flying robot sporting the signature four-leaf clover emblem',
    bio: 'The signature flying robot character of the World of Rohan Baldua Cartoon Universe, marked by a green four-leaf clover emblem and glowing green visor eyes. Clover appears across studio scenes, wild adventures with Charley, and core WoRB ensemble illustrations.',
    image: '/assets/aistudio/unnamed_99e49d98.jpg',
    imageAlt: 'Clover flying over a grassy field surrounded by four-leaf clovers and wildflowers',
    imageWidth: 3000,
    imageHeight: 2048,
    imageFit: 'contain',
    fields: [
      { label: 'Name', value: 'Clover' },
      { label: 'Classification', value: 'Flying Robot Character · Four-Leaf Clover Emblem' },
      { label: 'Universe', value: 'WoRB Cartoon Universe (WoRB-CU)' },
      { label: 'Featured In', value: 'The Product, Studio Scenes & Ensemble Art' },
      { label: 'Created By', value: 'Rohan Baldua' },
    ],
    primaryRoute: 'gallery',
    primaryRouteLabel: 'Browse Clover in Gallery →',
    patterns: [/\bclover\b/i],
  },
];

export const VALID_CHARACTER_IDS: WorbCharacterId[] = WORB_CHARACTERS.map((c) => c.id);

export function getCharacterById(id: string | null | undefined): WorbCharacterDefinition | undefined {
  if (!id) return undefined;
  return WORB_CHARACTERS.find((character) => character.id === id);
}

export interface GalleryItem {
  id: string;
  title?: string;
  characters?: string;
  detectedCharacters?: WorbCharacterId[];
  hasUnnamedCharacters?: boolean;
  creator?: string;
  date?: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  transparentBackdrop?: boolean;
  atarySpot?: AtarySpot;
}

export function getDetectedCharacterDefinitions(item: GalleryItem): WorbCharacterDefinition[] {
  const detectedIds = new Set<WorbCharacterId>(item.detectedCharacters ?? []);

  // Automatically detect Atary Niatzon whenever an Atary hotspot is pinned in the artwork
  if (item.atarySpot) {
    detectedIds.add('atary-niatzon');
  }

  // Automatically detect characters referenced in artwork metadata or asset filename
  const searchableText = [item.title, item.alt, item.src].filter(Boolean).join(' ');
  for (const character of WORB_CHARACTERS) {
    if (character.patterns.some((pattern) => pattern.test(searchableText))) {
      detectedIds.add(character.id);
    }
  }

  return WORB_CHARACTERS.filter((character) => detectedIds.has(character.id));
}

export function getDetectedCharacters(item: GalleryItem): string[] {
  return getDetectedCharacterDefinitions(item).map((character) => character.name);
}

export function getDetectedCharactersLabel(item: GalleryItem): string {
  if (item.characters) {
    return item.characters;
  }
  const detected = getDetectedCharacters(item);
  if (detected.length > 0) {
    return detected.join(', ');
  }
  return item.hasUnnamedCharacters ? 'Unnamed character(s)' : 'None';
}

export function getGalleryItemsForCharacter(characterId: WorbCharacterId): GalleryItem[] {
  return WORB_GALLERY_ITEMS.filter((item) =>
    getDetectedCharacterDefinitions(item).some((character) => character.id === characterId)
  );
}

export const WORB_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-worb-universe-collage',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'clover'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/image_207fe95b.png',
    alt: 'WoRB Cartoon Universe multi-panel showcase collage centered around the WoRB globe emblem',
    width: 1920,
    height: 1080,
    atarySpot: { x: 29, y: 73 },
  },
  {
    id: 'gallery-worb-poster-table',
    detectedCharacters: ['atary-niatzon', 'charley', 'rajesh', 'rosemary-sunshine', 'clover'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/unnamed_27cdde86.jpg',
    alt: 'WoRB wall poster above a four-leaf clover emblem and geometric prop on a tabletop',
    width: 2732,
    height: 2048,
    atarySpot: { x: 63, y: 17 },
  },
  {
    id: 'gallery-charley-rocket-extended',
    title: 'CHARLEY RIDES THE BOMB!',
    detectedCharacters: ['charley', 'clover'],
    creator: 'Rohan Baldua',
    date: '15 January 2026',
    src: '/assets/aistudio/Charley_rides_the_bomb__extended__99aa384c.png',
    alt: 'CHARLEY RIDES THE BOMB! — Charley riding an airborne rocket across a bright blue sky',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-character-ensemble',
    title: 'WoRB Lineup #2',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'clover'],
    creator: 'Rohan Baldua',
    date: '11 April 2026',
    src: '/assets/aistudio/Character_Ensemble_2bb3929e.png',
    alt: 'WoRB Lineup #2 — wide multi-panel character ensemble across colorful diagonal bands',
    width: 2400,
    height: 879,
    atarySpot: { x: 43, y: 68 },
  },
  {
    id: 'gallery-become-a-part-of-worb',
    detectedCharacters: ['atary-niatzon', 'clover'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/Become_a_part_of_WoRB_3be9ce75.png',
    alt: 'Become a part of WoRB studio illustration with Atary at her desk and Clover',
    width: 4000,
    height: 2500,
    atarySpot: { x: 37, y: 58 },
  },
  {
    id: 'gallery-atary-dossier',
    title: 'Atariana (Atary) Niatzon Character Profile',
    detectedCharacters: ['atary-niatzon'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/Full_name_Atariana_Niatzon_Common_Name_Atary_Niatzon__frequency_95___Date_of_Birth_29062008_Pronouns_SheHer_Nationality_Roahnland_Heritage_Swiss_AmericanAshkenazi_5d934d6c.png',
    alt: 'Atariana (Atary) Niatzon Character Profile — official Roahnland character dossier and reference sheet',
    width: 3000,
    height: 1600,
    atarySpot: { x: 13, y: 52 },
  },
  {
    id: 'gallery-four-heroes-triangles',
    title: 'WoRB Lineup #1',
    detectedCharacters: ['atary-niatzon', 'charley', 'rajesh', 'rosemary-sunshine'],
    creator: 'Rohan Baldua',
    date: '17 July 2026',
    src: '/assets/aistudio/Untitled_-_17_July_2026_20.48.29_30c17cb1.png',
    alt: 'WoRB Lineup #1 — four WoRB characters framed inside colorful geometric triangles',
    width: 2560,
    height: 1440,
    atarySpot: { x: 29, y: 46 },
  },
  {
    id: 'gallery-bench-friends',
    title: 'Four Friends On A Bench',
    detectedCharacters: ['atary-niatzon', 'charley', 'rosemary-sunshine', 'samuel-dong'],
    creator: 'Rohan Baldua',
    date: '7 December 2025',
    src: '/assets/aistudio/download_7176ae7b.jpg',
    alt: 'Four Friends On A Bench — four WoRB characters sitting together on a park bench overlooking the city skyline',
    width: 1703,
    height: 1277,
    atarySpot: { x: 28, y: 54 },
  },
  {
    id: 'gallery-cafe-headphones',
    title: 'Late Night Caffiene Chilling',
    detectedCharacters: ['atary-niatzon'],
    creator: 'Rohan Baldua',
    date: '29 September 2026',
    src: '/assets/aistudio/EDVVE6573_47a6b89d.JPG',
    alt: 'Late Night Caffiene Chilling — Atary wearing headphones at a cafe table with coffee and a cupcake at night',
    width: 1457,
    height: 2048,
    atarySpot: { x: 53, y: 54 },
  },
  {
    id: 'gallery-narrative-fuel',
    title: 'NARRATIVE FUEL',
    detectedCharacters: ['atary-niatzon', 'charley', 'rosemary-sunshine', 'samuel-dong'],
    creator: 'Rohan Baldua',
    date: '27 November 2026',
    src: '/assets/aistudio/NARRATIVE_FUEL_dce32d9c.jpg',
    alt: 'NARRATIVE FUEL — WoRB characters working in the studio beside a sketch easel and Narrative Fuel beaker',
    width: 2732,
    height: 2048,
    atarySpot: { x: 20, y: 52 },
  },
  {
    id: 'gallery-office-interior',
    title: 'Office Interior',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/Office_Interior_331b05ec.jpg',
    alt: 'Office Interior — Synworld blue-and-yellow corporate office interior with glass partitions, desks, and hanging globe lamp',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-purple-bucket-skyline',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/0_78394302.jpg',
    alt: 'Giant purple bucket looming over a city skyline',
    width: 923,
    height: 692,
  },
  {
    id: 'gallery-unnamed-99e49d98',
    detectedCharacters: ['clover'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/unnamed_99e49d98.jpg',
    alt: 'Clover flying over a grassy field surrounded by four-leaf clovers and wildflowers',
    width: 3000,
    height: 2048,
  },
  {
    id: 'gallery-oct-1-2024',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    date: '1 October 2024',
    src: '/assets/aistudio/Untitled_-_1_October_2024_21.28.27_98418ab0.png',
    alt: 'Official flag of Roahnland featuring a sky-blue field, golden gear emblem, three yellow stripes, and a layered eagle coat of arms',
    width: 2732,
    height: 1750,
  },
  {
    id: 'gallery-jan-2-2024',
    title: 'PUFFERFISH',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    date: '2 January 2024',
    src: '/assets/aistudio/Untitled_-_2_January_2024_14.41_81b2d2bb.jpg',
    alt: 'PUFFERFISH — spiky yellow-and-white pufferfish illustration on a bright blue background',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-oct-3-2024',
    title: 'Roahnland Passport',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    date: '3 October 2024',
    src: '/assets/aistudio/Untitled_-_3_October_2024_19.53_895c1842.jpg',
    alt: 'Roahnland Passport — light-blue Roahnland passport stamped with the eagle coat of arms resting on a wooden desk under warm lamp light',
    width: 2100,
    height: 2100,
  },
  {
    id: 'gallery-aug-8-2025',
    detectedCharacters: [],
    hasUnnamedCharacters: true,
    creator: 'Rohan Baldua',
    date: '8 August 2025',
    src: '/assets/aistudio/Untitled_-_8_August_2025_20.53_41eb6118.jpg',
    alt: 'Cartoon character in a blue blazer and striped tie pointing thoughtfully beside a classroom whiteboard marked HFR',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-jan-21-2026',
    title: 'EO',
    characters: 'EO',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    date: '21 January 2026',
    src: '/assets/aistudio/Untitled_-_21_January_2026_22.59_f91bd09a.jpg',
    alt: 'EO — close-up portrait of EO, a sleek white triangular robot with glowing orange circular ring eyes against a sunlit blue office window',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-dec-8-2024',
    title: 'Atary and Friends - Christmas Ensemble',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'clover'],
    creator: 'Rohan Baldua',
    date: '8 December 2024',
    src: '/assets/aistudio/Untitled_-_8_December_2024_14.31.48_copy_04f5de71.jpg',
    alt: 'Atary and Friends — Christmas Ensemble holiday illustration',
    width: 2732,
    height: 1750,
    atarySpot: { x: 21, y: 74 },
  },
  {
    id: 'gallery-jun-8-2026',
    title: 'Johannes and Atary - Honeymoon',
    detectedCharacters: ['atary-niatzon', 'johannes'],
    creator: 'Rohan Baldua',
    date: '8 June 2026',
    src: '/assets/aistudio/Untitled_-_8_June_2026_21.11.51_c601cb68.png',
    alt: 'Johannes and Atary — Honeymoon illustration under a glowing full moon at night',
    width: 1254,
    height: 1254,
    atarySpot: { x: 42, y: 80 },
  },
  {
    id: 'gallery-nov-23-2024',
    detectedCharacters: [],
    hasUnnamedCharacters: true,
    creator: 'Rohan Baldua',
    date: '23 November 2024',
    src: '/assets/aistudio/Untitled_-_23_November_2024_17.44_a11b9116.jpg',
    alt: 'Three cartoon travelers examining a wide World-ly Wisd-om map along a mountain trail beside two green frogs in a pond',
    width: 2732,
    height: 1750,
  },
  {
    id: 'gallery-feb-22-2026',
    title: 'Uhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh',
    detectedCharacters: [],
    hasUnnamedCharacters: true,
    creator: 'Rohan Baldua',
    date: '22 February 2026',
    src: '/assets/aistudio/Untitled_-_22_February_2026_21.57.40_copy_53631478.png',
    alt: 'Uhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh — cartoon girl in a bright blue cardigan and navy skirt squinting suspiciously near a cliff edge overlooking pine forests and snow-capped mountains',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-jan-19-2025',
    title: 'Pointing Out',
    detectedCharacters: ['atary-niatzon', 'antoinette'],
    creator: 'Rohan Baldua',
    date: '19 January 2025',
    src: '/assets/aistudio/Untitled_-_19_January_2025_00.29.14_copy_935f33f0.jpg',
    alt: 'Pointing Out — Atary Niatzon in her blue cardigan and yellow dress standing beside Antoinette Bourdeux-Louanne on a red-brick boardwalk',
    width: 2732,
    height: 2048,
    atarySpot: { x: 49, y: 60 },
  },
  {
    id: 'gallery-mar-31-2026-portrait',
    title: 'Out and About',
    detectedCharacters: ['charley', 'rosemary-sunshine'],
    creator: 'Rohan Baldua',
    date: '31 March 2026',
    src: '/assets/aistudio/Untitled_-_31_March_2026_20.50.31_0cef95dc.jpg',
    alt: 'Out and About — Rosemary Sunshine checking her phone next to Charley Bwincha under towering blue skyscrapers and a glowing yellow streetlamp',
    width: 2048,
    height: 2732,
  },
  {
    id: 'gallery-dec-17-2024',
    title: 'Charley — Back Alley Pause',
    detectedCharacters: ['charley'],
    creator: 'Rohan Baldua',
    date: '17 December 2024',
    src: '/assets/aistudio/Untitled_-_17_December_2024_07.24_16544240.jpg',
    alt: 'Charley — Back Alley Pause — Charley Bwincha in a black jacket, red pleated skirt, and orange headband leaning against a tall slate wall looking at a handheld device',
    width: 4200,
    height: 4200,
  },
  {
    id: 'gallery-sep-29-2026',
    title: 'Full Volume, Empty Head',
    detectedCharacters: ['atary-niatzon'],
    creator: 'Rohan Baldua',
    date: '29 September 2026',
    src: '/assets/aistudio/Untitled_-_29_September_2026_23.01.03_780f222b.png',
    alt: 'Full Volume, Empty Head — Atary Niatzon lying back on a beige bed wearing blue over-ear headphones beside her smartphone in quiet reflection',
    width: 2732,
    height: 2048,
    atarySpot: { x: 41, y: 57 },
  },
  {
    id: 'gallery-mar-31-2026-landscape',
    title: 'Waiting For The Bus',
    detectedCharacters: ['antoinette'],
    creator: 'Rohan Baldua',
    date: '31 March 2026',
    src: '/assets/aistudio/Untitled_-_31_March_2026_19.24.14_81179fbf.jpg',
    alt: 'Waiting For The Bus — Antoinette Bourdeux-Louanne waiting beside a glass bus stop shelter along a two-lane road',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-dec-2-2024',
    title: "Atary's Summer Stare",
    detectedCharacters: ['atary-niatzon'],
    creator: 'Rohan Baldua',
    date: '2 December 2024',
    src: '/assets/aistudio/Untitled_-_2_December_2024_14.31.50_copy_9e56731b.jpg',
    alt: "Atary's Summer Stare — close-up outdoor portrait of Atary Niatzon in a blue cardigan under sunlit clouds",
    width: 2480,
    height: 3508,
    atarySpot: { x: 51, y: 70 },
  },
  {
    id: 'gallery-oct-11-2026',
    title: 'Johannes and Atary - Remake',
    detectedCharacters: ['atary-niatzon', 'johannes'],
    creator: 'Rohan Baldua',
    date: '11 October 2026',
    src: '/assets/aistudio/Untitled_-_11_October_2026_22.07_ce4e559c.jpg',
    alt: 'Johannes and Atary — Remake illustration of Johannes and Atary holding hands by a mountain lake at sunset',
    width: 3170,
    height: 1984,
    atarySpot: { x: 31, y: 63 },
  },
  {
    id: 'gallery-nov-2-2025',
    title: 'Johannes and Atary - Original',
    detectedCharacters: ['atary-niatzon', 'johannes'],
    creator: 'Rohan Baldua',
    date: '2 November 2025',
    src: '/assets/aistudio/Untitled_-_2_November_2025_21.33_14a2729b.jpg',
    alt: 'Johannes and Atary — Original illustration of Johannes and Atary holding hands while flying a pink kite over green hills',
    width: 4000,
    height: 2500,
    atarySpot: { x: 41, y: 67 },
  },
  {
    id: 'gallery-nov-1-2026',
    detectedCharacters: ['atary-niatzon', 'samuel-dong'],
    creator: 'Rohan Baldua',
    date: '1 November 2026',
    src: '/assets/aistudio/Untitled_-_1_November_2026_23.03.53_bd46b7e7.png',
    alt: 'Atary Niatzon and Samuel Dong holding hands while walking carefully along a stone ledge beside tall green grass',
    width: 2000,
    height: 3000,
    atarySpot: { x: 24, y: 40 },
  },
  {
    id: 'gallery-jul-3-2026',
    title: 'Diary Entry',
    detectedCharacters: ['atary-niatzon'],
    creator: 'Rohan Baldua',
    date: '3 July 2026',
    src: '/assets/aistudio/Untitled_-_3_July_2026_22.39.21_dc3fcc8f.png',
    alt: 'Diary Entry — Atary Niatzon studying at a warm lamp-lit desk beside her Roahnland passport with a city skyline visible outside the window',
    width: 2000,
    height: 3000,
    atarySpot: { x: 48, y: 62 },
  },
  {
    id: 'gallery-apr-25-2026',
    title: 'Office Run',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'rajesh', 'clover'],
    creator: 'Rohan Baldua',
    date: '25 April 2026',
    src: '/assets/aistudio/Untitled_-_25_April_2026_20.17.05_conflict__1__dd8184cf.jpg',
    alt: 'Office Run — dynamic hallway scramble featuring the WoRB cast—Atary, Rajesh, Rosemary, Samuel Dong, Charley, Clover, and Antoinette—rushing past a smoky burst',
    width: 6000,
    height: 4096,
    atarySpot: { x: 26, y: 63 },
  },
  {
    id: 'gallery-oct-10-2025',
    detectedCharacters: [],
    hasUnnamedCharacters: true,
    creator: 'Rohan Baldua',
    date: '10 October 2025',
    src: '/assets/aistudio/Untitled_-_10_October_2025_20.15.52__1__92b4935a.png',
    alt: 'Two WoRB characters—one in a checkered cap and striped tie gesturing earnestly and a pink-haired companion in a red scarf—against a blue sky',
    width: 2732,
    height: 2048,
  },
  {
    id: 'gallery-apr-11-2026',
    detectedCharacters: [],
    hasUnnamedCharacters: true,
    creator: 'Rohan Baldua',
    date: '11 April 2026',
    src: '/assets/aistudio/Untitled_-_11_April_2026_22.35.40_6a618a72.png',
    alt: 'Cartoon traveler in a lavender coat and hat leaning on the wooden-deck railing of a ship gazing across the open sea',
    width: 1800,
    height: 1229,
  },
  {
    id: 'gallery-mar-1-2025',
    detectedCharacters: ['atary-niatzon', 'charley'],
    creator: 'Rohan Baldua',
    date: '1 March 2025',
    src: '/assets/aistudio/Untitled_-_1_March_2025_18.15.37_ce36e12b.png',
    alt: 'Atary Niatzon in a navy coat and yellow scarf lying in the snow beside Charley Bwincha under falling winter snowflakes',
    width: 1800,
    height: 1229,
    atarySpot: { x: 25, y: 55 },
  },
  {
    id: 'gallery-apr-5-2026',
    title: 'WoRB Ensemble',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'rajesh', 'johannes', 'clover'],
    creator: 'Rohan Baldua',
    date: '5 April 2026',
    src: '/assets/aistudio/Untitled_-_5_April_2026_23.56.41_19242d2a.png',
    alt: 'WoRB Ensemble — vertical group portrait of Atary, Antoinette, Charley, Rosemary, Samuel Dong, Rajesh, Johannes, and Clover',
    width: 1414,
    height: 2000,
    atarySpot: { x: 51, y: 76 },
  },
  {
    id: 'gallery-jan-25-2026',
    title: 'WoRB Legacy Collage',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'johannes', 'clover'],
    creator: 'Rohan Baldua',
    date: '25 January 2026',
    src: '/assets/aistudio/Untitled_-_25_January_2026_22.37_dc296c26.jpg',
    alt: 'WoRB Legacy Collage — wide black-backdrop WoRB Gallery showcase collage arranging fourteen key illustrations around Charley Bwincha, Clover, and +IUP lettering',
    width: 2200,
    height: 1257,
    atarySpot: { x: 47, y: 24 },
  },
  {
    id: 'gallery-jul-4-2026',
    detectedCharacters: [],
    creator: 'Rohan Baldua',
    date: '4 July 2026',
    src: '/assets/aistudio/Untitled_-_4_July_2026_22.06.04_dd6d0cec.png',
    alt: 'Futuristic cityscape of Anantha Aerodistrict in Roahnland with high-speed rail at Anantha Central Station, aircraft, and sky-blue eagle banners',
    width: 1800,
    height: 1201,
  },
  {
    id: 'gallery-the-product-banner',
    detectedCharacters: ['charley', 'clover'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/Story_and_Illustrations_by_ROHAN_BALDUA_0626de8e.png',
    alt: 'The Product — Story and Illustrations by The Master Himself key visual',
    width: 1800,
    height: 1349,
  },
  {
    id: 'gallery-the-product-poster',
    detectedCharacters: ['atary-niatzon', 'antoinette', 'charley', 'rosemary-sunshine', 'samuel-dong', 'rajesh', 'clover'],
    creator: 'Rohan Baldua',
    src: '/assets/aistudio/PR_DUCT.pdf_1fa2f5be.png',
    alt: 'Official vertical cover poster for The Product webcomic',
    width: 1080,
    height: 1920,
    atarySpot: { x: 50, y: 78 },
  },
];
