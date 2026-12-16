// 6막 「낮아지는 지구」(l84~l97, T+1년). 한국에서 물러나 지구 전체 → 뜨거웠던 대기가 열을 우주로 내보내며 식는다(링: 지구 가장자리)
// → 가장자리 대기 단면: 짙어진 공기가 열을 붙잡는다(링: 산맥) → 산: 바위 힘은 그대로, 무게 2배 → 비탈이 무너지고 봉우리가 낮아진다
// → 물러나 땅속 단면(지각이 가라앉고 지진, 링: 바다) → 바닷가(바닷물 양은 그대로) → 풀밭의 아이(링: 땅) → 부스러기를 든 개미
// → 작은 몸·큰 몸의 힘과 무게 막대 → 코끼리와 큰 나무가 주저앉는다 → 122 m 나무와 15층 아파트(같은 비율) → 한계가 낮아진다
// → 수백만 년 뒤, 낮고 넓적한 생물들(T+수백만 년).
import { C, TAU, clamp, lerp, rng, mixCol, circleP, ellipseP, rrectP, polyP, blobP, lumpP, fillP, shade, line, ring, halo, sparkle } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { FONT } from '../kit/ui.js';
import { spr, seg, eo, eio, ei, env, wob, hash, track } from './core.js';

// ── 도우미
const scr = (cam, p, f = 1) => { const z = Math.pow(cam.zoom, f), cx = 960 + (cam.at[0] - 960) * f, cy = 540 + (cam.at[1] - 540) * f; return [(p[0] - cx) * z + 960, (p[1] - cy) * z + 540]; };
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
function arrow(g, A, Bp, w, col, colD) {
  const L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); if (L < 6) return;
  const hl = Math.min(L * .5, w * 1.9);
  g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(Bp[1] - A[1], Bp[0] - A[0]));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.15], [L, 0], [L - hl, w * 1.15], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, w * .22);
  g.restore();
}
// 열 물결(구불구불한 선 + 화살촉)
function worm(g, pts, col, w) {
  if (pts.length < 2) return; line(g, pts, col, w);
  const [x1, y1] = pts[pts.length - 1], [x0, y0] = pts[pts.length - 2], a = Math.atan2(y1 - y0, x1 - x0), h = w * 2.1;
  fillP(g, polyP([[x1 + Math.cos(a) * h, y1 + Math.sin(a) * h], [x1 + Math.cos(a + 2.3) * h, y1 + Math.sin(a + 2.3) * h], [x1 + Math.cos(a - 2.3) * h, y1 + Math.sin(a - 2.3) * h]]), col);
}
const SIX = 6.371e6;
let T0 = 0;   // 구름 흐름의 기준 시각(막 시작). build 에서 정한다

// ── 1) 지구 전체(반지름 380px)
const ER1 = 380, EC1 = [960, 560], EO1 = { lon: 127, lat: 30 }, F1 = 1920 / ER1 * SIX;
const KOR1 = B.earthAt(EC1[0], EC1[1], ER1, EO1, 127.5, 37);

// ── 2) 식어 가는 대기(지구 왼쪽 아래, 반지름 420px)
const ER2 = 420, EC2 = [620, 650], F2 = 1920 / ER2 * SIX, A2 = -.95;
const P2 = [EC2[0] + ER2 * Math.cos(A2), EC2[1] + ER2 * Math.sin(A2)];

// ── 3) 지구 가장자리(반지름 20,000px, 1px = 0.32 km). 공기층 45px(≈14 km)·95px(≈30 km)
const R3 = 20000, CX3 = 960, CY3 = 720 + R3, F3 = 1920 / R3 * SIX;
const limbY = (x) => CY3 - Math.sqrt(R3 * R3 - (x - CX3) * (x - CX3));
const P3 = [1190, limbY(1190) - 5];

// ── 4·5) 산맥(zoom 1 에서 화면 폭 8 km, 1px ≈ 4.2 m)
const FOV_M = 8000, MG = 990;
const MAIN = [[-600, MG], [100, 900], [330, 780], [520, 640], [680, 480], [820, 360], [930, 282], [1000, 240], [1022, 300], [1046, 365], [1078, 455], [1110, 548], [1185, 640], [1260, 760], [1400, 860], [1700, 930], [2600, MG], [2600, 1500], [-600, 1500]];
const SLAB = [[1000, 240], [1050, 290], [1090, 360], [1125, 450], [1150, 540], [1110, 548], [1078, 455], [1046, 365], [1022, 300]];
const lowerPt = ([x, y], lo) => [x, y < 420 ? y + lo * 64 * (420 - y) / 180 : y];
const SLAB_C = [1088, 420];
function mountains(D, t, o = {}) {
  const g = D.g, lo = o.lower || 0, sl = o.slide || 0;
  D.layer(.15, () => G.sky(g, 'day', { horizon: 900, x0: -4000, x1: 6000, y0: -4000, band: 170 }));
  D.layer(.25, () => G.skyClouds(g, 21, 8, { drift: (t - T0) * 12, y0: -40, h: 240, x0: -400, w: 2800 }));
  D.layer(.35, () => fillP(g, polyP([[-2000, 1000], [-900, 700], [-400, 760], [100, 560], [520, 720], [900, 600], [1400, 740], [1900, 520], [2500, 700], [3400, 640], [4000, 1000]]), '#7D9BE6'));
  D.layer(.6, () => { shade(g, polyP([[-1600, 1000], [-700, 760], [-200, 830], [300, 690], [700, 800], [1500, 820], [2100, 640], [2700, 780], [3600, 1000], [3600, 1400], [-1600, 1400]]), '#5C7ED0', '#4D6CC0', 20, 0); });
  D.layer(1, () => {
    const mp = polyP(MAIN.map((p) => lowerPt(p, lo)));
    shade(g, mp, C.rock, C.rockD, 30, 0);
    // 눈 모자
    const sy = 330 + 40 * lo, zz = []; for (let i = 0; i <= 12; i++) zz.push([1300 - i * 50, sy + (i % 2 ? 44 : 0)]);
    const snow = polyP([[700, -200], [1300, -200], ...zz]);
    g.save(); g.clip(mp); fillP(g, snow, C.cream); g.restore();
    // 무너진 자리(흉터)
    if (sl > 0) line(g, [[1022, 300 + 36 * lo], [1046, 365], [1078, 455], [1110, 548]], C.rockD, 10);
    // 바위판(비탈 조각): 비탈을 따라 미끄러지며 돈다
    if (sl < 1) {
      const k = eio(sl), dx = 330 * k, dy = 470 * k, rot = .7 * k, s = 1 - .55 * k;
      g.save(); g.translate(SLAB_C[0] + dx, SLAB_C[1] + dy); g.rotate(rot); g.scale(s, s); g.translate(-SLAB_C[0], -SLAB_C[1]);
      const sp = polyP(SLAB.map((p) => lowerPt(p, lo)));
      shade(g, sp, C.rock, C.rockD, 14, 0);
      g.save(); g.clip(sp); fillP(g, snow, C.cream); g.restore();
      if (o.crack > 0) { const n = Math.max(2, Math.round(9 * o.crack)), pts = []; for (let i = 0; i < n; i++) { const kk = i / 8, a = [lerp(1012, 1110, kk), lerp(270, 548, kk)]; pts.push([a[0] + (i % 2 ? 9 : -5), a[1]]); } line(g, pts, C.ink, 6); }
      g.restore();
    }
    // 무너진 돌 더미와 먼지
    const pile = eo(seg(sl, .55, 1));
    if (pile > 0) { const R = rng(31); for (let i = 0; i < 14; i++) { const x = 1240 + R() * 240, y = 820 + R() * 80, r = (14 + R() * 26) * pile; shade(g, lumpP(x, y, r, 40 + i, .25), C.rock, C.rockD, 5, 0); } }
    const dust = env(sl, .3, 1, .25, .4);
    if (dust > 0) { const R = rng(7); for (let i = 0; i < 9; i++) { const x = 1180 + R() * 300, y = 640 + R() * 220 - 70 * sl, r = (22 + R() * 34) * dust; shade(g, lumpP(x, y, r, 60 + i, .22), C.cream, C.creamD, 0, -4); } }
    // 숲(산 아래)
    const RF = rng(12); for (let x = -500; x < 2500; x += 34) { const y = MG - 4 + RF() * 10; if (x > 300 && x < 1500 && y < 0) continue; shade(g, circleP(x, y - 14, 22 + RF() * 10), C.mint, C.mintD, -4, -4); }
    fillP(g, rrectP(-2000, MG, 6000, 900, 0), C.mintD);
  });
}

