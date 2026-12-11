import { site } from '@/data/site';
import type { BlogBlock, BlogFaq } from '@/types/blog';
import type { ImportedPost } from './template';
import { slugify, withoutContentsList } from './text';

// "Import" in the editor, for an article written as HTML (the "Query Fan Out" and "LLM Structure"
// templates): headings, paragraphs, lists, tables and the "In short" box become blocks, and the
// questions under "Frequently asked questions" become the post's FAQs. Runs in the browser. Only
// text and links are read, and scripts are ignored – the site writes the FAQ code itself.

export const looksLikeHtml = (source: string) =>
  /^\s*</.test(source) && /<(article|h1|h2|p)[\s>]/i.test(source);

const FAQ_HEADING = /^(frequently asked questions|faqs?)\b/i;
const IN_SHORT = /^\**\s*in short\s*:\s*\**\s*/i;

/** Only [instructions], nothing written yet → the instructions as a hint (null: real text) */
function hintOf(text: string) {
  const brackets = /\[[^\]]*\](?!\()/g;
  const rest = text.replace(brackets, '');
  if (rest === text || /[\p{L}\p{N}]/u.test(rest)) return null;
  return text.replace(/[[\]]/g, '').trim();
}

const squash = (text: string) => text.replace(/\s+/g, ' ').trim();

const HOST = new URL(site.url).hostname.replace(/^www\./, '').replace(/\./g, '\\.');
const OURS = new RegExp(`^https?://(www\\.)?${HOST}(?=/|$)`, 'i');

/** A link's address – pages of this site as /page; null for one that can't be used */
function address(href: string) {
  const link = OURS.test(href.trim()) ? href.trim().replace(OURS, '') || '/' : href.trim();
  return /^(\/|https?:|mailto:|tel:)/.test(link) && !/[\s[\]()]/.test(link) ? link : null;
}

const SKIP = ['script', 'style', 'noscript', 'nav', 'title', 'meta', 'link', 'hr', 'br'];

