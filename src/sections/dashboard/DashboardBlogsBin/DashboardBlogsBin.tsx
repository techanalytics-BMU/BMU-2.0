'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useConfirm } from '@/components/dashboard/DashboardDialog/useConfirm';
import DashboardIcon from '@/components/dashboard/DashboardIcon/DashboardIcon';
import { dashboardBlogs } from '@/data/dashboard/dashboardBlogs';
import { deleteForever, emptyBin, restorePost } from '@/lib/blog/manage';
import { binDaysLeft } from '@/lib/blog/posts';
import { timeAgo } from '@/lib/leads/format';
import leadStyles from '../DashboardLeads/DashboardLeads.module.css';
import styles from '../DashboardBlogs/DashboardBlogs.module.css';

type Row = { id: string; slug: string; title: string; deleted_at: string };

type Props = {
  posts: Row[]; // in the bin, most recently deleted first
};

// The Recycle bin (/dashboard/blogs/bin): deleted posts, how long ago, and how long until they're
// removed for good (15 days after deleting). "Restore" brings a post back as a draft and opens it
// in the editor so the SEO writer can carry on. "Delete permanently" (one post) and "Delete all
// permanently" (the whole bin) remove posts and their images for good straight away.
const postsLabel = (count: number) => `${count} ${count === 1 ? 'post' : 'posts'}`;

export default function DashboardBlogsBin({ posts }: Props) {
  const t = dashboardBlogs.bin;
  const untitled = dashboardBlogs.untitled;
  const router = useRouter();
  const [now] = useState(() => Date.now());
  const [error, setError] = useState('');
  const [confirm, confirmDialog] = useConfirm();

  const leftLabel = (deletedAt: string) => {
    const days = binDaysLeft(deletedAt, now);
    return days <= 0 ? t.lastDay : days === 1 ? t.oneDayLeft : t.daysLeft.replace('{days}', String(days));
  };

  const askRestore = (post: Row) => {
    let restored = false;
    setError('');
    void confirm({
      title: t.restoreTitle,
      message: t.restoreConfirm.replace('{title}', post.title || untitled),
      icon: 'restore',
      confirmLabel: t.restore,
      busyLabel: t.restoring,
      cancelLabel: t.cancel,
      onConfirm: async () => {
        const result = await restorePost(post.id);
        if (result.ok) restored = true;
        else setError(result.error);
      },
    }).then(() => {
      if (restored) router.push(`/dashboard/blogs/${post.id}`); // straight back to work on it
    });
  };

  // The ✓ popup once something has been deleted for good
  const announce = (title: string, message: string) =>
    confirm({ title, message, icon: 'check', confirmLabel: t.done.ok, cancelLabel: null });

  const askDeleteForever = (post: Row) => {
    let deleted = false;
    setError('');
    void confirm({
      title: t.deleteForeverTitle,
      message: t.deleteForeverConfirm.replace('{title}', post.title || untitled),
      icon: 'trash',
      tone: 'danger',
      confirmLabel: t.deleteButton,
      busyLabel: t.deleting,
      cancelLabel: t.cancel,
      onConfirm: async () => {
        const result = await deleteForever(post.id).catch(() => null);
        if (result?.ok) deleted = true;
        else setError(result?.error ?? t.failed);
      },
    }).then(() => {
      if (deleted) void announce(t.done.one.title, t.done.one.message.replace('{title}', post.title || untitled));
    });
  };

  const askDeleteAll = () => {
    let count = 0;
    setError('');
    void confirm({
      title: t.deleteAllTitle,
      message: t.deleteAllConfirm.replace('{posts}', postsLabel(posts.length)),
      icon: 'trash',
      tone: 'danger',
      confirmLabel: t.deleteButton,
      busyLabel: t.deleting,
      cancelLabel: t.cancel,
      onConfirm: async () => {
        const result = await emptyBin().catch(() => null);
        if (result?.ok) count = result.count;
        else setError(result?.error ?? t.failed);
      },
    }).then(() => {
      if (count) void announce(t.done.all.title, t.done.all.message.replace('{posts}', postsLabel(count)));
    });
  };

  return (
    <div className={leadStyles.page}>
      <header className={leadStyles.header}>
        <div>
          <h1 className={leadStyles.heading}>{t.heading}</h1>
          <p className={leadStyles.description}>{t.description}</p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/dashboard/blogs" className={styles.binLink}>
            <DashboardIcon name="arrowLeft" size={15} />
            {t.back}
          </Link>
          {posts.length > 0 && (
            <button type="button" className={`${styles.binLink} ${styles.binDanger}`} onClick={askDeleteAll}>
              <DashboardIcon name="trash" size={15} />
              {t.deleteAll}
            </button>
          )}
        </div>
      </header>

      {error && (
        <p className={styles.binError} role="alert">
          {error}
        </p>
      )}

      {posts.length === 0 ? (
        <div className={leadStyles.empty}>
          <p>{t.empty}</p>
        </div>
      ) : (
        <div className={leadStyles.tableCard}>
          <table className={leadStyles.table}>
            <thead>
              <tr>
                <th scope="col" className={styles.titleHead}>
                  {t.columns.title}
                </th>
                <th scope="col">{t.columns.deleted}</th>
                <th scope="col">{t.columns.left}</th>
                <th scope="col" className={styles.actionsHead}>
                  {t.columns.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className={styles.row}>
                  <td className={styles.titleTd}>
                    <div className={styles.titleCell}>
                      <span className={styles.title}>{post.title || untitled}</span>
                      <span className={leadStyles.sub}>/blog/{post.slug}</span>
                    </div>
                  </td>
                  <td className={styles.statusTd}>
                    <span suppressHydrationWarning>{timeAgo(post.deleted_at, now)}</span>
                  </td>
                  <td className={styles.published} data-status="draft">
                    <span suppressHydrationWarning>{leftLabel(post.deleted_at)}</span>
                  </td>
                  <td className={styles.actionsCell}>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.action}
                        title={t.restore}
                        aria-label={`${t.restore}: ${post.title || untitled}`}
                        onClick={() => askRestore(post)}
                      >
                        <DashboardIcon name="restore" size={16} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.action} ${styles.delete}`}
                        title={t.deleteForever}
                        aria-label={`${t.deleteForever}: ${post.title || untitled}`}
                        onClick={() => askDeleteForever(post)}
                      >
                        <DashboardIcon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {confirmDialog}
    </div>
  );
}