// ── 6) 땅속 단면(zoom 1 에서 화면 폭 240 km, 1px = 125 m). 지표 y 400
const FOV_X = 2.4e5, SY = 400, MTX = 560, SEA = [1760, 412];
function crustSection(D, t, u, o = {}) {
  const g = D.g, sink = o.sink || 0, wb = o.wob || 0, sh = o.shake || 0;
  D.layer(1, () => {
    g.save(); g.translate(sh, 0);
    // 맨틀
    fillP(g, rrectP(-2000, SY + 20, 6000, 2400, 0), C.coralD);
    const RM = rng(5); for (let i = 0; i < 9; i++) { const x = -300 + i * 330 + RM() * 100, y = 860 + RM() * 200; fillP(g, ellipseP(x + 30 * Math.sin(t * .3 + i), y, 150 + RM() * 80, 34, 0), C.coral); }
    // 대륙 지각(위·아래 두 단계), 산 아래 뿌리
    const bot = [], top = [];
    const gs = (x, c, w) => Math.exp(-((x - c) / w) * ((x - c) / w));
    for (let x = -800; x <= 1300; x += 25) { const root = 130 * gs(x, MTX, 190); bot.push([x, 680 + root + sink * (10 + root * .1) + wb * 7 * Math.sin(x / 85 + t * 3.2)]); }
    for (let x = 1300; x >= -800; x -= 25) { const m = 24 * gs(x, MTX, 70) + 9 * gs(x, 330, 60) + 7 * gs(x, 800, 50); top.push([x, SY - m + sink * 4 + (x > 1240 ? (x - 1240) * .5 : 0)]); }
    const crust = polyP([...top, ...bot]);
    fillP(g, crust, C.sandD);
    g.save(); g.clip(crust); fillP(g, rrectP(-900, -400, 2400, 940 + sink * 6, 0), C.sand); g.restore();
    // 땅 위 띠(민트)
    line(g, top.filter((p) => p[0] < 1240), C.mint, 7);
    // 바다 지각과 바닷물
    fillP(g, polyP([[1240, SY + 4], [1360, SY + 34], [3000, SY + 34], [3000, SY + 90], [1330, SY + 90], [1300, SY + 200], [1240, SY + 280]]), C.rockD);
    fillP(g, polyP([[1250, SY], [3000, SY], [3000, SY + 32], [1360, SY + 32]]), C.blue);
    for (let i = 0; i < 6; i++) fillP(g, rrectP(1420 + i * 230 + 30 * Math.sin(t + i), SY + 10, 70, 5, 3), C.day3);
    // 공기층(규모 높이 8.5 km → 68px)
    fillP(g, rrectP(-2000, SY - 68 + sink * 4, 6000, 6, 0), C.n3);
    // 지진: 지각 속 단층에서 두 겹 링이 퍼진다
    for (const q of o.quakes || []) {
      const a = u - q.t; if (a < -.2) continue;
      line(g, [[q.x - 30, q.y - 60], [q.x - 8, q.y - 20], [q.x - 22, q.y + 10], [q.x + 4, q.y + 50]], C.ink, 5);
      if (a > 0 && a < 1.1) { const k = eo(a / 1.1); ring(g, q.x, q.y, 12 + 90 * k, C.cream, 6 * (1 - k) + 1.5); ring(g, q.x, q.y, 6 + 50 * k, C.sun, 5 * (1 - k) + 1.5); if (a < .35) sparkle(g, q.x, q.y, 26 * (1 - a / .35), C.cream); }
    }
    g.restore();
  });
}

// ── 8) 풀밭(사람 크기, zoom 1 에서 화면 폭 6 m). 아이 키 380px = 1.2 m
const GY8 = 860, SPOT8 = [1090, GY8 + 46];
const KID = { body: 'child', top: C.coral, low: C.blueD, hair: C.hair };
function meadow(D, t) {
  const g = D.g;
  D.layer(.15, () => G.sky(g, 'day', { horizon: 760, x0: -4000, x1: 6000, y0: -4000 }));
  D.layer(.25, () => G.skyClouds(g, 33, 7, { drift: (t - T0) * 12, y0: 0, h: 280, x0: -900, w: 2800 }));
  D.layer(.35, () => G.seoul(g, { y: 780, bridge: false, x0: -1800, x1: 3800, seed: 11 }));
  D.layer(1, () => {
    fillP(g, rrectP(-2000, GY8, 6000, 900, 0), C.mintD); fillP(g, rrectP(-2000, GY8, 6000, 14, 0), C.mint);
    const R = rng(8); for (let i = 0; i < 70; i++) { const x = -600 + R() * 3000, y = GY8 + 20 + R() * 260, h = 26 + R() * 30; fillP(g, polyP([[x - 7, y], [x + 2 + 6 * Math.sin(t * 1.4 + i), y - h], [x + 7, y]]), C.mint); if (R() < .12) fillP(g, circleP(x + 14, y - 6, 7), C.cream); }
    // 개미 줄(아주 작게)
    for (let i = 0; i < 6; i++) { const x = SPOT8[0] - 70 + ((t * 18 + i * 26) % 160); fillP(g, ellipseP(x, SPOT8[1] + Math.sin(i) * 3, 5, 3, 0), C.ink); }
  });
}

