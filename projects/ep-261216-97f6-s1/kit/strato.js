// #0005 부품 넷째 묶음: 12~60km 하늘과 불 없이 끓는 물(6막에서 만듦). 단색 면 + 그림자 한 단계.
//   limb(g, cx, y, R, { t })  휘기 시작한 지평선(낮 쪽 지구와 얇은 공기 띠). y = 지평선 꼭대기
//   outHigh(g, win, t, dx)  19km 위 창밖(한낮인데 검은 하늘, 별, 발아래 얇은 파란 띠) · anvil(g, x, y, s, { t, rain })  모루구름(y = 평평한 윗면)
//   beam(g, A, B, t, 색, 굵기, { L, gap, sp, k })  A → B 로 흐르는 빛줄기 토막 · arrow(g, x, y, 각, 길이, 굵기, 색, 그림자색)  화살표(끝점이 x, y)
//   glass(g, x, y, s, { level, boil, t, first, inside })  물컵 단면(x 가운데, y 바닥, s 테 폭, 높이 1.42s). first 0..1 첫 거품 하나 → { yw 물 높이, top }
//   body(g, x, y, h, { mask })  점선 사람 본(얼굴 없음) · suit(g, x, y, h, k)  압력복(k 0..1 발에서 헬멧까지 입혀진다). 둘은 같은 자리·같은 키
//   tower(g, x, y, s, t)  남산 탑(s = 휘는 정도) · balloon(g, x, y, r)  큰 풍선과 캡슐(x, y = 캡슐 가운데) · jumper(g, x, y, s, rot)  낙하산을 멘 사람
//   ozone(g, x, y, r, rot, hot)  오존 알갱이(산소 셋) · meteor(g, x, y, L, ang, w)  별똥별(x, y = 머리)
import { C, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, line, sparkle } from './flat.js';
import * as X from './sky-seoul.js';
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const pillP = (x0, y0, x1, y1, w) => { const p = new Path2D(), a = Math.atan2(y1 - y0, x1 - x0), r = w / 2; p.arc(x0, y0, r, a + Math.PI / 2, a + Math.PI * 1.5); p.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p; };

export function limb(g, cx, y, R, o = {}) {
  const cy = y + R, b = o.band ?? 1, t = o.t || 0; for (const [d, c] of [[92, C.n2], [58, C.n3], [32, '#3E5FC6'], [13, C.day2]]) fillP(g, circleP(cx, cy, R + d * b), c);
  const E = circleP(cx, cy, R); fillP(g, E, C.blue); g.save(); g.clip(E);
  for (let i = 0; i < (o.n ?? 44); i++) { const dep = 10 + 480 * hash(i * 3.3) ** 1.4, a = -Math.PI / 2 + (((hash(i * 1.7) * 3400 + t * 9) % 3400) - 1700) / R, k = .35 + dep / 260, w = (60 + 150 * hash(i + 7)) * k; g.save(); g.translate(cx + Math.cos(a) * (R - dep), cy + Math.sin(a) * (R - dep)); g.rotate(a + Math.PI / 2); fillP(g, rrectP(-w / 2, 0, w, 15 * k, 8 * k), i % 3 ? C.cream : C.day3); fillP(g, rrectP(-w * .2, -8 * k, w * .55, 15 * k, 8 * k), i % 3 ? C.cream : C.day3); g.restore(); }
  g.restore();
}
export function outHigh(g, win, t = 0, dx = 0) { const [x, y, w, h] = win; g.fillStyle = C.deep; g.fillRect(x, y, w, h); for (let i = 0; i < 34; i++) { const px = x + hash(i * 1.9) * w, py = y + hash(i * 4.1) * h * .68; i % 9 === 4 ? sparkle(g, px, py, 8 + 2 * Math.sin(t * 2 + i), C.cream) : fillP(g, circleP(px, py, 1.6 + 1.8 * hash(i + 3)), i % 3 ? C.mist : C.cream); } limb(g, x + w / 2 + dx, y + h * .82, 5200, { t, band: .8 }); }

