import { useEffect, useRef } from 'react';
import { reduced } from '../utils/motion';

const START_DELAY = 3000; // first auto-scroll, ms after mount
const RESUME_DELAY = 3500; // resume auto-scroll, ms after the last interaction

// A horizontally-scrolling row shared by the Instagram and graphic-design galleries: very slow
// auto-scroll that pauses for hover, drag, wheel, touch or the arrow buttons, and resumes a
// few seconds later. The caller renders its items twice (for a seamless loop) as `children`.
export default function ScrollRow({ children, speed = 22, ariaLabel, loop = false, className = '' }) {
  const track = useRef(null);
  const hovering = useRef(false);
  const dragging = useRef(false);
  const lastEnd = useRef(0);
  const mountedAt = useRef(0);
  const drag = useRef({ x: 0, left: 0 });
  const pending = useRef(false); // mouse is down, but not yet moved far enough to count as a drag
  const moved = useRef(false); // a real drag happened -> swallow the click that follows

  useEffect(() => {
    if (!loop || reduced()) return undefined;
    mountedAt.current = Date.now();
    let raf, prev;
    const idle = () => {
      if (hovering.current || dragging.current) return false;
      const now = Date.now();
      return lastEnd.current === 0 ? now - mountedAt.current > START_DELAY : now - lastEnd.current > RESUME_DELAY;
    };
    const tick = (t) => {
      if (prev === undefined) prev = t;
      const dt = (t - prev) / 1000;
      prev = t;
      const el = track.current;
      if (el && idle()) {
        const half = el.scrollWidth / 2;
        el.scrollLeft += speed * dt;
        if (el.scrollLeft >= half) el.scrollLeft -= half;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed, loop]);

  const mark = () => { lastEnd.current = Date.now(); };

  const onWheel = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) track.current.scrollLeft += e.deltaY;
    mark();
  };
  const onPointerDown = (e) => {
    mark();
    moved.current = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return; // touch/pen keep native scrolling
    pending.current = true;
    drag.current = { x: e.clientX, left: track.current.scrollLeft };
  };
  const onPointerMove = (e) => {
    if (!pending.current || e.pointerType !== 'mouse') return;
    const dx = e.clientX - drag.current.x;
    if (!dragging.current) {
      if (Math.abs(dx) < 6) return; // below the threshold it is still a click
      dragging.current = true;
      moved.current = true;
      track.current.setPointerCapture(e.pointerId); // capture only once it is a real drag
      track.current.classList.add('is-dragging');
    }
    track.current.scrollLeft = drag.current.left - dx;
  };
  const endDrag = (e) => {
    mark();
    if (!e || e.pointerType === 'mouse') {
      pending.current = false;
      dragging.current = false;
      track.current?.classList.remove('is-dragging');
    }
  };
  // After a real drag, don't let the release open a reel / video.
  const onClickCapture = (e) => {
    if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; }
  };
  const nudge = (dir) => {
    track.current.scrollBy({ left: dir * track.current.clientWidth * 0.82, behavior: 'smooth' });
    mark();
  };

  return (
    <div className="scroll-row">
      <div
        ref={track}
        className={`scroll-track ${className}`.trim()}
        role="list"
        aria-label={ariaLabel}
        onWheel={onWheel}
        onClickCapture={onClickCapture}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        onTouchStart={() => { dragging.current = true; mark(); }}
        onTouchEnd={() => { dragging.current = false; mark(); }}
        onMouseEnter={() => { hovering.current = true; mark(); }}
        onMouseLeave={() => { hovering.current = false; mark(); }}
      >
        {children}
      </div>
      <button type="button" className="row-arrow left" aria-label="Scroll left" onClick={() => nudge(-1)}>‹</button>
      <button type="button" className="row-arrow right" aria-label="Scroll right" onClick={() => nudge(1)}>›</button>
    </div>
  );
}
