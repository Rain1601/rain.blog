'use client';

import { useSketchFilter } from '@/components/SketchFilter';
import s from './ArticlesMark.module.css';

const d = (delay: string) => ({ ['--d' as string]: delay });

/**
 * 文章页标题旁的动态插画：批注。
 * 一页文字：荧光笔划过一行，圈出一个词，再拉一条线到页边写批注，停一会儿后淡去重来
 * （呼应文章页右侧的批注栏）。线条叠了一层抖动滤镜，颜色跟随 --text-primary。
 */
export default function ArticlesMark({ className = '' }: { className?: string }) {
  const { id, filter } = useSketchFilter();
  return (
    <svg className={`${s.mark} ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {filter}
      <g filter={`url(#${id})`}>
        <path className={`${s.s} ${s.draw}`} pathLength={1} style={d('0s')} d="M10.4 9.6 C20 8.8, 32 9.8, 44.4 9 M43.2 7.8 C43.6 24, 42.8 42, 43.4 57.8 C32 57.2, 20 58, 11.6 57.2 C12.2 42, 11.4 24, 12 8.2" />
        <path className={`${s.hl} ${s.loop} ${s.a1}`} pathLength={1} d="M16.4 24.6 C22 24, 30 25.2, 38.4 24.4" />
        <g>
          <path className={`${s.s} ${s.thin} ${s.draw}`} pathLength={1} style={d('0.4s')} d="M16.6 18 C21 17.2, 26 18.6, 30 17.8 S36.6 18.4, 38.2 17.8" />
          <path className={`${s.s} ${s.thin} ${s.draw}`} pathLength={1} style={d('0.5s')} d="M16.6 24.6 C21 23.8, 26 25.2, 30 24.4 S36.6 25, 38.2 24.4" />
          <path className={`${s.s} ${s.thin} ${s.draw}`} pathLength={1} style={d('0.6s')} d="M16.6 31.2 C20 30.4, 23 31.6, 26 31 M29.6 31 C31.6 30.4, 33.6 31.4, 35.6 30.8" />
          <path className={`${s.s} ${s.thin} ${s.draw}`} pathLength={1} style={d('0.7s')} d="M16.6 37.8 C21 37, 26 38.4, 30 37.6 S36.6 38.2, 38.2 37.6" />
          <path className={`${s.s} ${s.thin} ${s.draw}`} pathLength={1} style={d('0.8s')} d="M16.6 44.4 C20 43.6, 24 44.8, 28 44" />
        </g>
        {/* 圈词 + 引线 + 页边的批注 */}
        <path className={`${s.s} ${s.thin} ${s.accent} ${s.loop} ${s.a2}`} pathLength={1} d="M31 28.2 C34.6 27.4, 38.4 28.6, 38 31.2 C37.6 33.8, 32.6 34.4, 29.4 33.4 C26.8 32.4, 27.4 29, 31.4 28" />
        <path className={`${s.s} ${s.thin} ${s.accent} ${s.loop} ${s.a3}`} pathLength={1} d="M38.6 30 C43 28.4, 47 25.6, 50.4 22.6" />
        <path className={`${s.s} ${s.thin} ${s.accent} ${s.loop} ${s.a4}`} pathLength={1} d="M48.6 17.6 C49.8 15.6, 51.2 15.8, 51 17.4 C50.8 18.6, 52.8 18, 54 16.6 C55 15.6, 56 16.4, 55.6 17.6 C55.4 18.4, 57 18, 58.4 17.2 M49.4 12.6 C51.6 12, 54 12.4, 56.2 11.8" />
      </g>
    </svg>
  );
}
