// Graphic designs shown in Projects > Graphic Designs.
//
// HOW TO UPDATE (no code needed): put the images in  src/assets/graphic-designs/
//   -> they appear automatically, sorted by file name (design1, design2, ... design10).
//   -> each card takes the shape of its own image, so any size / ratio works.
//   -> delete a file to remove that design.
//
// Optional settings below.

// Empty "coming soon" cards are shown until this many designs exist. Set 0 to hide empty cards.
export const MIN_CARDS = 5;

// Optional hover/lightbox title, by file name without extension, e.g. { design1: 'Festival poster' }
export const TITLES = {};

// Shapes of the placeholder cards (width / height) so the layout previews how mixed sizes look.
const PLACEHOLDER_RATIOS = [0.8, 1, 0.75, 1.25, 0.8];

const files = import.meta.glob('../assets/graphic-designs/*.{jpg,jpeg,png,webp,avif,gif,svg}', { eager: true, import: 'default' });

const designs = Object.entries(files)
  .map(([path, src]) => {
    const name = path.split('/').pop().replace(/\.[^.]+$/, '');
    return { id: name, src, title: TITLES[name] || '' };
  })
  .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

const placeholders = Array.from({ length: Math.max(0, MIN_CARDS - designs.length) }, (_, i) => ({
  id: `placeholder-${i + 1}`,
  src: '',
  title: '',
  ratio: PLACEHOLDER_RATIOS[(designs.length + i) % PLACEHOLDER_RATIOS.length],
}));

export const graphicDesigns = [...designs, ...placeholders];
