import styles from './NotesMark.module.css';

/**
 * 随笔页的动态插画：一张折角便笺，一支笔在上面一行行写下字迹，
 * 写完停一会儿、字迹淡去，再重新写。线条颜色跟随 --text-primary，白天黑夜都适用；
 * 减少动态效果时直接显示写好的静态图。
 */
export default function NotesMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`${styles.mark} ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* 便笺：纸 + 折角，进场时画出一次 */}
      <path
        className={`${styles.stroke} ${styles.paper}`}
        pathLength={1}
        d="M14.4 8.2 C22 7.8, 34 8.1, 41.6 8 L50.2 16.4 C50 28, 50.4 44, 50 55.8 C38 56.2, 26 55.9, 14.2 56.2 C14.5 44, 14 24, 14.4 8.2 Z"
      />
      <path className={`${styles.stroke} ${styles.fold}`} pathLength={1} d="M41.6 8.4 C41.8 11, 41.5 13.8, 41.8 16.2 C44.6 16.4, 47.4 16.1, 50 16.3" />

      {/* 字迹：带一点手抖的三行，最后一行用强调色 */}
      <path className={`${styles.stroke} ${styles.ink} ${styles.l1}`} pathLength={1} d="M20 25 C24 23.8, 28 25.8, 32 24.6 S40 25.6, 44 24.4" />
      <path className={`${styles.stroke} ${styles.ink} ${styles.l2}`} pathLength={1} d="M20 33 C23.6 32, 27.4 33.8, 31.4 32.6 S39.6 33.6, 43.6 32.6" />
      <path className={`${styles.stroke} ${styles.ink} ${styles.l3}`} pathLength={1} d="M20 41 C23 40, 26.6 41.8, 29.6 40.8 S34 41.4, 36 40.6" />

      {/* 笔：笔尖在 (0,0)，沿着字迹移动 */}
      <g className={styles.pen}>
        <g transform="rotate(-38)">
          <path className={styles.penBody} d="M0 0 L-2.6 -6.4 L-2.6 -24 L2.6 -24 L2.6 -6.4 Z" />
          <path className={styles.penLine} d="M-2.6 -6.4 L2.6 -6.4 M-2.6 -20 L2.6 -20" />
        </g>
      </g>
    </svg>
  );
}
