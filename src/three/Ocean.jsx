import { useEffect, useRef } from 'react';
import { depth, reduced, isMobile, isLowEnd } from '../utils/motion';
import { VERT, FRAG, FRAG_SAFE } from './oceanShader';
import { onActive, sinceActive, markOceanReady, shown } from '../utils/activity';

// Full-screen procedural ocean (see oceanShader.js). Plain WebGL: one triangle, one draw call.
// Draws ON DEMAND: a short ambient intro, then only while the visitor scrolls/resizes (plus an ease-out tail).
// Between interactions the last frame simply stays on screen and no GPU work happens.
// Reads the shared scroll state (depth.dive / depth.p) and eases toward it every frame so the
// descent feels weighty instead of stepping with the wheel. If WebGL is unavailable the CSS
// gradient on .ocean::before stays visible, so the page still works.
export default function Ocean() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) { console.error('[Ocean] WebGL not available'); markOceanReady(); return undefined; }
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
      console.error('[Ocean] shader compile failed:', gl.getShaderInfoLog(sh));
      return null;
    };
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    let uRes, uTime, uDive, uDepth;
    const build = (frag) => {
      const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, frag);
      if (!vs || !fs) return false;
      const p = gl.createProgram();
      gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('[Ocean] link failed:', gl.getProgramInfoLog(p)); return false; }
      gl.useProgram(p);
      const loc = gl.getAttribLocation(p, 'aPos');
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uRes = gl.getUniformLocation(p, 'uRes'); uTime = gl.getUniformLocation(p, 'uTime');
      uDive = gl.getUniformLocation(p, 'uDive'); uDepth = gl.getUniformLocation(p, 'uDepth');
      if (canvas.width) gl.uniform2f(uRes, canvas.width, canvas.height);
      return true;
    };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const dev = import.meta.env.DEV;   // keep the console quiet in production
    if (dev) console.info('[Ocean] running on', dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown GPU');
    let mode = 'full';
    if (!build(FRAG)) { mode = 'safe'; if (!build(FRAG_SAFE)) { canvas.style.display = 'none'; markOceanReady(); return undefined; } }

    // Soft imagery, so render below native resolution and let the browser upscale — much cheaper.
    // Starts at a sensible size for the device, then adapts to the real frame rate (see frame()).
    let scale = isMobile() ? 0.45 : isLowEnd() ? 0.55 : 0.7;
    const MIN_SCALE = 0.3;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.round(window.innerWidth * dpr * scale));
      canvas.height = Math.max(2, Math.round(window.innerHeight * dpr * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    const onResize = () => { resize(); wake(); };
    window.addEventListener('resize', onResize);

    const still = reduced();
    let checks = 0, acc = 0, n = 0, warm = 0;
    let raf = 0, last = performance.now(), time = 0, dive = depth.dive, dp = depth.p;
    const AMBIENT_MS = 5000, TAIL_MS = 1600, born = performance.now();
    const busy = (now) => (shown.t ? now - shown.t < AMBIENT_MS : now - born < 9000) || sinceActive() < TAIL_MS
      || Math.abs(depth.dive - dive) > 0.0008 || Math.abs(depth.p - dp) > 0.0008;
    function wake() { if (!raf && !document.hidden) { last = performance.now(); warm = 0; raf = requestAnimationFrame(frame); } }
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!still) time += dt;
      const k = 1 - Math.exp(-dt * 5);
      dive += (depth.dive - dive) * k;
      dp += (depth.p - dp) * k;
      // Adaptive quality: if frames average slower than ~36 fps, render fewer pixels (the image is soft
      // anyway). At the lowest size on a very slow device, switch to the simple shader. Never scales back up.
      if (!document.hidden && ++warm > 12) {
        acc += dt; n++;
        if (n >= 40) {
          const avg = acc / n; acc = 0; n = 0;
          if (avg > 0.028 && scale > MIN_SCALE) { scale = Math.max(MIN_SCALE, scale * 0.8); resize(); }
          else if (avg > 0.045 && mode === 'full') { if (build(FRAG_SAFE)) mode = 'safe'; }
        }
      }
      gl.uniform1f(uTime, time + 4);
      gl.uniform1f(uDive, dive);
      gl.uniform1f(uDepth, dp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Self-check: the lower corners are always water (never white). If the driver turned the full
      // shader into a white screen, fall back to the simple shader, and hide the canvas if that fails too.
      if (checks < 6 && ++checks > 2) {
        const px = new Uint8Array(4); let white = 0;
        [[0.12, 0.1], [0.88, 0.1], [0.5, 0.18]].forEach(([x, y]) => {
          gl.readPixels(Math.floor(canvas.width * x), Math.floor(canvas.height * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          if (px[0] > 235 && px[1] > 235 && px[2] > 235) white++;
        });
        if (white >= 2) {
          console.warn('[Ocean] ' + mode + ' shader rendered white on this GPU');
          if (mode === 'full' && build(FRAG_SAFE)) { mode = 'safe'; checks = 0; }
          else { canvas.style.display = 'none'; markOceanReady(); raf = 0; return; }
        } else if (checks === 3 && dev) console.info('[Ocean] ' + mode + ' shader OK');
      }
      if (checks === 3) markOceanReady();
      raf = busy(now) ? requestAnimationFrame(frame) : 0;   // idle: stop; wake() restarts on interaction
    };
    const onVis = () => { cancelAnimationFrame(raf); raf = 0; wake(); };
    document.addEventListener('visibilitychange', onVis);
    // If the GPU resets, stop drawing and let the CSS gradient on .ocean::before show instead of a frozen frame.
    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; canvas.style.display = 'none'; };
    canvas.addEventListener('webglcontextlost', onLost);
    const offActive = onActive(wake);
    wake();
    return () => {
      cancelAnimationFrame(raf); raf = 0;
      offActive();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      // Do not loseContext() here: React StrictMode re-runs this effect on the same canvas, and a lost
      // context would make every shader fail to compile on the second run.
    };
  }, []);
  return <canvas ref={ref} className="ocean-gl" aria-hidden="true" />;
}
