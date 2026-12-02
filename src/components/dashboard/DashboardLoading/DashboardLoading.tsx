import styles from './DashboardLoading.module.css';

const ROWS = 7;

// Shown the moment a dashboard page is opened from inside the dashboard, until its data arrives
// (src/app/(dashboard)/dashboard/loading.tsx). The sidebar and top bar stay; this is the shape of a
// dashboard page – heading, filter bar, table rows – softly shimmering. No data.
export default function DashboardLoading() {
  return (
    <div className={styles.page} aria-busy="true">
      <span className={styles.srOnly} role="status">
        Loading…
      </span>
      <div className={styles.header} aria-hidden="true">
        <div className={styles.titles}>
          <div className={`${styles.block} ${styles.heading}`} />
          <div className={`${styles.block} ${styles.description}`} />
        </div>
        <div className={`${styles.block} ${styles.button}`} />
      </div>
      <div className={`${styles.card} ${styles.filters}`} aria-hidden="true">
        <div className={`${styles.block} ${styles.chip}`} />
        <div className={`${styles.block} ${styles.chip}`} />
        <div className={`${styles.block} ${styles.chip}`} />
        <div className={`${styles.block} ${styles.search}`} />
      </div>
      <div className={`${styles.card} ${styles.table}`} aria-hidden="true">
        {Array.from({ length: ROWS }, (_, i) => (
          <div key={i} className={styles.row}>
            <div className={`${styles.block} ${styles.cellWide}`} />
            <div className={`${styles.block} ${styles.cell}`} />
            <div className={`${styles.block} ${styles.cell}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