// ── 9) 개미(zoom 1 에서 화면 폭 3 cm). 몸길이 약 5 mm
const GY9 = 800;
function ant(g, x, yb, s, ph) {
  const bob = 3 * s * Math.sin(ph * TAU * 2), by = yb - 70 * s + bob;
  const leg = (bx, dir, far, k) => { const sw = 22 * s * Math.sin(ph * TAU + k), lift = Math.max(0, Math.cos(ph * TAU + k)) * 12 * s; const hip = [bx, by + 8 * s], knee = [bx + dir * 34 * s + sw * .5, by - 22 * s], foot = [bx + dir * 58 * s + sw, yb - lift]; line(g, [hip, knee, foot], far ? '#4A2C22' : '#5E3A2C', (far ? 7 : 9) * s); };
  const legs = (far) => { [[18, 1, 0], [0, .2, Math.PI], [-18, -1, 0]].forEach(([dx, dir, k]) => leg(x + dx * s, dir, far, k + (far ? Math.PI : 0))); };
  legs(true);
  shade(g, ellipseP(x - 96 * s, by - 6 * s, 64 * s, 44 * s, -.15), '#8A5A44', '#6E4434', -8 * s, -8 * s);
  fillP(g, circleP(x - 40 * s, by - 2 * s, 13 * s), '#6E4434');
  shade(g, ellipseP(x - 4 * s, by - 8 * s, 40 * s, 22 * s, -.1), '#8A5A44', '#6E4434', -5 * s, -5 * s);
  shade(g, circleP(x + 54 * s, by - 20 * s, 30 * s), '#8A5A44', '#6E4434', -5 * s, -5 * s);
  fillP(g, circleP(x + 64 * s, by - 28 * s, 7 * s), C.ink); fillP(g, circleP(x + 66 * s, by - 30 * s, 2.5 * s), C.cream);
  line(g, [[x + 62 * s, by - 46 * s], [x + 80 * s, by - 86 * s], [x + 118 * s + 6 * s * Math.sin(ph * 9), by - 96 * s]], '#5E3A2C', 5 * s);
  line(g, [[x + 50 * s, by - 48 * s], [x + 60 * s, by - 92 * s], [x + 96 * s + 6 * s * Math.cos(ph * 8), by - 112 * s]], '#4A2C22', 5 * s);
  legs(false);
  // 자기보다 큰 부스러기(턱으로 든다)
  shade(g, lumpP(x + 120 * s, by - 46 * s + bob * .5, 66 * s, 17, .2), C.sand, C.sandD, -8 * s, -8 * s);
  fillP(g, circleP(x + 104 * s, by - 60 * s, 8 * s), C.cream); fillP(g, circleP(x + 140 * s, by - 34 * s, 6 * s), C.creamD);
}

// ── 10) 같은 꼴, 크기만 2배인 두 동물(그림 크기 비교)
function critter(g, x, yb, s, col, colD, sag, ph) {
  const legH = (48 - 12 * sag) * s, cy = yb - legH - 30 * s;
  for (const [lx, k] of [[-52, 0], [-24, Math.PI], [26, Math.PI], [54, 0]]) { const sp = (lx < 0 ? -1 : 1) * 10 * sag * s, sw = 4 * s * Math.sin(ph * TAU + k); fillP(g, rrectP(x + lx * s - 8 * s + sw, cy + 10 * s, 16 * s, legH + 20 * s - 10 * s, 6 * s), colD); fillP(g, rrectP(x + lx * s - 9 * s + sw + sp, yb - 10 * s, 20 * s, 10 * s, 4 * s), colD); }
  shade(g, ellipseP(x, cy, 80 * s, 38 * s, 0), col, colD, -8 * s, -8 * s);
  shade(g, circleP(x + 84 * s, cy - 22 * s + 6 * sag * s, 28 * s), col, colD, -5 * s, -5 * s);
  fillP(g, ellipseP(x + 70 * s, cy - 48 * s + 6 * sag * s, 10 * s, 15 * s, -.4), colD);
  fillP(g, circleP(x + 94 * s, cy - 28 * s + 6 * sag * s, 4.5 * s), C.ink);
  line(g, [[x - 78 * s, cy - 4 * s], [x - 104 * s, cy - 24 * s]], colD, 7 * s);
}

// ── 11) 코끼리와 큰 나무(사람 크기, zoom 1 에서 화면 폭 16 m)
function elephant(g, x, yb, sg, ph) {
  const legH = 170 - 34 * sg, cy = yb - legH - 120 + 6 * sg, sp = 16 * sg;
  const leg = (lx, k, far) => { const sw = 14 * Math.sin(ph * TAU + k); fillP(g, rrectP(x + lx + sw + (lx < 0 ? -sp : sp), cy + 40, 58, legH + 72, 18), far ? '#8580B4' : C.rockD); fillP(g, rrectP(x + lx + sw + (lx < 0 ? -sp : sp) - 3, yb - 16, 64, 16, 7), far ? '#77729F' : '#7C77AE'); };
  leg(-130, Math.PI, true); leg(90, 0, true);
  shade(g, ellipseP(x, cy, 205, 130, 0), C.rock, C.rockD, -14, -12);
  leg(-150, 0, false); leg(70, Math.PI, false);
  const hx = x + 200, hy = cy - 40 + 26 * sg;
  // 코(아래로, 주저앉으면 더 늘어진다)
  line(g, [[hx + 50, hy + 20], [hx + 92, hy + 90], [hx + 96, hy + 170 + 20 * sg], [hx + 76 + 10 * Math.sin(ph * 3), hy + 230 + 26 * sg]], C.rockD, 46);
  line(g, [[hx + 46, hy + 16], [hx + 86, hy + 86], [hx + 90, hy + 166 + 20 * sg], [hx + 72 + 10 * Math.sin(ph * 3), hy + 226 + 26 * sg]], C.rock, 34);
  shade(g, circleP(hx, hy, 96), C.rock, C.rockD, -10, -10);
  fillP(g, polyP([[hx + 40, hy + 50], [hx + 110, hy + 80], [hx + 50, hy + 66]]), C.cream);
  shade(g, ellipseP(hx - 70, hy + 20 + 22 * sg, 74, 104, .25 + .3 * sg), C.lilac, C.lilacD, -8, -8);
  if (sg > .5) line(g, [[hx + 22, hy - 28], [hx + 44, hy - 24]], C.ink, 6); else fillP(g, circleP(hx + 34, hy - 26, 8), C.ink);
  line(g, [[x - 200, cy - 10], [x - 236, cy + 60 + 20 * sg]], C.rockD, 10);
}
function bigTree(g, x, yb, h, sg) {
  fillP(g, polyP([[x - h * .06, yb], [x - h * .03, yb - h * .62], [x + h * .03, yb - h * .62], [x + h * .06, yb]]), '#7A5A8C');
  line(g, [[x, yb - h * .5], [x - h * .2, yb - h * .66 + h * .05 * sg]], '#7A5A8C', h * .025); line(g, [[x, yb - h * .52], [x + h * .2, yb - h * .68 + h * .05 * sg]], '#7A5A8C', h * .025);
  for (const [dx, dy, r] of [[-.22, -.62, .2], [.22, -.64, .2], [0, -.8, .26]]) shade(g, circleP(x + dx * h * (1 + .12 * sg), yb + dy * h + h * (dx ? .07 : .04) * sg, r * h), C.mint, C.mintD, -h * .03, -h * .03);
}

