// #0005 부품 셋째 묶음: 9km 하늘과 제트기류(5막에서 만듦). 단색 면과 둥근 끝 선만 쓴다(반투명·흐림 없음).
//   gust(g, { x0, x1, n, t, yf(x, j) , sp, len, w, cols, seed, k })  왼쪽에서 오른쪽으로 달리는 바람 줄 n 개. yf = 줄 j 의 x 자리 높이. k 0..1 줄 수
//   beltEarth(g, x, y, r, { lon, lat }, t, front)  지구를 감는 제트기류(위도 40도 둘레에서 굽이친다). 뒤쪽 → 지구 → 앞쪽 순서로 두 번 부른다
//   flatMap(lon0, lat0, ppd) → { at(lon, lat), fill(g, 색) }  평면 지도. ppd = 위도 1도의 픽셀
//   sky9(g, t, { y })  9km 하늘(낮인데 짙다)과 발아래 구름 바다 · top(g, x, y, s)  위에서 본 떠 있는 서울(폭 s)
//   mask(g, x, y, s, t)  산소마스크(줄, 마스크, 공기 주머니) · jet(g, x, y, s, a)  위에서 본 여객기 · bendTree(g, x, y, h, a)  휘는 나무
import { C, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, line, ring } from './flat.js';
import { ortho } from './bodies.js';
import { LAND } from './geo-world.js';
import { KOREA } from './geo-korea.js';
import * as X from './sky-seoul.js';
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

export function gust(g, o) {
  const { x0, x1, n, t, yf } = o, sd = o.seed ?? 1, sp = o.sp ?? 900, L0 = o.len ?? 260, w0 = o.w ?? 8, cols = o.cols || [C.cream, C.day3, '#CFE0FB'], k = o.k ?? 1;
  for (let j = 0; j < n; j++) {
    if ((j + .5) / n > k) break; const L = L0 * (.55 + .9 * hash(j * 1.7 + sd)), P = x1 - x0 + L, v = sp * (.75 + .5 * hash(j * 2.9 + sd)), x = x0 - L + ((hash(j * 5.3 + sd) * P + t * v) % P), a = Math.max(x0, x), b = Math.min(x1, x + L); if (b - a < 6) continue;
    const pts = []; for (let i = 0; i <= 12; i++) { const px = lerp(a, b, i / 12); pts.push([px, yf(px, j)]); } line(g, pts, cols[j % cols.length], w0 * (.55 + .8 * hash(j * 3.7 + sd)));
  }
}

const jetLat = (lon, q) => 41 + q * 5 + 6.5 * Math.sin(((lon + 20) * 3 * Math.PI) / 180) + 2.2 * Math.sin(((lon - 40) * 5 * Math.PI) / 180);
export function beltEarth(g, x, y, r, o, t, front, kk = 1) {
  const pr = ortho(o.lon, o.lat), R = r * 1.045, at = (lon, q) => { const [a, b, c] = pr(lon, jetLat(lon, q)); return [x + a * R, y + b * R, c]; };
  const run = (f, col, w) => { let P = []; const fl = () => { if (P.length > 1) line(g, P, col, w); P = []; }; f((p) => { const vis = front ? p[2] > -.02 : p[2] <= .02; if (vis) P.push([p[0], p[1]]); else fl(); }); fl(); };
  run((put) => { for (let l = -180; l <= -180 + 360 * kk; l += 3) put(at(l, 0)); }, front ? '#86A8E8' : '#3C4897', r * .125);
  for (let j = 0; j < 42; j++) { const q = ((j % 5) - 2) * .52, L = 12 + 14 * hash(j), s = hash(j * 2.3) * 360 + t * (34 + 12 * hash(j + 9)); const l0 = (s % 360) - 180; if (l0 + 180 > 360 * kk) continue; run((put) => { for (let i = 0; i <= 8; i++) put(at(l0 + (L * i) / 8, q)); }, front ? (j % 3 ? C.cream : '#CFE0FB') : '#5466BC', r * (.012 + .01 * hash(j + 4))); }
  return at;
}

