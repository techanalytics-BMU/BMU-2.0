import { blogTemplates } from '@/data/dashboard/blogTemplates';
import type { BlogBlock, BlogFaq } from '@/types/blog';
import { blockText } from './text';

// Template parts nobody has written yet: empty blocks with a hint, and the [bracketed
// instructions] of the HTML templates. Neither may reach the website.

// How the instructions in the "Query Fan Out" and "LLM Structure" HTML templates start. Only these
// count – other [brackets] a writer uses are left alone, and so is a real [link](…).
const INSTRUCTIONS = [
  'angle-led title',
  'direct answer',
  '(main|secondary|closing) keyword',
  'keyword(?=\\])',
  '(state the )?unique point of view',
  'state the unique',
  '(takeaway|item|step|mistake|factor|option|situation) \\d',
  '(option|detail|comparison\\.?)(?=\\])',
  'what (is|do i need for) (\\.\\.\\.|…)',
  'how much does (\\.\\.\\.|…)',
  'which option is best for (\\.\\.\\.|…)',
  'how do i choose a trustworthy (\\.\\.\\.|…)',
  'the bottom line(?=\\])',
  'supporting details',
  'ranges, factors',
  'related (service|blog)',
  'brand service page',
  '(internal|blog) page url',
  'summarise the five',
  'engagement question',
  'faq question',
  'short answer',
  'reader type',
  '40[-–]60 word',
  'anchor text',
  'one-line fix',
  'checklist, process',
  'call to action step',
  'recap in 2',
];
const INSTRUCTION = new RegExp(`\\[(?:${INSTRUCTIONS.join('|')})[^\\]]*\\](?!\\()`, 'i');

/** The first [instruction] still in a text, if any */
const instructionIn = (text: string) => text.match(INSTRUCTION)?.[0] ?? null;

/** Nothing written in the block yet */
function isBlank(block: BlogBlock) {
  if (block.type === 'faqs') return false;
  if (block.type === 'table') return block.rows.flat().every((cell) => !cell.trim());
  return !blockText(block).trim();
}

/** How many of the template's blocks are still empty */
export const blankParts = (blocks: BlogBlock[]) =>
  blocks.filter((block) => block.hint && isBlank(block)).length;

/** The first [instruction] left anywhere in the post */
export function leftoverInstruction(post: {
  title: string;
  excerpt: string;
  content: BlogBlock[];
  faqs: BlogFaq[];
}) {
  const texts = [
    post.title,
    post.excerpt,
    ...post.content.map(blockText),
    ...post.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ];
  return texts.map(instructionIn).find(Boolean) ?? null;
}

/** The post is exactly as one of the templates laid it out, so another can safely replace it */
export function isUntouched(blocks: BlogBlock[]) {
  const text = (block: BlogBlock) => blockText(block).trim();
  return blogTemplates.some(
    (template) =>
      template.blocks.length === blocks.length &&
      template.blocks.every((block, i) => block.type === blocks[i].type && text(block) === text(blocks[i]))
  );
}
