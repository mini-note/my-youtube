// 크기와 거리 도구(화면 좌표): 시선 점선, 다음 목적지 링, 줄자, 돋보기(화면 속 화면), 크기 비교 막대.
// u 는 숏 시작부터 센 초, t0 는 그 동작이 시작하는 u.
import { C, TAU, clamp, lerp, circleP, rrectP, fillP, ring, line, shade } from './flat.js';
import { FONT, spaced } from './ui.js';
const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
const spr = (x, w = 16, d = 8) => (x <= 0 ? 0 : 1 - Math.exp(-d * x) * (Math.cos(w * x) + (d / w) * Math.sin(w * x)));

// 시선 점선: A(렌즈)에서 B 로 점이 하나씩 튀어나와(0→1.3→1) 천천히 B 쪽으로 흐른다. 돌려주는 값: 다 닿았는지(0..1)
export function sight(g, A, B, u, t0, o = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), gap = o.gap ?? 34, n = Math.max(2, Math.floor(L / gap)), dur = o.dur ?? .7, col = o.col || C.sun, flow = ((u - t0) * (o.speed ?? 40)) % gap;
  if (u < t0) return 0; let reach = 0;
  for (let i = 0; i < n; i++) {
    const ti = t0 + (i / n) * dur, a = u - ti; if (a < 0) break;
    const s = a < .12 ? 1.3 * eo(a / .12) : 1.3 - .3 * eo((a - .12) / .15), d = clamp((i * gap + flow) / L), x = lerp(A[0], B[0], d), y = lerp(A[1], B[1], d);
    const edge = Math.min(1, d * 6, (1 - d) * 6); fillP(g, circleP(x, y, (o.r ?? 5.5) * s * Math.max(.35, edge)), col); reach = (i + 1) / n;
  }
  return reach;
}
// 다음 목적지 링: 해 노랑 원 + 점선 바깥 링 + 지시선 + 두 줄 이름표. 스프링으로 잠긴다(넘침 한 번). 이름표 글자 상자를 돌려준다
export function nextRing(g, x, y, r, u, t0, o = {}) {
  if (u < t0) return null; const k = spr(u - t0), kl = eo((u - t0 - .25) * 3);
  ring(g, x, y, r * k, o.col || C.sun, 4); ring(g, x, y, r * 1.38 * k, o.col || C.sun, 2.5, [6, 10], u * .6);
  if (!o.tag && !o.text) return null;
  const dx = o.dx ?? 1, ex = x + dx * (r * 1.38 + 30), ey = y - r * .9 - 30, ex2 = ex + dx * 60 * kl;
  line(g, [[x + dx * r * .98 * .7, y - r * .7], [lerp(x + dx * r * .7, ex, kl), lerp(y - r * .7, ey, kl)], [ex2, ey]], o.col || C.sun, 2.5);
  g.save(); g.font = `700 34px ${FONT.ko}`; const tw = g.measureText(o.text || '').width, bx = dx > 0 ? ex2 + 14 : ex2 - 14 - tw;
  g.beginPath(); g.rect(dx > 0 ? bx - 6 : bx - 6 + (1 - kl) * (tw + 12), ey - 56, (tw + 12) * kl + 40, 96); g.clip();
  if (o.tag) { g.fillStyle = C.mist; g.font = `700 19px ${FONT.num}`; spaced(g, o.tag, bx, ey - 22, 3); }
  g.fillStyle = C.cream; g.font = `700 34px ${FONT.ko}`; g.fillText(o.text || '', bx, ey + 16); g.restore();
  return [bx, ey - 46, tw, 70];
}
// 줄자: A 에서 B 로 k(0..1) 만큼 풀린다. 눈금 ticks 개, 끝에 글(o.text)
export function tape(g, A, B, k, o = {}) {
  if (k <= 0) return null; const E = [lerp(A[0], B[0], eo(k)), lerp(A[1], B[1], eo(k))], ang = Math.atan2(B[1] - A[1], B[0] - A[0]), L = Math.hypot(E[0] - A[0], E[1] - A[1]);
  g.save(); g.translate(A[0], A[1]); g.rotate(ang); fillP(g, rrectP(0, -9, L, 18, 3), C.sun); const tk = o.ticks ?? 10, full = Math.hypot(B[0] - A[0], B[1] - A[1]);
  for (let i = 1; i < tk; i++) { const x = (i / tk) * full; if (x < L) fillP(g, rrectP(x - 1.5, -9, 3, i % 5 ? 8 : 13, 1), C.sunD); }
  shade(g, rrectP(-34, -26, 40, 52, 10), C.coral, C.coralD, -3, -3); g.restore();
  if (o.text && k > .9) { g.save(); g.font = `700 32px ${FONT.ko}`; g.fillStyle = C.cream; g.textAlign = 'center'; const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - 34; g.fillText(o.text, mx, my); g.restore(); return [(A[0] + B[0]) / 2 - 150, (A[1] + B[1]) / 2 - 70, 300, 44]; }
  return null;
}
// 돋보기(화면 속 화면): (sx, sy) 의 작은 것을 (x, y) 반지름 r 원 안에 크게. draw(g) 는 원 가운데를 (0,0) 으로 그린다. k: 열림 0..1
export function inset(g, sx, sy, x, y, r, k, draw) {
  if (k <= 0) return; const kk = eo(k);
  line(g, [[sx, sy], [lerp(sx, x, kk), lerp(sy, y, kk)]], C.cream, 2.5, [4, 8]); ring(g, sx, sy, 14, C.cream, 3);
  const rr = r * spr(k * 1.2); g.save(); g.beginPath(); g.arc(x, y, Math.max(0, rr), 0, TAU); g.clip(); g.fillStyle = C.deep; g.fillRect(x - r, y - r, r * 2, r * 2); g.translate(x, y); draw(g, rr / r); g.restore();
  ring(g, x, y, rr + 4, C.cream, 8); ring(g, x, y, rr + 13, C.creamD, 4);
}
// 크기 비교 막대(두 물건 길이 비교): items = [{ name, v, col }], 가장 큰 것이 w 픽셀
export function bars(g, x, y, w, items, k, o = {}) {
  const max = Math.max(...items.map((i) => i.v)); const out = [];
  items.forEach((it, i) => { const yy = y + i * 74, ww = (it.v / max) * w * eo(k * 1.4 - i * .2); fillP(g, rrectP(x, yy, Math.max(0, ww), 34, 17), it.col || C.sun); g.save(); g.fillStyle = C.cream; g.font = `700 30px ${FONT.ko}`; g.fillText(it.name, x, yy - 10); g.restore(); out.push([x, yy - 40, Math.max(200, ww), 74]); });
  return out;
}
