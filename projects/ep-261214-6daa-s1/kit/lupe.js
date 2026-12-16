// 루페: 채널 「관측루페」의 얼굴이자 '관측자'. 산호색 달걀꼴 몸, 크림색 배, 렌즈 하나로 된 눈, 민트색 귀 지느러미 둘, 짧은 팔. 불꽃·전지판·안테나 없음.
// lupe(g, x, y, s, P): (x, y) 몸 가운데, s 몸 높이(px). P(자세, 모두 생략 가능):
//   look [-1..1, -1..1] 눈이 보는 쪽 · lid 0..1 눈꺼풀 · smile 0..1 홍채가 위로 휜 웃음 · wide 0..1 놀라 커진 홍채
//   zoom 0..1 렌즈 통이 나온다(확대) · sq 눌림(+)/늘어남(−) · tilt 기울기(도) · fin 지느러미 각(라디안) · blush 0..1
//   armL / armR: 팔 각도(라디안, 0 = 아래로 늘어뜨림, π/2 = 옆으로, π = 위로) · point: 화면 점 [x, y] 를 오른팔로 가리킨다
// lupeLens(x, y, s, P) → 렌즈 가운데 화면 좌표(시선 점선의 시작)
// lupePose(u, keys) → 시각 열쇠에서 자세를 만든다(자동 깜박임·둥실 포함). 예:
//   (lid: [[u, 0..1]] 열쇠로 렌즈를 천천히 닫아 둘 수 있다)
//   lupePose(u, { look: [[0, [0, 0]], [1.2, [.8, -.4]]], smile: [[2, 0], [2.3, 1]], hop: [3.1], point: [[1, null], [1.4, [1500, 300]]] })
import { C, TAU, clamp, lerp, circleP, ellipseP, blobP, polar, fillP, shade, twoTone, line, rrectP } from './flat.js';

const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
function eggP(x, y, w, h) { return blobP(polar(x, y, 24, (a) => { const c = Math.cos(a), s = Math.sin(a); const bot = s > 0 ? 1 + .1 * s : 1 - .06 * -s; return 1 / Math.sqrt((c / (w * bot)) ** 2 + (s / h) ** 2); })); }

export function lupeLens(x, y, s, P = {}) {
  const tilt = ((P.tilt || 0) * Math.PI) / 180, sq = P.sq || 0, ey = -s * .13 * (1 - sq * .4), lx = (P.look?.[0] || 0) * s * .04, ly = (P.look?.[1] || 0) * s * .03;
  return [x + Math.cos(tilt) * lx - Math.sin(tilt) * (ey + ly), y + Math.sin(tilt) * lx + Math.cos(tilt) * (ey + ly)];
}

