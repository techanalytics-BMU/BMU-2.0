import type {
  WorkCategory,
  WorkCategoryId,
  WorkProject,
  WorkReview,
  WorkShowcaseContent,
  WorkTourPage,
} from '@/types/work';

export const workShowcase: WorkShowcaseContent = {
  heading: 'See the work. Hear it from the client.',
  filterLabel: 'Type of work',
  stage: {
    servicesLabel: 'What we did',
    cta: { label: 'Know more', href: '/contact' },
    visitLabel: 'See it live',
    previousLabel: 'Previous',
    nextLabel: 'Next',
    soundLabel: 'Turn sound on',
    player: {
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute',
      unmute: 'Unmute',
      fullscreen: 'Full screen',
      exitFullscreen: 'Exit full screen',
      more: 'More options',
      speed: 'Playback speed',
      normalSpeed: 'Normal',
      watchOnYouTube: 'Watch on YouTube',
      replay: 'Replay',
      progress: 'Video progress',
    },
  },
};

// In the order of the filters and panels; the first one starts open
export const workCategories: Record<WorkCategoryId, WorkCategory> = {
  logos: { id: 'logos', label: 'Logos', ratio: 4 / 5, byClient: true },
  'graphic-design': { id: 'graphic-design', label: 'Graphic Design', ratio: 4 / 5, byClient: true },
  websites: { id: 'websites', label: 'Websites', ratio: 16 / 10, byClient: true },
  'ui-ux': { id: 'ui-ux', label: 'UI/UX', ratio: 4 / 3, byClient: true },
  // Concept sites, one strip each: the website in a browser, then the same site on phones
  'landing-pages': { id: 'landing-pages', label: 'Landing Pages', ratio: 16 / 10, byClient: true },
  videos: { id: 'videos', label: 'UGC & Insta Videos', ratio: 9 / 16, byClient: true },
};

const COVERS = '/images/work/videos'; // each video's first frame (.webp)
const VIDEOS = '/videos/work'; // the videos themselves (.mp4, H.264, 720 × 1280)
const CHIRANVI = '/images/work/chiranvi-farm'; // full-length screenshots of chiranvifarm.com
// Screenshots of stellar23resorts.com (the home page's top 7000 px – the whole page is much longer)
const STELLAR = '/images/work/stellar-23-resorts';
const CLEVERLN = '/images/work/cleverln'; // full-length screenshots of cleverln.com

// A video: the same video's YouTube id (for the player's "Watch on YouTube"), and its file name –
// the same for the .mp4 and its cover
const short = (youtube: string, name: string, alt: string) => ({
  image: `${COVERS}/${name}.webp`,
  video: `${VIDEOS}/${name}.mp4`,
  youtube,
  alt,
});
// A video that isn't on YouTube (no "Watch on YouTube" in the player's menu)
const clip = (name: string, alt: string) => ({
  image: `${COVERS}/${name}.webp`,
  video: `${VIDEOS}/${name}.mp4`,
  alt,
});

// The pages a website tour walks through, in order: each path's screenshot is
// <folder>/<device>-<path without the slash>.webp ('home' for '/'; '/#services' → 'services' on a
// one-page site), sizes in pixels
const tourPages = (
  folder: string,
  paths: string[],
  device: 'desktop' | 'mobile',
  sizes: [number, number][]
): WorkTourPage[] =>
  paths.map((path, i) => ({
    path,
    image: `${folder}/${device}-${path === '/' ? 'home' : path.replace(/^\/#?/, '')}.webp`,
    width: sizes[i][0],
    height: sizes[i][1],
  }));

const CHIRANVI_PATHS = ['/', '/community', '/reviews', '/contact-us'];
const STELLAR_PATHS = ['/', '/accomodation', '/packages', '/contact']; // the site's own spelling
const CLEVERLN_PATHS = ['/', '/courses', '/workshops', '/opportunities'];
// CoreCrete is one long page, so the tour stops at its sections; the "How we work" stop runs on to
// the end of the page (FAQ, contact, footer)
const CORECRETE = '/images/work/corecrete';
const CORECRETE_PATHS = ['/', '/#services', '/#projects', '/#process'];
// Homely, an interior design studio – also one page, toured the same way
const HOMELY = '/images/work/homely';
const HOMELY_PATHS = ['/', '/#services', '/#projects', '/#process'];

