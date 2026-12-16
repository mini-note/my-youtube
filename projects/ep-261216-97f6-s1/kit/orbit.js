// #0005 부품 다섯째 묶음: 100km 위와 실제 세계로 돌아오기(7막에서 만듦). 단색 면 + 그림자 한 단계.
//   globe(g, { lon, lat, h, tlon, tlat, th, F, t })  높이 h km 에서 (tlon, tlat, 높이 th km) 를 바라본 지구(실제 투시, 공기 띠도 실제 비율). 화면 가운데 (960, 540)
//     → { at(lon, lat, km) → [x, y, 1km 의 px] }. F = 초점 거리(px): 목표까지 거리 d km 이면 화면 폭은 1920 / F × d km
//   under(g, x, y, w, h)  땅에서 올려다본 서울 밑면 · ghostPot(g, x, y, s, rot, 색)  점선 냄비(상상)
//   tube(g, { t, seats })  비행기 단면(객실 옆모습) · seat(g, x, y, s)  좌석(오른쪽을 본다, y 앉는 면)
import { C, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, line } from './flat.js';
import { LAND } from './geo-world.js';
import { KOREA } from './geo-korea.js';
import { JAPAN, inJapan, SEOUL } from './wind.js';
const RE = 6371, D2R = Math.PI / 180, hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const V = (lon, lat, r = 1) => { const a = lon * D2R, b = lat * D2R, c = Math.cos(b); return [c * Math.cos(a) * r, c * Math.sin(a) * r, Math.sin(b) * r]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// 긴 변(잘린 지도의 곧은 변)은 0.4도마다 나눠 둥근 지구를 따라가게 한다
const ringV = (R) => { const o = [], n = R.length; for (let i = 0; i < n; i += 2) { const a = R[i], b = R[i + 1], c = R[(i + 2) % n], d = R[(i + 3) % n], m = Math.abs(c - a) > 180 ? 1 : Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / .4)); for (let j = 0; j < m; j++) o.push(V(a + ((c - a) * j) / m, b + ((d - b) * j) / m)); } return o; };
const FAR = LAND.filter((R) => !inJapan(R)).map(ringV), NEARK = KOREA.map(ringV), NEARJ = JAPAN.map(ringV);
const RIDGE = [[128.75, 37.3, .85, .13, 118], [128.1, 38.4, .6, .12, 125], [127.75, 35.4, .5, .12, 70], [128.0, 36.4, .5, .11, 55], [127.0, 40.2, .9, .15, 60], [128.4, 41.5, .9, .15, 40], [125.9, 40.5, .6, .12, 35]].map(([x, y, L, H, r]) => { const c = Math.cos(r * D2R), s = Math.sin(r * D2R); return [...Array(22)].map((_, j) => { const a = (j / 22) * TAU, p = Math.cos(a) * L, q = Math.sin(a) * H; return V(x + (p * c - q * s) / Math.cos(y * D2R), y + p * s + q * c); }); });
const BOX = (() => { const p = []; for (let i = 0; i <= 16; i++) p.push(V(118.05 + i * .995, 44.45)); for (let i = 0; i <= 12; i++) p.push(V(133.97, 44.45 - i * 1.117)); for (let i = 16; i >= 0; i--) p.push(V(118.05 + i * .995, 31.05)); for (let i = 12; i >= 0; i--) p.push(V(118.05, 44.45 - i * 1.117)); return p; })();
const CLOUD = [...Array(46)].map((_, i) => ({ lon: 92 + hash(i * 1.7) * 74, lat: 14 + hash(i * 3.3) * 40, L: 1.4 + 3.4 * hash(i + 5), H: .32 + .34 * hash(i + 8) })).filter((c) => !(c.lon > 122 && c.lon < 133 && c.lat > 32.5 && c.lat < 43.5));