// ── 12·13) 키 큰 나무와 15층 아파트(zoom 1 에서 화면 폭 300 m, 1 m = 6.4px)
const GY12 = 930, MPX = 1920 / 300, TX = 760, TTOP = GY12 - 122 * MPX, FOV_T = 300;
function tallTreeP(x, yb, top) {
  const h = yb - top, pts = [];
  for (let i = 0; i <= 10; i++) { const k = i / 10, y = lerp(yb - h * .3, top, k), w = (k < .15 ? 70 + k * 260 : 110 * (1 - k) + 14) * (i % 2 ? .82 : 1); pts.push([x + w, y]); }
  for (let i = 10; i >= 0; i--) { const k = i / 10, y = lerp(yb - h * .3, top, k), w = (k < .15 ? 70 + k * 260 : 110 * (1 - k) + 14) * (i % 2 ? .82 : 1); pts.push([x - w, y]); }
  return blobP(pts);
}
function tallTree(g, x, yb, top) {
  fillP(g, polyP([[x - 24, yb], [x - 7, top + 20], [x + 7, top + 20], [x + 24, yb]]), C.sandD);
  fillP(g, polyP([[x + 2, yb], [x + 2, top + 20], [x + 7, top + 20], [x + 24, yb]]), '#B97F45');
  shade(g, tallTreeP(x, yb, top), C.mintD, '#1A9473', 18, 0);
}
function treeWorld(D, t, o = {}) {
  const g = D.g;
  D.layer(.15, () => G.sky(g, 'day', { horizon: 880, x0: -4000, x1: 6000, y0: -4000, band: 200 }));
  D.layer(.25, () => G.skyClouds(g, 44, 7, { drift: (t - T0) * 10, y0: -120, h: 360, x0: -1400, w: 2800 }));
  D.layer(.4, () => fillP(g, blobP([[-2000, 1000], [-800, 820], [200, 860], [900, 800], [1700, 850], [2600, 790], [3600, 1000], [3600, 1500], [-2000, 1500]]), '#6B8FE0'));
  D.layer(1, () => {
    fillP(g, rrectP(-2000, GY12, 6000, 900, 0), C.mintD); fillP(g, rrectP(-2000, GY12, 6000, 10, 0), C.mint);
    // 15층 아파트(45 m = 288px), 우리 집 산호색
    const ax = 1120, aw = 230, fh = 3 * MPX;
    shade(g, rrectP(ax, GY12 - 15 * fh, aw, 15 * fh + 4, 4), C.coral, C.coralD, 12, 0);
    for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++) fillP(g, rrectP(ax + 16 + j * 30, GY12 - (i + 1) * fh + 5, 14, 9, 2), C.cream);
    fillP(g, rrectP(ax + aw * .3, GY12 - 15 * fh - 12, aw * .4, 12, 3), C.coralD);
    for (const x of [960, 1010, 1410, 1480, 1560]) G.tree(g, x, GY12 + 4, 20 * MPX);
    // 키 큰 나무(122 m). limit 이 있으면 그 위는 점선 윤곽만
    if (o.limit == null) tallTree(g, TX, GY12, TTOP);
    else {
      g.save(); g.beginPath(); g.rect(-2000, o.limit, 6000, 3000); g.clip(); tallTree(g, TX, GY12, TTOP); g.restore();
      g.save(); g.beginPath(); g.rect(-2000, -3000, 6000, o.limit + 3000); g.clip(); g.strokeStyle = C.mist; g.lineWidth = 5; g.setLineDash([14, 12]); g.stroke(tallTreeP(TX, GY12, TTOP)); g.restore();
      line(g, [[TX - 260, o.limit], [TX + 250, o.limit]], C.sun, 7, [22, 14]);
    }
  });
}

// ── 14) 수백만 년 뒤: 낮고 넓적한 생물(zoom 1 에서 화면 폭 12 m)
const GY14 = 860;
function flatCritter(g, x, yb, s, col, colD, ph) {
  for (let i = 0; i < 6; i++) { const lx = x + (-70 + i * 28) * s, sw = 7 * s * Math.sin(ph * TAU + (i % 2) * Math.PI); fillP(g, rrectP(lx - 8 * s + sw, yb - 22 * s, 16 * s, 22 * s, 6 * s), colD); }
  shade(g, ellipseP(x, yb - 34 * s, 112 * s, 30 * s, 0), col, colD, -8 * s, -6 * s);
  for (let i = 0; i < 4; i++) fillP(g, rrectP(x + (-62 + i * 34) * s, yb - 56 * s, 18 * s, 10 * s, 5 * s), colD);
  shade(g, ellipseP(x + 118 * s, yb - 30 * s, 30 * s, 18 * s, 0), col, colD, -4 * s, -4 * s);
  fillP(g, circleP(x + 130 * s, yb - 38 * s, 4.5 * s), C.ink);
}
function futureWorld(D, t) {
  const g = D.g;
  D.layer(.15, () => G.sky(g, 'dawn', { horizon: 800, x0: -4000, x1: 6000, y0: -4000, band: 120 }));
  D.layer(.25, () => G.skyClouds(g, 55, 9, { drift: (t - T0) * 10, y0: 80, h: 300, x0: -1400, w: 2800, col: '#FFE1C4', colD: '#F5C7A6' }));
  D.layer(.4, () => fillP(g, blobP([[-2000, 1000], [-900, 790], [300, 820], [1100, 780], [2100, 810], [3500, 790], [4000, 1000], [4000, 1500], [-2000, 1500]]), C.lilacD));
  D.layer(1, () => {
    fillP(g, rrectP(-2000, GY14, 6000, 900, 0), C.mintD); fillP(g, rrectP(-2000, GY14, 6000, 12, 0), C.mint);
    // 낮고 넓은 나무와 덤불
    for (const x of [-200, 1500, 2600]) { fillP(g, rrectP(x - 18, GY14 - 120, 36, 124, 8), '#7A5A8C'); shade(g, ellipseP(x, GY14 - 140, 230, 56, 0), C.mint, C.mintD, -10, -10); }
    const R = rng(66); for (let i = 0; i < 16; i++) { const x = -800 + i * 260 + R() * 80; shade(g, ellipseP(x, GY14 - 16, 80 + R() * 50, 24, 0), i % 3 ? C.mint : '#55E0B8', C.mintD, -5, -5); }
  });
}

