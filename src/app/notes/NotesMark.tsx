'use client';

import { useSketchFilter } from '@/components/SketchFilter';
import s from './NotesMark.module.css';

const d = (delay: string) => ({ ['--d' as string]: delay });

/**
 * 随笔页标题旁的动态插画：图钉便利贴。
 * 一张被图钉钉住的便利贴，绕着图钉轻轻摆；上面随手写一行字、画一颗星，再划一道波浪线，停一会儿后淡去重写。
 * 线条叠了一层抖动滤镜（SketchFilter），像手绘的；颜色跟随 --text-primary。
 */
export default function NotesMark({ className = '' }: { className?: string }) {
  const { id, filter } = useSketchFilter();
  return (
    <svg className={`${s.mark} ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {filter}
      <g filter={`url(#${id})`}>
        <g className={s.sway}>
          <path className={`${s.s} ${s.draw} ${s.sticky}`} pathLength={1} style={d('0s')} d="M13.4 14.6 C26 13.6, 40 14.6, 51.4 13.6 M50.4 12.6 C51 26, 50.2 40, 50.8 51.2 C46.4 52.2, 42 54, 38.6 57.2 C30 56, 22 56.6, 14.2 56.2 C14.8 42, 13.8 28, 14.6 13.4" />
          <path className={`${s.s} ${s.thin} ${s.draw}`} pathLength={1} style={d('0.6s')} d="M50.8 51.2 C47.4 50.2, 41.6 50.8, 38.6 57.2" />
          {/* 一行字 + 星星 + 波浪线 */}
          <path className={`${s.s} ${s.thin} ${s.loop} ${s.w1}`} pathLength={1} d="M20 28.4 C21.4 25.6, 23.4 25.8, 23 28.2 C22.8 29.6, 25 29, 26.4 27 C27.6 25.4, 29.2 26.6, 28.6 28.4 C28.2 29.8, 31 29.4, 33 27.6 C34.4 26.4, 35.6 27.2, 35.4 28.6 C35.2 29.8, 38 29, 40.4 27.8" />
          <path className={`${s.s} ${s.thin} ${s.loop} ${s.w2} ${s.accent}`} pathLength={1} d="M26 34.6 L28 40.4 L22.8 37 L29.2 37 L24 40.6 Z" />
          <path className={`${s.s} ${s.thin} ${s.loop} ${s.w3}`} pathLength={1} d="M32.4 39.6 C34 37.6, 35.4 41.4, 37 39.4 C38.6 37.4, 40 41.4, 41.6 39.4 C43 37.8, 44 40, 45 39.2" />
        </g>
        {/* 图钉：不跟着摆 */}
        <path className={`${s.pinNeedle}`} d="M33.4 16.6 L35.2 20.4" />
        <path className={`${s.s} ${s.pinHead}`} d="M32 9.4 C34.6 9.2, 36.2 11, 36 13.2 C35.8 15.4, 34 16.8, 31.8 16.6 C29.6 16.4, 28.2 14.6, 28.4 12.6 C28.6 10.6, 30.2 9.4, 32.6 9.6" />
      </g>
    </svg>
  );
}
