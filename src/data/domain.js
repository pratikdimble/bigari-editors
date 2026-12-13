// ONE place for the website address (domain).
//
// When the client buys the domain, change ONLY the line below, e.g.
//   export const SITE_URL = 'https://www.watermedia.in';
// (no slash at the end), then commit + push. Netlify rebuilds and updates, by itself, every place that
// needs the domain:
//   - index.html   -> canonical link, og:url (Google / WhatsApp / social share preview)
//   - robots.txt   -> Sitemap line
//   - sitemap.xml  -> page address
// robots.txt and sitemap.xml are generated at build time (see vite-plugin-site-url.js), so do not
// edit them by hand.
export const SITE_URL = 'https://www.example.com';
