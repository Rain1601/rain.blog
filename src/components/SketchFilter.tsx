'use client';

import { useEffect, useId, useState } from 'react';

/**
 * 手绘感滤镜：用噪声把线条边缘轻轻扭曲，并不断换噪声种子，让线条像手绘动画那样微微"抖动"（boiling line）。
 * 用法：const { id, filter } = useSketchFilter(); 把 {filter} 放进 <svg>，再给要抖动的 <g> 加 filter={`url(#${id})`}。
 * 减少动态效果时只保留扭曲，不再抖动。
 */
export function useSketchFilter(scale = 1.6) {
  const id = `sketch-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [still, setStill] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const filter = (
    <defs>
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={1} result="noise">
          {!still && <animate attributeName="seed" values="1;4;7;10" dur="0.6s" calcMode="discrete" repeatCount="indefinite" />}
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  );

  return { id, filter };
}