export function anvil(g, x, y, s, o = {}) {
  const t = o.t || 0, a = o.col || C.cream, b = o.colD || C.creamD, c = o.low || '#B9C6EE', yb = y + s * .98;
  if (o.rain) for (let i = 0; i < 26; i++) { const q = (t * (.8 + .5 * hash(i)) + hash(i + 9)) % 1, px = x + (i / 25 - .5) * s * .86; fillP(g, pillP(px - q * 16, yb + q * s * .5, px - q * 16 - 5, yb + q * s * .5 + s * .05, 5), i % 2 ? '#86A8E8' : C.day3); }
  const low = new Path2D(); for (const [u, v, r] of [[-.36, .86, .14], [-.14, .9, .17], [.12, .88, .18], [.36, .87, .13]]) low.addPath(circleP(x + u * s, y + v * s, r * s)); fillP(g, low, c); fillP(g, rrectP(x - s * .5, y + s * .84, s, s * .15, s * .07), c);
  const P = new Path2D(); for (const [u, v, r] of [[-.2, .72, .2], [.12, .7, .24], [.3, .76, .15], [-.1, .5, .21], [.14, .46, .22], [-.04, .3, .2], [.12, .26, .19]]) P.addPath(circleP(x + u * s, y + (v + .07) * s, r * s));
  // 성층권 바닥에 눌려 옆으로 퍼진 윗면: 목에서 부드럽게 넓어지고 바람 아래쪽이 길다
  const top = [[-.34, .4], [-.4, .25], [-.62, .16], [-.8, .09], [-.66, .02], [-.3, -.01], [.2, -.02], [.7, 0], [1.06, .05], [.82, .12], [.52, .17], [.4, .27], [.36, .42], [0, .5]]; shade(g, blobP(top.map(([u, v]) => [x + u * s, y + v * s])), a, b, s * .02, s * .045); shade(g, P, a, b, s * .04, s * .02);
  for (const [u, v, w] of [[-.42, .07, .5], [.3, .06, .56], [-.12, .14, .34]]) fillP(g, rrectP(x + u * s, y + v * s, w * s, s * .022, s * .011), b);
}

export function beam(g, A, B, t, col, w = 8, o = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), seg = o.L ?? 60, per = seg + (o.gap ?? 40), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, end = L * (o.k ?? 1), off = (t * (o.sp ?? 420)) % per;
  for (let d = off - per; d < end; d += per) { const a = Math.max(0, d), b = Math.min(end, d + seg); if (b - a > 2) line(g, [[A[0] + ux * a, A[1] + uy * a], [A[0] + ux * b, A[1] + uy * b]], col, w); }
}
export function arrow(g, x, y, ang, L, w, col, colD) { if (L < 4) return; g.save(); g.translate(x, y); g.rotate(ang); const h = Math.min(L * .6, w * 1.25); shade(g, polyP([[-L, -w * .3], [-h, -w * .3], [-h, -w * .75], [0, 0], [-h, w * .75], [-h, w * .3], [-L, w * .3]]), col, colD, 0, w * .12); g.restore(); }