export function lupe(g, x, y, s, P = {}) {
  const sq = P.sq || 0, w = s * .43 * (1 + sq * .5), h = s * .5 * (1 - sq * .4), look = P.look || [0, 0];
  g.save(); g.translate(x, y); g.rotate(((P.tilt || 0) * Math.PI) / 180);
  // 지느러미(뒤): 민트, 위쪽 양옆
  const fin = P.fin ?? 0;
  for (const k of [-1, 1]) {
    g.save(); g.translate(k * w * .7, -h * .5); g.rotate(k * (.35 + fin));
    const F = blobP([[0, s * .05], [k * s * .1, -s * .14], [k * s * .3, -s * .2], [k * s * .26, -s * .04], [k * s * .1, s * .08]]); shade(g, F, C.mint, C.mintD, -k * s * .02, -s * .02); g.restore();
  }
  // 팔(뒤쪽에서 몸 옆으로)
  const arm = (k, ang, tip) => {
    const sx = k * w * .9, sy = h * .1, L = s * .27; let ex, ey;
    if (tip) { ex = tip[0]; ey = tip[1]; } else { ex = sx + Math.sin(ang) * L * k; ey = sy + Math.cos(ang) * L; }
    line(g, [[sx, sy], [ex, ey]], C.coralD, s * .085); fillP(g, circleP(ex, ey, s * .06), C.coral); fillP(g, circleP(ex - s * .012, ey - s * .012, s * .045), '#FF8A7E');
  };
  let pt = null;
  if (P.point) { const inv = g.getTransform().inverse(), q = inv.transformPoint(new DOMPoint(P.point[0], P.point[1])); const ax = w * .9, ay = h * .1, d = Math.hypot(q.x - ax, q.y - ay) || 1; pt = [ax + ((q.x - ax) / d) * s * .34, ay + ((q.y - ay) / d) * s * .34]; }
  arm(-1, P.armL ?? .35, null); arm(1, P.armR ?? .35, pt);
  // 몸
  const B = eggP(0, 0, w, h); twoTone(g, B, -s * .06, -s * .06, (sh) => { fillP(g, B, sh ? C.coralD : C.coral); fillP(g, ellipseP(0, h * .42, w * .62, h * .42), sh ? C.creamD : C.cream); });
  // 볼
  const bl = .6 + .4 * (P.blush || 0); for (const k of [-1, 1]) fillP(g, ellipseP(k * w * .62, -h * .02, s * .05 * bl, s * .03 * bl), '#FF9A8F');
  // 눈 = 렌즈
  const ex = look[0] * s * .04, ey = -h * .26 + look[1] * s * .03, R = s * .22, zm = clamp(P.zoom || 0);
  if (zm > 0) { const ox = look[0] * s * .05 * zm, oy = look[1] * s * .05 * zm; const BR = circleP(ex + ox * .5, ey + oy * .5, R * (1.02 + .06 * zm)); fillP(g, BR, C.creamD); for (let i = 1; i <= 2; i++) { g.save(); g.strokeStyle = C.mist; g.lineWidth = s * .008; g.beginPath(); g.arc(ex + ox * .5, ey + oy * .5, R * (1.02 + .06 * zm) - i * s * .012, 0, TAU); g.stroke(); g.restore(); } g.translate(ox, oy); }
  shade(g, circleP(ex, ey, R), C.cream, C.creamD, -s * .02, -s * .02);
  const inner = circleP(ex, ey, R * .78); fillP(g, inner, C.ink);
  g.save(); g.clip(inner);
  const wide = clamp(P.wide || 0), smile = clamp(P.smile || 0), lid = clamp(P.lid || 0), ix = ex + look[0] * R * .26, iy = ey + look[1] * R * .2, ir = R * (.46 + .14 * wide);
  if (smile < .5) {
    shade(g, circleP(ix, iy, ir), C.blue, C.blueD, -ir * .12, -ir * .12); fillP(g, circleP(ix, iy, ir * (.45 + .1 * wide)), C.ink); fillP(g, circleP(ix - ir * .35, iy - ir * .38, ir * .2), C.cream); fillP(g, circleP(ix + ir * .25, iy + ir * .3, ir * .08), C.cream);
    if (smile > 0) fillP(g, circleP(ix, iy + ir * (2.2 - smile * 2.4), ir * 1.25), C.ink);   // 웃음이 시작되면 아래에서 덮어 올라온다
  } else {   // 홍채가 위로 휜 아치(^)
    const k = (smile - .5) * 2; g.save(); g.strokeStyle = C.blue; g.lineCap = 'round'; g.lineWidth = ir * (.75 - .25 * k); g.beginPath(); g.arc(ix, iy + ir * .55, ir * .82, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.restore();
  }
  if (lid > 0) fillP(g, rrectP(ex - R, ey - R * 1.05, R * 2, R * 2.1 * lid, 0), C.coral);
  g.restore();
  g.restore();
}

// ── 연기 도우미: 시각 열쇠(u = 숏 시작부터 센 초) → 자세
function key(keys, u, def) { if (keys == null) return def; if (!Array.isArray(keys) || !Array.isArray(keys[0])) return keys; let a = keys[0]; if (u <= a[0]) return a[1]; for (let i = 1; i < keys.length; i++) { const b = keys[i]; if (u <= b[0]) { const k = eio((u - a[0]) / ((b[0] - a[0]) || 1e-9)); if (a[1] == null || b[1] == null) return k < .5 ? a[1] : b[1]; return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], k)) : lerp(a[1], b[1], k); } a = b; } return a[1]; }
const blinkAt = (u, t0) => eio(clamp((u - t0) / .07)) * (1 - eio(clamp((u - t0 - .11) / .11)));
const wob = (u, t0, w = 14, d = 6) => { const x = u - t0; return x <= 0 ? 0 : Math.exp(-d * x) * Math.sin(w * x); };
export function lupePose(u, k = {}, t = u) {
  const P = { look: key(k.look, u, [0, 0]), smile: key(k.smile, u, 0), wide: key(k.wide, u, 0), zoom: key(k.zoom, u, 0), tilt: key(k.tilt, u, 0), armL: key(k.armL, u, .35), armR: key(k.armR, u, .35), blush: key(k.blush, u, 0) };
  const pt = key(k.point, u, null); if (pt) P.point = pt;
  let lid = 0; for (let b = (k.blinkSeed ?? 1.3); b < u + 1; b += 3.1 + ((b * 7.31) % 1.2)) lid = Math.max(lid, blinkAt(u, b)); for (const b of k.blink || []) lid = Math.max(lid, blinkAt(u, b)); P.lid = Math.max(lid, key(k.lid, u, 0));   // k.lid: 눈꺼풀을 천천히 닫아 둔다(열쇠)
  let hop = 0, sq = 0; for (const h of k.hop || []) { const p = clamp((u - h) / .5); if (p > 0 && p < 1) hop = Math.max(hop, Math.sin(Math.PI * p)); sq += .1 * Math.exp(-((u - h + .08) ** 2) / .003) - .08 * (p > 0 && p < .5 ? Math.sin(Math.PI * p * 2) : 0) + .06 * Math.max(0, wob(u, h + .5, 20, 9)); }
  P.sq = sq + key(k.sq, u, 0); P.hop = hop;
  P.fin = .25 * Math.sin(t * TAU * .9) + .5 * hop;
  P.dy = Math.sin(t * TAU * .42) * .025 - hop * .22;   // 몸 높이 배수(둥실 + 뜀)
  return P;
}
// 자세 + 둥실까지 그리기: drawLupe(g, x, y, s, u, keys, t)
export function drawLupe(g, x, y, s, u, keys = {}, t = u) { const P = lupePose(u, keys, t); lupe(g, x, y + P.dy * s, s, P); return P; }
