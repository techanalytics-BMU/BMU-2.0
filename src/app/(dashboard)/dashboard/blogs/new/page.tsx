import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { services } from '@/data/pseo/services';
import { canWriteBlog, getProfile } from '@/lib/auth/session';
import { DashboardBlogEditor } from '@/sections/dashboard';
import type { BlogPost } from '@/types/blog';

export const metadata: Metadata = { title: 'New Post' };

// "New post" (/dashboard/blogs/new): an empty editor that is NOT saved yet. The post becomes a
// draft only once the SEO writer types, uploads or imports something – leaving untouched saves
// nothing. Its id is made here so images uploaded before the first save land in its folder.
export default async function NewBlogPostPage() {
  const profile = (await getProfile())!;
  if (!canWriteBlog(profile.role)) redirect('/dashboard');

  const now = new Date().toISOString();
  const post: BlogPost = {
    id: crypto.randomUUID(),
    slug: `draft-${Date.now().toString(36)}`, // follows the title until the writer sets their own
    status: 'draft',
    published_at: null,
    title: '',
    excerpt: '',
    category: null,
    tags: [],
    featured: false,
    author_name: 'BMU Team',
    cover_image_url: null,
    cover_image_alt: null,
    meta_title: null,
    meta_description: null,
    main_keyword: null,
    content: [],
    faqs: [],
    read_minutes: 1,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  };

  // Only names and addresses go to the browser – not the whole services file
  const serviceOptions = Object.values(services)
    .map((service) => ({ slug: service.slug, name: service.title }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return <DashboardBlogEditor post={post} isNew services={serviceOptions} canWrite />;
}
