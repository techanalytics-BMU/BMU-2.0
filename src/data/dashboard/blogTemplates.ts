import type { BlogBlock, BlogTemplateId } from '@/types/blog';

// The templates the SEO writer chooses from in the blog editor. A template lays out a post's
// blocks; `hint` is the instruction shown in grey on the block (never on the website). Blocks whose
// text is filled in here are ready to publish as they are; the empty ones must be written or
// removed before the post can go live (src/lib/blog/seo.ts).

export type BlogTemplate = {
  id: BlogTemplateId;
  name: string;
  description: string;
  blocks: BlogBlock[]; // empty = start with a blank post
  faqs: number; // empty FAQ rows to start with
};

const blogLink: BlogBlock = { type: 'paragraph', text: 'More guides on our [blog](/blog).' };

export const blogTemplates: BlogTemplate[] = [
  {
    id: 'standard',
    name: 'Standard',
    description: 'A blank post – add the blocks you want, in any order.',
    blocks: [],
    faqs: 0,
  },
  {
    id: 'query-fan-out',
    name: 'Query Fan Out',
    description: 'One topic split into five questions people search for, then a single answer.',
    blocks: [
      {
        type: 'intro',
        text: '',
        hint: 'Direct answer in 1–2 sentences. Then: “If you are searching for (main keyword, linked to its service page), this guide takes one specific angle: (your unique point of view). Below we answer five questions.” One link only.',
      },
      { type: 'h2', text: 'Key takeaways' },
      { type: 'list', items: [], hint: 'Three takeaways, one per line.' },
      { type: 'h2', text: '', hint: 'Question 1, what it is or means: “What is …?”' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Direct answer first. Then supporting details, an example, and a secondary keyword linked to a page on this site.',
      },
      { type: 'h2', text: '', hint: 'Question 2, cost or price: “How much does … cost?”' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Direct answer first. Then ranges and factors (add a List or Table block if it helps).',
      },
      { type: 'h2', text: '', hint: 'Question 3, requirements or process: “What do I need for …?”' },
      { type: 'paragraph', text: '', hint: 'Direct answer first.' },
      { type: 'list', items: [], hint: 'What’s needed, one item per line.' },
      { type: 'h2', text: '', hint: 'Question 4, options or comparison: “Which option is best for …?”' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Direct answer first. Then the comparison, with a keyword linked to a related service page.',
      },
      {
        type: 'h2',
        text: '',
        hint: 'Question 5, trust or how to choose: “How do I choose a trustworthy …?”',
      },
      {
        type: 'paragraph',
        text: '',
        hint: 'Direct answer first. End with “Read our (related blog title, linked).”',
      },
      { type: 'h2', text: 'The bottom line' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Summarise the five answers, give one clear recommendation and a call to action. Finish with the closing keyword and a question to the reader.',
      },
      blogLink,
    ],
    faqs: 3,
  },
  {
    id: 'llm-structure',
    name: 'LLM Structure',
    description: 'Short, quotable answers and a comparison table, for AI tools like ChatGPT to cite.',
    blocks: [
      {
        type: 'intro',
        text: '',
        hint: 'Direct answer in one sentence. Then: “This guide is for (type of reader) looking for (main keyword, linked to its service page), and it takes one angle: (your unique point of view).” One link only.',
      },
      {
        type: 'answer',
        text: '',
        hint: 'A 40–60 word summary that works on its own. “In short:” is added for you.',
      },
      { type: 'h2', text: 'Key takeaways' },
      { type: 'list', items: [], hint: 'Three takeaways, one per line.' },
      { type: 'h2', text: 'What should you look at first?' },
      { type: 'paragraph', text: '', hint: 'Direct answer: the 3–4 factors that matter for this decision.' },
      { type: 'h2', text: 'How do the options compare?' },
      { type: 'paragraph', text: '', hint: 'Direct answer in one sentence.' },
      {
        type: 'table',
        headers: ['Option', '', '', ''],
        rows: [
          ['', '', '', ''],
          ['', '', '', ''],
          ['', '', '', ''],
        ],
        hint: 'One option per row, one factor per column.',
      },
      { type: 'paragraph', text: '', hint: 'Secondary keyword, with a link to a related service page.' },
      { type: 'h2', text: 'Which option suits which person?' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Direct answer. Then: “If you need (situation 1), choose (option). If you need (situation 2), choose (option).”',
      },
      { type: 'h2', text: 'What mistakes should you avoid?' },
      { type: 'paragraph', text: '', hint: 'Direct answer in one sentence.' },
      { type: 'list', items: [], hint: 'Three mistakes, one per line: “Mistake - one-line fix”.' },
      { type: 'h2', text: 'How can you check you are choosing a trustworthy provider?' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Direct answer. Then a checklist, process or proof the brand actually publishes. End with “Related reading: (related blog title, linked).”',
      },
      { type: 'h2', text: 'What are the steps to get started?' },
      {
        type: 'list',
        items: [],
        ordered: true,
        hint: 'One step per line. Make the last one the call to action.',
      },
      { type: 'faqs' },
      { type: 'h2', text: 'The bottom line' },
      {
        type: 'paragraph',
        text: '',
        hint: 'Recap in two sentences with one clear recommendation. Finish with the closing keyword and a question to the reader.',
      },
      blogLink,
    ],
    faqs: 3,
  },
];
