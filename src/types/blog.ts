// ---------- Blog (Supabase table public.blog_posts – supabase/migrations/0005_blog.sql) ----------

// The body of a post, block by block. Text in paragraphs, intros, lists, tips and warnings may use
// **bold** and [links](/services/seo).
export type BlogBlock = BlogBlockContent & {
  hint?: string; // a template's instruction, shown in the editor only
  template?: BlogTemplateId; // on the first block: the template the post uses (what Import accepts)
};

export type BlogTemplateId = 'standard' | 'query-fan-out' | 'llm-structure';

type BlogBlockContent =
  | { type: 'intro'; text: string } // the larger opening paragraph – main keyword in the first sentence
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'answer'; text: string } // the "In short" box: a summary that works on its own
  | { type: 'faqs' } // the post's FAQs appear here (without it: after the last block)
  | { type: 'tip'; text: string } // 💡 green box
  | { type: 'warning'; text: string } // ⚠️ amber box
  | { type: 'image'; src: string; alt: string; caption?: string; credit?: string }
  | { type: 'quote'; text: string }
  // Cards linking to BMU's service pages (/services/<slug>), each with one line on why it fits
  | { type: 'services'; items: { slug: string; name: string; reason: string }[] }
  | { type: 'cta'; text: string; buttonText: string; buttonLink: string };

export type BlogFaq = { question: string; answer: string };

export type BlogStatus = 'draft' | 'published';

// Where the same post also appears on another platform (src/lib/blog/syndication.ts)
export type BlogPlatform =
  | 'linkedin'
  | 'medium'
  | 'quora'
  | 'substack'
  | 'blogger'
  | 'wordpress'
  | 'other';
export type BlogSyndication = { platform: BlogPlatform; url: string };

/** A post as stored */
export type BlogPost = {
  id: string;
  slug: string; // the page address: /blog/<slug> – lowercase words joined by dashes
  status: BlogStatus;
  published_at: string | null; // in the future = scheduled
  title: string;
  excerpt: string;
  category: string | null; // one of the service groups in src/data/navigation.ts
  tags: string[];
  featured: boolean;
  author_name: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  main_keyword: string | null;
  content: BlogBlock[];
  faqs: BlogFaq[];
  // "Also published on" – absent until supabase/migrations/0007_blog_syndication.sql has been run
  syndication?: BlogSyndication[];
  read_minutes: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null; // in the Recycle bin since then (removed for good after BIN_DAYS)
};

/** What the listing and the cards need */
export type BlogPostSummary = Pick<
  BlogPost,
  | 'slug'
  | 'title'
  | 'excerpt'
  | 'category'
  | 'featured'
  | 'author_name'
  | 'cover_image_url'
  | 'read_minutes'
  | 'published_at'
>;

// ---------- Text around the blog (src/data/blog) ----------

// The listing on /blog
export type BlogListingContent = {
  heading: string;
  description: string;
  allLabel: string; // first filter chip
  featuredLabel: string; // tag on the featured card
  searchPlaceholder: string;
  sortNewest: string;
  sortOldest: string;
  results: string; // '{count} articles' – {count} is replaced
  resultsOne: string; // used when there is exactly one
  loadMore: string;
  emptyHeading: string;
  emptyText: string;
  noPostsHeading: string; // the blog has no posts yet
  noPostsText: string;
  clearFilters: string;
  readArticle: string; // link text on the featured card
};

// An article page (/blog/<slug>)
export type BlogArticleContent = {
  minRead: string; // '{count} min read'
  updated: string; // 'Updated {date}' – shown when edited a day or more after publishing
  share: {
    heading: string;
    whatsapp: string;
    linkedin: string;
    copy: string;
    copied: string;
    copyByHand: string; // shown when the browser blocks copying
  };
  alsoOn: string; // label of the links to the same post on other platforms
  inShort: string; // starts the "In short" box
  faqHeading: string;
  relatedHeading: string; // above the three other posts
  viewAll: { label: string; href: string }; // beside that heading
  ctaHeading: string;
  ctaText: string;
  cta: { label: string; href: string };
  call: string; // the call to action's Call and WhatsApp buttons
  whatsapp: string;
};