// ── 물컵 단면. 단위: 테 폭 120, 높이 170
export function glass(g, x, y, s, o = {}) {
  const k = s / 120, lv = o.level ?? .7, b = clamp(o.boil ?? 0), t = o.t || 0, yw = -9 - lv * 152; g.save(); g.translate(x, y); g.scale(k, k);
  fillP(g, new Path2D('M-60 -170 L60 -170 L49 -9 Q48 0 39 0 L-39 0 Q-48 0 -49 -9 Z'), '#A9C6F5'); const I = new Path2D('M-55 -171 L55 -171 L45 -14 Q44 -8 38 -8 L-38 -8 Q-44 -8 -45 -14 Z'); fillP(g, I, '#6C83CC'); g.save(); g.clip(I);
  if (lv > .005) {
    const Wp = [[-70, 10]]; for (let i = 0; i <= 36; i++) { const px = -70 + i * 3.9; Wp.push([px, yw + b * (2.4 * Math.sin(px * .2 + t * 10) + 1.7 * Math.sin(px * .43 - t * 14)) + (o.wave || 0) * 2 * Math.sin(px * .12 + t * 12)]); } Wp.push([70, 10]); const Q = polyP(Wp);
    fillP(g, Q, C.day2); g.save(); g.clip(Q); fillP(g, polyP([[-70, 10], [-70, -16], [-10, -22], [34, -60], [70, -120], [70, 10]]), C.day); o.inside?.(g, yw);
    if (o.first > 0 && o.first < 1) { const q = o.first, r = 3.2 + 4 * q; fillP(g, circleP(-12 + 3 * Math.sin(q * 14), lerp(-11, yw, q * q), r), '#E7F1FF'); fillP(g, circleP(-13 + 3 * Math.sin(q * 14), lerp(-11, yw, q * q) - r * .3, r * .35), C.cream); }
    const n = (o.n ?? 44) * b; for (let i = 0; i < n; i++) { const sp = .75 + hash(i) * .85, c = t * sp + hash(i + 30), q = c % 1, sx = (hash(i * 1.7 + Math.floor(c) * 3.1) - .5) * (82 + 16 * q), r = (1.5 + hash(i + 7) * 5.6) * (.35 + .75 * q) * clamp(n - i); fillP(g, circleP(sx + 2.4 * Math.sin(t * 5 + i), lerp(-11, yw + 1, q), r), i % 3 ? '#CFE0FB' : C.cream); }
    g.restore();
  }
  g.restore();
  if (b > .35) for (let i = 0; i < 12; i++) { const c = t * (1.3 + .5 * hash(i)) + hash(i + 3), q = c % 1, sx = (hash(i * 2.3 + Math.floor(c)) - .5) * 92; fillP(g, circleP(sx * (1 + .25 * q), yw - (16 + 34 * hash(i + 5)) * Math.sin(Math.PI * q) * b, 2.9 * (1 - q * .5)), i % 3 ? '#CFE0FB' : C.cream); }
  fillP(g, polyP([[-47, -158], [-38, -158], [-32, -22], [-39, -22]]), '#E7F1FF'); fillP(g, rrectP(-62, -173, 124, 6, 3), '#E7F1FF'); g.restore();
  return { yw: y + yw * k, top: y - 170 * k };
}