const SERENO = '/images/work/sereno-dental'; // full-length screenshots of the Sereno Dental concept site
const SERENO_SITE = 'https://dental-clinic-4s9g.vercel.app/';
const ASCEND = '/images/work/ascend'; // the Ascend Real Estate concept site, each distinct screen of its scroll
const ASCEND_SITE = 'https://real-estate-y87k.vercel.app/';
const LEXORA = '/images/work/lexora'; // the Lexora law firm concept site
const LEXORA_SITE = 'https://law-firm-gamma-eight.vercel.app/';
const AURELIA = '/images/work/aurelia'; // the Aurelia fine jewellery concept site
const AURELIA_SITE = 'https://jewellery-2vyt.vercel.app/';
const CARRIVO = '/images/work/carrivo'; // the Carrivo logistics concept site
const CARRIVO_SITE = 'https://logisticstransportations-ut17-dbce966k4.vercel.app/';
const LUMEN = '/images/work/lumen'; // the Lumen Architects (design & build) concept site
const LUMEN_SITE = 'https://architecture-beta-ruby.vercel.app/';
const AUDITAHOLIC = '/images/work/auditaholic'; // the Auditaholic chartered accountants concept site
const AUDITAHOLIC_SITE = 'https://ca-firm-rouge.vercel.app/';
const SOLARIS = '/images/work/solaris'; // the Solaris home solar concept site
const SOLARIS_SITE = 'https://solarenergy-1g4yfsoon-tusharas-projects-a8c6c2d2.vercel.app/';
const NIRAVA = '/images/work/nirava'; // the Nirava Hotels & Resorts concept site
const NIRAVA_SITE = 'https://hotels-resorts.vercel.app/';

const EARTHELLA = '/images/work/earthella-nuts'; // logo and packaging posters
const SHARAVATI = '/images/work/sharavati'; // logo and juice pouch posters

// Said about the logo and the packaging, so it sits beside both
const earthellaReview: WorkReview = {
  quote:
    'Bold colours and a clear logo: our packaging now stands out on any shelf and feels natural and premium.',
  name: 'Vivek M',
  role: 'Founder, Earthella Nuts',
};

// Each client's strip is a gradient in its brand colours (dark enough for the white name); a client
// missing here gets FALLBACK_GRADIENT
export const clientGradients: Record<string, string> = {
  'House of Dirish': 'linear-gradient(160deg, #8a6a3c, #2a2016)',
  'Avinnyya Interior Design': 'linear-gradient(160deg, #6d5a7a, #221c28)',
  'SB Wears': 'linear-gradient(160deg, #3a5a8a, #141e2e)',
  'Toni & Guy': 'linear-gradient(160deg, #6a6a6a, #1c1c1c)',
  Buttons: 'linear-gradient(160deg, #a8455a, #2e1218)',
  'Cafe Social Crust': 'linear-gradient(160deg, #a86a2a, #2e1c0c)',
  'Chiranvi Farm': 'linear-gradient(160deg, #6f9a35, #1c2e12)',
  'Stellar 23 Resorts': 'linear-gradient(160deg, #2f6f8f, #a8843a 70%, #2a2010)',
  CleverLN: 'linear-gradient(160deg, #1f8a4c, #13294b)',
  CoreCrete: 'linear-gradient(160deg, #b3203a, #3a0d16 60%, #141414)',
  Homely: 'linear-gradient(160deg, #c9ad8a, #6b5440 55%, #1e1813)',
  'Earthella Nuts': 'linear-gradient(160deg, #2f6b3a, #c0613a)',
  Sharavati: 'linear-gradient(160deg, #e8771f, #c2185b 50%, #5b2a86)',
  'Sereno Dental': 'linear-gradient(160deg, #8fa9d6, #2a3a5c 60%, #12182a)',
  'Ascend Real Estate': 'linear-gradient(160deg, #1d3a63, #0e1c33 55%, #1a120a)',
  Lexora: 'linear-gradient(160deg, #8a7550, #3a2f22 55%, #15120e)',
  Aurelia: 'linear-gradient(160deg, #6e1f2c, #2a0f16 50%, #10291f)',
  Carrivo: 'linear-gradient(160deg, #4e6b55, #1f3328 55%, #0e1712)',
  'Lumen Architects': 'linear-gradient(160deg, #6b7a2a, #2a3014 55%, #12161f)',
  Auditaholic: 'linear-gradient(160deg, #6a4fd0, #2c2058 55%, #131120)',
  Solaris: 'linear-gradient(160deg, #f0752a, #8a3a12 55%, #1a120c)',
  'Nirava Hotels & Resorts': 'linear-gradient(160deg, #c9a24e, #6b4f24 55%, #1c1710)',
};
export const FALLBACK_GRADIENT = 'linear-gradient(160deg, #4a5a3a, #161a12)';

