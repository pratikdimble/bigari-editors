// Loads Google Analytics 4 only when an ID is set in src/data/site.js (analyticsId).
export function initAnalytics(id) {
  if (!/^G-[A-Z0-9]+$/i.test(id || '')) return;
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
}
