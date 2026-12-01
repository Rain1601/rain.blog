import styles from './ArticlesMark.module.css';

/**
 * 文章页的动态插画：一本摊开的书，右页反复翻过去，翻完后新的一页上字迹重新写出。
 * 线条颜色跟随 --text-primary，白天黑夜都适用；减少动态效果时显示静止的书。
 */
export default function ArticlesMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`${styles.mark} ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* 书的两页（带一点手抖的弧线） */}
      <path className={styles.page} d="M32 20.4 C26.4 16.2, 16.6 15.6, 8.2 17.8 C8.4 28, 7.9 38, 8.1 47.8 C16.4 45.8, 26 46.2, 32 50.2" />
      <path className={styles.page} d="M32 20.4 C37.6 16.2, 47.4 15.6, 55.8 17.8 C55.6 28, 56.1 38, 55.9 47.8 C47.6 45.8, 38 46.2, 32 50.2 Z" />
      <path className={styles.spine} d="M32 20.4 C32.2 30, 31.8 40, 32 50.2" />

      {/* 左页字迹 */}
      <path className={styles.text} d="M13 25.2 C17 24, 22 24.2, 27.4 25.6 M13 31.2 C17.4 30.2, 22 30.4, 27.4 31.6 M13 37.2 C16 36.4, 19 36.6, 22 37.4" />
      {/* 右页字迹：翻页后重新写出 */}
      <path className={`${styles.text} ${styles.rText}`} pathLength={1} d="M36.6 25.6 C42 24.2, 47 24, 51 25.2" />
      <path className={`${styles.text} ${styles.rText} ${styles.rText2}`} pathLength={1} d="M36.6 31.6 C40 30.6, 43.4 30.6, 46.4 31" />

      {/* 书签丝带 */}
      <path className={styles.ribbon} d="M47 17.2 L47 31 L49.4 28.6 L51.8 31 L51.8 16.9" />

      {/* 正在翻动的那一页：以书脊为轴横向翻转 */}
      <g className={styles.flip}>
        <path className={styles.flipPage} d="M32 20.4 C37.6 16.2, 47.4 15.6, 55.8 17.8 C55.6 28, 56.1 38, 55.9 47.8 C47.6 45.8, 38 46.2, 32 50.2 Z" />
        <path className={styles.text} d="M36.6 25.6 C42 24.2, 47 24, 51 25.2 M36.6 31.6 C40 30.6, 44 30.4, 51 31.4 M36.6 37.6 C40 36.8, 43 36.8, 46 37.2" />
      </g>
    </svg>
  );
}
