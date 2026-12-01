-- 0006 · Blog recycle bin
-- "Delete" in the dashboard now moves a post to the Recycle bin instead of deleting it for good.
-- It stays there for 15 days: the SEO writer can restore it (as a draft) and carry on working on
-- it. After 15 days it's removed for good – the dashboard clears expired posts (and their images)
-- whenever the SEO writer opens the blog list or the Recycle bin.
-- Needs 0005_blog.sql first. Run this whole file once in Supabase → SQL Editor.

-- ---------- When (and by whom) a post was moved to the bin ----------
alter table public.blog_posts
  add column deleted_at timestamptz, -- null = not in the bin
  add column deleted_by uuid references public.profiles (id) on delete set null;

create index blog_posts_deleted_at_idx on public.blog_posts (deleted_at);

-- ---------- The website never shows a post that's in the bin ----------
drop policy "Anyone reads published posts" on public.blog_posts;
create policy "Anyone reads published posts"
  on public.blog_posts for select
  to anon, authenticated
  using (status = 'published' and published_at <= now() and deleted_at is null);

-- ---------- The bin records who moved the post there ----------
create function public.blog_posts_track_bin()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.deleted_at is distinct from old.deleted_at then
    new.deleted_by := case when new.deleted_at is null then null else (select auth.uid()) end;
  end if;
  return new;
end;
$$;

create trigger blog_posts_track_bin
  before update on public.blog_posts
  for each row execute function public.blog_posts_track_bin();