export function importHtml(source: string): ImportedPost {
  const doc = new DOMParser().parseFromString(source, 'text/html');
  const root = doc.querySelector('article') ?? doc.querySelector('main') ?? doc.body;
  const notes = new Set<string>();

  /** An element's text, with its bold and links as the editor's markers */
  const inline = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof Element)) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style') return '';
    if (tag === 'br') return ' ';
    const inside = [...node.childNodes].map(inline).join('');
    if (tag === 'a') {
      const label = squash(node.textContent ?? '');
      if (!label) return '';
      const href = address(node.getAttribute('href') ?? '');
      if (href && !/[[\]]/.test(label)) return `[${label}](${href})`;
      if (!/[[\]]/.test(label)) notes.add(`The link on “${label}” has no working address – add it again.`);
      return label;
    }
    if ((tag === 'strong' || tag === 'b') && inside.trim() && !node.querySelector('a')) {
      return `**${squash(inside)}**`;
    }
    return inside;
  };
  const textOf = (node: Node) => squash(inline(node));
  const plain = (node: Node) => squash(node.textContent ?? '');

  let title = '';
  const blocks: BlogBlock[] = [];
  const faqs: BlogFaq[] = [];
  let inFaqs = false;

  const addText = (type: 'intro' | 'h2' | 'h3' | 'paragraph' | 'quote' | 'answer', text: string) => {
    if (!text) return;
    const hint = hintOf(text);
    blocks.push(hint ? { type, text: '', hint } : { type, text });
  };

  const paragraph = (text: string) => {
    if (!text) return;
    if (inFaqs) {
      const last = faqs[faqs.length - 1];
      if (last) last.answer = squash(`${last.answer} ${text}`);
    } else if (IN_SHORT.test(text)) addText('answer', text.replace(IN_SHORT, ''));
    else addText(blocks.length ? 'paragraph' : 'intro', text);
  };

  const picture = (img: Element) => {
    blocks.push({ type: 'image', src: '', alt: img.getAttribute('alt') ?? '' });
    notes.add('Pictures aren’t imported – upload them into the empty image blocks.');
  };

  const list = (node: Element, ordered: boolean) => {
    const items = [...node.children].map(textOf).filter(Boolean);
    if (inFaqs) return paragraph(items.join('; '));
    const hints = items.map(hintOf);
    const blank = items.length > 0 && hints.every(Boolean);
    blocks.push({
      type: 'list',
      items: blank ? [] : items,
      ordered,
      ...(blank ? { hint: hints.join(' · ') } : {}),
    });
  };

  const table = (node: Element) => {
    const cell = (c: Element) => (hintOf(textOf(c)) ? '' : textOf(c));
    const rows = [...node.querySelectorAll('tr')].map((row) => [...row.children].map(cell));
    const width = Math.max(1, ...rows.map((row) => row.length));
    const fill = (row: string[]) => [...row, ...Array<string>(width - row.length).fill('')];
    const [headers, ...body] = rows.map(fill);
    if (!headers) return;
    // The template's own table, not filled in: "[Option 1] | [Detail] …"
    const blank = body.flat().every((c) => !c);
    blocks.push({
      type: 'table',
      headers,
      rows: body,
      ...(blank ? { hint: 'One option per row, one factor per column.' } : {}),
    });
  };

  const heading = (node: Element, tag: string) => {
    const text = plain(node);
    if (tag === 'h1' && !title) title = text;
    else if (tag === 'h1' || tag === 'h2') {
      // Something comes after the FAQs (the bottom line): they stay where they were written
      if (inFaqs) blocks.push({ type: 'faqs' });
      inFaqs = FAQ_HEADING.test(text);
      if (!inFaqs) addText('h2', text);
    } else if (inFaqs) faqs.push({ question: text, answer: '' });
    else addText('h3', text);
  };

  const walk = (parent: Element) => {
    for (const node of parent.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) paragraph(squash(node.textContent ?? ''));
      if (!(node instanceof Element)) continue;
      const tag = node.tagName.toLowerCase();
      if (SKIP.includes(tag)) continue;

      if (/^h[1-6]$/.test(tag)) heading(node, tag);
      else if (tag === 'ul' || tag === 'ol') list(node, tag === 'ol');
      else if (tag === 'table') table(node);
      else if (tag === 'blockquote') addText('quote', plain(node));
      else if (tag === 'img') picture(node);
      else if (tag === 'summary') faqs.push({ question: plain(node), answer: '' });
      else if (tag === 'details') {
        const before = inFaqs;
        inFaqs = true;
        walk(node);
        inFaqs = before;
      } else if (tag === 'p') {
        node.querySelectorAll('img').forEach(picture);
        paragraph(textOf(node));
      } else if (node.querySelector('h1,h2,h3,h4,h5,h6,p,ul,ol,table,blockquote,img,summary,div,section')) {
        walk(node); // a wrapper: div, section, header, figure …
      } else paragraph(textOf(node));
    }
  };
  walk(root);

  // No questions in the article itself: take them from its FAQ code
  if (!faqs.length) {
    for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const data = JSON.parse(script.textContent ?? '') as {
          mainEntity?: { name?: string; acceptedAnswer?: { text?: string } }[];
        };
        for (const item of Array.isArray(data.mainEntity) ? data.mainEntity : []) {
          if (item.name) faqs.push({ question: item.name, answer: item.acceptedAnswer?.text ?? '' });
        }
      } catch {
        // not readable – no FAQs from it
      }
    }
  }

  if (!title && !blocks.length) throw new Error('No article found');

  // The templates link the main keyword in the intro
  const intro = blocks[0]?.type === 'intro' ? blocks[0].text : '';
  const meta = (name: string) => squash(doc.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? '');
  const ownTitle = hintOf(title) ? '' : title;

  return {
    slug: slugify(ownTitle),
    title: ownTitle,
    meta_title: squash(doc.querySelector('head > title')?.textContent ?? '') || null,
    meta_description: meta('description') || null,
    main_keyword: intro.match(/\[([^\]]+)\]\(/)?.[1] ?? null,
    tags: [],
    excerpt: '',
    cover_image_url: null,
    cover_image_alt: null,
    author_name: meta('author') || null,
    content: withoutContentsList(blocks),
    faqs: faqs.filter((faq) => !hintOf(faq.question)),
    notes: [...notes, 'Add the excerpt, category and cover image – the HTML doesn’t include them.'],
  };
}
