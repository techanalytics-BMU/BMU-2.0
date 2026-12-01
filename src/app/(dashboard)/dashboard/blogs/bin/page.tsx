import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { canWriteBlog, getProfile } from '@/lib/auth/session';
import { emptyExpiredBin } from '@/lib/blog/bin';
import { createClient } from '@/lib/supabase/server';
import { DashboardBlogsBin } from '@/sections/dashboard';

export const metadata: Metadata = { title: 'Recycle Bin' };

// The blog's Recycle bin (/dashboard/blogs/bin): posts the SEO writer deleted in the last 15 days,
// newest first. Anything older is removed for good as the page opens. The SEO writer only.
export default async function BlogsBinPage() {
  const profile = (await getProfile())!;
  if (!canWriteBlog(profile.role)) redirect('/dashboard');
  const supabase = await createClient();
  await emptyExpiredBin(supabase);

  const { data } = await supabase
    .from('blog_posts')
    .select('id, slug, title, deleted_at')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });

  return <DashboardBlogsBin posts={data ?? []} />;
}
