import { useEffect, useState } from 'react';
import { brand } from '../data/site';

const MIN_MS = 1400;   // always show the brand moment at least this long
const MAX_MS = 4500;   // never hold the visitor longer than this, whatever is still loading

// The page behind is already mounted and doing its heavy setup (fonts, WebGL shader, layout) while this
// shows, so when it fades out the site is ready and smooth instead of stuttering in afterwards.
export default function Preloader({ ready, onDone }) {
  const [out, setOut] = useState(false);
  const [minDone, setMinDone] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setMinDone(true), MIN_MS);
    const b = setTimeout(() => setOut(true), MAX_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  useEffect(() => {
    if (minDone && ready) setOut(true);
  }, [minDone, ready]);
  useEffect(() => {
    if (!out) return undefined;
    const t = setTimeout(onDone, 800);   // matches the .8s fade in CSS
    return () => clearTimeout(t);
  }, [out, onDone]);
  return (
    <div className={`preloader ${out ? 'out' : ''}`} role="status" aria-label="Loading">
      <span className="pre-brand">{brand}</span>
      <span className="pre-line" aria-hidden="true"><i /></span>
      <span className="pre-text">Entering the water</span>
    </div>
  );
}
