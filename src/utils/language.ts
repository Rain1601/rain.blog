'use client';

import { useSyncExternalStore } from 'react';

/**
 * 界面语言（中文 / 英文）。和主题一样，真正的状态在 <html> 上：
 * - data-lang="zh|en" 与 lang="zh-CN|en" 由 layout.tsx 里的 LANGUAGE_INIT_SCRIPT 在绘制前设置；
 * - 用户切换过就存进 localStorage，之后一直用它；
 * - 没切换过就看浏览器语言：首选中文用中文，其他一律英文。
 *
 * 服务端渲染的是中文。英文访客首次加载时，init 脚本先给 <html> 加 data-lang-pending
 * 把页面藏起来（globals.css），等 React 换成英文后再显示，避免先闪一下中文；
 * 脚本本身也会在 1.5s 后兜底移除，JS 出问题时页面不会一直空白。
 */

export type Language = 'zh' | 'en';

export const LANGUAGE_STORAGE_KEY = 'language';
const LANGUAGE_CHANGE_EVENT = 'rain:languagechange';

const HTML_LANG: Record<Language, string> = { zh: 'zh-CN', en: 'en' };

/** 内联在 <head> 里、在页面绘制前执行（不能依赖任何打包代码） */
export const LANGUAGE_INIT_SCRIPT = `(function(){var d=document.documentElement,l;try{l=localStorage.getItem('${LANGUAGE_STORAGE_KEY}')}catch(e){}if(l!=='zh'&&l!=='en'){var p=(navigator.languages&&navigator.languages[0])||navigator.language||'';l=/^zh/i.test(p)?'zh':'en'}d.setAttribute('data-lang',l);d.setAttribute('lang',l==='zh'?'zh-CN':'en');if(l!=='zh'){d.setAttribute('data-lang-pending','');setTimeout(function(){d.removeAttribute('data-lang-pending')},1500)}})();`;

export function getLanguage(): Language {
  return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
}

/** 切换界面语言并记住选择 */
export function applyLanguage(language: Language) {
  const root = document.documentElement;
  root.setAttribute('data-lang', language);
  root.setAttribute('lang', HTML_LANG[language]);
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    /* 隐私模式等情况下存不了，本次访问内仍然生效 */
  }
  root.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

/** React 已经按当前语言渲染完毕：把首屏隐藏去掉 */
export function revealPage() {
  document.documentElement.removeAttribute('data-lang-pending');
}

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  root.addEventListener(LANGUAGE_CHANGE_EVENT, onChange);
  return () => root.removeEventListener(LANGUAGE_CHANGE_EVENT, onChange);
}

/** 服务端（以及水合的第一帧）一律是中文，与服务端输出一致 */
export function useLanguageState(): Language {
  return useSyncExternalStore(subscribe, getLanguage, () => 'zh');
}
