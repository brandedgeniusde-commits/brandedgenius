/*
  2026-12-16: runs in <head>, before the page is painted, when the reader has just switched language (keep-scroll.tsx).
  It hides the content (the background and the header stay) so the reader never sees the top of the page; the restore
  places the page at their spot and fades the content in. If the script after it never runs, the content shows again
  after 2.5s anyway.
*/
export const KEEP_SCROLL_BOOT = `(function(){try{var r=sessionStorage.getItem("bg-keep-scroll");if(!r)return;var s=JSON.parse(r);var p=location.pathname.replace(/\\/+$/,"")||"/";if(s.target!==p||Date.now()-s.at>30000)return;var d=document.documentElement;d.setAttribute("data-keep","");history.scrollRestoration="manual";setTimeout(function(){d.removeAttribute("data-keep")},2500)}catch(e){}})();`;
