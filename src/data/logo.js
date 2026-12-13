// ONE place to change the site logo (navbar + footer + browser-tab icon).
//
// To change the logo:
//   1. Put the new image in  src/assets/logo/  and name it  logo.png  (replace the old one)
//      -> navbar, footer and browser-tab icon all update by themselves.
//   2. Using another file type or name? Set LOGO_FILE below, e.g. 'brand.svg'.
//
// Any shape works (square, wide, with or without a transparent background): the logo is only
// scaled to the heights below, never cropped, stretched or framed. A PNG with a transparent
// background (about 512px tall) looks best.
import { brandName } from './site';

const LOGO_FILE = 'logo.png';

export const logo = {
  alt: brandName,      // read by screen readers / shown if the image fails to load
  height: 52,          // navbar logo height in px on desktop
  heightMobile: 44,    // navbar logo height in px on phones
  heightFooter: 72,    // footer logo height in px
};

const files = import.meta.glob('../assets/logo/*.{png,jpg,jpeg,webp,svg}', { eager: true, import: 'default' });
const match = Object.entries(files).find(([path]) => path.split('/').pop() === LOGO_FILE);
// Falls back to the first image in the folder if LOGO_FILE is not found.
export const logoSrc = match ? match[1] : Object.values(files)[0] || '';
