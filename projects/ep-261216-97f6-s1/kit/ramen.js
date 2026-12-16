// #0005 부품 둘째 묶음: 겉옷 입은 지우네와 라면 끓이기(4막에서 만듦). 단색 면 + 그림자 한 단계.
//   fam(g, 'jiwoo'|'mom'|'dad', x, y, h, pose, { arms: [뒤, 앞], lean, flip, mood, phase, back, noHand(앞 손은 따로 그릴 때) })  겉옷 입은 사람.
//     arms 값 하나는 각도(라디안, 0 아래, + 는 앞쪽) 또는 손이 닿을 세계 점 [x, y](팔꿈치가 저절로 굽는다)
//   cutPot(g, x, y, s, { level, boil, t, inside(g) })  냄비 단면(x 가운데, y 바닥, s 테 폭)
//   tempBoard(g, x, y, h, T)  판 온도계(0~110도, y 바닥) → 돌려주는 값은 (온도) => y
//   brick(g, x, y, w, rot)  익지 않은 꼿꼿한 면 · flames(g, x, y, w, k, t)  버너 불꽃 · bottle(g, x, y, h, { rot, level, cap })  생수병(바닥 가운데 기준)
import { C, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, line, mixCol } from './flat.js';
import { FONT } from './ui.js';
import * as G from './ground.js';
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const POT = '#F3E2AE', POTD = '#D9C084', NOO = '#F8DE9C', NOOD = '#E3B45E';

// ── 지우네(5일 뒤의 두꺼운 겉옷). 옷 색은 편 내내 같다
export const FAM = { jiwoo: { body: 'child', top: C.mint, cd: C.mintD, hair: C.hair }, mom: { top: C.coral, cd: C.coralD, hair: '#7A5A8C', long: true }, dad: { top: C.lilacD, cd: '#7A61C9', hair: C.hair } };
export function fam(g, who, x, y, h, pose = 'stand', o = {}) {
  const P = FAM[who], ch = P.body === 'child', s = h / 180, f = o.flip ? -1 : 1, ln = o.lean || 0, legH = ch ? 52 : 70, bodyH = ch ? 58 : 72, shY = -legH - bodyH, L = ch ? 46 : 58, sw = Math.sin((o.phase || 0) * TAU);
  const A = o.arms || (pose === 'walk' ? [sw * .6, -sw * .6] : [-.16, .16]);
  const arm = (k, a, col) => {
    const S = [k * 20, shY + 16]; let E, el;
    if (Array.isArray(a)) { const c = Math.cos(ln), n = Math.sin(ln), dx = a[0] - x, dy = a[1] - y; E = [(dx * c + dy * n) / (f * s), (-dx * n + dy * c) / s]; let d = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1; const M = L * 1.12; if (d > M) { E = [S[0] + ((E[0] - S[0]) * M) / d, S[1] + ((E[1] - S[1]) * M) / d]; d = M; } const q = Math.sqrt(Math.max(0, (M / 2) ** 2 - (d / 2) ** 2)), nx = -(E[1] - S[1]) / d, ny = (E[0] - S[0]) / d, sg = ny >= 0 ? 1 : -1; el = [(S[0] + E[0]) / 2 + nx * q * sg, (S[1] + E[1]) / 2 + ny * q * sg]; } else { E = [S[0] + Math.sin(a) * L, S[1] + Math.cos(a) * L]; el = [(S[0] + E[0]) / 2, (S[1] + E[1]) / 2]; }
    const d2 = Math.hypot(E[0] - el[0], E[1] - el[1]) || 1, ux = (E[0] - el[0]) / d2, uy = (E[1] - el[1]) / d2; if (!(o.noHand && k > 0)) fillP(g, circleP(E[0] + ux * 5, E[1] + uy * 5, 8), C.skin); line(g, [S, el, [E[0] - ux * 5, E[1] - uy * 5]], col, 20); line(g, [[E[0] - ux * 4, E[1] - uy * 4], [E[0] - ux * 2, E[1] - uy * 2]], C.cream, 16);
  };
  g.save(); g.translate(x, y); g.rotate(ln);
  g.save(); g.scale(f * s, s); arm(-1, A[0], mixCol(P.cd, C.ink, .14)); g.restore();
  G.person(g, 0, 0, h, pose, { ...P, ...o, arms: [-.32, -.32] });
  g.scale(f * s, s); const B = rrectP(-31, shY, 62, bodyH + 17, 20); shade(g, B, P.top, P.cd, 7, 4); g.save(); g.clip(B); for (let i = 1; i < 4; i++) fillP(g, rrectP(-40, shY + i * ((bodyH + 17) / 4) - 1.2, 80, 2.4, 1), P.cd); if (!o.back) fillP(g, rrectP(12, shY, 2.6, bodyH + 20, 1), P.cd); g.restore();
  shade(g, rrectP(-21, shY - 8, 42, 15, 7.5), C.cream, C.creamD, 2, 3);
  arm(1, A[1], P.cd); g.restore();
}

