export type WorkClientLogo = {
  name: string; // also the alt text
  logo?: string; // .svg / .webp in public/images/work/clients/ – a placeholder wordmark is shown until set
};

export type WorkHeroContent = {
  heading: string;
  subheading: string;
  cta: { label: string; href: string };
  clientsLabel: string; // small line beside the logo strip
  clients: WorkClientLogo[];
};

export type WorkCategoryId =
  | 'logos'
  | 'graphic-design'
  | 'websites'
  | 'ui-ux'
  | 'videos'
  | 'landing-pages';

export type WorkCategory = {
  id: WorkCategoryId;
  label: string;
  ratio: number; // width ÷ height of its pieces
  byClient?: boolean; // while chosen, the row shows only its clients, one panel each
};

// One page of a website, as a full-length screenshot (top to bottom)
export type WorkTourPage = {
  path: string; // shown in the address bar, e.g. '/community'
  image: string;
  width: number; // the screenshot's size in pixels
  height: number;
};

// A website playing by itself: each page scrolls down, then it moves on to the next one
export type WorkTour = {
  device: 'browser' | 'phone';
  site: string; // the address, without https:// – e.g. 'chiranvifarm.com'
  pages: WorkTourPage[];
};

export type WorkMedia = {
  image: string; // the picture – for a video or a tour, the frame shown before it plays
  video?: string; // .mp4 file (H.264) – plays in our own player (WorkVideo)
  youtube?: string; // the same video's YouTube id (after /shorts/ or ?v=), for "Watch on YouTube"
  tour?: WorkTour;
  alt: string; // what it shows, for people who can't see it
};

export type WorkReview = {
  quote: string; // the client's real words
  name: string;
  role: string; // "Founder, Company"
  photo?: string;
};

export type WorkProject = {
  id: string;
  category: WorkCategoryId;
  client: string;
  // Shares one strip with the other projects of this group (e.g. 'Concept sites'), placed after
  // the clients' strips; each project keeps its own title, summary and link inside it
  group?: string;
  title: string;
  ratio?: number; // only when this piece isn't the shape of its category
  media: WorkMedia[]; // each one gets its own thumbnail – left empty, the project waits off the page
  review?: WorkReview;
  summary?: string; // shown instead of a review – for concept work that has no client to quote
  services: string[];
  link?: string; // the live site or post
};

export type WorkShowcaseContent = {
  heading: string;
  filterLabel: string; // names the row of filters for screen readers
  stage: {
    servicesLabel: string;
    cta: { label: string; href: string };
    visitLabel: string;
    previousLabel: string;
    nextLabel: string;
    soundLabel: string;
    // The controls on a video (WorkVideo)
    player: {
      play: string;
      pause: string;
      mute: string;
      unmute: string;
      fullscreen: string;
      exitFullscreen: string;
      more: string; // the ⋮ menu
      speed: string; // heading of the speeds in the menu
      normalSpeed: string;
      watchOnYouTube: string;
      replay: string;
      progress: string; // the seek bar
    };
  };
};

// The blog itself (posts, listing and article text) is in ./blog.ts
