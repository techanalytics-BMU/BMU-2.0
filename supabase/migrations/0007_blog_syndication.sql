-- 0007 · Blog "Also published on" links
-- Where the same post also appears on other platforms (LinkedIn, Medium, Quora, Substack, Blogger…).
-- The SEO writer adds them in the editor's SEO panel; the article shows them under the share buttons
-- as "Also on", and its structured data lists them, tying those copies to the original post.
-- Each entry: { "platform": "medium", "url": "https://medium.com/…" } – checked by the website
-- (src/lib/blog/syndication.ts) before it's saved.
-- Needs 0005_blog.sql first. Run this whole file once in Supabase → SQL Editor.

alter table public.blog_posts
  add column syndication jsonb not null default '[]' check (jsonb_typeof(syndication) = 'array');

comment on column public.blog_posts.syndication is
  'Where the same post also appears: [{ platform, url }] – shown as "Also on" under the article.';