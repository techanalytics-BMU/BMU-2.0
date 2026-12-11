'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { useConfirm } from '@/components/dashboard/DashboardDialog/useConfirm';
import DashboardIcon from '@/components/dashboard/DashboardIcon/DashboardIcon';
import menu from '@/components/dashboard/DashboardPopover/DashboardPopover.module.css';
import { blogTemplates, type BlogTemplate } from '@/data/dashboard/blogTemplates';
import { dashboardBlogEditor } from '@/data/dashboard/dashboardBlogEditor';
import { useDismiss } from '@/hooks/useDismiss';
import { deletePost, savePost, unpublishPost, type PostInput } from '@/lib/blog/manage';
import { isUntouched } from '@/lib/blog/placeholders';
import { importTemplate } from '@/lib/blog/template';
import { kindOfImport, templateOfPost, withTemplate } from '@/lib/blog/templateKind';
import { slugify } from '@/lib/blog/text';
import { formatDateTime } from '@/lib/leads/format';
import type { BlogBlock, BlogPost, BlogTemplateId } from '@/types/blog';
import BlogBlockCard, { emptyBlock, type ServiceOption } from './BlogBlockCard';
import BlogSeoPanel from './BlogSeoPanel';
import BlogTemplatePicker from './BlogTemplatePicker';
import styles from './DashboardBlogEditor.module.css';

type Props = {
  post: BlogPost;
  isNew?: boolean; // /dashboard/blogs/new – not in the database until the first change is saved
  services: ServiceOption[]; // for the service cards
  canWrite: boolean; // SEO writer – everyone else views
};

const AUTOSAVE_DELAY = 2500; // ms after the last change (drafts only)

const BLOCK_TYPES: BlogBlock['type'][] = [
  'intro',
  'h2',
  'h3',
  'paragraph',
  'list',
  'table',
  'answer',
  'tip',
  'warning',
  'image',
  'quote',
  'services',
  'faqs',
  'cta',
];

const inputOf = (post: BlogPost): PostInput => ({
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  category: post.category,
  tags: post.tags,
  featured: post.featured,
  author_name: post.author_name,
  cover_image_url: post.cover_image_url,
  cover_image_alt: post.cover_image_alt,
  meta_title: post.meta_title,
  meta_description: post.meta_description,
  main_keyword: post.main_keyword,
  content: post.content,
  faqs: post.faqs,
  syndication: post.syndication ?? [],
});

const findTemplate = (id: BlogTemplateId) => blogTemplates.find((template) => template.id === id)!;

/** 'YYYY-MM-DDTHH:mm' in the browser's time, for <input type="datetime-local"> */
const localInputValue = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

