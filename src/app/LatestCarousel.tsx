'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { HomeItem } from './HomeClient';
import styles from './LatestCarousel.module.css';

/** 每条停留多久（毫秒），也是进度条走满的时间 */
const INTERVAL = 5000;
/** 滚轮滚动多少像素算翻过一整条（一格鼠标滚轮约 100px） */
const STEP_PX = 120;
/** 滚轮停下多久后吸附到最近的一条 */
const SETTLE_MS = 140;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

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
 * 鼠标悬停 / 键盘聚焦时暂停；在上面滚动滚轮，内容像列表一样跟着连续滚动，停手后吸附到最近的一条，
 * 翻到头再滚就交还给页面滚动；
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
  // pos 是带小数的位置：滚轮滚动时内容跟着走，停下后吸附到整数
  const [pos, setPos] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  /** 当前这次滚轮手势开始时停在哪一条；null 表示没在滚 */
  const gestureStart = useRef<number | null>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const count = items.length;
  const index = clamp(Math.round(pos), 0, Math.max(count - 1, 0));

  const go = useCallback((next: number) => {
    posRef.current = next;
    setPos(next);
  }, []);

  // 条目变化（例如切换中英文后标题变了数量没变）时，越界就回到第一条
  useEffect(() => {
    if (posRef.current > count - 1) go(0);
  }, [count, go]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // 滚轮：需要 preventDefault，所以不能用 React 的（被动）onWheel
  useEffect(() => {
    const el = rootRef.current;
    if (!el || count < 2) return;
    const max = count - 1;

    const settle = () => {
      const start = gestureStart.current ?? Math.round(posRef.current);
      const p = posRef.current;
      // 往滚动的方向偏一点再取整：轻轻一滑也能翻到下一条，抖一下则留在原地
      const target = clamp(Math.round(p + Math.sign(p - start) * 0.3), 0, max);
      gestureStart.current = null;
      setScrolling(false);
      go(target);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      const p = posRef.current;
      if (gestureStart.current === null) {
        // 已经在头 / 尾还往外滚：不拦截，让外面的面板 / 页面正常滚动
        if ((p <= 0 && dy < 0) || (p >= max && dy > 0)) return;
        gestureStart.current = Math.round(p);
        setScrolling(true);
      }
      e.preventDefault();
      go(clamp(p + dy / STEP_PX, 0, max));
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(settle, SETTLE_MS);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.clearTimeout(settleTimer.current);
    };
  }, [count, go]);

  if (count === 0) return null;

  const paused = hovered || focused || !active;
  const autoplay = count > 1 && !reduceMotion;

  return (
    <div
      ref={rootRef}
      className={`${styles.carousel} ${paused ? styles.paused : ''} ${scrolling ? styles.scrolling : ''}`}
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
          // 相对当前位置的偏移：整条整条地上下排开，像一个只露出一条的列表
          const offset = i - pos;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={styles.slide}
              style={{ transform: `translateY(${offset * 100}%)`, opacity: clamp(1 - Math.abs(offset) * 0.7, 0, 1) }}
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