// ── 냄비 단면. 단위: 테 폭 200, 높이 132. level 0..1 물, boil 0..1 거품
export function cutPot(g, x, y, s, o = {}) {
  const k = s / 200, lv = o.level ?? .78, b = o.boil ?? 0, t = o.t || 0, yw = -9 - lv * 118; g.save(); g.translate(x, y); g.scale(k, k);
  for (const d of [-1, 1]) { fillP(g, rrectP(d > 0 ? 88 : -132, -116, 44, 18, 9), POTD); fillP(g, rrectP(d > 0 ? 100 : -126, -111, 26, 8, 4), '#A98E5A'); }
  shade(g, new Path2D('M-100 -132 L100 -132 L88 -12 Q86 0 74 0 L-74 0 Q-86 0 -88 -12 Z'), POT, POTD, 5, 5);
  const I = new Path2D('M-91 -136 L91 -136 L80 -17 Q79 -9 70 -9 L-70 -9 Q-79 -9 -80 -17 Z'); fillP(g, I, '#E6D3A0'); g.save(); g.clip(I);
  const W = [[-110, 10]]; for (let i = 0; i <= 44; i++) { const px = -110 + i * 5; W.push([px, yw + b * (2.6 * Math.sin(px * .14 + t * 9) + 1.8 * Math.sin(px * .31 - t * 13))]); } W.push([110, 10]); fillP(g, polyP(W), C.day2); g.save(); g.clip(polyP(W)); fillP(g, polyP([[-110, 10], [-110, -30], [-30, -24], [40, -40], [110, -80], [110, 10]]), C.day);
  o.inside?.(g, yw);
  const n = Math.round(46 * b); for (let i = 0; i < n; i++) { const sp = .7 + hash(i) * .8, c = t * sp + hash(i + 30), q = c % 1, sx = (hash(i * 1.7 + Math.floor(c) * 3.1) - .5) * 146, r = (1.6 + hash(i + 7) * 5.4) * (.35 + .75 * q); fillP(g, circleP(sx + 3 * Math.sin(t * 5 + i), lerp(-12, yw + 2, q), r), i % 3 ? '#CFE0FB' : C.cream); }
  if (b > 0 && b < .35) for (let i = 0; i < 18; i++) fillP(g, circleP(-70 + i * 8.2, -12, 1.8), '#CFE0FB');
  g.restore(); if (b > .4) for (let i = 0; i < 9; i++) { const q = (t * 1.5 + hash(i + 3)) % 1; fillP(g, circleP(-76 + i * 19, yw - 12 * Math.sin(Math.PI * q) * b, 2.6 * (1 - q * .5)), C.day3); }
  g.restore(); for (const d of [-1, 1]) fillP(g, rrectP(d * 96 - 9, -138, 18, 9, 4.5), C.cream); g.restore();
  return { k, yw: y + yw * k, rim: y - 132 * k };
}
// ── 판 온도계: 나무판에 유리관. 숫자는 눈금
export function tempBoard(g, x, y, h, T, o = {}) {
  const w = h * .17, r = h * .046, y0 = y - h * .13, y1 = y - h * .95, Y = (v) => lerp(y0, y1, v / 110), tx = x - w * .22, hot = o.col || C.coral;
  shade(g, rrectP(x - w / 2, y - h, w, h, w * .22), C.cream, C.creamD, h * .012, 0); fillP(g, rrectP(tx - r * .62, y1 - r * .3, r * 1.24, y0 - y1 + r, r * .62), '#C6D5F6'); fillP(g, circleP(tx, y0 + r * .5, r * 1.15), C.coralD); fillP(g, rrectP(tx - r * .4, Y(T), r * .8, y0 - Y(T) + r, r * .4), hot); fillP(g, circleP(tx - r * .1, y0 + r * .4, r * .92), hot);
  g.save(); g.font = `700 ${h * .037}px ${FONT.num}`; g.textAlign = 'right'; g.textBaseline = 'middle'; for (let v = 0; v <= 100; v += 10) { const M = v % 20 === 0; fillP(g, rrectP(tx + r * .85, Y(v) - h * .002, M ? w * .13 : w * .09, h * .004, 1), C.night); if (M && v > 0) { g.fillStyle = C.night; g.fillText(String(v), x + w * .46, Y(v) + h * .002); } } g.restore();
  return Y;
}
// ── 꼿꼿한 면 덩이(익지 않아 네모난 모양 그대로)
export function brick(g, x, y, w, rot = 0, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(w / 200, w / 200); const n = 7; shade(g, rrectP(-96, -37, 192, 74, 15), '#DDAA55', '#C9934A', 5, 5);
  for (let i = 0; i < n; i++) { const yy = -31 + i * 10.4, pts = []; for (let j = 0; j <= 40; j++) { const px = -104 + j * 5.2; pts.push([px, yy + Math.sin(px * .2 + i * 1.6) * 5]); } line(g, pts, i % 2 ? NOOD : NOO, 8); }
  for (let i = 0; i < 4; i++) line(g, [[-66 + i * 46, -34], [-60 + i * 46, -12], [-70 + i * 46, 10], [-62 + i * 46, 34]], i % 2 ? NOO : '#F3CF82', 7); g.restore();
}
// ── 불꽃 줄: k 0..1 세기
export function flames(g, x, y, w, k, t, n = 9) { if (k <= 0) return; for (let i = 0; i < n; i++) { const fx = x - w / 2 + ((i + .5) * w) / n, h = w * (.07 + .2 * k) * (.85 + .2 * Math.sin(t * 13 + i * 2.1)), q = (w / n) * (.42 + .1 * k), f = (a, b, c) => fillP(g, blobP([[fx + 3 * Math.sin(t * 11 + i), y - b], [fx + a, y - b * .3], [fx, y + 2], [fx - a, y - b * .3]]), c); f(q, h, C.blue); f(q * .56, h * .58, C.day3); } }
// ── 생수병(라벨에 글자 없음). 기준점은 바닥 가운데
export function bottle(g, x, y, h, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(h / 200, h / 200); const lv = o.level ?? .9, P = new Path2D('M-31 -12 Q-31 0 -20 0 L20 0 Q31 0 31 -12 L31 -128 Q31 -146 12 -160 L12 -180 L-12 -180 L-12 -160 Q-31 -146 -31 -128 Z'); fillP(g, P, '#CFE0FB'); g.save(); g.clip(P); g.fillStyle = C.day2; g.fillRect(-40, -170 * lv, 80, 200); g.fillStyle = C.day; g.fillRect(14, -170 * lv, 40, 200); g.restore(); fillP(g, rrectP(-32, -104, 64, 46, 3), C.mint); fillP(g, rrectP(14, -104, 18, 46, 3), C.mintD); fillP(g, rrectP(-24, -144, 7, 34, 3.5), C.cream); if (o.cap !== false) fillP(g, rrectP(-15, -194, 30, 17, 5), C.coral); g.restore(); }
