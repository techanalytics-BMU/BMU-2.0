import { blogTemplates } from '@/data/dashboard/blogTemplates';
import type { BlogBlock, BlogTemplateId } from '@/types/blog';
import { looksLikeHtml } from './importHtml';

// Which template a post uses, and which one a pasted article follows – Import in the editor only
// accepts an article of the post's own template.

// The LLM Structure template's ready-made headings
const LLM_HEADINGS = [
  /look at first/i,
  /options compare/i,
  /option suits/i,
  /mistakes .*avoid/i,
  /choosing a trustworthy provider/i,
  /steps to get started/i,
];

/** The template an HTML article follows; null when it's like neither */
function kindOfArticle(blocks: BlogBlock[]): BlogTemplateId | null {
  const headings = blocks.flatMap((block) => (block.type === 'h2' ? [block.text || block.hint || ''] : []));

  // LLM Structure: the "In short" box, its own headings, and FAQs placed before the bottom line
  const score =
    (blocks.some((block) => block.type === 'answer') ? 2 : 0) +
    (blocks.some((block) => block.type === 'faqs') ? 1 : 0) +
    LLM_HEADINGS.filter((heading) => headings.some((text) => heading.test(text))).length;
  if (score >= 2) return 'llm-structure';

  // Query Fan Out: "Below we answer five questions", with questions as the headings
  const says = blocks.some((block) => 'text' in block && /\bfive questions\b/i.test(block.text));
  const questions = headings.filter((text) => text.trim().endsWith('?')).length;
  return says || questions >= 3 ? 'query-fan-out' : null;
}

/** The template a pasted post follows */
export const kindOfImport = (source: string, blocks: BlogBlock[]) =>
  looksLikeHtml(source) ? kindOfArticle(blocks) : 'standard';

/** The template a saved post uses. Posts from before this was remembered: from what's in them. */
export function templateOfPost(blocks: BlogBlock[]): BlogTemplateId {
  const saved = blocks.find((block) => block.template)?.template;
  if (saved) return saved;
  const hints = new Set(blocks.map((block) => block.hint).filter(Boolean));
  const byHints = blogTemplates
    .map(({ id, blocks: own }) => ({ id, count: own.filter(({ hint }) => hint && hints.has(hint)).length }))
    .sort((a, b) => b.count - a.count)[0];
  if (byHints.count) return byHints.id;
  return kindOfArticle(blocks) === 'llm-structure' ? 'llm-structure' : 'standard';
}

/** The blocks to save, with the post's template noted on the first one */
export const withTemplate = (blocks: BlogBlock[], template: BlogTemplateId): BlogBlock[] =>
  blocks.map((block, i) => ({ ...block, template: i === 0 ? template : undefined }));
