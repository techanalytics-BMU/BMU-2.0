import type { BlogPlatform, BlogSyndication } from '@/types/blog';

// Where a post also appears on other platforms ("Also published on" in the editor, "Also on" under
// the article). Used by the editor, the server's save, the article page and its structured data.

export const PLATFORMS: { id: BlogPlatform; label: string; hosts: string[] }[] = [
  { id: 'linkedin', label: 'LinkedIn', hosts: ['linkedin.com'] },
  { id: 'medium', label: 'Medium', hosts: ['medium.com'] },
  { id: 'quora', label: 'Quora', hosts: ['quora.com'] },
  { id: 'substack', label: 'Substack', hosts: ['substack.com'] },
  { id: 'blogger', label: 'Blogger', hosts: ['blogger.com', 'blogspot.com'] },
  // Blogs hosted on WordPress.com; a self-hosted WordPress site on its own domain goes under Other
  { id: 'wordpress', label: 'WordPress', hosts: ['wordpress.com'] },
  { id: 'other', label: 'Other', hosts: [] },
];

export const MAX_LINKS = 12;

export const platformLabel = (id: BlogPlatform) =>
  PLATFORMS.find((platform) => platform.id === id)?.label ?? 'Other';

const isPlatform = (value: unknown): value is BlogPlatform =>
  PLATFORMS.some((platform) => platform.id === value);

/** Why a link can't be used, or null when it's fine */
export function linkProblem({ platform, url }: BlogSyndication): string | null {
  let address: URL;
  try {
    address = new URL(url.trim());
  } catch {
    return 'Paste the full link, starting with https://';
  }
  if (address.protocol !== 'https:') return 'Paste the full link, starting with https://';

  const host = address.hostname.toLowerCase();
  if (host === 'bmumarketing.in' || host.endsWith('.bmumarketing.in')) {
    return 'This is our own site – add where the post appears on another platform.';
  }
  // A link copied while editing the post there opens only for the author
  const path = address.pathname;
  if (
    /\/edit(\/|$)/.test(path) ||
    path.startsWith('/new-story') ||
    // WordPress: the admin area, and the WordPress.com editor (wordpress.com/post/<site>/<id>)
    /(^|\/)wp-admin(\/|$)/.test(path) ||
    (host === 'wordpress.com' && path.startsWith('/post/'))
  ) {
    return 'This is an editing link – copy the post’s public link instead.';
  }
  const known = PLATFORMS.find((item) => item.id === platform);
  if (!known || known.id === 'other') return null;

  const matches =
    known.hosts.some((name) => host === name || host.endsWith(`.${name}`)) ||
    // Blogger blogs also live on country addresses, e.g. name.blogspot.in
    (known.id === 'blogger' && /(^|\.)blogspot\.[a-z.]+$/.test(host));
  return matches ? null : `This doesn't look like a ${known.label} link (${known.hosts.join(' or ')}).`;
}

/** What's stored: known platforms, trimmed addresses, no blanks or repeats, at most MAX_LINKS */
export function cleanLinks(value: unknown): BlogSyndication[] {
  const seen = new Set<string>();
  return (Array.isArray(value) ? value : [])
    .map((item) => {
      const link = (item ?? {}) as Record<string, unknown>;
      return {
        platform: isPlatform(link.platform) ? link.platform : 'other',
        url: typeof link.url === 'string' ? link.url.trim().slice(0, 500) : '',
      } as BlogSyndication;
    })
    .filter((link) => {
      if (!link.url || seen.has(link.url)) return false;
      seen.add(link.url);
      return true;
    })
    .slice(0, MAX_LINKS);
}

/** The links a reader (or Google) may follow: the valid ones */
export const validLinks = (links: BlogSyndication[] | undefined) =>
  (links ?? []).filter((link) => linkProblem(link) === null);
