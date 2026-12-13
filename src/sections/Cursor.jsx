import { useEffect, useRef } from 'react';
import { reduced } from '../utils/motion';

// Soft ring cursor: grows on interactive elements, shows VIEW / PLAY / EXPLORE on [data-cursor]. Fine pointers only.
export default function Cursor() {
  const ring = useRef(null), label = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduced()) return;
    document.body.classList.add('has-cursor');
    let x = -100, y = -100, cx = x, cy = y, raf = 0;
    const move = (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(tick); };
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor]'), a = e.target.closest?.('a,button');
      label.current.textContent = t ? t.dataset.cursor : '';
      ring.current.dataset.state = t ? 'label' : a ? 'link' : '';
    };
    function tick() {
      cx += (x - cx) * 0.16; cy += (y - cy) * 0.16;
      ring.current.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      // rest when the ring has caught up with the pointer (no idle 60fps loop)
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    }
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', over);
    return () => { cancelAnimationFrame(raf); document.body.classList.remove('has-cursor'); window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over); };
  }, []);
  return <div className="cursor" ref={ring} aria-hidden="true"><span ref={label} /></div>;
}