// The blog editor: the post's title, excerpt, blocks and FAQs on the left; the SEO panel on the
// right; and on top the status, save state and actions (Preview, Save draft, Publish / Schedule /
// Update, Unpublish, Delete). Drafts save themselves; published posts change only with "Update".
// Admins and managers see everything but can't change it.
export default function DashboardBlogEditor({ post: initial, isNew = false, services, canWrite }: Props) {
  const t = dashboardBlogEditor;
  const router = useRouter();
  const [post, setPost] = useState<PostInput>(() => inputOf(initial));
  const [status, setStatus] = useState(initial.status);
  const [publishedAt, setPublishedAt] = useState(initial.published_at);
  const [exists, setExists] = useState(!isNew); // a new post is saved (as a draft) on its first change
  const [dirty, setDirty] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const [slugEdited, setSlugEdited] = useState(!initial.slug.startsWith('draft-'));
  const [menuOpen, setMenuOpen] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [scheduleAt, setScheduleAt] = useState(() => localInputValue(new Date(Date.now() + 86400000)));
  // A new post starts by choosing a template – then the editor opens
  const [starting, setStarting] = useState(canWrite && isNew);
  // The template this post uses (null: not chosen yet) – Import only accepts an article of this kind
  const [template, setTemplate] = useState<BlogTemplate | null>(() =>
    isNew ? null : findTemplate(templateOfPost(initial.content))
  );
  // "Choose a template" inside the editor – opened by the Template button
  const [pickingTemplate, setPickingTemplate] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importNotes, setImportNotes] = useState<string[] | null>(null);
  const [importError, setImportError] = useState('');
  const [pending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setScheduling(false);
  }, []);
  useDismiss(menuRef, menuOpen, closeMenu);

  const isLive = status === 'published';
  const isScheduled = isLive && publishedAt !== null && new Date(publishedAt) > new Date();
  const statusLabel = !isLive ? t.status.draft : isScheduled ? t.status.scheduled : t.status.published;

  // ---------- Changing the post ----------
  const change = (changes: Partial<PostInput>) => {
    edits.current += 1;
    setPost((current) => {
      const next = { ...current, ...changes };
      // While it's a draft and the writer hasn't typed their own, the address follows the title
      if (changes.title !== undefined && !slugEdited && !isLive) next.slug = slugify(changes.title) || current.slug;
      return next;
    });
    setDirty(true);
    setSaveState('idle');
  };
  const setBlocks = (update: (blocks: BlogBlock[]) => BlogBlock[]) =>
    change({ content: update(post.content) });

  // ---------- Templates ----------
  // Never removes anything written: an empty post – or a template nobody has written in yet – is
  // replaced, anything else gets the template's blocks under it
  const replacesPost = isUntouched(post.content);
  const pickTemplate = (template: BlogTemplate) => {
    setPickingTemplate(false);
    setTemplate(template);
    if (!template.blocks.length && (!replacesPost || !post.content.length)) {
      if (post.content.length) change({}); // saves the post's new template
      return;
    }
    const written = post.faqs.filter((faq) => faq.question.trim() || faq.answer.trim());
    change({
      content: structuredClone(replacesPost ? template.blocks : [...post.content, ...template.blocks]),
      faqs: written.length
        ? written
        : Array.from({ length: template.faqs }, () => ({ question: '', answer: '' })),
    });
    setActiveBlock(null);
  };

  // ---------- Adding blocks ----------
  // The block being worked on (last one with the cursor in it) – the toolbar adds after it
  const [activeBlock, setActiveBlock] = useState<number | null>(null);
  const [focusBlock, setFocusBlock] = useState<number | null>(null);

  /** Add a block – at `at`, or after the block being worked on, or at the end */
  const addBlock = (type: BlogBlock['type'], at?: number) => {
    const index = at ?? (activeBlock !== null ? activeBlock + 1 : post.content.length);
    setBlocks((blocks) => insert(blocks, Math.min(index, blocks.length), type));
    setActiveBlock(index);
    setFocusBlock(index);
  };

  // …then bring the new block into view and put the cursor in it
  useEffect(() => {
    if (focusBlock === null) return;
    const card = document.querySelector<HTMLElement>(`[data-block-index="${focusBlock}"]`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card?.querySelector<HTMLElement>('input:not([type="checkbox"]), textarea')?.focus({ preventScroll: true });
    setFocusBlock(null);
  }, [focusBlock]);

  // ---------- Saving ----------
  // Saves run one at a time, each with the newest text and the newest "last saved" time – so an
  // autosave still on its way when Publish is clicked can't make Publish look like someone else's
  // change. `savedAt` is null until a new post's first save creates it.
  const savedAt = useRef<string | null>(isNew ? null : initial.updated_at);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const edits = useRef(0); // counts changes, so typing during a save keeps "Unsaved changes"
  const latest = useRef({ post, dirty, isLive, conflict, exists, template });
  const mounted = useRef(true);
  const autosaveTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    latest.current = { post, dirty, isLive, conflict, exists, template };
  });

  const saveNow = useCallback(
    async (publish?: { at: string | null }) => {
      const { post: current, template: chosen } = latest.current;
      const snapshot = chosen ? { ...current, content: withTemplate(current.content, chosen.id) } : current;
      const editsAtStart = edits.current;
      setSaveState('saving');
      setError('');
      const result = await savePost(initial.id, snapshot, savedAt.current, publish).catch(() => null);
      if (!result) {
        setSaveState('idle');
        setError('Something went wrong. Please try again.');
        return null;
      }
      if (!result.ok) {
        setSaveState('idle');
        setError(result.error);
        setConflict(Boolean(result.conflict));
        return null;
      }
      savedAt.current = result.updatedAt;
      if (!latest.current.exists) {
        latest.current.exists = true;
        setExists(true);
        // Now a draft: give it its real address (without reloading the editor)
        if (mounted.current) window.history.replaceState(null, '', `/dashboard/blogs/${initial.id}`);
      }
      setStatus(result.status);
      setPublishedAt(result.publishedAt);
      if (result.slug !== snapshot.slug) setPost((current) => ({ ...current, slug: result.slug }));
      const changedSince = edits.current !== editsAtStart;
      setDirty(changedSince);
      setSaveState(changedSince ? 'idle' : 'saved');
      return result;
    },
    [initial.id]
  );

  const save = useCallback(
    (publish?: { at: string | null }) => {
      window.clearTimeout(autosaveTimer.current); // this save covers any autosave still waiting
      const next = queue.current.then(() => saveNow(publish));
      queue.current = next.catch(() => null);
      return next;
    },
    [saveNow]
  );

  // Drafts save themselves a moment after the last change – a new post's first save makes it a draft
  useEffect(() => {
    if (!canWrite || !dirty || isLive || conflict) return;
    autosaveTimer.current = window.setTimeout(() => void save(), AUTOSAVE_DELAY);
    return () => window.clearTimeout(autosaveTimer.current);
  }, [canWrite, dirty, isLive, conflict, save, post]);

  // Leaving the editor inside the dashboard (back to Blogs, another page) before the autosave ran:
  // save the draft on the way out, so nothing typed is lost. Untouched new posts save nothing.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const { dirty: unsaved, isLive: live, conflict: clash } = latest.current;
      if (canWrite && unsaved && !live && !clash) void save();
    };
  }, [canWrite, save]);

  // Leaving with unsaved changes asks first
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const run = (action: () => Promise<unknown>) => {
    closeMenu();
    startTransition(async () => {
      await action();
    });
  };

  // ---------- "Are you sure?" and "Done" popups ----------
  const [confirm, confirmDialog] = useConfirm();
  const postTitle = post.title.trim() || initial.title || t.untitled;

  // Once an action has worked: a ✓ popup saying what happened (with "View on site" once it's live)
  const announce = (kind: keyof typeof t.done.messages, details?: { slug: string; publishedAt: string | null }) => {
    const text = t.done.messages[kind];
    return confirm({
      title: text.title,
      message: text.message
        .replace('{title}', postTitle)
        .replace('{date}', details?.publishedAt ? formatDateTime(details.publishedAt) : ''),
      icon: 'check',
      confirmLabel: t.done.ok,
      cancelLabel: null,
      link:
        details && (kind === 'published' || kind === 'updated')
          ? { href: `/blog/${details.slug}`, label: t.actions.viewOnSite }
          : undefined,
    });
  };

  // Publish now, schedule, or (once live) update
  const publish = (at: string | null) =>
    run(async () => {
      const wasLive = isLive;
      const result = await save({ at });
      if (!result) return;
      const scheduled = result.publishedAt !== null && new Date(result.publishedAt) > new Date();
      void announce(scheduled ? (wasLive && !at ? 'updatedScheduled' : 'scheduled') : wasLive ? 'updated' : 'published', result);
    });

  const askDelete = () => {
    closeMenu();
    let deleted = false;
    void confirm({
      title: isLive ? t.actions.deletePostTitle : t.actions.deleteDraftTitle,
      message: (isLive ? t.actions.deletePublishedConfirm : t.actions.deleteConfirm).replace('{title}', postTitle),
      icon: 'trash',
      tone: 'danger',
      confirmLabel: t.actions.deleteButton,
      busyLabel: t.actions.deleting,
      cancelLabel: t.actions.cancel,
      onConfirm: async () => {
        const result = await deletePost(initial.id);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        // No "unsaved changes" warning – and no save – on the way out
        window.clearTimeout(autosaveTimer.current);
        latest.current.dirty = false;
        setDirty(false);
        deleted = true;
      },
    }).then(async () => {
      if (!deleted) return;
      await announce('deleted');
      router.push('/dashboard/blogs');
    });
  };

  const askUnpublish = () => {
    closeMenu();
    let unpublished = false;
    void confirm({
      title: t.actions.unpublishTitle,
      message: t.actions.unpublishConfirm.replace('{title}', postTitle),
      icon: 'external',
      tone: 'warning',
      confirmLabel: t.actions.unpublishButton,
      busyLabel: t.actions.unpublishing,
      cancelLabel: t.actions.cancel,
      onConfirm: async () => {
        const result = await unpublishPost(initial.id);
        if (result.ok) {
          setStatus('draft');
          setPublishedAt(null);
          savedAt.current = result.updatedAt;
          unpublished = true;
        } else setError(result.error);
      },
    }).then(() => {
      if (unpublished) void announce('unpublished');
    });
  };

  // ---------- Import ----------
  const importFor = template ?? blogTemplates[0];
  const importTitle = t.importDialog.title.replace('{template}', importFor.name);
  const openImport = () => {
    setImportNotes(null);
    setImportError('');
    setImportOpen(true);
  };
  const runImport = () => {
    try {
      const imported = importTemplate(importText);
      const kind = kindOfImport(importText, imported.content);
      if (kind !== importFor.id) {
        const { wrongKind, unknownKind, needs } = t.importDialog;
        setImportError(
          (kind ? wrongKind.replaceAll('{other}', findTemplate(kind).name) : `${unknownKind} ${needs[importFor.id]}`).replaceAll(
            '{template}',
            importFor.name
          )
        );
        return;
      }
      const { notes, author_name, ...fields } = imported;
      // What the pasted post doesn't have (an HTML article has no excerpt, cover …) stays as it is
      const found = Object.fromEntries(
        Object.entries(fields).filter(([, value]) => (Array.isArray(value) ? value.length : value))
      ) as Partial<typeof fields>;
      change({
        ...found,
        faqs: fields.faqs,
        author_name: author_name ?? post.author_name,
        slug: isLive ? post.slug : fields.slug || post.slug,
      });
      if (fields.slug) setSlugEdited(true);
      setPickingTemplate(false);
      setImportNotes(notes);
      setImportText('');
      setImportError('');
      if (!notes.length) setImportOpen(false);
    } catch {
      setImportNotes(null);
      setImportError(t.importDialog.failed);
    }
  };

  // ---------- Layout ----------
  const importDialog = importOpen && (
    <div className={styles.overlay} onClick={(event) => event.target === event.currentTarget && setImportOpen(false)}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="import-title">
        <h2 id="import-title" className={styles.sectionTitle}>
          {importTitle}
        </h2>
        <p className={styles.hint}>
          {t.importDialog.text[importFor.id]}
          {` ${t.importDialog.replaces}`}
        </p>
        {importNotes && importNotes.length > 0 ? (
          <>
            <p className={styles.notice}>{t.importDialog.done}</p>
            <ul className={styles.notes}>
              {importNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <button type="button" className={styles.primaryButton} onClick={() => setImportOpen(false)}>
              OK
            </button>
          </>
        ) : (
          <>
            <textarea
              className={`${styles.textarea} ${styles.code}`}
              rows={14}
              value={importText}
              placeholder={t.importDialog.placeholder[importFor.id]}
              aria-label={importTitle}
              onChange={(event) => {
                setImportText(event.target.value);
                setImportError('');
              }}
            />
            {importError && (
              <p className={styles.error} role="alert">
                {importError}
              </p>
            )}
            <div className={styles.rowButtons}>
              <button type="button" className={styles.ghostButton} onClick={() => setImportOpen(false)}>
                {t.importDialog.cancel}
              </button>
              <button type="button" className={styles.primaryButton} disabled={!importText.trim()} onClick={runImport}>
                {t.importDialog.import}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  // A new post: the template comes first, the editor after it
  if (starting) {
    return (
      <div className={styles.editor}>
        <header className={styles.topbar}>
          <Link href="/dashboard/blogs" className={styles.back}>
            <DashboardIcon name="arrowLeft" size={16} />
            {t.back}
          </Link>
        </header>
        <div className={styles.start}>
          <BlogTemplatePicker
            adding={false}
            onPick={(picked) => {
              pickTemplate(picked);
              setStarting(false);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.editor}>
      <header className={styles.topbar}>
        <Link href="/dashboard/blogs" className={styles.back}>
          <DashboardIcon name="arrowLeft" size={16} />
          {t.back}
        </Link>
        <span className={styles.status} data-status={!isLive ? 'draft' : isScheduled ? 'scheduled' : 'published'}>
          {statusLabel}
        </span>
        <span className={styles.saveState} aria-live="polite">
          {saveState === 'saving' ? t.saving : dirty ? t.unsaved : saveState === 'saved' ? t.saved : ''}
        </span>

        <div className={styles.topActions}>
          {canWrite && !isLive && (
            <button
              type="button"
              className={styles.ghostButton}
              aria-pressed={pickingTemplate}
              onClick={() => {
                if (!pickingTemplate) window.scrollTo({ top: 0, behavior: 'smooth' });
                setPickingTemplate((open) => !open);
              }}
            >
              {t.actions.template}
            </button>
          )}
          {canWrite && (
            <button
              type="button"
              className={styles.ghostButton}
              onClick={openImport}
            >
              {t.actions.import}
            </button>
          )}
          {exists && (
            <a href={`/dashboard/blogs/${initial.id}/preview`} target="_blank" rel="noopener noreferrer" className={styles.ghostButton}>
              {t.actions.preview}
            </a>
          )}
          {isLive && !isScheduled && (
            <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className={styles.ghostButton}>
              {t.actions.viewOnSite}
            </a>
          )}

          {canWrite && (
            <>
              {!isLive && (
                <>
                  {exists && (
                    <button
                      type="button"
                      className={`${styles.ghostButton} ${styles.danger}`}
                      disabled={pending}
                      onClick={askDelete}
                    >
                      {t.actions.deleteDraft}
                    </button>
                  )}
                  <button type="button" className={styles.ghostButton} disabled={pending || !dirty} onClick={() => run(() => save())}>
                    {t.actions.saveDraft}
                  </button>
                </>
              )}
              <div ref={menuRef} className={`${menu.anchor} ${styles.publishGroup}`}>
                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={pending || conflict}
                  onClick={() => (isLive ? publish(null) : setMenuOpen((open) => !open))}
                >
                  {isLive ? t.actions.update : t.actions.publish}
                </button>
                <button
                  type="button"
                  className={styles.primaryCaret}
                  aria-label="More actions"
                  aria-expanded={menuOpen}
                  disabled={pending}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <DashboardIcon name="chevronDown" size={14} />
                </button>

                {menuOpen && (
                  <div className={`${menu.panel} ${styles.publishMenu}`}>
                    {scheduling ? (
                      <div className={styles.schedule}>
                        <label className={styles.label} htmlFor="schedule-at">
                          {t.actions.scheduleAt}
                        </label>
                        <input
                          id="schedule-at"
                          type="datetime-local"
                          className={styles.input}
                          value={scheduleAt}
                          min={localInputValue(new Date())}
                          onChange={(event) => setScheduleAt(event.target.value)}
                        />
                        <button
                          type="button"
                          className={styles.primaryButton}
                          disabled={!scheduleAt}
                          onClick={() => publish(new Date(scheduleAt).toISOString())}
                        >
                          {t.actions.scheduleConfirm}
                        </button>
                      </div>
                    ) : (
                      <>
                        {!isLive && (
                          <button type="button" className={menu.item} onClick={() => publish(null)}>
                            {t.actions.publishNow}
                          </button>
                        )}
                        <button type="button" className={menu.item} onClick={() => setScheduling(true)}>
                          {t.actions.schedule}
                        </button>
                        {isLive && (
                          <button
                            type="button"
                            className={menu.item}
                            onClick={askUnpublish}
                          >
                            {t.actions.unpublish}
                          </button>
                        )}
                        {exists && (
                          <>
                            <div className={menu.divider} />
                            <button
                              type="button"
                              className={`${menu.item} ${styles.danger}`}
                              onClick={askDelete}
                            >
                              {t.actions.delete}
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Block toolbar – always in view, so adding a block never needs scrolling */}
        {canWrite && (
          <div className={styles.blockBar} role="toolbar" aria-label={t.blocks.add}>
            <span className={styles.blockBarLabel} title={t.blocks.toolbarHint}>
              ＋ {t.blocks.toolbar}
            </span>
            {BLOCK_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={styles.blockBarButton}
                title={`${t.blocks.names[type]} – ${t.blocks.toolbarHint.toLowerCase()}`}
                onClick={() => addBlock(type)}
              >
                {t.blocks.short[type]}
              </button>
            ))}
          </div>
        )}
      </header>

      {!canWrite && <p className={styles.notice}>{t.viewOnly}</p>}
      {error && (
        <p className={styles.alert} role="alert">
          {error}
          {conflict && (
            <button type="button" className={styles.smallButton} onClick={() => router.refresh()}>
              {t.actions.reload}
            </button>
          )}
        </p>
      )}

      {/* Everything inside is read-only for people who can't write */}
      <fieldset className={styles.layout} disabled={!canWrite}>
        <div className={styles.main}>
          <textarea
            className={styles.titleInput}
            value={post.title}
            rows={1}
            placeholder={t.fields.title}
            aria-label={t.fields.title}
            onChange={(event) => change({ title: event.target.value.replace(/\n/g, ' ') })}
            style={{ fieldSizing: 'content' } as React.CSSProperties}
          />
          <textarea
            className={styles.excerptInput}
            value={post.excerpt}
            rows={2}
            placeholder={t.fields.excerpt}
            aria-label={t.fields.excerpt}
            onChange={(event) => change({ excerpt: event.target.value })}
            style={{ fieldSizing: 'content' } as React.CSSProperties}
          />

          {canWrite && !isLive && pickingTemplate && (
            <BlogTemplatePicker adding={!replacesPost} onPick={pickTemplate} />
          )}

          <div className={styles.blocks}>
            {post.content.length === 0 && <p className={styles.muted}>{t.blocks.empty}</p>}
            <BlockInserter at={0} onInsert={addBlock} />
            {post.content.map((block, i) => (
              <div
                key={i}
                data-block-index={i}
                data-active={activeBlock === i}
                className={styles.blockSlot}
                onFocus={() => setActiveBlock(i)}
              >
                <BlogBlockCard
                  block={block}
                  postId={initial.id}
                  services={services}
                  isFirst={i === 0}
                  isLast={i === post.content.length - 1}
                  onChange={(next) => setBlocks((blocks) => blocks.map((b, k) => (k === i ? next : b)))}
                  onMove={(by) => {
                    setBlocks((blocks) => move(blocks, i, i + by));
                    setActiveBlock(i + by);
                  }}
                  onDuplicate={() => setBlocks((blocks) => [...blocks.slice(0, i + 1), structuredClone(block), ...blocks.slice(i + 1)])}
                  onRemove={() => {
                    setBlocks((blocks) => blocks.filter((_, k) => k !== i));
                    setActiveBlock(null);
                  }}
                />
                <BlockInserter at={i + 1} onInsert={addBlock} />
              </div>
            ))}
          </div>

          {/* FAQs */}
          <section className={styles.faqs}>
            <h2 className={styles.sectionTitle}>{t.fields.faqs}</h2>
            <p className={styles.hint}>{t.fields.faqsHint}</p>
            {post.faqs.map((faq, i) => (
              <div key={i} className={styles.faq}>
                <input
                  className={styles.input}
                  value={faq.question}
                  placeholder={t.fields.question}
                  aria-label={`${t.fields.question} ${i + 1}`}
                  onChange={(event) =>
                    change({ faqs: post.faqs.map((f, k) => (k === i ? { ...f, question: event.target.value } : f)) })
                  }
                />
                <textarea
                  className={styles.textarea}
                  rows={2}
                  value={faq.answer}
                  placeholder={t.fields.answer}
                  aria-label={`${t.fields.answer} ${i + 1}`}
                  onChange={(event) =>
                    change({ faqs: post.faqs.map((f, k) => (k === i ? { ...f, answer: event.target.value } : f)) })
                  }
                  style={{ fieldSizing: 'content' } as React.CSSProperties}
                />
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={t.blocks.remove}
                  onClick={() => change({ faqs: post.faqs.filter((_, k) => k !== i) })}
                >
                  <DashboardIcon name="close" size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className={styles.smallButton}
              onClick={() => change({ faqs: [...post.faqs, { question: '', answer: '' }] })}
            >
              + {t.fields.addFaq}
            </button>
          </section>
        </div>

        <BlogSeoPanel
          postId={initial.id}
          post={post}
          slugLocked={isLive}
          publishedAt={publishedAt}
          onChange={change}
          onSlugEdited={() => setSlugEdited(true)}
        />
      </fieldset>

      {importDialog}
      {confirmDialog}
    </div>
  );
}

function insert(blocks: BlogBlock[], at: number, type: BlogBlock['type']) {
  return [...blocks.slice(0, at), emptyBlock(type), ...blocks.slice(at)];
}

function move(blocks: BlogBlock[], from: number, to: number) {
  if (to < 0 || to >= blocks.length) return blocks;
  const next = [...blocks];
  const [block] = next.splice(from, 1);
  next.splice(to, 0, block);
  return next;
}

const INSERT_MENU_HEIGHT = 280; // px – the two-column list of block types

// "＋" between blocks: opens the list of block types – in two columns, and upwards near the
// bottom of the screen, so it always fits without scrolling
function BlockInserter({ at, onInsert }: { at: number; onInsert: (type: BlogBlock['type'], at: number) => void }) {
  const t = dashboardBlogEditor.blocks;
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [upwards, setUpwards] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const toggle = () => {
    const box = ref.current?.getBoundingClientRect();
    if (box) setUpwards(window.innerHeight - box.bottom < INSERT_MENU_HEIGHT && box.top > INSERT_MENU_HEIGHT);
    setOpen((value) => !value);
  };

  return (
    <div ref={ref} className={`${menu.anchor} ${styles.inserter}`}>
      <button type="button" className={styles.insertButton} aria-expanded={open} onClick={toggle}>
        ＋ {t.add}
      </button>
      {open && (
        <div className={`${menu.panel} ${menu.panelLeft} ${styles.blockMenu} ${upwards ? styles.blockMenuUp : ''}`}>
          {BLOCK_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={menu.item}
              onClick={() => {
                onInsert(type, at);
                setOpen(false);
              }}
            >
              {t.names[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
