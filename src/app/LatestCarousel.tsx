'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { HomeItem } from './HomeClient';
import styles from './LatestCarousel.module.css';

/** 每条停留多久（毫秒），也是进度条走满的时间 */
const INTERVAL = 5000;
/** 两次滚轮事件间隔超过这个值，就算一次新的滑动 */
const WHEEL_IDLE_MS = 180;
/** 滑动没停但又明显加速（触控板上紧接着再滑一下）时，距上次翻页至少隔这么久才再翻 */
const WHEEL_COOLDOWN_MS = 400;

const mod = (d: number, n: number) => ((d % n) + n) % n;

/** 把条目之间的距离折成 [-n/2, n/2]：首尾相接，5 的下一条就是 1 */
const wrap = (d: number, n: number) => {
  const m = mod(d, n);
  return m > n / 2 ? m - n : m;
};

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
 * 每条停 5 秒，下方的分段进度条走满就上滑到下一条。条目首尾相接：1 → 2 → … → 5 → 1 一直往下滚。
 * 鼠标悬停 / 键盘聚焦时暂停；在上面滑一次滚轮翻一条（往下滑下一条，往上滑上一条），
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
  // pos 是不取模的步数（一直往下翻就一直加），当前条 = pos 对条数取模；
  // prev 是上一个位置，用来判断哪些条目这一步要从一头绕到另一头（这些不做过渡，免得从画面中间穿过）
  const [{ pos, prev }, setPosition] = useState({ pos: 0, prev: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  const wheel = useRef({ last: 0, lastAbs: 0, lastStep: 0 });
  const count = items.length;
  const index = count > 0 ? mod(pos, count) : 0;

  const go = useCallback((next: number) => {
    setPosition({ pos: next, prev: posRef.current });
    posRef.current = next;
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // 滚轮：需要 preventDefault，所以不能用 React 的（被动）onWheel。
  // 一次滑动只翻一条：滑动开始时翻一条，之后同一次滑动（含触控板惯性）里的事件都吞掉；
  // 停顿一下再滑，或者惯性还没完就又用力滑一下（滚动量突然变大），才翻下一条。
  useEffect(() => {
    const el = rootRef.current;
    if (!el || count < 2) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const abs = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      const now = performance.now();
      const w = wheel.current;
      const newSwipe = now - w.last > WHEEL_IDLE_MS;
      const pushedAgain = abs > w.lastAbs * 1.6 && abs > 12 && now - w.lastStep > WHEEL_COOLDOWN_MS;
      if ((newSwipe && abs >= 4) || pushedAgain) {
        go(posRef.current + (e.deltaY > 0 ? 1 : -1));
        w.lastStep = now;
      }
      w.last = now;
      w.lastAbs = abs;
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
          // 相对当前条的偏移（首尾相接）：整条整条地上下排开，像一个只露出一条的列表
          const offset = wrap(i - pos, count);
          // 正常情况下翻页时条目往反方向移动；往同方向移动的就是从一头绕到另一头的，直接跳过去
          const moved = offset - wrap(i - prev, count);
          const jumps = moved !== 0 && Math.sign(moved) === Math.sign(pos - prev);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={styles.slide}
              style={{
                transform: `translateY(${offset * 100}%)`,
                opacity: Math.max(1 - Math.abs(offset) * 0.7, 0),
                transition: jumps ? 'none' : undefined,
              }}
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
                onClick={() => go(pos + wrap(i - index, count))}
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
                    onAnimationEnd={i === index && autoplay ? () => go(pos + 1) : undefined}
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
