'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { HomeItem } from './HomeClient';
import styles from './LatestCarousel.module.css';

/** 每条停留多久（毫秒），也是进度条走满的时间 */
const INTERVAL = 5000;
/** 两次滚轮事件间隔超过这个值，才算一次新的滚动手势（防止触控板惯性一下翻好几条） */
const WHEEL_GESTURE_GAP = 220;

export interface LatestLabels {
  latest: string;
  article: string;
  note: string;
  video: string;
  read: string;
  goTo: (n: number) => string;
}

/**
 * 首页顶部的「最新」轮播：最多 5 条，叠在同一个格子里（高度取最高的那条，位置不跳），
 * 每条停 5 秒，下方的分段进度条走满就上滑到下一条，最后一条之后回到第一条。
 * 鼠标悬停 / 键盘聚焦时暂停；在上面滚动滚轮可以上下翻，翻到头再滚就交还给页面滚动；
 * 点进度条某一段直接跳过去。减少动态效果时不自动轮播。
 */
export default function LatestCarousel({
  items,
  labels,
  active = true,
  dotDate,
}: {
  items: HomeItem[];
  labels: LatestLabels;
  /** 首页切到「个人介绍」时为 false，轮播暂停 */
  active?: boolean;
  dotDate: (date: string) => string;
}) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const lastWheel = useRef(0);
  const count = items.length;

  const go = useCallback((next: number) => {
    indexRef.current = next;
    setIndex(next);
  }, []);

  // 条目变化（例如切换中英文后标题变了数量没变）时，越界就回到第一条
  useEffect(() => {
    if (indexRef.current >= count) go(0);
  }, [count, go]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // 滚轮翻页：需要 preventDefault，所以不能用 React 的（被动）onWheel
  useEffect(() => {
    const el = rootRef.current;
    if (!el || count < 2) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const next = indexRef.current + (e.deltaY > 0 ? 1 : -1);
      // 翻到头了：不拦截，让外面的面板 / 页面正常滚动
      if (next < 0 || next >= count) return;
      e.preventDefault();
      const now = performance.now();
      const isNewGesture = now - lastWheel.current > WHEEL_GESTURE_GAP;
      lastWheel.current = now;
      if (isNewGesture) go(next);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [count, go]);

  if (count === 0) return null;

  const paused = hovered || focused || !active;
  const autoplay = count > 1 && !reduceMotion;

  return (
    <div
      ref={rootRef}
      className={`${styles.carousel} ${paused ? styles.paused : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      aria-roledescription="carousel"
    >
      <div className={styles.stage}>
        {items.map((item, i) => {
          const state = i === index ? styles.current : i < index ? styles.before : styles.after;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`${styles.slide} ${state}`}
              inert={i !== index}
              aria-hidden={i !== index}
            >
              <span className={styles.meta}>
                {i === 0 && <span className={styles.badge}>{labels.latest}</span>}
                <span className={item.kind === 'note' ? styles.kindNote : styles.kindArticle}>
                  {item.kind === 'note' ? labels.note : labels.article}
                </span>
                <span>{dotDate(item.date)}</span>
                {item.hasVideo && <span>{labels.video}</span>}
              </span>
              <span className={styles.title}>{item.title}</span>
              {item.excerpt && <span className={styles.excerpt}>{item.excerpt}</span>}
              <span className={styles.read}>{labels.read} →</span>
            </Link>
          );
        })}
      </div>

      {count > 1 && (
        <div className={styles.nav}>
          <div className={styles.segments}>
            {items.map((item, i) => (
              <button
                key={item.key}
                type="button"
                className={styles.segment}
                onClick={() => go(i)}
                aria-label={labels.goTo(i + 1)}
                aria-current={i === index}
              >
                <span className={styles.track}>
                  {/* key 带上 index：每次换到新的一条都重新开始走进度 */}
                  <span
                    key={i === index ? `run-${index}` : 'idle'}
                    className={`${styles.fill} ${i < index ? styles.fillDone : ''} ${
                      i === index ? (autoplay ? styles.fillRun : styles.fillDone) : ''
                    }`}
                    style={i === index && autoplay ? { animationDuration: `${INTERVAL}ms` } : undefined}
                    onAnimationEnd={i === index && autoplay ? () => go((index + 1) % count) : undefined}
                  />
                </span>
              </button>
            ))}
          </div>
          <span className={styles.counter} aria-live="polite">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>
      )}
    </div>
  );
}
