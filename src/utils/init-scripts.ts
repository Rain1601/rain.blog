/**
 * Pure (non-'use client') inline init scripts for <head> in app/layout.tsx.
 * Keeping these outside 'use client' modules ensures Next.js RSC serializes
 * them as plain strings instead of client-reference proxies, preventing React
 * hydration from resetting <html> attributes (data-theme / data-lang).
 */

export const THEME_STORAGE_KEY = 'theme';
export const LANGUAGE_STORAGE_KEY = 'language';

/** 内联在 <head> 里、在页面绘制前执行（不能依赖任何打包代码） */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}})();`;

/** 内联在 <head> 里、在页面绘制前执行（不能依赖任何打包代码） */
export const LANGUAGE_INIT_SCRIPT = `(function(){var d=document.documentElement,l;try{l=localStorage.getItem('${LANGUAGE_STORAGE_KEY}')}catch(e){}if(l!=='zh'&&l!=='en'){var p=(navigator.languages&&navigator.languages[0])||navigator.language||'';l=/^zh/i.test(p)?'zh':'en'}d.setAttribute('data-lang',l);d.setAttribute('lang',l==='zh'?'zh-CN':'en');if(l!=='zh'){d.setAttribute('data-lang-pending','');setTimeout(function(){d.removeAttribute('data-lang-pending')},1500)}})();`;
