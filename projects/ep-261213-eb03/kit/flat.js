// 평면 그리기 도구(캔버스 2D). Lemo flat-space-explainer 의 문법: 물체 = 단색 면 + 그림자 한 단계, 빛 = 단단한 두 겹 링.
// 그라데이션·흐림·외곽선·그림자·반투명 없음. 무작위는 seed 로만(같은 t 면 같은 그림).
export const W = 1920, H = 1080;
export const C = {
  night: '#1B1F4B', n2: '#242A61', n3: '#30377A', deep: '#13163A', mist: '#9AA0DA',
  blue: '#4C7DFF', blueD: '#3961D8', mint: '#3FD6AC', mintD: '#22B089', coral: '#FF6E61', coralD: '#E04E47',
  sun: '#FFC94D', sunD: '#F2A22E', cream: '#FFF3E0', creamD: '#EFDCBF', lilac: '#B79CFF', lilacD: '#957AE8',
  rock: '#B3AFD6', rockD: '#8F8ABD', moon: '#DCD8F2', moonD: '#B4AEDD', sand: '#EDB97C', sandD: '#D69C5B',
  day: '#5E92F2', day2: '#79A7F6', day3: '#97BEF9', dusk1: '#3A3F8F', dusk2: '#7A5BB0', dusk3: '#E0708A', dusk4: '#FFB36B',
  skin: '#F6CBA9', skinD: '#E2AE88', hair: '#2B2A52', ink: '#1A1C40', red: '#FF4F4F', redD: '#D83A3A',
};
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 색 섞기(#rrggbb 둘 사이): 단계가 필요할 때만 쓴다(면 안의 그라데이션 금지)
export function mixCol(a, b, k) { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); }

// ── 모양(Path2D)
export const circleP = (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, TAU); return p; };
export const ellipseP = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); return p; };
export const rrectP = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); return p; };
export const polyP = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
// 닫힌 Catmull-Rom 곡선(부드러운 덩어리: 구름, 땅, 바위)
export function blobP(pts) {
  const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  p.closePath(); return p;
}
export function polar(cx, cy, n, rf) { const out = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const r = rf(a, i); out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
// 울퉁불퉁한 둥근 덩어리(바위·소행성·구름): seed 로 모양이 정해진다
export function lumpP(x, y, r, seed = 1, amt = .18, n = 11) { const R = rng(seed); const k = [...Array(n)].map(() => 1 - amt + R() * amt * 2); return blobP(polar(x, y, n, (a, i) => r * k[i])); }

// ── 칠하기
export function fillP(g, P, col) { g.fillStyle = col; g.fill(P); }
// 그림자 한 단계: 전체를 그림자 색으로, 빛 쪽(왼쪽 위)으로 옮긴 사본을 바탕색으로 → 오른쪽 아래에 초승달 그림자
export function shade(g, P, base, sh, dx = 8, dy = 8) {
  g.fillStyle = sh; g.fill(P);
  g.save(); g.clip(P); g.translate(-dx, -dy); g.fillStyle = base; g.fill(P); g.restore();
}
// 두 단계 묶음: draw(isShade) 를 두 번 부른다(그림자 팔레트로 전체, 바탕 팔레트로 빛 받는 쪽). 구의 명암 경계(땅·구름도 따라감)
export function twoTone(g, P, dx, dy, draw) {
  g.save(); g.clip(P); draw(true);
  const m = new DOMMatrix().translate(-dx, -dy), L = new Path2D(); L.addPath(P, m); g.clip(L); draw(false); g.restore();
}
// 빛: 밤바탕보다 한 단계·두 단계 밝은 단단한 링 둘
export function halo(g, x, y, r1, r2, c1 = C.n3, c2 = C.n2) { fillP(g, circleP(x, y, r2), c2); fillP(g, circleP(x, y, r1), c1); }
// 반짝임(네 갈래 별)
export function sparkle(g, x, y, r, col = C.cream) { const k = r * .2, p = new Path2D(); p.moveTo(x, y - r); p.quadraticCurveTo(x + k, y - k, x + r, y); p.quadraticCurveTo(x + k, y + k, x, y + r); p.quadraticCurveTo(x - k, y + k, x - r, y); p.quadraticCurveTo(x - k, y - k, x, y - r); fillP(g, p, col); }
// 둥근 끝 선
export function line(g, pts, col, w = 3, dash = null) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); }
export function ring(g, x, y, r, col, w = 3, dash = null, rot = 0) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; if (dash) { g.setLineDash(dash); g.lineDashOffset = -rot * r; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.restore(); }
export function oval(g, x, y, rx, ry, rot, col, w = 3, dash = null) { g.save(); g.strokeStyle = col; g.lineWidth = w; if (dash) g.setLineDash(dash); g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.stroke(); g.restore(); }

// ── 별밭: 화면 좌표 타일을 카메라에 맞춰 되풀이(끝없이 넓다). cam = { C:[x,y], z } (이 층의 카메라)
export function stars(g, cam, seed = 7, n = 160, o = {}) {
  const T = 1920 * 1.5, TH = 1080 * 1.5, R = rng(seed), pts = [];
  for (let i = 0; i < n; i++) { const k = R(); pts.push([R() * T, R() * TH, k, R()]); }
  const z = cam.z, cx = cam.C[0], cy = cam.C[1], dens = o.dens ?? 1;
  const x0 = cx - W / 2 / z, y0 = cy - H / 2 / z, x1 = cx + W / 2 / z, y1 = cy + H / 2 / z;
  const sz = Math.min(1.4, Math.max(.75, Math.pow(z, .25)));
  for (let ty = Math.floor(y0 / TH) * TH; ty < y1; ty += TH) for (let tx = Math.floor(x0 / T) * T; tx < x1; tx += T)
    for (const [px, py, k, s] of pts) {
      if (s > dens) continue;
      const sx = (tx + px - cx) * z + W / 2, sy = (ty + py - cy) * z + H / 2; if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
      if (o.avoid && o.avoid(sx, sy)) continue;
      if (k > .985) { sparkle(g, sx, sy, 9 * sz * (1 + .16 * Math.sin((o.t || 0) * TAU * .3 + s * 9)), C.cream); continue; }
      const r = (k < .7 ? 1.5 + s * 1.3 : 2.6 + s * 1.8) * sz;
      fillP(g, circleP(sx, sy, r), k < .55 ? C.mist : k < .86 ? C.cream : C.sun);
    }
}