const D2R = Math.PI / 180;
// 일본 동쪽(경도 134도 밖)은 세계 지도가 너무 거칠어 해안선을 따로 적는다(대략의 경도·위도): 혼슈, 시코쿠 동쪽, 홋카이도, 사도
export const JAPAN = [
  [133.9, 35.52, 134.3, 35.6, 135, 35.7, 135.3, 35.76, 135.3, 35.5, 135.65, 35.52, 136.05, 35.7, 135.95, 35.95, 136.15, 36.25, 136.5, 36.45, 136.75, 36.85, 136.7, 37.2, 136.85, 37.4, 137.35, 37.52, 137.25, 37.25, 137, 37.1, 137.05, 36.85, 137.3, 36.75, 137.7, 37.03, 138.3, 37.2, 138.6, 37.45, 138.85, 37.85, 139.3, 38.1, 139.5, 38.45, 139.8, 38.9, 140.05, 39.4, 140.05, 39.75, 139.75, 39.9, 140, 40.2, 139.9, 40.6, 140.3, 40.9, 140.35, 41.22, 140.65, 41.18, 140.75, 40.87, 141.1, 40.9, 141.25, 41.2, 140.85, 41.2, 140.9, 41.52, 141.45, 41.4, 141.4, 41, 141.55, 40.5, 141.85, 40.1, 142.05, 39.6, 141.9, 39.2, 141.6, 38.9, 141.55, 38.35, 141.3, 38.42, 141, 38.25, 140.95, 37.8, 141.05, 37.4, 140.95, 36.95, 140.6, 36.4, 140.65, 36, 140.85, 35.72, 140.45, 35.5, 140.35, 35.15, 139.85, 34.92, 139.8, 35.3, 140.1, 35.6, 139.8, 35.65, 139.67, 35.28, 139.25, 35.28, 139.1, 35.1, 139.1, 34.85, 138.85, 34.62, 138.78, 35.05, 138.5, 35, 138.2, 34.6, 137.6, 34.65, 137.05, 34.6, 137.3, 34.75, 136.95, 34.85, 136.85, 35.05, 136.6, 34.95, 136.55, 34.65, 136.9, 34.4, 136.85, 34.25, 136.3, 34.1, 136, 33.65, 135.75, 33.45, 135.35, 33.75, 135.1, 34, 135.15, 34.3, 135.45, 34.6, 135.2, 34.7, 134.7, 34.78, 134.2, 34.7, 133.9, 34.5],
  [133.9, 34.36, 134.3, 34.33, 134.62, 34.22, 134.75, 33.83, 134.35, 33.6, 134.2, 33.25, 133.9, 33.5],
  [134.95, 34.6, 135, 34.4, 134.8, 34.2, 134.68, 34.28],
  [138.25, 37.82, 138.3, 38.1, 138.5, 38.33, 138.5, 38.05, 138.55, 37.95],
  [140.1, 41.42, 140.1, 41.8, 139.8, 42.2, 139.85, 42.6, 140.4, 42.95, 140.4, 43.33, 141, 43.2, 141.4, 43.35, 141.65, 44, 141.7, 45.35, 142, 45.45, 142.7, 44.75, 144.3, 43.95, 145.3, 44.3, 145.3, 43.35, 144.3, 43, 143.4, 42.4, 143.25, 41.95, 142.5, 42.25, 141.7, 42.6, 141, 42.32, 140.55, 42.58, 140.3, 42.28, 140.7, 42.1, 141.15, 41.82, 140.7, 41.78, 140.4, 41.45],
];
export const inJapan = (R) => { for (let i = 0; i < R.length; i += 2) if (R[i] < 129 || R[i] > 146.5 || R[i + 1] < 30 || R[i + 1] > 45.8) return false; return true; };
export function flatMap(lon0, lat0, ppd) {
  const kx = Math.cos(lat0 * D2R), at = (lon, lat) => [960 + (lon - lon0) * kx * ppd, 540 - (lat - lat0) * ppd];
  const put = (R) => { let hit = false; for (let i = 0; i < R.length; i += 2) if (Math.abs(R[i] - lon0) < 45 && Math.abs(R[i + 1] - lat0) < 30) { hit = true; break; } if (!hit) return; const p = new Path2D(); for (let i = 0; i < R.length; i += 2) { const [x, y] = at(R[i], R[i + 1]); i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; };
  // 동아시아 상자(경도 118~134, 위도 31~44.5)는 자세한 해안선(1:50m), 그 밖은 세계 지도(1:110m)
  const far = LAND.filter((R) => !inJapan(R)).map(put).filter(Boolean), near = [...KOREA, ...JAPAN].map(put).filter(Boolean), [bx0, by0] = at(118, 44.5), [bx1, by1] = at(134, 31), hole = new Path2D(); hole.rect(-20000, -20000, 40000, 40000); hole.rect(bx0 + 1, by0 + 1, bx1 - bx0 - 2, by1 - by0 - 2);
  return { at, fill(g, col) { g.save(); g.clip(hole, 'evenodd'); for (const p of far) fillP(g, p, col); g.restore(); for (const p of near) fillP(g, p, col); } };
}

export function sky9(g, t, o = {}) {
  const y = o.y ?? 0; g.fillStyle = o.top || C.n3; g.fillRect(-3000, -3000, 8000, 7000); [[380, '#3C4897'], [600, '#5466BC'], [760, '#7F95DE']].forEach(([a, c]) => { g.fillStyle = c; g.fillRect(-3000, a + y, 8000, 4000); }); X.cloudSea(g, -2200, 4200, (o.cy ?? 800) + y, { r: o.r ?? 76, t, seed: o.seed ?? 3 });
}

// 위에서 본 서울: 깎인 바위 테 → 땅 → 산 → 한강 → 건물 점
export const SEOUL = [[-.5, .02], [-.43, -.12], [-.28, -.1], [-.2, -.26], [-.08, -.34], [.06, -.44], [.2, -.42], [.24, -.22], [.38, -.12], [.5, .02], [.47, .2], [.3, .3], [.12, .4], [-.04, .36], [-.18, .4], [-.34, .28], [-.42, .16]];
export function top(g, x, y, s) {
  const P = blobP(SEOUL.map(([a, b]) => [x + a * s, y + b * s])), Q = blobP(SEOUL.map(([a, b]) => [x + a * s * 1.05, y + b * s * 1.05 + s * .035]));
  fillP(g, Q, C.rockD); fillP(g, blobP(SEOUL.map(([a, b]) => [x + a * s * 1.025, y + b * s * 1.025 + s * .016])), C.sandD); shade(g, P, C.mint, C.mintD, s * .012, s * .012);
  g.save(); g.clip(P);
  // 구역마다 빽빽한 건물(격자), 산은 비워 둔다
  const HL = [[.1, -.34, .12], [-.01, -.05, .045], [-.06, .34, .09], [.33, .2, .05], [-.26, -.1, .03]];
  for (let j = 0; j < 46; j++) for (let i = 0; i < 52; i++) { const h = hash(i * 7.3 + j * 3.1), a = -.5 + i * .0194 + (j % 2) * .006, b = -.45 + j * .0192; if (h < .2 || Math.abs(b + .008 - (.06 + .05 * Math.sin(a * 9))) < .05 || i % 9 === 4 || j % 8 === 3 || HL.some(([c, d, r]) => Math.hypot(a - c, b - d) < r + .012)) continue; const w = (.0105 + .006 * hash(i + j * 5)) * s; g.fillStyle = h < .5 ? C.cream : h < .78 ? C.creamD : h < .93 ? '#C6D5F6' : C.coral; g.fillRect(x + a * s, y + b * s, w, w * .85); }
  for (const [a, b, r] of HL) for (const [p, q, k] of [[-.4, .2, .75], [.45, .25, .7], [0, -.3, .8]]) shade(g, circleP(x + (a + p * r) * s, y + (b + q * r) * s, r * k * s), '#58DDB9', '#1E9C78', r * s * .1, r * s * .1);
  const rv = []; for (let i = 0; i <= 24; i++) { const a = -.56 + i * .047; rv.push([x + a * s, y + (.06 + .05 * Math.sin(a * 9)) * s]); } line(g, rv, C.blue, s * .05); for (const a of [-.3, -.12, .1, .28]) fillP(g, rrectP(x + a * s, y + (.06 + .05 * Math.sin(a * 9) - .035) * s, s * .008, s * .07, 1), C.cream);
  g.restore();
}

export function jet(g, x, y, s, a, col = C.cream, cd = C.coral) { g.save(); g.translate(x, y); g.rotate(a); fillP(g, polyP([[s * .2, s * .12], [-s * .25, s * .95], [-s * .5, s * .95], [-s * .25, s * .1], [-s * .25, -s * .1], [-s * .5, -s * .95], [-s * .25, -s * .95], [s * .2, -s * .12]]), '#C3CBF0'); fillP(g, polyP([[-s * .72, 0], [-s * .98, s * .42], [-s * 1.14, s * .42], [-s, 0], [-s * 1.14, -s * .42], [-s * .98, -s * .42]]), cd); fillP(g, rrectP(-s * 1.08, -s * .14, s * 2.1, s * .28, s * .14), col); fillP(g, rrectP(s * .78, -s * .08, s * .1, s * .16, s * .03), C.ink); g.restore(); }

// 산소마스크. (x, y) 마스크 가운데, s 폭
export function mask(g, x, y, s, t) {
  const k = s / 200, br = .5 + .5 * Math.sin(t * 2.4); g.save(); g.translate(x, y); g.rotate(.045 * Math.sin(t * 1.7)); g.scale(k, k);
  for (const d of [-1, 1]) line(g, [[d * 26, -1200], [d * 40, -108]], C.creamD, 5);
  // 머리끈(뒤) → 주머니 → 마스크
  g.save(); g.strokeStyle = '#9FB4E6'; g.lineWidth = 13; g.beginPath(); g.ellipse(0, -14, 152, 62, 0, 0, TAU); g.stroke(); g.restore();
  const b = 1 + .1 * br; shade(g, new Path2D(`M-20 112 L20 112 Q${72 * b} 136 ${70 * b} 210 Q${70 * b} 302 0 306 Q${-70 * b} 302 ${-70 * b} 210 Q${-72 * b} 136 -20 112 Z`), '#CFE0FB', '#A9C6F5', 12, 8); fillP(g, rrectP(-44 * b, 160, 13, 84, 6.5), '#FFF9EF'); for (const yy of [262, 278]) fillP(g, rrectP(-26, yy, 52, 5, 2.5), '#A9C6F5');
  fillP(g, rrectP(-22, 84, 44, 40, 8), C.ink);
  // 컵: 콧등은 좁고 턱 쪽은 넓다. 아래 빗살은 숨이 나가는 구멍
  const M = new Path2D('M-24 -112 Q0 -126 24 -112 Q44 -100 52 -62 Q60 -30 92 -8 Q112 10 106 48 Q98 98 44 106 Q0 112 -44 106 Q-98 98 -106 48 Q-112 10 -92 -8 Q-60 -30 -52 -62 Q-44 -100 -24 -112 Z'); shade(g, M, C.cream, C.creamD, 14, 10);
  fillP(g, new Path2D('M-14 -86 Q0 -94 14 -86 Q26 -78 31 -48 Q38 -14 64 6 Q78 18 72 44 Q64 72 34 76 Q0 80 -34 76 Q-64 72 -72 44 Q-78 18 -64 6 Q-38 -14 -31 -48 Q-26 -78 -14 -86 Z'), '#FFF9EF'); fillP(g, rrectP(-21, -70, 9, 40, 4.5), C.creamD);
  fillP(g, rrectP(-40, 24, 80, 40, 12), C.creamD); for (const a of [0, 1, 2]) fillP(g, rrectP(-30, 31 + a * 9.5, 60, 5, 2.5), C.n3);
  for (const d of [-1, 1]) { shade(g, rrectP(d * 108 - 15, 4, 30, 34, 9), C.mint, C.mintD, 3, 4); } g.restore();
}

export function bendTree(g, x, y, h, a, o = {}) { const P = []; for (let i = 0; i <= 8; i++) { const q = i / 8; P.push([x + a * h * q * q, y - h * .62 * q * (1 - .18 * Math.abs(a) * q)]); } line(g, P, '#7A5A8C', h * .09); const [tx, ty] = P[8], r = h * .3; shade(g, blobP([[tx - r * .95, ty + r * .1], [tx - r * .5, ty - r * .85], [tx + r * (.5 + a * .5), ty - r * .8], [tx + r * (1 + a * 1.1), ty - r * .02 + a * r * .25], [tx + r * (.5 + a * .5), ty + r * .72], [tx - r * .5, ty + r * .75]]), o.col || C.mint, o.colD || C.mintD, r * .16, r * .16); }