export function globe(g, o) {
  const C0 = V(o.lon, o.lat, 1 + o.h / RE), T = V(o.tlon, o.tlat, 1 + (o.th || 0) / RE), c = nrm(C0), f = nrm(sub(T, C0)), r = nrm(cross(f, c)), u = cross(r, f), D = 1 + o.h / RE, F = o.F ?? 1400, NZ = .004, t = o.t || 0;
  const cam = (p) => { const v = sub(p, C0); return [dot(v, r), dot(v, u), dot(v, f)]; }, scr = (q) => [960 + (F * q[0]) / q[2], 540 - (F * q[1]) / q[2]];
  const path = (P3) => { const Q = P3.map(cam), out = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; if (a[2] > NZ) out.push(scr(a)); if ((a[2] > NZ) !== (b[2] > NZ)) { const k = (NZ - a[2]) / (b[2] - a[2]); out.push(scr([lerp(a[0], b[0], k), lerp(a[1], b[1], k), NZ])); } } return out.length > 2 ? polyP(out) : null; };
  // 지평선 너머의 점은 지평선 위로 옮긴다
  const lim = 1 / D, ca = lim, sa = Math.sqrt(1 - lim * lim);
  const clampH = (P) => { let vis = false; const R = P.map((p) => { const k = dot(p, c); if (k >= lim) { vis = true; return p; } const q = nrm([p[0] - k * c[0], p[1] - k * c[1], p[2] - k * c[2]]); return [c[0] * ca + q[0] * sa, c[1] * ca + q[1] * sa, c[2] * ca + q[2] * sa]; }); return vis ? R : null; };
  const e1 = nrm(cross(c, [0, 0, 1])), e2 = cross(c, e1);
  const shell = (km) => { const ra = 1 + km / RE, k = ra / D; if (k >= 1) return null; const s = Math.sqrt(1 - k * k), P = []; for (let i = 0; i < 360; i++) { const a = (i / 360) * TAU, x = Math.cos(a) * s, y = Math.sin(a) * s; P.push([0, 1, 2].map((j) => ra * (c[j] * k + e1[j] * x + e2[j] * y))); } return path(P); };
  for (const [km, col] of [[100, C.n2], [55, C.n3], [24, '#3E5FC6'], [11, C.day3]]) { const p = shell(km); if (p) fillP(g, p, col); }
  const sea = shell(0); fillP(g, sea, C.blue); g.save(); g.clip(sea);
  const put = (P, col, dk) => { const Q = clampH(P); if (!Q) return; const p = path(Q); if (!p) return; if (dk) { g.save(); g.translate(0, 4); fillP(g, p, C.blueD); g.restore(); } fillP(g, p, col); };
  for (const P of FAR) put(P, C.mint); put(BOX, C.blue);
  { const Q = clampH(BOX), p = Q && path(Q); if (p) { g.save(); g.clip(p); for (const P of NEARK) { const R = clampH(P), s = R && path(R); if (s) { g.save(); g.translate(0, 4); fillP(g, s, C.blueD); g.restore(); } } g.restore(); } }
  for (const P of NEARK) put(P, C.mint); for (const P of NEARJ) put(P, C.mint, true); for (const P of RIDGE) put(P, C.mintD);
  CLOUD.forEach((k, i) => { const P = []; const lon = k.lon + t * .12; for (let j = 0; j < 22; j++) { const a = (j / 22) * TAU, x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .6), y = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .6); P.push(V(lon + (x * k.L) / Math.cos(k.lat * D2R), k.lat + y * k.H)); } put(P, i % 3 ? C.cream : '#CFE0FB'); });
  g.restore();
  return { at: (lon, lat, km = 0) => { const q = cam(V(lon, lat, 1 + km / RE)), s = scr(q); return [s[0], s[1], F / (q[2] * RE)]; } };
}

