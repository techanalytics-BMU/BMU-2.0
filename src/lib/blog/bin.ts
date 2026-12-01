import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { binCutoff } from './posts';

// The Recycle bin, on the server: posts deleted in the dashboard wait here for BIN_DAYS (15) days,
// then go for good – row and uploaded images. Cleared whenever the SEO writer opens the blog list
// or the bin (only the SEO writer may delete posts and images, so it runs with their login). The
// SEO writer can also delete a post, or the whole bin, for good straight away (src/lib/blog/manage.ts).

const BUCKET = 'blog-images';

/**
 * Deletes posts that are in the bin for good, each with its images. Only posts that really are in
 * the bin are touched. Gives back how many were deleted.
 */
export async function deleteFromBin(supabase: SupabaseClient, ids: string[]) {
  let deleted = 0;
  for (const id of ids) {
    // Every image uploaded for a post lives in posts/<post id>/ (src/lib/blog/images.ts)
    const folder = `posts/${id}`;
    const { data: files } = await supabase.storage.from(BUCKET).list(folder, { limit: 1000 });
    if (files?.length) {
      await supabase.storage.from(BUCKET).remove(files.map((file) => `${folder}/${file.name}`));
    }
    const { data, error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id)
      .not('deleted_at', 'is', null)
      .select('id');
    if (error) console.error('[blog] could not delete a post from the bin:', error.message);
    else deleted += data?.length ?? 0;
  }
  return deleted;
}

/** Removes every post that has been in the bin longer than BIN_DAYS, with its images */
export async function emptyExpiredBin(supabase: SupabaseClient) {
  const { data: expired, error } = await supabase
    .from('blog_posts')
    .select('id')
    .not('deleted_at', 'is', null)
    .lt('deleted_at', binCutoff());
  if (error || !expired?.length) return;
  await deleteFromBin(
    supabase,
    expired.map((post) => post.id as string)
  );
}
