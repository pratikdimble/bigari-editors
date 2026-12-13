// Realistic ocean for the whole page: one full-screen fragment shader.
//
//   uDive  0..1  hero scroll — camera drops from above the surface (sky, sun, glittering sea)
//                through the waterline into the water.
//   uDepth 0..1  whole-page scroll — shallow turquoise, light shafts, then murky blue and finally
//                near-black abyss (colour/falloff modelled on a real deep-water photograph).
//
// No textures and no dependencies: sky, sun, sea glitter, god rays, caustics, murk,
// vignette and dithering are all procedural.

export const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform float uDive;
uniform float uDepth;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}
float fbm3(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++){ v += a * noise(p); p = p * 2.07 + vec2(5.3, 11.7); a *= 0.5; }
  return v;
}

// tiling water caustics (iterated warp, after the classic "Dave Hoskins" formulation)
float caustic(vec2 uv, float time){
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = p; float c = 1.0; float inten = 0.0055;
  for (int n = 0; n < 4; n++){
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0; c = 1.17 - pow(max(c, 0.0001), 1.4);
  return pow(abs(c), 8.0);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  float t = uTime;
  float dive = uDive, depth = uDepth;

  // a brief refraction wobble while the camera crosses the surface
  float pulse = smoothstep(0.30, 0.62, dive) * (1.0 - smoothstep(0.62, 0.95, dive));
  uv.x += pulse * 0.0045 * sin(uv.y * 26.0 + t * 2.2) + pulse * 0.0022 * sin(uv.y * 71.0 - t * 2.7);
  uv.y += pulse * 0.0025 * sin(uv.x * 23.0 + t * 1.7);
  vec2 q = vec2(uv.x * asp, uv.y);

  // ---- waterline height: sits mid-screen at rest, rises past the top as you scroll
  float yl = mix(0.47, 1.42, smoothstep(0.04, 0.92, dive));
  float amp = 0.0035 + 0.012 * pulse;
  float ly  = yl + amp * (0.6 * sin(q.x * 6.5 + t * 1.1) + 0.8 * (noise(vec2(q.x * 9.0, t * 0.5)) - 0.5));
  float edge = smoothstep(-0.0035, 0.0035, uv.y - ly);   // 1 above the line (sky), 0 below

  // Only the part of the scene that is actually on screen is computed: above-water work is skipped once the
  // camera is fully submerged, and underwater work is skipped while still above it (uniform branches, free).
  vec3 sky = vec3(0.0), sea = vec3(0.0), under = vec3(0.0);
  if (dive < 0.995) {
    // ============================== SKY (early morning) ==============================
    float s = clamp((uv.y - yl) * 1.55, 0.0, 1.0);
    vec3 skyTop = vec3(0.13, 0.36, 0.55);
    vec3 skyMid = vec3(0.55, 0.74, 0.82);
    vec3 skyLow = vec3(0.98, 0.78, 0.60);
    sky = mix(skyLow, skyMid, smoothstep(0.0, 0.32, s));
    sky = mix(sky, skyTop, smoothstep(0.28, 1.0, s));
    vec2 sunP = vec2(0.5 * asp, yl + 0.19);
    float ds = length(q - sunP);
    sky += vec3(1.0, 0.70, 0.40) * (0.040 / (ds * ds + 0.040)) * 0.36;       // wide warm bloom
    sky += vec3(1.0, 0.88, 0.68) * (0.0025 / (ds * ds + 0.0025)) * 0.30;     // tight halo
    sky += vec3(1.0, 0.96, 0.86) * (1.0 - smoothstep(0.018, 0.024, ds)) * 1.6;       // disc
    float cl = fbm(vec2(q.x * 0.95 + t * 0.006, (uv.y - yl) * 4.6) * vec2(0.85, 1.0));
    float cm = smoothstep(0.50, 0.78, cl) * smoothstep(0.03, 0.26, s) * (1.0 - s * 0.55);
    vec3 cloudCol = mix(vec3(0.80, 0.62, 0.58), vec3(1.0, 0.92, 0.80), smoothstep(0.45, 0.85, cl));
    cloudCol = mix(cloudCol, cloudCol * vec3(1.15, 1.0, 0.9), exp(-ds * 3.0));
    sky = mix(sky, cloudCol, cm * 0.75);
    sky += vec3(1.0, 0.72, 0.5) * exp(-max(uv.y - yl, 0.0) * 9.0) * 0.28;    // horizon haze

    // ======================= SEA SEEN FROM ABOVE (camera at the surface) =======================
    float dd = max(yl - uv.y, 0.002);
    float z  = 0.28 / (dd + 0.012);
    vec2 wp  = vec2((uv.x - 0.5) * asp * z * 1.15, z * 1.35 + t * 0.22);
    float sw = fbm3(wp * vec2(1.0, 1.9) + vec2(t * 0.05, 0.0));
    float sw2 = noise(wp * vec2(3.4, 8.0) + vec2(0.0, t * 0.9));
    float far = exp(-dd * 5.0);
    vec3 seaDeep = vec3(0.010, 0.215, 0.330);
    vec3 seaFar  = vec3(0.30, 0.56, 0.66);
    sea = mix(seaDeep, seaFar, pow(far, 1.1));
    sea *= 0.78 + 0.45 * sw;
    float sx = (uv.x - 0.5) * asp * 4.2 / (0.35 + 1.8 * far);
    float sunCol = exp(-sx * sx);
    float glit = pow(smoothstep(0.55, 0.95, sw2 * 0.6 + sw * 0.55), 3.0);
    sea += vec3(1.0, 0.86, 0.62) * glit * sunCol * (0.6 + 2.6 * far);
    sea += vec3(1.0, 0.72, 0.45) * sunCol * pow(far, 0.8) * 0.45;                       // soft reflection column

  }
  if (dive > 0.15) {
    // ======================= UNDERWATER (camera submerged) =======================
    float dy = 1.0 - uv.y;                                  // 0 at the top of the screen
    float dp = clamp(depth * 0.92 + dy * (0.30 - 0.12 * depth), 0.0, 1.0);
    vec3 shallow = vec3(0.14, 0.60, 0.70);
    vec3 midc    = vec3(0.015, 0.215, 0.345);
    vec3 deepc   = vec3(0.004, 0.045, 0.090);
    under = mix(shallow, midc, smoothstep(0.0, 0.48, dp));
    under = mix(under, deepc, smoothstep(0.34, 0.95, dp));

    // slow drifting murk: darker clouds of suspended matter, as in the reference photo
    float murk = fbm(q * vec2(1.25, 1.9) + vec2(t * 0.012, -t * 0.009));
    float murk2 = fbm3(q * vec2(2.6, 3.4) + vec2(-t * 0.02, t * 0.014) + 7.0);
    under *= mix(0.42, 1.22, smoothstep(0.22, 0.78, murk * 0.75 + murk2 * 0.35));

    // god rays — a cone of shafts fanning out of a bright point above the frame
    vec2 src = vec2(0.40 * asp, 1.38);
    vec2 d = q - src;
    float ang = atan(d.x, -d.y);
    float r1 = noise(vec2(ang * 17.0, t * 0.07));
    float r2 = noise(vec2(ang * 43.0 + 3.0, -t * 0.05));
    float r3 = noise(vec2(ang * 9.0 - 6.0, t * 0.03));
    float rays = smoothstep(0.30, 0.92, r1 * 0.5 + r2 * 0.28 + r3 * 0.32);
    rays *= 1.0 - smoothstep(0.05, 1.05, abs(ang));
    rays *= exp(-length(d) * 0.78);
    rays *= 0.55 + 0.9 * murk;                           // shafts break up where the water is thick
    float rayAmt = mix(1.0, 0.30, smoothstep(0.0, 1.0, depth));
    under += vec3(0.46, 0.80, 0.88) * rays * rayAmt * 0.62;

    // bright ceiling: the surface seen from below, rippling
    float ceilM = smoothstep(0.50, 1.02, uv.y);
    float ceilRip = 0.62 + 0.55 * fbm3(vec2(q.x * 3.2 + t * 0.05, uv.y * 14.0 - t * 0.12));
    float ceilAmt = ceilM * ceilM * (1.0 - smoothstep(0.0, 0.55, depth));
    under = mix(under, vec3(0.70, 0.94, 0.97) * ceilRip, ceilAmt * 0.72);

    // caustic net shimmering in the shallows
    float cAmt = (1.0 - smoothstep(0.02, 0.38, depth)) * smoothstep(0.10, 0.95, uv.y) * 0.34;
    if (cAmt > 0.002) under += vec3(0.55, 0.88, 0.92) * min(caustic(q * 0.55 + vec2(0.0, t * 0.01), t * 0.45), 4.0) * cAmt;

    // faint glow at the very bottom of the abyss
    under += vec3(0.0, 0.10, 0.16) * smoothstep(0.55, 1.0, depth) * (1.0 - smoothstep(0.0, 0.35, uv.y)) * 0.5;

    // heavy vignette (grows with depth) — the abyss closes in on the edges
    float vg = 1.0 - smoothstep(0.20, 1.28, length((uv - vec2(0.47, 0.56)) * vec2(1.05, 1.25)));
    under *= mix(0.90, mix(0.34, 0.16, depth), 1.0 - vg);

  }

  // ---------- compose ----------
  vec3 water = mix(sea, under, smoothstep(0.16, 0.55, dive));
  vec3 col = mix(water, sky, edge);

  // meniscus: bright film on the waterline, and light spilling into the water just below it
  float lm = exp(-abs(uv.y - ly) * 190.0);
  col += vec3(1.0, 0.93, 0.80) * lm * (0.18 + 0.3 * pulse);
  col += vec3(0.55, 0.85, 0.92) * exp(-max(ly - uv.y, 0.0) * 8.0) * (1.0 - edge) * smoothstep(0.12, 0.5, dive) * 0.42;

  // a little film curve + dithering to kill banding in the long dark gradients
  col = col / (1.0 + 0.12 * col);
  col = pow(max(col, 0.0), vec3(0.96));
  col += (hash(gl_FragCoord.xy + fract(t) * 91.7) - 0.5) / 160.0;
  col = max(col, vec3(0.0));
  if (!(col.r >= 0.0 && col.g >= 0.0 && col.b >= 0.0)) col = vec3(0.0, 0.2, 0.3);   // never let a NaN turn the page white
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}
`;

// Conservative fallback: no pow(), no atan(), no loops, no noise textures. Same palette and the
// same uDive / uDepth behaviour, so the page still reads as sky -> surface -> deep water even on
// a driver that mishandles the full shader above.
export const FRAG_SAFE = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform float uDive;
uniform float uDepth;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  float yl = mix(0.47, 1.42, smoothstep(0.04, 0.92, uDive));
  // sky
  float s = clamp((uv.y - yl) * 1.55, 0.0, 1.0);
  vec3 sky = mix(vec3(0.98, 0.78, 0.60), vec3(0.55, 0.74, 0.82), smoothstep(0.0, 0.32, s));
  sky = mix(sky, vec3(0.13, 0.36, 0.55), smoothstep(0.28, 1.0, s));
  vec2 dsun = vec2((uv.x - 0.5) * asp, uv.y - (yl + 0.19));
  float ds2 = dot(dsun, dsun);
  sky += vec3(1.0, 0.75, 0.45) * (0.04 / (ds2 + 0.04)) * 0.4 + vec3(1.0, 0.95, 0.85) * (0.002 / (ds2 + 0.002)) * 0.5;
  // sea from above
  float dd = clamp(yl - uv.y, 0.0, 1.0);
  vec3 sea = mix(vec3(0.30, 0.56, 0.66), vec3(0.01, 0.215, 0.33), clamp(dd * 4.0, 0.0, 1.0));
  // underwater
  float dp = clamp(uDepth * 0.92 + (1.0 - uv.y) * 0.25, 0.0, 1.0);
  vec3 under = mix(vec3(0.14, 0.60, 0.70), vec3(0.015, 0.215, 0.345), smoothstep(0.0, 0.48, dp));
  under = mix(under, vec3(0.004, 0.045, 0.09), smoothstep(0.34, 0.95, dp));
  float shaft = 0.5 + 0.5 * sin((uv.x - 0.4) * asp * 16.0 + sin(uv.y * 3.0 + uTime * 0.2) * 0.8);
  under += vec3(0.30, 0.55, 0.60) * shaft * shaft * smoothstep(0.1, 1.0, uv.y) * (1.0 - uDepth * 0.7) * 0.35;
  float vg = clamp(length((uv - vec2(0.5, 0.55)) * vec2(1.0, 1.2)), 0.0, 1.2);
  under *= 1.0 - vg * vg * 0.5;
  vec3 water = mix(sea, under, smoothstep(0.16, 0.55, uDive));
  float edge = smoothstep(-0.003, 0.003, uv.y - yl);
  vec3 col = mix(water, sky, edge);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
