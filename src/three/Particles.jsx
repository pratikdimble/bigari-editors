import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { depth, isLowEnd } from '../utils/motion';
import { onActive } from '../utils/activity';

// Deterministic PRNG keeps the layout stable and render-pure.
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Round, soft-edged sprite (a plain square point looks like a pixel, not a speck of silt).
function softSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Hollow bubble: faint rim + a bright specular dot.
function bubbleSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;
  g.beginPath(); g.arc(32, 32, 26, 0, Math.PI * 2); g.stroke();
  const f = g.createRadialGradient(32, 32, 10, 32, 32, 28);
  f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(1, 'rgba(255,255,255,.18)');
  g.fillStyle = f; g.beginPath(); g.arc(32, 32, 27, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(23, 22, 4.5, 0, Math.PI * 2); g.fill();
  return new THREE.CanvasTexture(c);
}

// One Points draw call per layer. `rise` > 0: bubbles drift up; `rise` < 0: marine snow sinks slowly.
function Layer({ count, size, opacity, rise, spread, seed, sprite, tint, fade }) {
  const ref = useRef();
  const map = useMemo(sprite, [sprite]);
  const { pos, speed, phase } = useMemo(() => {
    const rand = rng(seed), pos = new Float32Array(count * 3), speed = new Float32Array(count), phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(rand() - 0.5) * 18, (rand() - 0.5) * 12, (rand() - 0.5) * spread], i * 3);
      speed[i] = 0.4 + rand() * 0.9; phase[i] = rand() * 6.28;
    }
    return { pos, speed, phase };
  }, [count, seed, spread]);
  const base = useMemo(() => new THREE.Color(tint), [tint]);
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);   // after an idle pause the first delta is huge; never let particles jump
    const a = ref.current.geometry.attributes.position, t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i) + rise * speed[i] * dt * (1 - depth.p * 0.5);
      if (y > 6.5) y = -6.5; else if (y < -6.5) y = 6.5;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(t * 0.4 + phase[i]) * dt * 0.05);   // gentle current
    }
    a.needsUpdate = true;
    ref.current.material.color.copy(base);
    ref.current.material.opacity = opacity * fade(depth.p, depth.dive);
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial map={map} size={size} transparent depthWrite={false} sizeAttenuation blending={THREE.NormalBlending} />
    </points>
  );
}

// Fades: only below the surface (dive), thinning out in the abyss.
const snowFade = (p, dive) => Math.min(1, Math.max(0, (dive - 0.55) / 0.35)) * (0.9 - p * 0.35);
const bubbleFade = (p, dive) => Math.min(1, Math.max(0, (dive - 0.6) / 0.3)) * Math.max(0, 1 - p * 2.2);

export default function Particles() {
  const m = isLowEnd();
  // Only animate while the visitor is scrolling (plus a short tail); otherwise the canvas rests on its last frame.
  const [on, setOn] = useState(true);
  useEffect(() => {
    let t;
    const wake = () => { setOn(true); clearTimeout(t); t = setTimeout(() => setOn(false), 2200); };
    wake();
    const off = onActive(wake);
    return () => { off(); clearTimeout(t); };
  }, []);
  return (
    <div className="particles" aria-hidden="true">
      <Canvas frameloop={on ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 55 }} gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}>
        {/* far, tiny, many */}
        <Layer count={m ? 120 : 420} size={0.03} opacity={0.5} rise={-0.05} spread={10} seed={7} sprite={softSprite} tint="#bfe3ee" fade={snowFade} />
        {/* near, big, blurry, few — gives depth of field */}
        <Layer count={m ? 14 : 40} size={0.16} opacity={0.12} rise={-0.04} spread={4} seed={21} sprite={softSprite} tint="#cfeef5" fade={snowFade} />
        <Layer count={m ? 10 : 26} size={0.11} opacity={0.7} rise={0.7} spread={7} seed={33} sprite={bubbleSprite} tint="#ffffff" fade={bubbleFade} />
      </Canvas>
    </div>
  );
}
