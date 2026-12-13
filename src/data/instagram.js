// Instagram Reels shown in Projects > Instagram.
// CRUD: add / edit / delete an object in this array — no other code changes needed.
//   url        -> reel link (opens in a new tab)
//   title      -> accessible name of the card
//   thumbnail  -> file name (without extension) of an image inside src/assets/insta-thumbnails/
//                 e.g. 'insta1' -> src/assets/insta-thumbnails/insta1.jpg  (.jpg/.jpeg/.png/.webp all work)
//   shape      -> OPTIONAL. 'landscape' for a wide (16:9) image, leave out for the normal vertical (9:16) card.
// To add a reel: drop its image in that folder (e.g. insta6.jpg) and add { ..., thumbnail: 'insta6' }.
export const instagramReels = [
  { id: 1, title: 'Reel 01', url: 'https://www.instagram.com/reel/DbDlO5OMIt3/', thumbnail: 'insta1' },
  { id: 2, title: 'Reel 02', url: 'https://www.instagram.com/reel/DarTD0YKoT-/', thumbnail: 'insta2' },
  { id: 3, title: 'Reel 03', url: 'https://www.instagram.com/reel/DdWAjDKTNlZ/', thumbnail: 'insta3' },
  { id: 4, title: 'Reel 04', url: 'https://www.instagram.com/reel/Ddq49s1ohmv/', thumbnail: 'insta4', shape: 'landscape' },
  { id: 5, title: 'Reel 05', url: 'https://www.instagram.com/reel/DXwez3WyGM4/', thumbnail: 'insta5' },
];

// Every image in the folder, bundled by Vite and looked up by file name.
const files = import.meta.glob('../assets/insta-thumbnails/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const byName = Object.fromEntries(
  Object.entries(files).map(([path, src]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), src]),
);

const FALLBACKS = ['reel-01', 'reel-02', 'reel-03', 'reel-04', 'reel-05'];
export const reelFallback = (i) => `/placeholders/${FALLBACKS[i % FALLBACKS.length]}.jpg`;

export const instagramProjects = instagramReels.map((r, i) => ({
  ...r,
  thumbnail: byName[r.thumbnail] || reelFallback(i),
  fallback: reelFallback(i),
}));
