import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { canWriteBlog, getProfile } from '@/lib/auth/session';
import { emptyExpiredBin } from '@/lib/blog/bin';
import { createClient } from '@/lib/supabase/server';
import { DashboardBlogs } from '@/sections/dashboard';

export const metadata: Metadata = { title: 'Blogs' };

// The blog in the dashboard (/dashboard/blogs): the SEO writer's alone – admins and managers are
// sent back to their dashboard. Signed-in, so the database shows drafts and scheduled posts too.
// Posts in the Recycle bin are listed on /dashboard/blogs/bin instead.
export default async function BlogsPage() {
  const profile = (await getProfile())!;
  if (!canWriteBlog(profile.role)) redirect('/dashboard');
  const supabase = await createClient();
  await emptyExpiredBin(supabase);

  const [{ data }, { count: binCount }] = await Promise.all([
    supabase
      .from('blog_posts')
      .select('id, slug, title, status, published_at, updated_at, author_name')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false }),
    supabase.from('blog_posts').select('id', { count: 'exact', head: true }).not('deleted_at', 'is', null),
  ]);

  return <DashboardBlogs posts={data ?? []} binCount={binCount ?? 0} canWrite={canWriteBlog(profile.role)} />;
}