// ── 사람 본(점선)과 압력복. 단위 키 360, 발바닥 (0, 0)
export function body(g, x, y, h, o = {}) {
  const k = h / 360; g.save(); g.translate(x, y); g.scale(k, k); const R = (x0, y0, w, h0, r, e) => rrectP(x0 - e, y0 - e, w + 2 * e, h0 + 2 * e, r + e), shp = (e) => [R(-40, -150, 33, 148, 14, e), R(7, -150, 33, 148, 14, e), pillP(-46, -236, -78, -152, 26 + 2 * e), pillP(46, -236, 78, -152, 26 + 2 * e), R(-45, -258, 90, 128, 30, e), R(-14, -282, 28, 34, 8, e), ellipseP(0, -307, 33 + e, 37 + e)];
  g.save(); g.strokeStyle = C.lilac; g.lineWidth = 4.4; g.lineCap = 'round'; g.setLineDash([5, 10]); for (const p of shp(8)) g.stroke(p); g.restore(); for (const p of [...shp(5.4), rrectP(-8, -140, 16, 138, 0)]) fillP(g, p, o.gap || C.n3); for (const p of shp(0)) fillP(g, p, o.col || '#4A55A0');
  if (o.mask) { const q = 1 + .08 * Math.sin((o.t || 0) * 2.6); line(g, [[-32, -306], [-12, -294]], '#9FB4E6', 5); line(g, [[32, -306], [12, -294]], '#9FB4E6', 5); shade(g, new Path2D(`M-6 -276 L6 -276 Q${17 * q} -270 ${16 * q} -252 Q${16 * q} -232 0 -231 Q${-16 * q} -232 ${-16 * q} -252 Q${-17 * q} -270 -6 -276 Z`), '#CFE0FB', '#A9C6F5', 4, 3); fillP(g, rrectP(-5, -281, 10, 9, 2), C.ink); shade(g, new Path2D('M-5 -317 Q0 -320 5 -317 Q9 -312 11 -304 Q22 -298 20 -286 Q17 -277 0 -276 Q-17 -277 -20 -286 Q-22 -298 -11 -304 Q-9 -312 -5 -317 Z'), C.cream, C.creamD, 4, 3); for (let i = 0; i < 3; i++) fillP(g, rrectP(-7, -294 + i * 4.4, 14, 2.2, 1.1), C.n3); for (const d of [-1, 1]) fillP(g, rrectP(d * 20 - 4, -296, 8, 9, 2.5), C.mint); }
  g.restore();
}
export function suit(g, x, y, h, kk) {
  const k = h / 360; if (kk <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.rect(-200, -372 * clamp(kk), 400, 380); g.clip();
  const A = '#FFF3E0', B = '#DCC9BC', T = C.coral, TD = C.coralD;
  shade(g, rrectP(-64, -258, 128, 118, 22), C.lilacD, '#7A61C9', 8, 6);   // 등에 멘 장치
  for (const d of [-1, 1]) { shade(g, pillP(d * 50, -232, d * 86, -150, 38), A, B, 5, 4); shade(g, pillP(d * 74, -178, d * 79, -166, 41), T, TD, 4, 4); shade(g, circleP(d * 89, -140, 17), C.lilac, C.lilacD, 5, 5); }
  for (const d of [-1, 1]) { const lx = d < 0 ? -50 : 5; shade(g, rrectP(lx, -156, 45, 140, 16), A, B, 7, 4); for (let i = 0; i < 3; i++) fillP(g, rrectP(lx + 4, -92 + i * 9, 37, 3.4, 1.7), B); shade(g, rrectP(d < 0 ? -56 : 3, -30, 53, 31, 11), T, TD, 5, 6); }
  shade(g, rrectP(-54, -262, 108, 134, 32), A, B, 9, 5); fillP(g, rrectP(-54, -152, 108, 9, 2), T); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) fillP(g, rrectP(d * 40 - 9, -226 + i * 13, 18, 4, 2), B);
  shade(g, rrectP(-25, -232, 50, 40, 8), C.mint, C.mintD, 4, 4); fillP(g, circleP(-11, -216, 6), C.cream); line(g, [[-11, -216], [-8, -220]], C.ink, 2); for (const i of [0, 1, 2]) fillP(g, circleP(8 + i * 0, -223 + i * 8, 2.6), [C.sun, C.coral, C.cream][i]);
  fillP(g, rrectP(-34, -272, 68, 17, 8), C.lilacD); shade(g, circleP(0, -312, 52), A, B, 8, 8); const V = ellipseP(0, -310, 38, 33); fillP(g, V, C.ink); g.save(); g.clip(V); fillP(g, ellipseP(5, -298, 42, 34), '#30377A'); fillP(g, polyP([[-26, -346], [-12, -346], [-30, -280], [-44, -280]]), C.day3); g.restore();
  g.restore();
}

export function tower(g, x, y, s = 0, t = 0) {
  const ox = (h) => 62 * s * (h / 560) ** 2, pt = (h, d) => [x + ox(h) + d, y - h], L = [], R = []; for (let h = -10; h <= 420; h += 30) { const w = lerp(26, 15, h / 420); L.push(pt(h, -w)); R.unshift(pt(h, w)); } shade(g, polyP([...L, ...R]), C.cream, C.creamD, 12, 0); shade(g, rrectP(x - 130, y - 46, 260, 60, 14), C.lilac, C.lilacD, 0, 10);
  const [px, py] = pt(400, 0); g.save(); g.translate(px, py); g.rotate(.24 * s); shade(g, rrectP(-78, -54, 156, 92, 34), C.cream, C.creamD, 14, 8); fillP(g, rrectP(-78, -24, 156, 22, 4), C.ink); fillP(g, rrectP(-78, 8, 156, 9, 3), C.coral); shade(g, rrectP(-46, -92, 92, 44, 14), C.creamD, '#DCC49F', 8, 4); const an = []; for (let i = 0; i <= 8; i++) an.push([22 * s * (i / 8) ** 2, -92 - i * 22]); line(g, an, C.creamD, 11); line(g, an.slice(4), C.coral, 8); fillP(g, circleP(an[8][0], an[8][1], 9), C.coral); g.restore();
}

