import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button/Button';
import { blogArticle } from '@/data/blog/blogArticle';
import { site } from '@/data/site';
import { formatDate, relatedPosts, visualOf } from '@/lib/blog/posts';
import { platformLabel, validLinks } from '@/lib/blog/syndication';
import { slugify, withoutContentsList } from '@/lib/blog/text';
import type { BlogBlock, BlogFaq, BlogPost, BlogPostSummary } from '@/types/blog';
import BlogCard from '../BlogCard/BlogCard';
import styles from './BlogArticle.module.css';
import BlogReadingProgress from './BlogReadingProgress';
import BlogShare from './BlogShare';
import BlogText from './BlogText';

/** An id for every H2 (for links that jump to a section), unique within the post */
function headingIds(blocks: BlogBlock[]) {
  const used = new Map<string, number>();
  return blocks.map((block) => {
    if (block.type !== 'h2') return undefined;
    const base = slugify(block.text) || 'section';
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    return seen ? `${base}-${seen + 1}` : base;
  });
}

function Block({ block, id }: { block: BlogBlock; id?: string }) {
  switch (block.type) {
    case 'intro':
      return (
        <p className={styles.intro}>
          <BlogText text={block.text} />
        </p>
      );
    case 'h2':
      return (
        <h2 id={id} className={styles.h2}>
          {block.text}
        </h2>
      );
    case 'h3':
      return <h3 className={styles.h3}>{block.text}</h3>;
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <List className={block.ordered ? styles.orderedList : styles.list}>
          {block.items.map((item, i) => (
            <li key={i}>
              <BlogText text={item} />
            </li>
          ))}
        </List>
      );
    }
    case 'table':
      return (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {block.headers.map((header, i) => (
                  <th key={i} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      <BlogText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'tip':
    case 'warning':
      return (
        <aside className={styles.callout} data-kind={block.type}>
          <span className={styles.calloutIcon} aria-hidden="true">
            {block.type === 'tip' ? '💡' : '⚠️'}
          </span>
          <p>
            <BlogText text={block.text} />
          </p>
        </aside>
      );
    case 'answer':
      return (
        <aside className={styles.answer}>
          <p>
            <strong>{blogArticle.inShort}</strong> <BlogText text={block.text} />
          </p>
        </aside>
      );
    case 'faqs':
      return null; // placed by the article itself
    case 'quote':
      return <blockquote className={styles.quote}>{block.text}</blockquote>;
    case 'image':
      if (!block.src) return null; // no picture chosen yet
      return (
        <figure className={styles.figure}>
          <Image
            src={block.src}
            alt={block.alt}
            width={1360}
            height={860}
            sizes="(max-width: 760px) 100vw, 720px"
            className={styles.image}
          />
          {(block.caption || block.credit) && (
            <figcaption className={styles.caption}>
              {block.caption}
              {block.caption && block.credit && ' · '}
              {block.credit && <span className={styles.credit}>{block.credit}</span>}
            </figcaption>
          )}
        </figure>
      );
    case 'services':
      return (
        <div className={styles.services}>
          {block.items.map((item) => (
            <Link key={item.slug} href={`/services/${item.slug}`} className={styles.service}>
              <span className={styles.serviceName}>{item.name}</span>
              <span className={styles.serviceReason}>{item.reason}</span>
              <span className={styles.serviceLink} aria-hidden="true">
                View service →
              </span>
            </Link>
          ))}
        </div>
      );
    case 'cta':
      return (
        <aside className={styles.inlineCta}>
          <p className={styles.inlineCtaText}>{block.text}</p>
          <Button href={block.buttonLink}>{block.buttonText}</Button>
        </aside>
      );
    default:
      return (
        <p className={styles.p}>
          <BlogText text={block.text} />
        </p>
      );
  }
}

function Faqs({ faqs }: { faqs: BlogFaq[] }) {
  if (!faqs.length) return null;
  return (
    <section className={styles.faqs} aria-labelledby="faq-heading">
      <h2 id="faq-heading" className={styles.h2}>
        {blogArticle.faqHeading}
      </h2>
      {faqs.map((faq, i) => (
        <details key={i} className={styles.faq} open={i === 0}>
          <summary className={styles.faqQuestion}>{faq.question}</summary>
          <p className={styles.faqAnswer}>
            <BlogText text={faq.answer} />
          </p>
        </details>
      ))}
    </section>
  );
}

type Props = {
  post: BlogPost;
  all: BlogPostSummary[]; // every published post – for "Keep reading" and the card colours
};

// Small line icons for the author line on the cover
const icon = { width: 15, height: 15, viewBox: '0 0 16 16', 'aria-hidden': true, className: styles.metaIcon } as const;
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' } as const;
const PersonIcon = () => (
  <svg {...icon}>
    <circle cx="8" cy="5.5" r="2.8" {...line} />
    <path d="M2.8 14c.6-2.8 2.7-4.3 5.2-4.3s4.6 1.5 5.2 4.3" {...line} />
  </svg>
);
const CalendarIcon = () => (
  <svg {...icon}>
    <rect x="2" y="3" width="12" height="11" rx="2" {...line} />
    <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" {...line} />
  </svg>
);
const ClockIcon = () => (
  <svg {...icon}>
    <circle cx="8" cy="8" r="6.2" {...line} />
    <path d="M8 4.6V8l2.3 1.5" {...line} />
  </svg>
);

// One article (/blog/<slug>), as a full page. On top the cover in a rounded card, darkened from
// the left and the bottom, with the category as a frosted pill, the title, intro and author line
// (author · date · "Updated …" once edited · read time, each with an icon) on it (no cover: black
// and lime with the category's chrome object). Below it the article runs the full width of the
// page – no table of contents and no side card – with its FAQs, "Also on" and share buttons. Then
// "More from the blog" and a call to action with Call and WhatsApp.
export default function BlogArticle({ post, all }: Props) {
  const t = blogArticle;
  const alsoOn = validLinks(post.syndication);
  const visual = visualOf(post);
  const related = relatedPosts(post.slug, post.category, all);
  // A table of contents typed into the post ("In this article" + list) isn't shown
  const content = withoutContentsList(post.content);
  const ids = headingIds(content);
  const faqsAt = content.findIndex((block) => block.type === 'faqs'); // -1: after the last block
  // Edited a day or more after publishing → show the update date too
  const updated =
    post.published_at &&
    new Date(post.updated_at).getTime() - new Date(post.published_at).getTime() > 86400000;

  return (
    <article className={styles.article}>
      <BlogReadingProgress targetId="article-body" />

      <div className={styles.hero}>
        {post.cover_image_url ? (
          <Image
            src={post.cover_image_url}
            alt={post.cover_image_alt ?? ''}
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1400px"
            className={styles.heroPhoto}
          />
        ) : (
          <>
            <div className={styles.heroPanel} aria-hidden="true" />
            {visual && (
              <Image src={visual} alt="" width={420} height={420} priority className={styles.heroObject} />
            )}
          </>
        )}

        <div className={styles.heroInner}>
          <header className={styles.header}>
            {post.category && <p className={styles.category}>{post.category}</p>}
            <h1 className={styles.title}>{post.title}</h1>
            {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
            <ul className={styles.meta}>
              <li className={styles.metaItem}>
                <PersonIcon />
                {post.author_name}
              </li>
              {post.published_at && (
                <li className={styles.metaItem}>
                  <CalendarIcon />
                  <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                </li>
              )}
              {updated && (
                <li className={styles.metaItem}>
                  <time dateTime={post.updated_at}>
                    {t.updated.replace('{date}', formatDate(post.updated_at))}
                  </time>
                </li>
              )}
              <li className={styles.metaItem}>
                <ClockIcon />
                {t.minRead.replace('{count}', String(post.read_minutes))}
              </li>
            </ul>
          </header>
        </div>
      </div>

      <div className={styles.layout}>
        <div id="article-body" className={styles.body}>
          {content.map((block, i) =>
            i === faqsAt ? <Faqs key={i} faqs={post.faqs} /> : <Block key={i} block={block} id={ids[i]} />
          )}

          {faqsAt < 0 && <Faqs faqs={post.faqs} />}

          {/* The same post on other platforms (set in the editor's "Also published on"), above Share */}
          {alsoOn.length > 0 && (
            <nav className={`${styles.share} ${styles.alsoOn}`} aria-label={t.alsoOn}>
              <span className={styles.shareLabel}>{t.alsoOn}</span>
              {alsoOn.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  className={styles.shareButton}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {platformLabel(link.platform)}
                  <span aria-hidden="true"> ↗</span>
                </a>
              ))}
            </nav>
          )}

          <BlogShare url={`${site.url}/blog/${post.slug}`} title={post.title} labels={t.share} />
        </div>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-heading">
          <div className={styles.relatedTop}>
            <h2 id="related-heading" className={styles.relatedHeading}>
              {t.relatedHeading}
            </h2>
            <Link href={t.viewAll.href} className={styles.viewAll}>
              {t.viewAll.label}
              <span aria-hidden="true"> →</span>
            </Link>
          </div>
          <div className={styles.relatedGrid}>
            {related.map((other) => (
              <BlogCard key={other.slug} post={other} all={all} minRead={t.minRead} />
            ))}
          </div>
        </section>
      )}

      <aside className={styles.cta}>
        <div>
          <p className={styles.ctaHeading}>{t.ctaHeading}</p>
          <p className={styles.ctaText}>{t.ctaText}</p>
        </div>
        <div className={styles.ctaActions}>
          <Button href={t.cta.href}>{t.cta.label}</Button>
          <a href={site.phoneHref} className={styles.ctaContact}>
            <Image src="/icons/common/phone.svg" alt="" width={16} height={16} />
            {t.call}
          </a>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.ctaContact}>
            <Image src="/icons/social/whatsapp.svg" alt="" width={16} height={16} />
            {t.whatsapp}
          </a>
        </div>
      </aside>
    </article>
  );
}
