import type { BlogArticleContent } from '@/types/blog';

// Text around every article page (/blog/<slug>)
export const blogArticle: BlogArticleContent = {
  minRead: '{count} min read',
  updated: 'Updated {date}',
  share: {
    heading: 'Share',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    copy: 'Copy link',
    copied: 'Link copied',
    copyByHand: 'Press Ctrl+C (⌘C on a Mac) to copy the link',
  },
  alsoOn: 'Also on',
  inShort: 'In short:',
  faqHeading: 'Frequently asked questions',
  relatedHeading: 'More from the blog',
  viewAll: { label: 'View all posts', href: '/blog' },
  ctaHeading: 'Want this working for your brand?',
  ctaText: 'Tell us where you want to grow – we reply within one working day.',
  cta: { label: 'Let’s talk growth', href: '/contact' },
  call: 'Call us',
  whatsapp: 'WhatsApp',
};