export function balloon(g, x, y, r) {
  const by = y - r * 2.15; for (const d of [-1, 1]) line(g, [[x + d * r * .16, y - r * .3], [x + d * r * .1, by + r * .95]], C.mist, 3); shade(g, blobP([[x, by - r], [x + r * .82, by - r * .6], [x + r, by + r * .05], [x + r * .6, by + r * .65], [x + r * .12, by + r * 1.02], [x - r * .12, by + r * 1.02], [x - r * .6, by + r * .65], [x - r, by + r * .05], [x - r * .82, by - r * .6]]), '#C9C4EE', '#A7A1DA', r * .14, r * .1); fillP(g, ellipseP(x - r * .48, by - r * .38, r * .1, r * .24, .5), '#EDEBFA');
  shade(g, polyP([[x - r * .2, y - r * .32], [x + r * .2, y - r * .32], [x + r * .36, y + r * .3], [x - r * .36, y + r * .3]]), C.cream, C.creamD, r * .07, 0); fillP(g, rrectP(x - r * .42, y + r * .28, r * .84, r * .1, r * .04), C.coral); fillP(g, rrectP(x - r * .12, y - r * .16, r * .28, r * .44, r * .05), C.ink);
}
export function jumper(g, x, y, s, rot = 0) { const k = s / 100; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); for (const [a, b, c, d] of [[-14, -14, -44, -36], [14, -14, 44, -36], [-10, 22, -26, 54], [10, 22, 26, 54]]) { line(g, [[a, b], [c, d]], C.cream, 16); fillP(g, circleP(c, d, 8.5), b < 0 ? C.lilac : C.coral); } shade(g, rrectP(-22, -26, 44, 54, 16), C.cream, '#DCC9BC', 5, 4); shade(g, rrectP(-17, -22, 34, 36, 9), C.coral, C.coralD, 4, 4); fillP(g, rrectP(-17, -6, 34, 4, 2), C.cream); shade(g, circleP(0, -42, 18), C.cream, '#DCC9BC', 4, 4); fillP(g, ellipseP(0, -44, 12, 8), C.ink); g.restore(); }

export function ozone(g, x, y, r, rot = 0, hot = 0) { g.save(); g.translate(x, y); g.rotate(rot); const a = hot > .5 ? C.coral : C.mint, b = hot > .5 ? C.coralD : C.mintD, z = r * (1 + .18 * Math.sin(Math.PI * clamp(hot))); for (const [u, v] of [[-.95, .42], [.95, .42], [0, -.36]]) shade(g, circleP(u * z, v * z, z * .78), a, b, z * .16, z * .16); g.restore(); }
export function meteor(g, x, y, L, ang, w = 26, t = 0) { if (L < 8) return; g.save(); g.translate(x, y); g.rotate(ang); const f = 1 + .08 * Math.sin(t * 31); const tail = (l, h, c) => fillP(g, blobP([[-l * f, 0], [-l * .5, -h * .34], [-h * .2, -h * .5], [h * .46, 0], [-h * .2, h * .5], [-l * .5, h * .3]]), c); tail(L, w * 2, C.coralD); tail(L * .74, w * 1.55, C.coral); tail(L * .46, w * 1.1, C.sun); fillP(g, circleP(0, 0, w * .42), '#FFF9EF'); for (let i = 0; i < 6; i++) { const q = (t * 1.8 + hash(i)) % 1; fillP(g, circleP(-L * (.3 + .8 * q), (hash(i + 4) - .5) * w * 2.6 * q, w * .15 * (1 - q)), i % 2 ? C.sun : C.coral); } g.restore(); }