// ── 땅에서 올려다본 서울: 깎인 바위 밑면. 폭 w, 눌린 높이 h
export function under(g, x, y, w, h) {
  const at = (a, b, k = 1) => [x - a * w * k, y + b * h * 1.18 * k], P = blobP(SEOUL.map(([a, b]) => at(a, b)));
  shade(g, P, '#8F86C4', '#5F5A9E', 0, -h * .07); g.save(); g.clip(P);
  const n = SEOUL.length; for (let i = 0; i < n; i++) { const [a, b] = SEOUL[i], [p, q] = SEOUL[(i + 1) % n], k = .52 + .2 * hash(i + 3), k2 = .52 + .2 * hash(((i + 1) % n) + 3); fillP(g, polyP([at(a, b, 1.1), at(p, q, 1.1), at(p, q, k2), at(a, b, k)]), ['#A79ED6', '#7D76B6', '#968DCB'][i % 3]); }
  for (let i = 0; i < 9; i++) { const a = -.3 + hash(i * 2.1) * .6, b = -.2 + hash(i * 4.7) * .4, s = .05 + .05 * hash(i); fillP(g, polyP([at(a - s, b), at(a, b - s * 1.1), at(a + s, b + s * .2), at(a + s * .2, b + s)]), i % 2 ? '#7D76B6' : '#A79ED6'); }
  g.restore();
}
export function ghostPot(g, x, y, s, rot = 0, col = C.cream) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s / 200, s / 200); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([2, 11]);
  g.stroke(new Path2D('M-100 -88 L-86 -14 Q-83 0 -68 0 L68 0 Q83 0 86 -14 L100 -88')); g.stroke(ellipseP(0, -88, 100, 20)); for (const d of [-1, 1]) g.stroke(new Path2D(`M${d * 98} -78 L${d * 128} -78 L${d * 128} -62 L${d * 96} -62`)); g.restore();
}

// ── 좌석과 객실
export function seat(g, x, y, s = 1, col = C.lilac, colD = C.lilacD) { g.save(); g.translate(x, y); g.scale(s, s); fillP(g, rrectP(-34, 10, 12, 92, 3), '#8681B8'); fillP(g, rrectP(34, 10, 12, 92, 3), '#8681B8'); shade(g, polyP([[-74, -196], [-34, -190], [-18, 20], [-58, 26]]), col, colD, 9, 0); shade(g, rrectP(-84, -232, 56, 62, 18), col, colD, 8, 5); shade(g, rrectP(-60, 0, 126, 32, 12), col, colD, 0, 9); g.restore(); }
// 객실 옆모습: 위 440 ~ 바닥 856. 벽·창·천장 짐칸
export function tube(g, o = {}) {
  const x0 = -1600, W = 5200, t = o.t || 0; fillP(g, rrectP(x0, 396, W, 506, 0), '#D9CDE0'); fillP(g, rrectP(x0, 396, W, 470, 0), C.cream); fillP(g, rrectP(x0, 882, W, 20, 0), C.mintD);
  g.fillStyle = '#F6E2C4'; g.fillRect(x0, 432, W, 424); g.fillStyle = '#EBCFA8'; g.fillRect(x0, 742, W, 114); g.fillStyle = '#B79CBF'; g.fillRect(x0, 840, W, 16);
  for (let i = 0; i < 14; i++) { const x = -1180 + i * 300; shade(g, rrectP(x, 438, 284, 62, 16), '#FFF9EF', C.creamD, 0, 9); fillP(g, rrectP(x + 120, 482, 44, 7, 3), '#CDB795'); fillP(g, rrectP(x + 118, 548, 84, 116, 36), C.creamD); const P = rrectP(x + 128, 558, 64, 96, 28); g.save(); g.clip(P); g.fillStyle = '#4B7CEA'; g.fillRect(x + 120, 550, 90, 110); g.fillStyle = C.day2; g.fillRect(x + 120, 616, 90, 50); for (let j = 0; j < 2; j++) { const px = x + 250 - ((t * 60 + j * 90 + i * 37) % 190); fillP(g, rrectP(px, 626 + j * 12, 70, 14, 7), C.cream); } g.restore(); }
}
export { clamp };