export function build(add, K) {
  const { S, E, wd, ev, chapter, clock, fact, big } = K;
  T0 = S('l84');

  // 막 카드: 5막 마지막 문장 끝 무렵에 덮고 "1년 뒤" 동안 보인다
  chapter(E('l83') - 2.2, S('l84') + 2.1, '6막', 'T+1년', '낮아지는 지구');
  clock(S('l84'), 'T+1년');

  const b1 = S('l84') - .4, b2 = wd('l85', '몇') - .2, b3 = S('l86') - .3, b4 = S('l87') - .3, b5 = S('l88') - .3, b6 = S('l89') - .3, b7 = S('l90') - .3;
  const b8 = S('l91') - .3, b9 = wd('l92', '유리합니다') - .3, b10 = S('l93') - .3, b11 = S('l94') - .3, b12 = S('l95') - .3, b13 = S('l96') - .3, b14 = S('l97') - .3;

  // 1) 1년 뒤: 한반도에서 물러나 지구 전체. 루페가 오른쪽 위에서 내려다본다
  const d1 = b2 - b1, z1 = [[0, 3.4], [2.4, 3.0], [d1 - .5, 1.03], [d1, 1]];
  add(b1, {
    bg: 'night', cam: { at: [[0, [KOR1[0], KOR1[1]]], [2.4, [KOR1[0] - 10, KOR1[1] + 6]], [d1 - .5, [962, 548]], [d1, [960, 548]]], zoom: z1 }, fov: fovZ(F1, z1),
    draw(D, u, t) {
      D.stars(41, 190);
      D.layer(1, () => { halo(D.g, EC1[0], EC1[1], ER1 + 14, ER1 + 30); B.earth(D.g, EC1[0], EC1[1], ER1, { ...EO1, sun: [-1, -.35], phase: .45, clouds: 7, cloudT: t, lights: .5 }); });
      D.label([EC1[0] - ER1 * .9, EC1[1] + 60], 1, 'EARTH', '1년 뒤', { t0: 3.3, dx: -70, dy: -110 });
    },
    lupe: { at: [[0, [1640, 250]], [d1, [1630, 262]]], size: 190, keys: { look: [[0, [-.7, .7]], [3.4, [-.9, .5]]], blink: [4.2] } },
  });
  ev(b1 + 2.5, 'whoosh', { d: 1.4 });

  // 2) 뜨거웠던 대기(산호 띠)가 열을 우주로 내보내며 식는다 → 지구 가장자리에 링
  const d2 = b3 - b2, cam2e = { at: [880, 556], zoom: 1.05 }, tR2 = d2 - 1.0, cool = (u) => eio(seg(u, .3, d2 - .9));
  add(b2, {
    bg: 'night', cam: { at: [[0, [910, 540]], [d2, cam2e.at]], zoom: [[0, 1], [d2, cam2e.zoom]] }, fov: [[0, F2], [d2, F2 / cam2e.zoom]],
    draw(D, u, t) {
      D.stars(43, 190);
      const k = cool(u), g = D.g;
      D.layer(1, () => {
        const n = Math.round(10 - 6 * k);
        for (let i = 0; i < n; i++) {
          const a = -2.25 + i * .2 + .05 * Math.sin(i * 7.1), p = (t * .32 + hash(i * 7.7)) % 1, rr = ER2 + 60 + p * 480, pts = [];
          for (let j = 0; j < 7; j++) { const r = rr + j * 13, off = 9 * Math.sin(j * 1.1 + t * 6 + i); pts.push([EC2[0] + Math.cos(a) * r - Math.sin(a) * off, EC2[1] + Math.sin(a) * r + Math.cos(a) * off]); }
          worm(g, pts, i % 3 ? C.coral : C.sunD, 6);
        }
        halo(g, EC2[0], EC2[1], ER2 + 22, ER2 + 46, mixCol(C.coral, C.n3, k), mixCol(C.coralD, C.n2, k));
        B.earth(g, EC2[0], EC2[1], ER2, { lon: 127, lat: 30, sun: [-1, -.35], phase: .4, clouds: 7, cloudT: t });
      });
      if (u > tR2 - .9) D.sight(D.lupeLens(), D.at(P2), tR2 - .9, { dur: .6 });
      if (u > tR2 - .1) D.ring(P2, 1, 40, { t0: tR2 });
    },
    lupe: { at: [[0, [1660, 660]], [d2, [1650, 650]]], size: 190, keys: { look: [[0, [-.9, .1]], [tR2 - 1.2, [-.9, .1]], [tR2 - .9, [-.9, -.6]]], blink: [.8] } },
  });
  ev(b2 + .4, 'wind', { d: 2.5 }); ev(b2 + tR2 - .9, 'sight', { n: 10, dur: .6 }); ev(b2 + tR2 + .05, 'lock');

  // 3) 링 속 지구 가장자리: 짙어진 공기층이 열(산호 화살)을 붙잡아 땅으로 돌려보낸다 → 산맥에 링
  const d3 = b4 - b3, cam3e = { at: [1060, 556], zoom: 1.05 }, tR3 = d3 - 1.05;
  add(b3, {
    bg: 'night', cam: { at: [[0, [900, 560]], [d3, cam3e.at]], zoom: [[0, 1], [d3, cam3e.zoom]] }, fov: [[0, F3], [d3, F3 / cam3e.zoom]],
    draw(D, u, t) {
      D.stars(47, 170);
      const g = D.g;
      D.layer(1, () => {
        halo(g, CX3, CY3, R3 + 46, R3 + 96, '#3D5AC4', C.n3);
        // 열 화살: 셋 중 둘은 공기층 꼭대기에서 꺾여 땅으로 돌아온다
        for (let i = 0; i < 9; i++) {
          const x0 = 180 + i * 160, y0 = limbY(x0) - 4, esc = i % 3 === 1, p = (t * .38 + hash(i * 3.3)) % 1, pts = [];
          const P = (q) => esc ? [x0 + 40 * q, y0 - 520 * q] : q < .5 ? [x0 + 70 * q, y0 - 180 * q] : [x0 + 70 * q, y0 - 90 + 180 * (q - .5)];
          for (let j = 0; j <= 8; j++) { const q = clamp(p - .3 + j * .3 / 8), [x, y] = P(q); pts.push([x + 6 * Math.sin(j * 1.3 + t * 7 + i), y]); }
          worm(g, pts, C.coral, 8);
        }
        B.earth(g, CX3, CY3, R3, { lon: 131, lat: -47, sun: [-1, -.2], phase: .01, clouds: 9, cloudT: t, ice: false });
        // 산맥(높이 수 km → 몇 px)
        for (let x = 1120; x < 1270; x += 22) { const y = limbY(x) + 2, h = 7 + 6 * hash(x); fillP(g, polyP([[x - 12, y], [x, y - h], [x + 12, y]]), C.rock); }
      });
      D.label([480, limbY(480) - 70], 1, 'AIR', '짙어진 공기', { t0: 1.0, dx: 70, dy: -170 });
      if (u > tR3 - .9) D.sight(D.lupeLens(), D.at(P3), tR3 - .9, { dur: .6 });
      if (u > tR3 - .1) D.ring(P3, 1, 34, { t0: tR3 });
    },
    lupe: { at: [[0, [1620, 280]], [d3, [1612, 290]]], size: 180, keys: { look: [[0, [-.8, .4]], [tR3 - 1.3, [-.7, .5]], [tR3 - 1, [-.6, .9]]], zoom: [[tR3 - 1.6, 0], [tR3 - 1.3, 1]] } },
  });
  ev(b3 + tR3 - 1.6, 'servo'); ev(b3 + tR3 - .9, 'sight', { n: 10, dur: .6 }); ev(b3 + tR3 + .05, 'lock');

  // 4) 링 속 산맥: 비탈의 바위판. 버티는 힘(민트)은 그대로, 무게(산호)는 2배 → 금이 간다
  const d4 = b5 - b4, tW = wd('l87', '무게는') - b4, tHold = wd('l87', '견디는') - b4, z4 = [[0, 1], [1.5, 1.1], [d4, 1.7]];
  add(b4, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [1.5, [990, 520]], [d4, [1080, 452]]], zoom: z4 }, fov: fovZ(FOV_M, z4),
    draw(D, u, t) {
      const kd = eo(seg(u, tW + .3, tW + 1.1)), cr = seg(u, tW + 1.2, tW + 2);
      mountains(D, t, { crack: cr });
      D.layer(1, () => {
        const g = D.g, L = 80 * (1 + kd);
        arrow(g, [SLAB_C[0] + 12, SLAB_C[1] - 20 - L * 1.3], [SLAB_C[0] + 12, SLAB_C[1] - 10], 24, C.coral, C.coralD);
        const pulse = 1 + .14 * env(u, tHold, tHold + .9, .2, .4);
        for (const [x, y] of [[1040, 390], [1080, 490]]) arrow(g, [x - 70, y + 40], [x - 70 + 56 * pulse, y + 40 - 34 * pulse], 18 * pulse, C.mint, C.mintD);
      });
      D.label([1032, 470], 1, 'ROCK', '바위 힘은 그대로', { t0: tHold - .2, dx: -120, dy: -170 });
    },
  }, { type: 'ring', at: scr(cam3e, P3), d: 1.2 });
  ev(b4 + tW + .4, 'rumble', { d: 1 }); ev(b4 + tW + .5, 'hit', { kind: 'timp' }); ev(b4 + tW + 1.3, 'click');

  // 5) 물러나 산맥 전체: 바위판이 산사태로 미끄러지고, 봉우리가 조금씩 낮아진다(옛 높이 점선)
  const d5 = b6 - b5, tSl = wd('l88', '산사태로') - .1, tLo = wd('l88', '산은') - .3, z5 = [[0, 1.3], [d5, .97]];
  add(b5, {
    bg: 'day', light: true, cam: { at: [[0, [1080, 500]], [d5, [960, 560]]], zoom: z5 }, fov: fovZ(FOV_M, z5),
    draw(D, u, t) {
      const lo = eio(seg(t, tLo, tLo + 2.2)), sl = seg(t, tSl, tSl + 1.5);
      mountains(D, t, { slide: sl, lower: lo, crack: 1 });
      if (lo > 0) D.layer(1, () => line(D.g, [[880, 240], [lerp(880, 1130, eo(lo * 3)), 240]], C.sun, 6, [16, 12]));
      D.label([1000, 240 + 64 * eio(seg(t, tLo, tLo + 2.2))], 1, 'MOUNTAIN', '조금씩 낮아진다', { t0: wd('l88', '무너지고') - b5 + .2, dx: 110, dy: -70 });
    },
    lupe: { at: [[0, [300, 300]], [d5, [306, 296]]], size: 170, keys: { look: [[0, [.8, .2]], [tSl - b5, [.9, .5]]], wide: [[tSl - b5, 0], [tSl - b5 + .3, .9], [tSl - b5 + 2, .3]] } },
  });
  ev(tSl, 'rumble', { d: 2.5 }); ev(tSl + .9, 'boom'); ev(tLo + .3, 'tick');

  // 6) 물러나 땅속 단면: 지각이 새 무게에 맞춰 가라앉고, 단층에서 지진이 잦아진다 → 바다에 링
  const d6 = b7 - b6, cam6e = { at: [1050, 520], zoom: 1.05 }, tQ = wd('l89', '지진이') - b6, tR6 = d6 - 1.05;
  const QK = [{ x: 820, y: 560, t: 1.1 }, { x: 380, y: 610, t: tQ + .1 }, { x: 1080, y: 500, t: tQ + .7 }, { x: 640, y: 520, t: tQ + 1.4 }];
  add(b6, {
    bg: 'night', cam: { at: [[0, [960, 540]], [d6, cam6e.at]], zoom: [[0, 1], [d6, cam6e.zoom]] }, fov: [[0, FOV_X], [d6, FOV_X / cam6e.zoom]],
    draw(D, u, t) {
      D.stars(51, 150, .18, { avoid: (x, y) => y > 330 });
      const sink = eo(seg(u, .3, 2.6)), shake = QK.reduce((a, q) => a + 6 * wob(u, q.t, 40, 7), 0);
      crustSection(D, t, u, { sink, wob: env(u, .3, d6, .5, .8), shake, quakes: QK });
      D.label([QK[0].x, QK[0].y], 1, 'QUAKE', '지진이 잦아질 수도', { t0: 1.4, dx: 90, dy: -270 });
      if (u > tR6 - .9) D.sight(D.lupeLens(), D.at(SEA), tR6 - .9, { dur: .6 });
      if (u > tR6 - .1) D.ring(SEA, 1, 36, { t0: tR6 });
    },
    lupe: { at: [[0, [1660, 190]], [d6, [1652, 196]]], size: 160, keys: { look: [[0, [-.8, .7]], [tR6 - 1.2, [-.4, .9]], [tR6 - .9, [.2, 1]]], wide: [[1.1, 0], [1.3, .6], [2.6, .2]] } },
  }, { type: 'out', at: [MTX, SY - 24], d: 1.2 });
  QK.forEach((q, i) => ev(b6 + q.t, i ? 'rumble' : 'boom', { d: 1 })); ev(b6 + tR6 - .9, 'sight', { n: 10, dur: .6 }); ev(b6 + tR6 + .05, 'lock');

  // 7) 링 속 바닷가: 물때는 오르내리지만 평균 물높이(점선)는 그대로. 배가 떠 있다
  const d7 = b8 - b7, tSea = wd('l90', '물은') - b7;
  add(b7, {
    bg: 'day', light: true, cam: { at: [[0, [820, 600]], [d7, [1050, 560]]], zoom: [[0, 1.12], [d7, 1.05]] }, fov: [[0, 600 / 1.12], [d7, 600 / 1.05]],
    draw(D, u, t) {
      const g = D.g, lv = .5 + .1 * Math.sin(t * 1.1);
      D.layer(.2, () => { G.sky(g, 'day', { horizon: 620, x0: -3000, x1: 5000 }); G.skyClouds(g, 61, 6, { drift: (t - T0) * 14, x0: -1200, w: 2800 }); });
      D.layer(1, () => {
        const c = G.coast(g, lv);
        line(g, [[1520, 660], [1720, 660]], C.sun, 6, [14, 10]);
        const bx = 1320 + 40 * Math.sin(t * .4), by = 640 + 4 * Math.sin(t * 1.7);
        shade(g, polyP([[bx - 70, by - 14], [bx + 80, by - 14], [bx + 56, by + 14], [bx - 54, by + 14]]), C.coral, C.coralD, 0, -5);
        shade(g, rrectP(bx - 30, by - 44, 52, 30, 6), C.cream, C.creamD, -4, 0);
        for (let i = 0; i < 3; i++) { const x = 900 + i * 260 + ((t * 30) % 260); line(g, [[x, c.water + 30 + i * 40], [x + 40, c.water + 24 + i * 40], [x + 80, c.water + 30 + i * 40]], C.cream, 5); }
      });
      D.label([1180, 770], 1, 'SEA', '바닷물 양은 그대로', { t0: tSea, dx: -120, dy: -120 });
    },
  }, { type: 'ring', at: scr(cam6e, SEA), d: 1.2 });
  ev(b7 + .6, 'wave'); ev(b7 + 3.4, 'wave');

  // 8) 풀밭: 아이가 무겁게 걸어와 쪼그려 앉아 땅을 본다. 루페가 렌즈를 내밀고 → 땅의 개미 줄에 링
  const d8 = b9 - b8, cam8e = { at: [930, 640], zoom: 1.12 }, tR8 = d8 - 1.05, tSq = 2.6, kidX8 = track([[0, 330], [tSq, 800], [d8, 800]]);
  add(b8, {
    bg: 'day', light: true, cam: { at: [[0, [760, 560]], [d8, cam8e.at]], zoom: [[0, 1], [d8, cam8e.zoom]] }, fov: [[0, 6], [d8, 6 / cam8e.zoom]],
    draw(D, u, t) {
      meadow(D, t);
      D.layer(1, () => {
        const kx = kidX8(u), sq = u > tSq, s = 380 / 180;
        G.person(D.g, kx, sq ? GY8 + 30 * s : GY8, 380, sq ? 'sit' : 'walk', { ...KID, phase: t * .9, mood: u > tSq + .6 ? 'wow' : 'worry' });
      });
      if (u > tR8 - .9) D.sight(D.lupeLens(), D.at(SPOT8), tR8 - .9, { dur: .6 });
      if (u > tR8 - .1) D.ring(SPOT8, 1, 36, { t0: tR8 });
    },
    lupe: { at: [[0, [330, 250]], [d8, [338, 258]]], size: 180, keys: { look: [[0, [.7, .4]], [tR8 - 1.1, [.9, .7]]], zoom: [[1.0, 0], [1.3, 1]] } },
  });
  ev(b8 + 1.0, 'servo'); [.5, 1.3, 2.1].forEach((x) => ev(b8 + x, 'tick')); ev(b8 + tR8 - .9, 'sight', { n: 10, dur: .6 }); ev(b8 + tR8 + .05, 'lock');

  // 9) 링 속 개미: 자기보다 큰 부스러기를 들고 가볍게 걷는다
  const d9 = b10 - b9, AX = track([[0, 560], [d9, 1150]]), S9 = 1.4;
  add(b9, {
    bg: C.day3, light: true, cam: { at: [[0, [700, 600]], [d9, [1180, 590]]], zoom: [[0, 1], [d9, 1.06]] }, fov: [[0, .03], [d9, .03 / 1.06]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.6, () => { const R = rng(91); for (let i = 0; i < 16; i++) { const x = -600 + i * 220 + R() * 80, w = 40 + R() * 30; fillP(g, polyP([[x - w, GY9 + 40], [x + 60 * Math.sin(t * .7 + i) * .3 + R() * 120 - 60, -900], [x + w, GY9 + 40]]), i % 2 ? C.mint : '#55E0B8'); } });
      D.layer(1, () => {
        fillP(g, rrectP(-2000, GY9, 6000, 900, 0), C.sand); fillP(g, rrectP(-2000, GY9 + 70, 6000, 900, 0), C.sandD);
        const R = rng(17); for (let i = 0; i < 24; i++) { const x = -400 + i * 130 + R() * 60; shade(g, lumpP(x, GY9 + 30 + R() * 160, 14 + R() * 30, 200 + i, .25), C.rock, C.rockD, 4, 4); }
        ant(g, AX(u), GY9 + 4, S9, t * 1.3);
        for (let i = 0; i < 5; i++) { const x = -200 + i * 520, w = 50; shade(g, polyP([[x - w, GY9 + 300], [x + 40, -600], [x + w, GY9 + 300]]), C.mintD, '#1A9473', 10, 0); }
      });
      D.label([AX(u) - 96 * S9, GY9 - 120 * S9], 1, 'ANT', '작을수록 유리', { t0: .8, dx: -60, dy: -150 });
    },
  }, { type: 'ring', at: scr(cam8e, SPOT8), d: 1.2 });
  ev(b9 + 1.4, 'pop');

  // 10) 작은 몸과 큰 몸(같은 꼴, 크기 2배): 힘은 4배, 무게는 8배로 늘어난다(숫자 없이 막대로)
  const d10 = b11 - b10, tF = wd('l93', '훨씬') - b10, U = 62;
  const BARS = [
    { y: 300, name: '힘', v: 1, col: C.mint, t0: .3 }, { y: 382, name: '무게', v: 1, col: C.coral, t0: .5 },
    { y: 690, name: '힘', v: 4, col: C.mint, t0: 1.2 }, { y: 772, name: '무게', v: 4, col: C.coral, t0: 1.4, more: 8 },
  ];
  add(b10, {
    bg: C.n2, cam: { at: [[0, [960, 540]], [d10, [990, 546]]], zoom: [[0, 1], [d10, 1.03]] }, fov: [[0, 9.6], [d10, 9.6 / 1.03]],
    draw(D, u, t) {
      const g = D.g, sag = eo(seg(u, tF, tF + .8));
      D.layer(1, () => {
        for (let x = -400; x < 2400; x += 120) fillP(g, rrectP(x, -400, 3, 2000, 0), C.n3);
        for (let y = -400; y < 1600; y += 120) fillP(g, rrectP(-400, y, 2800, 3, 0), C.n3);
        fillP(g, rrectP(120, 440, 470, 8, 4), C.mist); fillP(g, rrectP(60, 890, 560, 8, 4), C.mist);
        critter(g, 330, 440, 1, C.sand, C.sandD, 0, t * .8);
        critter(g, 330, 890, 2, C.lilac, C.lilacD, sag, t * .5);
      });
      D.screen((sg) => {
        for (const b of BARS) {
          const k = eo(seg(u, b.t0, b.t0 + .7)); if (k <= 0) continue;
          let v = b.v * k; if (b.more) v = lerp(b.v, b.more, eio(seg(u, tF, tF + 1))) * k;
          const [x, y] = D.at([640, b.y]), w = v * U * D.size(1);
          fillP(sg, rrectP(x, y, Math.max(0, w), 34, 17), b.col);
          sg.save(); sg.fillStyle = C.cream; sg.font = `700 30px ${FONT.ko}`; sg.fillText(b.name, x, y - 10); sg.restore();
          K.note('bar', b.name, [x, y - 40, 80, 40], k < 1);
        }
      });
    },
    lupe: { at: [[0, [1560, 470]], [d10, [1552, 476]]], size: 190, keys: { look: [[0, [-.9, -.3]], [tF, [-.9, .5]]], tilt: [[tF, 0], [tF + .4, -12], [tF + 2, -10], [tF + 2.4, 0]] } },
  });
  ev(b10 + .4, 'tick'); ev(b10 + 1.3, 'tick'); ev(b10 + tF + .5, 'hit', { kind: 'glock' });

  // 11) 코끼리와 큰 나무가 함께 살짝 주저앉는다
  const d11 = b12 - b11, tSag = wd('l94', '힘들어집니다') - .3 - b11, EX = track([[0, 560], [d11, 680]]), z11 = [[0, 1.25], [d11, 1]];
  add(b11, {
    bg: 'day', light: true, cam: { at: [[0, [820, 600]], [d11, [960, 520]]], zoom: z11 }, fov: fovZ(16, z11),
    draw(D, u, t) {
      const g = D.g, sg = clamp(spr(u, tSag, 9, 4), 0, 1.15);
      D.layer(.15, () => G.sky(g, 'day', { horizon: 820, x0: -4000, x1: 6000, y0: -4000 }));
      D.layer(.25, () => G.skyClouds(g, 71, 6, { drift: (t - T0) * 12, y0: -100, h: 300, x0: -1400, w: 2800 }));
      D.layer(.4, () => fillP(g, blobP([[-2000, 1000], [-700, 800], [400, 840], [1300, 790], [2300, 830], [3600, 1000], [3600, 1500], [-2000, 1500]]), '#6B8FE0'));
      D.layer(.7, () => { fillP(g, rrectP(-2000, 905, 6000, 900, 0), C.sandD); bigTree(g, 1480, 905, 980, sg); });
      D.layer(1, () => {
        fillP(g, rrectP(-2000, 900, 6000, 900, 0), C.sand); fillP(g, rrectP(-2000, 900, 6000, 10, 0), C.sandD);
        const R = rng(4); for (let i = 0; i < 30; i++) { const x = -500 + R() * 2900, y = 930 + R() * 200; fillP(g, polyP([[x - 8, y], [x, y - 26], [x + 8, y]]), C.mintD); }
        elephant(g, EX(u), 900, sg, u < tSag ? t * .45 : tSag * .45);
      });
    },
  });
  ev(b11 + tSag + .1, 'rumble', { d: 1 });

  // 12) 같은 비율: 키 큰 나무(122 m)와 우리 15층 아파트(45 m). 줄자가 나무 꼭대기까지
  const d12 = b13 - b12, z12 = [[0, 1], [d12, 1.1]];
  add(b12, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [d12, [900, 470]]], zoom: z12 }, fov: fovZ(FOV_T, z12),
    draw(D, u, t) {
      treeWorld(D, t);
      D.screen((g) => SC.tape(g, D.at([TX - 120, GY12]), D.at([TX - 120, TTOP]), seg(u, .9, 2.6), { ticks: 12 }));
    },
  });
  big(wd('l95', '백이십') - .2, b13 + .3, '122', 'm', { x: 1500, y: 330, tag: '지금 나무 키 한계(연구)' });
  fact(S('l95') - .1, E('l95') + .3, 'Nature 2004');
  ev(b12 + 1, 'tick'); ev(b12 + 2.5, 'tick');

  // 13) 중력 2배: 한계선이 훨씬 아래로 내려온다(그 위는 점선 윤곽). 카메라가 선을 따라 내려간다
  const d13 = b14 - b13, tL = S('l96') + .2, LY = (t) => lerp(TTOP, GY12 - 70 * MPX, eio(seg(t, tL, tL + 2.2))), z13 = [[0, 1.45], [d13, 1.05]];
  add(b13, {
    bg: 'day', light: true, cam: { at: [[0, [800, 300]], [d13, [930, 560]]], zoom: z13 }, fov: fovZ(FOV_T, z13),
    draw(D, u, t) {
      treeWorld(D, t, { limit: LY(t) });
      D.label([TX + 250, LY(t)], 1, 'LIMIT', '한계도 낮아진다', { t0: .45, dx: 70, dy: -90 });
    },
    lupe: { at: [[0, [1600, 470]], [d13, [1594, 476]]], size: 180, keys: { look: [[0, [-.8, -.6]], [tL - b13 + .4, [-.9, .3]]], wide: [[tL - b13, 0], [tL - b13 + .3, .8], [tL - b13 + 2, .3]] } },
  });
  ev(tL + .1, 'whoosh', { d: 1.8 }); ev(tL + 2.2, 'hit', { kind: 'timp' });

  // 14) 수백만 년 뒤: 낮고 넓적한 생물들이 낮은 풀밭을 걷는다. 루페가 웃는다
  clock(S('l97'), 'T+수백만 년');
  const d14 = E('l97') + .4 - b14, z14 = [[0, 1.3], [d14, 1.04]];
  const CR = [[420, .95, C.coral, C.coralD, 62], [1080, .75, C.lilac, C.lilacD, 70], [-260, 1.15, C.sand, C.sandD, 55]];
  add(b14, {
    bg: C.lilacD, light: true, cam: { at: [[0, [640, 640]], [d14, [940, 580]]], zoom: z14 }, fov: fovZ(12, z14),
    draw(D, u, t) {
      futureWorld(D, t);
      D.layer(1, () => { for (const [x0, s, c, cd, v] of CR) flatCritter(D.g, x0 + v * u, GY14 + 8, s * 1.6, c, cd, t * 1.1 + x0); });
    },
    lupe: { at: [[0, [1600, 440]], [d14, [1594, 446]]], size: 200, keys: { look: [[0, [-.8, .5]], [3, [-.6, .6]]], smile: [[.8, 0], [1.2, 1]], blink: [2.6] } },
  });
  ev(b14 + 1.0, 'sparkle');
}
