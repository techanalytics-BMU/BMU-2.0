import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { services } from '@/data/pseo/services';
import { canWriteBlog, getProfile } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { DashboardBlogEditor } from '@/sections/dashboard';
import type { BlogPost } from '@/types/blog';

export const metadata: Metadata = { title: 'Edit Post' };

type Props = { params: Promise<{ id: string }> };

// The blog editor (/dashboard/blogs/<post id>) – the SEO writer only
export default async function BlogEditorPage({ params }: Props) {
  const { id } = await params;
  const profile = (await getProfile())!;
  if (!canWriteBlog(profile.role)) redirect('/dashboard');
  const supabase = await createClient();
  const { data } = await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  if (data.deleted_at) redirect('/dashboard/blogs/bin'); // restore it there first

  // Only names and addresses go to the browser – not the whole services file
  const serviceOptions = Object.values(services)
    .map((service) => ({ slug: service.slug, name: service.title }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <DashboardBlogEditor
      post={data as BlogPost}
      services={serviceOptions}
      canWrite={canWriteBlog(profile.role)}
    />
  );
}
