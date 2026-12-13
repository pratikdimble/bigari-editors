// Reads the domain from src/data/domain.js and uses it everywhere a full website address is needed:
//   - replaces __SITE_URL__ inside index.html (canonical, og:url)
//   - generates robots.txt and sitemap.xml in the build output (dist/)
// Plain Node code, no dependencies. To change the domain, edit src/data/domain.js only.
export default function siteUrl(rawUrl) {
  const url = String(rawUrl || '').trim().replace(/\/+$/, '');
  return {
    name: 'site-url',
    buildStart() {
      if (!url || /example\.com/.test(url)) {
        this.warn('SITE_URL in src/data/domain.js is still the placeholder. Set the real domain before going live.');
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.split('__SITE_URL__').join(url),
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc></url>\n</urlset>\n`,
      });
    },
  };
}
