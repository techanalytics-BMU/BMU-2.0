import styles from './PageLoading.module.css';

// Shown the moment a link on the website is clicked, until the next page arrives
// (src/app/(site)/loading.tsx). The navbar and footer stay; this fills the space between them with
// soft shimmering shapes of a page: a big heading, two lines of text, a row of cards. No data.
export default function PageLoading() {
  return (
    <main className={styles.page} aria-busy="true">
      <span className={styles.srOnly} role="status">
        Loading…
      </span>
      <div className={styles.hero} aria-hidden="true">
        <div className={`${styles.block} ${styles.heading}`} />
        <div className={`${styles.block} ${styles.headingShort}`} />
        <div className={`${styles.block} ${styles.line}`} />
        <div className={`${styles.block} ${styles.lineShort}`} />
      </div>
      <div className={styles.cards} aria-hidden="true">
        <div className={`${styles.block} ${styles.card}`} />
        <div className={`${styles.block} ${styles.card}`} />
        <div className={`${styles.block} ${styles.card}`} />
      </div>
    </main>
  );
}