// The work, in the order it appears in each panel. A project with no media yet (videos still to
// come) stays off the page until its links are added.
export const workProjects: WorkProject[] = [
  // ---------- UGC & Insta Videos ----------
  {
    id: 'house-of-dirish-reels',
    category: 'videos',
    client: 'House of Dirish',
    title: 'Rug story reels',
    media: [
      short('l-ALB3dkSZQ', 'house-of-dirish-1', 'The art behind every rug, at House of Dirish'),
      short('Jft0ZA8VADg', 'house-of-dirish-2', 'The right rug changes everything, by House of Dirish'),
    ],
    review: {
      quote:
        'Rugs are hard to film, but BMU captured every colour and weave. Each edit tells the story behind a rug in under a minute.',
      name: 'Dirish',
      role: 'Founder, House of Dirish',
    },
    services: ['Shoot', 'Edit'],
  },
  {
    id: 'avinnyya-reels',
    category: 'videos',
    client: 'Avinnyya Interior Design',
    title: 'Founder-led reels',
    media: [
      short('FH0DVLtE0_o', 'avinnyya-1', 'Turning spaces into stories, with Avinnyya'),
      short('GyCYQ4KV88s', 'avinnyya-2', 'Avinnyya explaining her interior design work on camera'),
    ],
    review: {
      quote:
        'The team made being on camera easy, and the videos explain our design work better than I could in words.',
      name: 'Avinnyya',
      role: 'Founder, Avinnyya Interior Design',
    },
    services: ['Shoot', 'Edit'],
  },
  {
    id: 'sb-wears-reels',
    category: 'videos',
    client: 'SB Wears',
    title: 'Fashion reels',
    media: [clip('sb-wears-1', 'SB Wears: a model in a blue floral puff-sleeve dress, ending on the SB Wears logo')],
    review: {
      quote:
        'BMU styled and shot every outfit with care. The videos are bright and lively, and show off the fabric and fit beautifully.',
      name: 'Harshitha CM',
      role: 'Founder, SB Wears',
    },
    services: ['Shoot', 'Edit'],
  },
  {
    id: 'toni-and-guy-reels',
    category: 'videos',
    client: 'Toni & Guy',
    title: 'Salon reels',
    media: [
      clip('toni-and-guy-1', 'Toni & Guy JP Nagar 9th Phase: a hair wash, colour, cut and blow-dry, start to finish'),
    ],
    review: {
      quote:
        'Every cut, colour and finish looks as good on screen as it does in our chairs. Our reels finally match the salon.',
      name: 'Nirmal M',
      role: 'Branch Owner, Toni & Guy',
    },
    services: ['Shoot', 'Edit'],
  },
  // Videos to come – they appear once their videos are added to `media`
  {
    id: 'buttons-reels',
    category: 'videos',
    client: 'Buttons',
    title: 'Brand reels',
    media: [],
    review: {
      quote:
        'BMU understood our brand from the first call. The shoot was smooth, and the edits are sharp, stylish and made for Instagram.',
      name: 'Hariprasad Gowda',
      role: 'Founder, Buttons',
    },
    services: ['Shoot', 'Edit'],
  },
  {
    id: 'cafe-social-crust-reels',
    category: 'videos',
    client: 'Cafe Social Crust',
    title: 'Cafe reels',
    media: [],
    review: {
      quote:
        'They captured our food, our people and the feel of the cafe perfectly. Every shot looks delicious.',
      name: 'Sowmya E N',
      role: 'Founder, Cafe Social Crust',
    },
    services: ['Shoot', 'Edit'],
  },

  // ---------- Websites ----------
  {
    id: 'cleverln-website',
    category: 'websites',
    client: 'CleverLN',
    title: 'Learning and careers platform',
    media: [
      {
        image: `${CLEVERLN}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'cleverln.com',
          pages: tourPages(CLEVERLN, CLEVERLN_PATHS, 'desktop', [
            [1440, 4510],
            [1440, 4041],
            [1440, 1799],
            [1440, 4799],
          ]),
        },
        alt: 'The CleverLN website scrolling through its home, courses, workshops and job opportunities pages',
      },
    ],
    review: {
      quote:
        'Students go from browsing courses to joining workshops and applying for jobs without ever feeling lost.',
      name: 'John Durairaj',
      role: 'Founder, CleverLN',
    },
    services: ['Design', 'Development'],
    link: 'https://www.cleverln.com/',
  },
  {
    id: 'chiranvi-farm-website',
    category: 'websites',
    client: 'Chiranvi Farm',
    title: 'Farm-to-home dairy store',
    media: [
      {
        image: `${CHIRANVI}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'chiranvifarm.com',
          pages: tourPages(CHIRANVI, CHIRANVI_PATHS, 'desktop', [
            [1440, 5017],
            [1440, 1936],
            [1440, 2404],
            [1440, 3099],
          ]),
        },
        alt: 'The Chiranvi Farm website scrolling through its home, community, reviews and contact pages',
      },
    ],
    review: {
      quote:
        'BMU built a website as fresh as our milk: fast, easy to shop on and great on every screen, with every detail thought through.',
      name: 'Praveen',
      role: 'Founder, Chiranvi Farm',
    },
    services: ['Design', 'Development'],
    link: 'https://www.chiranvifarm.com/',
  },
  {
    id: 'stellar-23-resorts-website',
    category: 'websites',
    client: 'Stellar 23 Resorts',
    title: 'Lakeside resort website',
    media: [
      {
        image: `${STELLAR}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'stellar23resorts.com',
          pages: tourPages(STELLAR, STELLAR_PATHS, 'desktop', [
            [1440, 7000],
            [1440, 2818],
            [1440, 3818],
            [1440, 1669],
          ]),
        },
        alt: 'The Stellar 23 Resorts website scrolling through its home, accommodation, packages and contact pages',
      },
    ],
    review: {
      quote:
        'Our website finally feels like Stellar: the lake, rooms and activities all come through, and booking takes a couple of clicks.',
      name: 'Mitesh Deverapally',
      role: 'Founder, Stellar 23 Resorts',
    },
    services: ['Design', 'Development'],
    link: 'https://stellar23resorts.com/',
  },
  {
    id: 'corecrete-website',
    category: 'websites',
    client: 'CoreCrete',
    title: 'Construction company website',
    media: [
      {
        image: `${CORECRETE}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'bmu-construction-bbxi.vercel.app',
          pages: tourPages(CORECRETE, CORECRETE_PATHS, 'desktop', [
            [1440, 3826],
            [1440, 3510],
            [1440, 986],
            [1440, 3938],
          ]),
        },
        alt: 'The CoreCrete construction website scrolling through its home, services, projects and how-we-work sections',
      },
    ],
    review: {
      quote:
        'Homeowners see our services, past projects and process in one scroll, then book a site visit right away.',
      name: 'Arjun Chakravarthy',
      role: 'Founder, CoreCrete',
    },
    services: ['Design', 'Development'],
    link: 'https://bmu-construction-bbxi.vercel.app/',
  },
  {
    id: 'homely-website',
    category: 'websites',
    client: 'Homely',
    title: 'Interior design studio website',
    media: [
      {
        image: `${HOMELY}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'interior-design-l59x.vercel.app',
          pages: tourPages(HOMELY, HOMELY_PATHS, 'desktop', [
            [1440, 1973],
            [1440, 757],
            [1440, 960],
            [1440, 3172],
          ]),
        },
        alt: 'The Homely interior design website scrolling through its home, services, projects and process sections',
      },
    ],
    review: {
      quote:
        'The site feels like walking into our studio: calm, warm and full of homes we are proud of.',
      name: 'Jagdheesh Pandey',
      role: 'Founder, Homely',
    },
    services: ['Design', 'Development'],
    link: 'https://interior-design-l59x.vercel.app/',
  },

  // ---------- UI/UX ----------
  {
    id: 'cleverln-mobile',
    category: 'ui-ux',
    client: 'CleverLN',
    title: 'Mobile learning experience',
    media: [
      {
        image: `${CLEVERLN}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'cleverln.com',
          pages: tourPages(CLEVERLN, CLEVERLN_PATHS, 'mobile', [
            [600, 8992],
            [600, 6191],
            [600, 4606],
            [600, 8866],
          ]),
        },
        alt: 'The CleverLN website on a phone, scrolling through its home, courses, workshops and job opportunities pages',
      },
    ],
    review: {
      quote:
        'Most learners sign up on their phones, and CleverLN feels like an app there: fast, clear and easy to use.',
      name: 'John Durairaj',
      role: 'Founder, CleverLN',
    },
    services: ['UI/UX', 'Mobile design'],
    link: 'https://www.cleverln.com/',
  },
  {
    id: 'chiranvi-farm-mobile',
    category: 'ui-ux',
    client: 'Chiranvi Farm',
    title: 'Mobile shopping experience',
    media: [
      {
        image: `${CHIRANVI}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'chiranvifarm.com',
          pages: tourPages(CHIRANVI, CHIRANVI_PATHS, 'mobile', [
            [600, 9655],
            [600, 2743],
            [600, 5994],
            [600, 4365],
          ]),
        },
        alt: 'The Chiranvi Farm website on a phone, scrolling through its home, community, reviews and contact pages',
      },
    ],
    review: {
      quote:
        'On a phone, choosing products or starting a subscription is just a tap or two away. Clean, easy and as good as our desktop site.',
      name: 'Praveen',
      role: 'Founder, Chiranvi Farm',
    },
    services: ['UI/UX', 'Mobile design'],
    link: 'https://www.chiranvifarm.com/',
  },
  {
    id: 'stellar-23-resorts-mobile',
    category: 'ui-ux',
    client: 'Stellar 23 Resorts',
    title: 'Mobile booking experience',
    media: [
      {
        image: `${STELLAR}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'stellar23resorts.com',
          pages: tourPages(STELLAR, STELLAR_PATHS, 'mobile', [
            [600, 10769],
            [600, 6974],
            [600, 6525],
            [600, 4154],
          ]),
        },
        alt: 'The Stellar 23 Resorts website on a phone, scrolling through its home, accommodation, packages and contact pages',
      },
    ],
    review: {
      quote:
        'Most guests find us on their phones, and the site works beautifully there. Booking is just a thumb away.',
      name: 'Mitesh Deverapally',
      role: 'Founder, Stellar 23 Resorts',
    },
    services: ['UI/UX', 'Mobile design'],
    link: 'https://stellar23resorts.com/',
  },
  {
    id: 'corecrete-mobile',
    category: 'ui-ux',
    client: 'CoreCrete',
    title: 'Mobile enquiry experience',
    media: [
      {
        image: `${CORECRETE}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'bmu-construction-bbxi.vercel.app',
          pages: tourPages(CORECRETE, CORECRETE_PATHS, 'mobile', [
            [600, 3782],
            [600, 4341],
            [600, 1131],
            [600, 6908],
          ]),
        },
        alt: 'The CoreCrete construction website on a phone, scrolling through its home, services, projects and how-we-work sections',
      },
    ],
    review: {
      quote:
        'Most enquiries come from phones, and calling or WhatsApping us is now just one tap from any section.',
      name: 'Arjun Chakravarthy',
      role: 'Founder, CoreCrete',
    },
    services: ['UI/UX', 'Mobile design'],
    link: 'https://bmu-construction-bbxi.vercel.app/',
  },
  {
    id: 'homely-mobile',
    category: 'ui-ux',
    client: 'Homely',
    title: 'Mobile studio experience',
    media: [
      {
        image: `${HOMELY}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'interior-design-l59x.vercel.app',
          pages: tourPages(HOMELY, HOMELY_PATHS, 'mobile', [
            [600, 2445],
            [600, 869],
            [600, 1298],
            [600, 5917],
          ]),
        },
        alt: 'The Homely interior design website on a phone, scrolling through its home, services, projects and process sections',
      },
    ],
    review: {
      quote:
        'Most clients browse on their phones, and our projects look beautiful there. Booking a visit takes a single tap.',
      name: 'Jagdheesh Pandey',
      role: 'Founder, Homely',
    },
    services: ['UI/UX', 'Mobile design'],
    link: 'https://interior-design-l59x.vercel.app/',
  },

  // ---------- Logos (1200 × 1513; each on its brand colour and on a light background) ----------
  {
    id: 'earthella-nuts-logo',
    category: 'logos',
    client: 'Earthella Nuts',
    title: 'Logo design',
    ratio: 1200 / 1513,
    media: [
      {
        image: `${EARTHELLA}/logo-green.webp`,
        alt: 'Earthella Nuts logo: cream rounded lettering on green, with two leaves growing from the second e',
      },
      {
        image: `${EARTHELLA}/logo-cream.webp`,
        alt: 'Earthella Nuts logo on cream: white lettering with a thick green outline and two leaves',
      },
    ],
    review: earthellaReview,
    services: ['Concept', 'Logo design'],
  },
  {
    id: 'chiranvi-farm-logo',
    category: 'logos',
    client: 'Chiranvi Farm',
    title: 'Logo design',
    ratio: 1200 / 1513,
    media: [
      {
        image: `${CHIRANVI}/logo-green.webp`,
        alt: 'Chiranvi Farm logo in white on dark green: a cow and two leaves inside a C, beside the name',
      },
      {
        image: `${CHIRANVI}/logo-white.webp`,
        alt: 'Chiranvi Farm logo on white: a yellow cow and leaves inside a green circle, with the name in green',
      },
    ],
    review: {
      quote:
        'The cow and leaf inside the C tells our whole story at a glance. It looks just as good on a milk bottle as it does on our website.',
      name: 'Praveen',
      role: 'Founder, Chiranvi Farm',
    },
    services: ['Concept', 'Logo design'],
  },
  {
    id: 'sharavati-logo',
    category: 'logos',
    client: 'Sharavati',
    title: 'Logo design',
    ratio: 1200 / 1513,
    media: [
      {
        image: `${SHARAVATI}/logo-green.webp`,
        alt: 'Sharavati logo: flowing white script on dark green, with a leaf above the second a',
      },
      {
        image: `${SHARAVATI}/logo-light.webp`,
        alt: 'Sharavati logo on pale green: flowing black script with a green leaf above the second a',
      },
    ],
    review: {
      quote:
        'The flowing script and the little leaf feel natural and warm, exactly how we want people to see Sharavati.',
      name: 'Sharanya',
      role: 'Founder, Sharavati',
    },
    services: ['Concept', 'Logo design'],
  },

  // ---------- Graphic Design ----------
  // Packaging posters for three products (public/images/work/earthella-nuts, 1200 × 1513)
  {
    id: 'earthella-nuts-packaging',
    category: 'graphic-design',
    client: 'Earthella Nuts',
    title: 'Packaging design',
    ratio: 1200 / 1513,
    media: [
      {
        image: `${EARTHELLA}/almonds.webp`,
        alt: 'Earthella Nuts Mamra Almonds pouch in green, with a bowl of almonds on a white wave label',
      },
      {
        image: `${EARTHELLA}/cashews.webp`,
        alt: 'Earthella Nuts W240 Cashews pouch in coral, with a bowl of cashews on a white wave label',
      },
      {
        image: `${EARTHELLA}/raisins.webp`,
        alt: 'Earthella Nuts Brown Raisins pouch in brown and orange, with a bowl of raisins on a white wave label',
      },
    ],
    review: earthellaReview,
    services: ['Concept', 'Packaging design'],
  },
  // Product packaging, each on a deep backdrop taken from its own colours (public/images/work/chiranvi-farm, 1200 × 1513)
  {
    id: 'chiranvi-farm-packaging',
    category: 'graphic-design',
    client: 'Chiranvi Farm',
    title: 'Packaging design',
    ratio: 1200 / 1513,
    media: [
      {
        image: `${CHIRANVI}/ghee-3.webp`,
        alt: 'Chiranvi Farms Desi Ghee jar with a gold lid and a gold label on a green band with golden cows',
      },
      {
        image: `${CHIRANVI}/milk-3.webp`,
        alt: 'Chiranvi Farms Desi Cow Milk glass bottle with a gold cap and a gold label on a green band with golden cows',
      },
      {
        image: `${CHIRANVI}/macaroni.webp`,
        alt: 'Chiranvi Farm Palak Flavour Macaroni round label, cream and green, with green macaroni and spinach leaves',
      },
    ],
    review: {
      quote:
        'From milk to macaroni, every pack now looks like it comes from the same farm, clean, honest and easy to spot on the shelf.',
      name: 'Praveen',
      role: 'Founder, Chiranvi Farm',
    },
    services: ['Packaging design', 'Label design'],
  },
  // Chia seeds juice pouch posters, four flavours (public/images/work/sharavati, 1200 × 1513)
  {
    id: 'sharavati-packaging',
    category: 'graphic-design',
    client: 'Sharavati',
    title: 'Packaging design',
    ratio: 1200 / 1513,
    media: [
      {
        image: `${SHARAVATI}/orange.webp`,
        alt: 'Sharavati Chia Seeds Juice orange pouch beside a glass of orange chia juice and sliced oranges',
      },
      {
        image: `${SHARAVATI}/litchi.webp`,
        alt: 'Sharavati Chia Seeds Juice litchi pouch in pink beside a glass of pink chia juice and litchis',
      },
      {
        image: `${SHARAVATI}/lemon.webp`,
        alt: 'Sharavati Chia Seeds Juice lemon pouch in yellow beside a glass of lemon chia juice and lemons',
      },
      {
        image: `${SHARAVATI}/blueberry.webp`,
        alt: 'Sharavati Chia Seeds Juice blueberry pouch in purple beside a glass of blueberry chia juice',
      },
    ],
    review: {
      quote:
        'Every flavour has its own colour, but the pouches still look like one family. They stand out on the shelf and in our posts.',
      name: 'Sharanya',
      role: 'Founder, Sharavati',
    },
    services: ['Packaging design', 'Label design'],
  },

  // ---------- Landing Pages ----------
  // Concept sites (no client yet, so a line about each instead of a review), one strip each: the
  // website in a browser, then the same site on phones. Order chosen by hand. Scroll-animated sites (Ascend)
  // show each distinct screen of the scroll, one after another.
  {
    id: 'ascend-real-estate-website',
    category: 'landing-pages',
    client: 'Ascend Real Estate',
    title: 'Luxury homes website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${ASCEND}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'real-estate-y87k.vercel.app',
          pages: [{ path: '/', image: `${ASCEND}/desktop-home.webp`, width: 1200, height: 15000 }],
        },
        alt: 'The Ascend Real Estate website scrolling from its villa hero through the build story from plan to handover, the team since 2014, homes they have built and a call to book a site visit',
      },
    ],
    summary:
      'A cinematic one-page site for a Bengaluru home builder: each scroll tells the build story, from plan to handover.',
    services: ['Design', 'Development'],
    link: ASCEND_SITE,
  },
  {
    id: 'ascend-real-estate-mobile',
    category: 'landing-pages',
    client: 'Ascend Real Estate',
    title: 'Mobile home-buying experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${ASCEND}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'real-estate-y87k.vercel.app',
          pages: [{ path: '/', image: `${ASCEND}/mobile-home.webp`, width: 430, height: 15827 }],
        },
        alt: 'The Ascend Real Estate website on a phone, scrolling through the build story, the team, homes they have built and a call to book a site visit',
      },
    ],
    summary:
      'Full-screen moments sized for the phone, with a clear path from first look to booking a free consultation.',
    services: ['UI/UX', 'Mobile design'],
    link: ASCEND_SITE,
  },
  {
    id: 'lumen-website',
    category: 'landing-pages',
    client: 'Lumen Architects',
    title: 'Architecture studio website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${LUMEN}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'architecture-beta-ruby.vercel.app',
          pages: [{ path: '/', image: `${LUMEN}/desktop-home.webp`, width: 1440, height: 7973 }],
        },
        alt: 'The Lumen Architects website scrolling from its sketched floor-plan hero through the project gallery, services, the five-step process, the client portal app, reviews and a call to action',
      },
    ],
    summary:
      'A warm site for a design-and-build studio: services, a clear five-step process and a client portal to follow the build.',
    services: ['Design', 'Development'],
    link: LUMEN_SITE,
  },
  {
    id: 'lumen-mobile',
    category: 'landing-pages',
    client: 'Lumen Architects',
    title: 'Mobile architecture experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${LUMEN}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'architecture-beta-ruby.vercel.app',
          pages: [{ path: '/', image: `${LUMEN}/mobile-home.webp`, width: 600, height: 15091 }],
        },
        alt: 'The Lumen Architects website on a phone, scrolling through services, each step of the build, the client portal and reviews',
      },
    ],
    summary:
      'Services and every step of the build stacked for the thumb, with the client portal and a call to the studio close at hand.',
    services: ['UI/UX', 'Mobile design'],
    link: LUMEN_SITE,
  },
  {
    id: 'sereno-dental-website',
    category: 'landing-pages',
    client: 'Sereno Dental',
    title: 'Dental clinic website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${SERENO}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'dental-clinic-4s9g.vercel.app',
          pages: [{ path: '/', image: `${SERENO}/desktop-home.webp`, width: 1440, height: 6792 }],
        },
        alt: 'The Sereno Dental website scrolling from its tooth hero through treatments, dentists, first visit, reviews and booking',
      },
    ],
    summary:
      'A calm one-page site for a family dental clinic, from treatments and dentists to WhatsApp booking.',
    services: ['Design', 'Development'],
    link: SERENO_SITE,
  },
  {
    id: 'sereno-dental-mobile',
    category: 'landing-pages',
    client: 'Sereno Dental',
    title: 'Mobile clinic experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${SERENO}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'dental-clinic-4s9g.vercel.app',
          pages: [{ path: '/', image: `${SERENO}/mobile-home.webp`, width: 600, height: 10557 }],
        },
        alt: 'The Sereno Dental website on a phone, scrolling through treatments, dentists, reviews, FAQs and booking',
      },
    ],
    summary:
      'Built for the phone first: clear sections, answers to common worries up front and WhatsApp booking a tap away.',
    services: ['UI/UX', 'Mobile design'],
    link: SERENO_SITE,
  },
  {
    id: 'lexora-website',
    category: 'landing-pages',
    client: 'Lexora',
    title: 'Law firm website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${LEXORA}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'law-firm-gamma-eight.vercel.app',
          pages: [{ path: '/', image: `${LEXORA}/desktop-home.webp`, width: 1440, height: 6382 }],
        },
        alt: 'The Lexora law firm website scrolling from its Lady Justice hero through the partners, how a case runs, past victories, client reviews and a consultation form',
      },
    ],
    summary:
      'A calm, trustworthy site for a partner-led law firm: the team, how a case runs and a consultation form.',
    services: ['Design', 'Development'],
    link: LEXORA_SITE,
  },
  {
    id: 'lexora-mobile',
    category: 'landing-pages',
    client: 'Lexora',
    title: 'Mobile law firm experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${LEXORA}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'law-firm-gamma-eight.vercel.app',
          pages: [{ path: '/', image: `${LEXORA}/mobile-home.webp`, width: 600, height: 11398 }],
        },
        alt: 'The Lexora law firm website on a phone, scrolling through the partners, the four steps of a case, client reviews and the consultation form',
      },
    ],
    summary:
      'Built for the phone: every step from first call to final word is clear, and the consultation form is a thumb away.',
    services: ['UI/UX', 'Mobile design'],
    link: LEXORA_SITE,
  },
  {
    id: 'carrivo-website',
    category: 'landing-pages',
    client: 'Carrivo',
    title: 'Logistics website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${CARRIVO}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'logisticstransportations-ut17-dbce966k4.vercel.app',
          pages: [{ path: '/', image: `${CARRIVO}/desktop-home.webp`, width: 1440, height: 6572 }],
        },
        alt: 'The Carrivo logistics website scrolling from its shipping-container hero through how it works, services, global trade routes, testimonials and a quote call to action',
      },
    ],
    summary:
      'A bold site for a freight company: road, sea and air services, trade routes and a free-quote button.',
    services: ['Design', 'Development'],
    link: CARRIVO_SITE,
  },
  {
    id: 'carrivo-mobile',
    category: 'landing-pages',
    client: 'Carrivo',
    title: 'Mobile logistics experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${CARRIVO}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'logisticstransportations-ut17-dbce966k4.vercel.app',
          pages: [{ path: '/', image: `${CARRIVO}/mobile-home.webp`, width: 600, height: 11645 }],
        },
        alt: 'The Carrivo logistics website on a phone, scrolling through the pickup search, how it works, services, trade routes and testimonials',
      },
    ],
    summary:
      'Pickup and drop-off search up front, then each step of the delivery laid out clearly for the phone.',
    services: ['UI/UX', 'Mobile design'],
    link: CARRIVO_SITE,
  },
  {
    id: 'aurelia-website',
    category: 'landing-pages',
    client: 'Aurelia',
    title: 'Fine jewellery website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${AURELIA}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'jewellery-2vyt.vercel.app',
          pages: [{ path: '/', image: `${AURELIA}/desktop-home.webp`, width: 1440, height: 8134 }],
        },
        alt: 'The Aurelia jewellery website scrolling through its collections, bridal story, best-sellers, offers, the bespoke journey and testimonials',
      },
    ],
    summary:
      'A rich one-page store for fine jewellery: collections, best-sellers and a bespoke design journey, in a luxe palette.',
    services: ['Design', 'Development'],
    link: AURELIA_SITE,
  },
  {
    id: 'aurelia-mobile',
    category: 'landing-pages',
    client: 'Aurelia',
    title: 'Mobile jewellery shopping · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${AURELIA}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'jewellery-2vyt.vercel.app',
          pages: [{ path: '/', image: `${AURELIA}/mobile-home.webp`, width: 600, height: 15823 }],
        },
        alt: 'The Aurelia jewellery website on a phone, scrolling through collections, best-sellers, offers, the bespoke journey and FAQs',
      },
    ],
    summary:
      'Collections, offers and the bespoke journey stacked for easy scrolling, from first look to designing your own piece.',
    services: ['UI/UX', 'Mobile design'],
    link: AURELIA_SITE,
  },
  {
    id: 'auditaholic-website',
    category: 'landing-pages',
    client: 'Auditaholic',
    title: 'Chartered accountants website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${AUDITAHOLIC}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'ca-firm-rouge.vercel.app',
          pages: [{ path: '/', image: `${AUDITAHOLIC}/desktop-home.webp`, width: 1440, height: 7251 }],
        },
        alt: 'The Auditaholic website scrolling from its arched photo hero through the firm’s commitments, the mapped-out services, the three-step process, industries, articles and a consultation banner',
      },
    ],
    summary:
      'A calm violet site for a chartered accountancy firm: mapped-out services, a three-step process and tax articles.',
    services: ['Design', 'Development'],
    link: AUDITAHOLIC_SITE,
  },
  {
    id: 'auditaholic-mobile',
    category: 'landing-pages',
    client: 'Auditaholic',
    title: 'Mobile accounting experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${AUDITAHOLIC}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'ca-firm-rouge.vercel.app',
          pages: [{ path: '/', image: `${AUDITAHOLIC}/mobile-home.webp`, width: 600, height: 14769 }],
        },
        alt: 'The Auditaholic website on a phone, scrolling through services, the three-step process, industries, articles and booking a consultation',
      },
    ],
    summary:
      'Every service and the path to filing in one clear column, with booking a consultation never far from the thumb.',
    services: ['UI/UX', 'Mobile design'],
    link: AUDITAHOLIC_SITE,
  },
  {
    id: 'solaris-website',
    category: 'landing-pages',
    client: 'Solaris',
    title: 'Home solar website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${SOLARIS}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'solarenergy-1g4yfsoon-tusharas-projects-a8c6c2d2.vercel.app',
          pages: [{ path: '/', image: `${SOLARIS}/desktop-home.webp`, width: 1440, height: 5899 }],
        },
        alt: 'The Solaris website scrolling from its solar-roofed house hero through monitoring features, savings, a customer review, the products and the live energy dashboard',
      },
    ],
    summary:
      'A warm, bright site for home solar: panels, battery and live monitoring, with a dashboard visitors can try for themselves.',
    services: ['Design', 'Development'],
    link: SOLARIS_SITE,
  },
  {
    id: 'solaris-mobile',
    category: 'landing-pages',
    client: 'Solaris',
    title: 'Mobile solar experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${SOLARIS}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'solarenergy-1g4yfsoon-tusharas-projects-a8c6c2d2.vercel.app',
          pages: [{ path: '/', image: `${SOLARIS}/mobile-home.webp`, width: 600, height: 10972 }],
        },
        alt: 'The Solaris website on a phone, scrolling through monitoring features, savings, the products, the energy dashboard and getting a free solar plan',
      },
    ],
    summary:
      'Features, savings and the energy dashboard in one easy column, with a free solar plan a thumb away.',
    services: ['UI/UX', 'Mobile design'],
    link: SOLARIS_SITE,
  },
  {
    id: 'nirava-website',
    category: 'landing-pages',
    client: 'Nirava Hotels & Resorts',
    title: 'Luxury hotels website · Concept',
    ratio: 16 / 10, // a browser window
    media: [
      {
        image: `${NIRAVA}/desktop-cover.webp`,
        tour: {
          device: 'browser',
          site: 'hotels-resorts.vercel.app',
          pages: [{ path: '/', image: `${NIRAVA}/desktop-home.webp`, width: 1440, height: 6022 }],
        },
        alt: 'The Nirava Hotels & Resorts website scrolling from its booking app hero through popular stays, 21 destinations across India, the suites, FAQs, hotel experiences and a booking banner',
      },
    ],
    summary:
      'An elegant site for luxury stays across India: destinations, suites with nightly prices and a booking bar always to hand.',
    services: ['Design', 'Development'],
    link: NIRAVA_SITE,
  },
  {
    id: 'nirava-mobile',
    category: 'landing-pages',
    client: 'Nirava Hotels & Resorts',
    title: 'Mobile booking experience · Concept',
    ratio: 4 / 3, // three phones
    media: [
      {
        image: `${NIRAVA}/mobile-cover.webp`,
        tour: {
          device: 'phone',
          site: 'hotels-resorts.vercel.app',
          pages: [{ path: '/', image: `${NIRAVA}/mobile-home.webp`, width: 600, height: 11388 }],
        },
        alt: 'The Nirava Hotels & Resorts website on a phone, scrolling through the booking search, destinations, suites, FAQs and checking availability',
      },
    ],
    summary:
      'Search, destinations and suites in one easy column, with checking availability a thumb away.',
    services: ['UI/UX', 'Mobile design'],
    link: NIRAVA_SITE,
  },
];
