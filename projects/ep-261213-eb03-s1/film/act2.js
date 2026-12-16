// 2막 「내 몸은 버틸까」(l13~l29, T+1초). 계단 위의 다리 → 몸속 심장과 피 → 터널 시야 → 원심분리기(약 5G) → 1G·2G·5G 막대
// → 다시 계단(정신은 멀쩡) → 내려놓을 수 없는 가방 → 15층 아파트 → 할머니 → 충격 2배 → 엄마와 아이가 눕는다 → 누우면 짧아지는 높이 → 루페도 눕는다.
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring, oval } from '../kit/flat.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { lupeLens, lupePose } from '../kit/lupe.js';
import { FONT } from '../kit/ui.js';
import { spr, seg, eo, eio, track } from './core.js';

// ── 지하철역 계단(1막과 같은 단면). zoom 1 에서 사람 키 420px = 1.7 m
const ST = { x0: 260, y0: 1000, run: 72, rise: 42, n: 16 };
const TOPX = ST.x0 + ST.n * ST.run, TOPY = ST.y0 - ST.n * ST.rise;
const PH = 420, PS = PH / 180, STATION_FOV = 1920 / PH * 1.7;
function stairY(x) { const q = (x - ST.x0) / ST.run; if (q < 0) return ST.y0; const i = Math.floor(q); if (i >= ST.n) return TOPY; return ST.y0 - ST.rise * (i + Math.min(1, (q - i) / .2)); }
const railY = (x) => (x < ST.x0 ? ST.y0 : x > TOPX ? TOPY : ST.y0 - (x - ST.x0) * ST.rise / ST.run) - 230;
const STAIR_P = (() => { const pts = [[-1800, ST.y0], [ST.x0, ST.y0]]; for (let i = 0; i < ST.n; i++) { const x = ST.x0 + i * ST.run, y = ST.y0 - (i + 1) * ST.rise; pts.push([x, y], [x + ST.run, y]); } pts.push([TOPX + 3200, TOPY], [TOPX + 3200, ST.y0 + 1600], [-1800, ST.y0 + 1600]); return polyP(pts); })();
const SKY_R = rng(31), EXIT_BLD = [...Array(7)].map((_, i) => [TOPX + 20 + i * 105 + SKY_R() * 30, 60 + SKY_R() * 90, 70 + SKY_R() * 30]);
function station(g) {
  fillP(g, rrectP(-1800, -900, 5600, 2600, 0), C.n2);
  for (let y = 40; y < 1500; y += 96) fillP(g, rrectP(-1800, y, 5600, 4, 0), C.n3);
  for (let r = 0, y = 40; y < 1500; y += 96, r++) for (let x = -1800 + (r % 2) * 80; x < 3800; x += 160) fillP(g, rrectP(x, y, 4, 96, 0), C.n3);
  fillP(g, rrectP(-1800, 150, 5600, 26, 0), C.mint);
  fillP(g, rrectP(-1800, -900, 5600, 940, 0), C.deep);
  for (let x = -1700; x < 3800; x += 420) fillP(g, rrectP(x, 8, 220, 16, 8), C.cream);
  g.save(); g.beginPath(); g.rect(TOPX - 20, 40, 900, TOPY - 40); g.clip();
  fillP(g, rrectP(TOPX - 20, 40, 900, TOPY, 0), C.day2); fillP(g, rrectP(TOPX - 20, 200, 900, TOPY, 0), C.day3);
  for (const [x, h, w] of EXIT_BLD) shade(g, rrectP(x, TOPY - h - 40, w, h + 60, 3), C.cream, C.creamD, 8, 0);
  g.restore();
  fillP(g, rrectP(TOPX - 40, 30, 22, TOPY - 30, 0), C.n3);
  fillP(g, STAIR_P, C.rockD);
  fillP(g, rrectP(-1800, ST.y0, ST.x0 + 1800, 12, 0), C.rock);
  for (let i = 0; i < ST.n; i++) { const x = ST.x0 + i * ST.run, y = ST.y0 - (i + 1) * ST.rise; fillP(g, rrectP(x, y, ST.run + 1, 12, 0), C.rock); fillP(g, rrectP(x, y, 10, 12, 0), C.creamD); }
  fillP(g, rrectP(TOPX, TOPY, 3200, 12, 0), C.rock);
  for (let i = 0; i <= ST.n; i += 4) { const x = ST.x0 + i * ST.run + 30; line(g, [[x, railY(x)], [x, stairY(x)]], C.mintD, 8); }
  const rp = [-1800, ST.x0, TOPX, TOPX + 3200].map((x) => [x, railY(x)]);
  line(g, rp, C.mintD, 18); line(g, rp.map(([x, y]) => [x, y - 4]), C.mint, 10);
}
const tread = (i) => ST.x0 + (i + .5) * ST.run;   // i 번째 디딤판 가운데 x
const WORKER = { top: C.blue, hair: '#5A3A6E', long: true };   // 1막 140kg 의 그 사람
const CROWD = [
  { i: 1, top: C.coral, hair: C.hair },
  { i: 3, top: C.mint, low: '#2E3470' },
  { i: 9, top: C.lilac, long: true },
  { i: 11, top: C.sand, low: '#2E3470' },
  { i: 13, top: '#5E6BD0' },
];
const sitAt = (g, x, o, mood) => G.person(g, x, stairY(x) + 70, PH, 'sit', { ...o, mood });

// ── 몸속(앞모습 실루엣). 키 1000 = 1.7 m, 발 y 1500
const BODY_FOV = 1920 / 1000 * 1.7;
const HEART = [994, 800], HEAD = [960, 585];
const LEGS_P = (() => { const p = new Path2D(); p.addPath(rrectP(836, 1060, 118, 440, 52)); p.addPath(rrectP(966, 1060, 118, 440, 52)); return p; })();
const BODY_P = (() => { const p = new Path2D(); p.addPath(circleP(960, 585, 88)); p.addPath(rrectP(925, 650, 70, 60, 20)); p.addPath(rrectP(810, 680, 300, 430, 80)); p.addPath(rrectP(735, 705, 72, 390, 36)); p.addPath(rrectP(1113, 705, 72, 390, 36)); p.addPath(LEGS_P); return p; })();
const UP = [[992, 760], [984, 712], [968, 664], [962, 612]];
const DN = [[[984, 840], [962, 960], [930, 1080], [895, 1200], [895, 1470]], [[984, 840], [962, 960], [990, 1080], [1025, 1200], [1025, 1470]]];
function lens(P) { let L = 0; const out = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); out.push(L); } return out; }
const UPL = lens(UP), DNL = DN.map(lens);
function along(P, Ls, p) { const d = p * Ls[Ls.length - 1]; let i = 1; while (i < Ls.length - 1 && Ls[i] < d) i++; const k = (d - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }
function heartP(x, y, s) { const p = new Path2D(); p.addPath(circleP(x - .45 * s, y - .25 * s, .56 * s)); p.addPath(circleP(x + .45 * s, y - .25 * s, .56 * s)); p.addPath(polyP([[x - .98 * s, y - .05 * s], [x + .98 * s, y - .05 * s], [x, y + 1.05 * s]])); return p; }
const beat = (t, per = .9) => { const x = ((t % per) + per) % per; return Math.exp(-Math.pow(x / .09, 2)) + .5 * Math.exp(-Math.pow((x - .22) / .07, 2)); };
const DROP = '#FF8A7E';
// o = { up: 위로 가는 위상, down: 아래로 가는 위상(없으면 안 그림), pool: 다리에 고인 높이, dim: 뇌가 어두워짐 0/1, nUp }
function body(g, t, o = {}) {
  shade(g, BODY_P, C.n3, '#283070', 12, 10);
  shade(g, ellipseP(960, 568, 60, 46, 0), o.dim ? C.lilacD : C.lilac, o.dim ? '#7A62C8' : C.lilacD, 6, 6);
  line(g, UP, C.coralD, 16); for (const P of DN) line(g, P, C.coralD, 12);
  if (o.pool > 0) { g.save(); g.clip(LEGS_P); fillP(g, rrectP(800, 1500 - o.pool, 340, o.pool + 20, 0), C.coralD); g.restore(); }
  const n = o.nUp ?? 6;
  for (let i = 0; i < n; i++) { const p = ((i / n + (o.up || 0)) % 1 + 1) % 1; if (p < .06) continue; const [x, y] = along(UP, UPL, p); fillP(g, circleP(x, y, 9), DROP); }
  if (o.down != null) DN.forEach((P, j) => { for (let i = 0; i < 8; i++) { const p = ((i / 8 + o.down + j * .06) % 1 + 1) % 1; if (p < .08) continue; const [x, y] = along(P, DNL[j], p); fillP(g, circleP(x, y, 8), DROP); } });
  const b = 1 + .1 * beat(t);
  shade(g, heartP(HEART[0], HEART[1], 46 * b), C.coral, C.coralD, 6, 6);
}

// ── 원심분리기. 팔 길이 8 m(위에서 CR=380px, 옆에서 RS=560px), 초당 2.4 라디안(8 m 끝에서 약 4.7G)
const CR = 380, RS = 560, OM = 2.4, A0 = -.75;
function centriTop(g, a) {
  fillP(g, circleP(960, 540, 640), C.n3); fillP(g, circleP(960, 540, 600), C.n2);
  ring(g, 960, 540, CR, C.n3, 10); ring(g, 960, 540, 520, C.n3, 4, [14, 18]);
  g.save(); g.translate(960, 540); g.rotate(a);
  for (let i = 1; i <= 3; i++) { g.save(); g.strokeStyle = C.mist; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, CR + 70 + i * 16, -.12 - i * .12, -.12); g.stroke(); g.restore(); }   // 속도 줄
  shade(g, rrectP(-150, -26, 150, 52, 20), C.rockD, '#7A75A8', 0, 6);
  shade(g, rrectP(0, -18, CR, 36, 18), C.rock, C.rockD, 0, 6);
  shade(g, rrectP(CR - 60, -50, 140, 100, 32), C.cream, C.creamD, 6, 6);
  fillP(g, circleP(CR + 10, 0, 26), C.coral); fillP(g, circleP(CR + 10, 0, 14), C.skin); fillP(g, ellipseP(CR + 4, 0, 10, 13, 0), C.hair);
  g.restore();
  shade(g, circleP(960, 540, 62), C.mint, C.mintD, 6, 6); fillP(g, circleP(960, 540, 24), C.n3);
}
function capsuleSide(g, x, y, ang, sc) {
  g.save(); g.translate(x, y); g.scale(sc, sc);
  line(g, [[0, 0], [-50 * Math.cos(ang) + 0, 30]], C.rockD, 6);
  g.rotate(ang);
  line(g, [[0, 0], [-60, 34]], C.rockD, 6); line(g, [[0, 0], [60, 34]], C.rockD, 6);
  shade(g, rrectP(-90, 30, 180, 150, 40), C.cream, C.creamD, 8, 8);
  g.save(); const win = rrectP(-60, 56, 120, 96, 24); fillP(g, win, C.n3); g.clip(win); G.person(g, -6, 160, 100, 'sit', { top: C.blue, hair: '#5A3A6E', long: true, mood: 'worry' }); g.restore();
  fillP(g, rrectP(-90, 160, 180, 20, 10), C.coral);
  g.restore();
}
function centriSide(g, a, t) {
  fillP(g, rrectP(-1200, -600, 4400, 2400, 0), C.n2);
  for (let y = 160; y < 860; y += 110) fillP(g, rrectP(-1200, y, 4400, 4, 0), C.n3);
  fillP(g, rrectP(-1200, -600, 4400, 720, 0), C.deep);
  for (let x = -1000; x < 3000; x += 380) fillP(g, rrectP(x, 104, 180, 14, 7), C.cream);
  fillP(g, rrectP(-1200, 860, 4400, 800, 0), C.n3); fillP(g, rrectP(-1200, 860, 4400, 12, 0), C.mist);
  for (let x = -1200; x < 3200; x += 200) fillP(g, rrectP(x, 872, 5, 800, 0), C.n2);
  const c = Math.cos(a), s = Math.sin(a), xe = 960 + RS * c, ang = -c * 1.1, sc = 1 + .08 * s;
  const cap = () => { line(g, [[960, 470], [xe, 470]], C.rockD, 28 * sc); line(g, [[960, 466], [xe, 466]], C.rock, 18 * sc); capsuleSide(g, xe, 478, ang, sc); };
  if (s < 0) cap();
  shade(g, rrectP(930, 480, 60, 380, 8), C.cream, C.creamD, -8, 0);
  shade(g, rrectP(890, 440, 140, 56, 14), C.mint, C.mintD, 0, -6);
  fillP(g, rrectP(870, 840, 180, 26, 8), C.rockD);
  if (s >= 0) cap();
}

// ── 15층 아파트 단지(낮)
const AFL = 900, FLH = 30;
function block(g, x, w, floors, col, colD) {
  const h = floors * FLH + 18; shade(g, rrectP(x, AFL - h, w, h, 4), col, colD, 14, 0);
  for (let i = 0; i < floors; i++) { const wy = AFL - 14 - (i + 1) * FLH + 8; for (let wx = x + 14; wx < x + w - 18; wx += 26) fillP(g, rrectP(wx, wy, 13, 16, 2), C.cream); }
  fillP(g, rrectP(x + w * .3, AFL - h - 16, w * .4, 16, 3), colD);
}
const BLOCKS = [[260, 170, 12], [490, 170, 14], [880, 190, 15, 1], [1130, 170, 13], [1350, 170, 11], [1570, 160, 14], [-40, 170, 13], [1790, 170, 12]];
const RING15 = [880 + 14 + 3 * 26 + 6.5, AFL - 14 - 15 * FLH + 8 + 8];   // 15층 창 하나

// ── 15층 집 안. 할머니 키 400px = 1.6 m
const FL = 840, ROOM_FOV = 1920 / 400 * 1.6;
const GRAN = { top: C.sand, low: '#5E6BD0', hair: '#D9CCF5' };
const MOM = { top: C.mint, low: '#2E3470', hair: C.hair, long: true };
const KID = { body: 'child', top: C.coral, low: C.blueD, hair: C.hair };
function room(g, t) {
  fillP(g, rrectP(-2600, -1400, 6000, 3400, 0), C.n2);
  for (let x = -2600; x < 3400; x += 150) fillP(g, rrectP(x, -1400, 6, FL + 1400, 0), C.n3);
  fillP(g, rrectP(-2600, FL - 40, 6000, 40, 0), C.n3);
  fillP(g, rrectP(-2600, FL, 6000, 900, 0), C.sandD); fillP(g, rrectP(-2600, FL, 6000, 12, 0), C.sand);
  for (let x = -2600; x < 3400; x += 210) fillP(g, rrectP(x, FL + 12, 5, 900, 0), '#C48A4E');
  G.windowFrame(g, 1040, 200, 600, 400, (gg) => { gg.save(); gg.translate(1040, 200); gg.scale(.42, .42); G.sky(gg, 'day', { horizon: 700, x0: -200, x1: 1700 }); G.skyClouds(gg, 9, 4, { drift: t * 10, y0: 60, h: 200, w: 1400 }); G.seoul(gg, { y: 760, x0: -200, x1: 1700, bridge: false }); gg.restore(); });
  // 벽시계(왼쪽 벽)
  shade(g, circleP(-1320, 380, 64), C.cream, C.creamD, 6, 6); line(g, [[-1320, 380], [-1320, 338]], C.night, 7); line(g, [[-1320, 380], [-1290, 394]], C.night, 7);
}
function bed(g) {
  shade(g, rrectP(160, 520, 50, 320, 14), '#7A5A8C', '#664A78', 6, 0);
  shade(g, rrectP(200, 700, 640, 110, 10), '#7A5A8C', '#664A78', 0, -8);
  fillP(g, rrectP(220, 800, 30, 40, 6), '#664A78'); fillP(g, rrectP(790, 800, 30, 40, 6), '#664A78');
  shade(g, rrectP(200, 650, 640, 60, 22), C.cream, C.creamD, 0, -8);
  shade(g, rrectP(225, 612, 150, 50, 24), C.cream, C.creamD, 6, -6);
}
const blanket = (g, x = 470, top = 638) => shade(g, rrectP(x, top, 840 - x, 720 - top, 26), C.blue, C.blueD, 0, -10);
// 누운 사람: 발(xf, yb)을 축으로 k(0..1)만큼 눕힌다(머리가 왼쪽). kid 가 있으면 가슴 위에 아이
// 엉덩이를 축으로 돌며 엉덩이가 바닥으로 내려간다(뒤로 앉았다 눕는 꼴). k=1 이면 발이 (xf, yb) 근처, 머리가 왼쪽
// 아이를 안은 팔: 엄마(발 기준 지역 좌표, 키 180 단위) 어깨에서 굽혀 아이 등을 감싼다. 아이를 그린 뒤 위에 그린다
const dk = (hex) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * .82).toString(16).padStart(2, '0')).join(''); };
function hugArm(g, s, o) {
  const P = [[22, -60], [40, -50], [45, -26]].map(([x, y]) => [x * s, y * s]);
  line(g, P, o.topD || dk(o.top || C.coral), 13 * s); fillP(g, circleP(P[2][0], P[2][1], 7 * s), C.skin);
}
const lyHip = (xf, yb, s, k) => [xf - 70 * s * k, lerp(yb - 70 * s, yb - 24 * s, k)];
function lying(g, xf, yb, h, o, k, kid) {
  const s = h / 180, [hx, hy] = lyHip(xf, yb, s, k); g.save(); g.translate(hx, hy); g.rotate(-Math.PI / 2 * k);
  G.person(g, 0, 70 * s, h, 'stand', kid ? { ...o, arms: [-1.2, .15] } : o);
  if (kid) { G.person(g, 28 * s, -6 * s, kid.h, 'stand', { ...kid.o, flip: true }); hugArm(g, s, o); }
  g.restore();
}
// 사람 몸의 점(발 기준 지역 좌표 lx, ly)을 눕힌 뒤 세계 좌표로
const lyPt = (xf, yb, h, k, lx, ly) => { const s = h / 180, a = -Math.PI / 2 * k, X = lx * s, Y = (ly + 70) * s, [hx, hy] = lyHip(xf, yb, s, k); return [hx + X * Math.cos(a) - Y * Math.sin(a), hy + X * Math.sin(a) + Y * Math.cos(a)]; };

// 세계 층(f=1) 상자 → 화면 상자
function screenBox(D, b) { const p = D.at([b[0], b[1]]), q = D.at([b[0] + b[2], b[1] + b[3]]); return [p[0], p[1], q[0] - p[0], q[1] - p[1]]; }
function arrowUp(g, x, y, h, col, colD) { if (h < 60) return; shade(g, rrectP(x - 14, y - h + 40, 28, h - 40, 8), col, colD, 4, 0); shade(g, polyP([[x - 34, y - h + 46], [x, y - h], [x + 34, y - h + 46]]), col, colD, 4, 0); }
const lensAt = (pos, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(pos[0], pos[1] + P.dy * size, size, P); };

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big } = K;

  // 막 카드: 앞 막 마지막 문장 끝 무렵에 덮고, "첫 시계, 일 초 뒤" 동안 보인다
  chapter(E('l12') - 2.0, S('l13') + 2.6, '2막', 'T+1초', '내 몸은 버틸까');
  clock(S('l13'), 'T+1초');

  const a1 = S('l13') - .4, a2 = S('l15') - .3, a3 = S('l16') - .2, a4 = S('l17') - .3, a5 = S('l18') - .2, a6 = S('l19') - .3, a7 = S('l20') - .2, a8 = S('l21') - .3;
  const a9 = S('l22') + 1.6, a10 = S('l23') - .3, a11 = S('l24') - .3, a12 = S('l25') - .3, a13 = S('l26') - .3, a14 = S('l27') - .5, a15 = S('l28') + .2, a16 = S('l29') - .3;

  // 1) 계단 위 그 사람(옆모습): 몸이 내려앉고 → 허벅지 돋보기로 밀기. 끝에 루페가 들어와 렌즈를 내민다
  const X1 = tread(5), Y1 = stairY(X1), THIGH = [X1 + 9 * PS, Y1 - 50 * PS], tSag = wd('l13', '무너지는'), tIn = S('l14') - a1 + .1, tLeg = wd('l14', '두');
  const d1 = a2 - a1, CAMP = [THIGH[0] + (960 - 640) / 1.7, THIGH[1] - 20];
  const IN1 = [1390, 420], R1 = 240;
  const tL0 = d1 - 2.9, tZ = d1 - 1.3, LP1 = [300, 250];
  const LK1 = { look: [[0, [.8, .3]], [tL0 + 1.2, [.9, .2]]], hop: [tL0 + .75], zoom: [[tZ, 0], [tZ + .4, 1]], smile: [[tL0 + .9, 0], [tL0 + 1.3, .3]] };
  add(a1, {
    bg: C.n2, light: true,
    cam: { at: [[0, [X1 + 40, Y1 - 230]], [3.0, [X1 + 50, Y1 - 225]], [tIn, CAMP], [d1, [CAMP[0] + 14, CAMP[1]]]], zoom: [[0, 1.25], [3.0, 1.3], [tIn, 1.7], [d1, 1.76]] },
    fov: [[0, STATION_FOV / 1.25], [3.0, STATION_FOV / 1.3], [tIn, STATION_FOV / 1.7], [d1, STATION_FOV / 1.76]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; station(g);
        CROWD.slice(2).forEach((c) => sitAt(g, tread(c.i), c, 'worry'));
        const k = clamp(spr(t, tSag, 12, 5), 0, 1.2), jx = t > tSag ? 1.8 * Math.sin(t * 41) : 0;
        g.save(); g.translate(X1 + jx, Y1); g.scale(1, 1 - .05 * k); G.person(g, 0, 0, PH, 'stand', { ...WORKER, mood: t > tSag + .2 ? 'worry' : 'calm' }); g.restore();
      });
      const src = D.at(THIGH), kin = seg(u, tIn, tIn + .7), strain = seg(t, tLeg - .3, tLeg + .5);
      D.screen((g) => SC.inset(g, src[0], src[1], IN1[0], IN1[1], R1, kin, (gg) => {
        fillP(gg, rrectP(-R1, -R1, R1 * 2, R1 * 2, 0), C.n2);
        const fl = 1 + (.05 + .1 * strain) * (.5 + .5 * Math.sin(t * (5 + 4 * strain)));
        gg.save(); gg.rotate(-.18);
        shade(gg, rrectP(-125, -320, 250, 640, 115), C.skin, C.skinD, 12, 0);
        shade(gg, ellipseP(-36, -20, 60 * fl, 180, 0), C.coral, C.coralD, 8, 8);
        shade(gg, ellipseP(46, 20, 52 * fl, 160, 0), C.coral, C.coralD, 8, 8);
        for (const dx of [-62, -36, -10]) line(gg, [[dx * fl, -150], [dx * fl + 4, 110]], C.coralD, 5);
        gg.restore();
        arrowUp(gg, 150, 150, 220, C.sun, C.sunD);
        if (strain > 0) { gg.save(); gg.translate(0, 60 * (1 - eo(strain))); arrowUp(gg, 200, 150, 220 * eo(strain), C.sun, C.sunD); gg.restore(); }
      }));
      D.label([IN1[0], IN1[1] + R1], 0, 'LEGS', '평소 2배 힘', { t0: tLeg - a1 - .3, dx: 90, dy: 120 });
    },
    lupe: { at: [[0, [-220, 190]], [tL0, [-220, 190]], [tL0 + .7, LP1]], size: 200, keys: LK1 },
  });
  ev(a1 + tIn, 'appear'); ev(tSag, 'heartbeat'); ev(tLeg, 'heartbeat'); ev(a1 + tL0 + .75, 'pop'); ev(a1 + tZ, 'servo');
  const lens1 = lensAt(LP1, 200, LK1, d1, a2);

  // 2) 루페 렌즈 속으로 → 몸속: 심장이 뛰고, 피 방울이 머리로 오른다
  const d2 = a3 - a2;
  add(a2, {
    bg: 'deep', cam: { at: [[0, [1010, 770]], [d2, [1000, 760]]], zoom: [[0, 2.3], [d2, 2.4]] }, fov: [[0, BODY_FOV / 2.3], [d2, BODY_FOV / 2.4]],
    draw(D, u, t) {
      D.stars(21, 90);
      D.layer(1, () => body(D.g, t, { up: .45 * t }));
      D.label([HEART[0] - 48, HEART[1] - 6], 1, 'HEART', '심장', { t0: 1.1, dx: -230, dy: -70 });
    },
    lupe: { at: [[0, [1620, 420]], [d2, [1610, 410]]], size: 210, keys: { look: [[0, [-.7, .3]], [2.6, [-.6, .2]], [3.4, [-.4, -.8]]], wide: [[0, .4], [1.2, 0]] } },
  }, { type: 'lens', at: lens1, d: 1.2 });
  for (let k = 0; k < 4; k++) ev(a2 + .6 + k * .9 * 1.2, 'heartbeat');

  // 3) 심장에서 머리 꼭대기까지 피를 따라 올라간다
  const d3 = a4 - a3;
  add(a3, {
    bg: 'deep', cam: { at: [[0, [1000, 790]], [d3, [962, 600]]], zoom: [[0, 2.15], [d3, 1.95]] }, fov: [[0, BODY_FOV / 2.15], [d3, BODY_FOV / 1.95]],
    draw(D, u, t) { D.stars(21, 90); D.layer(1, () => body(D.g, t, { up: .45 * t })); },
  });
  ev(a3 + .5, 'heartbeat'); ev(a3 + 2.3, 'heartbeat');

  // 4) 물러나며 심장→머리 높이를 잰다. 중력 2배: 피 방울이 반 속도로 느려지고 '2배'
  const d4 = a5 - a4, tSlow = wd('l17', '두'), tTape = wd('l17', '같은') - a4;
  const upPh = (t) => (t < tSlow ? .45 * t : .45 * tSlow + .2 * (t - tSlow));
  add(a4, {
    bg: 'deep', cam: { at: [[0, [930, 740]], [d4, [935, 748]]], zoom: [[0, 1.5], [d4, 1.44]] }, fov: [[0, BODY_FOV / 1.5], [d4, BODY_FOV / 1.44]],
    draw(D, u, t) {
      D.stars(21, 90);
      D.layer(1, () => body(D.g, t, { up: upPh(t) }));
      D.screen((g) => SC.tape(g, D.at([1050, 800]), D.at([1050, 598]), seg(u, tTape, tTape + 1), { ticks: 8 }));
    },
    lupe: { at: [[0, [320, 400]], [d4, [330, 405]]], size: 200, keys: { look: [[0, [.8, .2]], [2.5, [.9, -.3]]], wide: [[0, 0], [tSlow - a4, 0], [tSlow - a4 + .4, .5]] } },
  });
  big(wd('l17', '같은') - .1, E('l17') + .25, '2', '배', { x: 1500, y: 400, tag: '피를 올리는 압력' });
  ev(wd('l17', '압력') - .1, 'hit', { kind: 'timp' });

  // 5) 온몸: 피가 다리로 쏠리고, 눈앞이 가장자리부터 어두워졌다 열린다(터널 시야)
  const d5 = a6 - a5, tTun = wd('l18', '눈앞이'), tOpen = E('l18') - .5;
  const tun = track([[0, 1250], [tTun - a5, 1250], [tTun - a5 + 1.0, 290], [tOpen - a5, 290], [tOpen - a5 + .8, 1250]]);
  add(a5, {
    bg: 'deep', cam: { at: [[0, [860, 990]], [d5, [858, 984]]], zoom: [[0, .9], [d5, .91]] }, fov: [[0, BODY_FOV / .9], [d5, BODY_FOV / .91]],
    draw(D, u, t) {
      D.stars(22, 120);
      const dim = t > tTun + .4 && t < tOpen + .3;
      D.layer(1, () => body(D.g, t, { up: .15 * t, nUp: 3, down: .5 * t, pool: 240 * eo(seg(t, S('l18'), tTun)), dim }));
    },
    after(D, u) {
      const r = tun(u); if (r >= 1240) return;
      D.screen((g) => {
        const p1 = new Path2D(); p1.rect(-20, -20, 1960, 1120); p1.arc(960, 540, r + 60, 0, TAU); g.fillStyle = C.n2; g.fill(p1, 'evenodd');
        const p2 = new Path2D(); p2.rect(-20, -20, 1960, 1120); p2.arc(960, 540, r + 130, 0, TAU); g.fillStyle = C.deep; g.fill(p2, 'evenodd');
      });
    },
    lupe: { at: [[0, [330, 300]], [d5, [335, 305]]], size: 190, keys: { look: [[0, [.7, .5]], [1.5, [.8, .9]]], blink: [tTun - a5 + .4], wide: [[tTun - a5 + 1, 0], [tOpen - a5 + .4, 0], [tOpen - a5 + .8, .5]] } },
  });
  ev(a5 + .5, 'heartbeat'); ev(a5 + 2.1, 'heartbeat'); ev(tTun + .3, 'heartbeat');

  // 6) 몸이 원심분리기 캡슐로 줄어든다(물러나기). 위에서 본 긴 팔이 돈다
  const d6 = a7 - a6, Z6 = 1.3;
  const outAt = [CR * Math.cos(A0) * Z6 + 960, CR * Math.sin(A0) * Z6 + 540];
  add(a6, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d6, [960, 560]]], zoom: [[0, Z6], [d6, 1.0]] }, fov: [[0, 1920 / CR * 8 / Z6], [d6, 1920 / CR * 8]],
    draw(D, u, t) { D.stars(23, 100); D.layer(1, () => centriTop(D.g, A0 + OM * u)); },
    lupe: { at: [[0, [280, 230]], [d6, [290, 235]]], size: 190, keys: { look: [[0, [.6, .5]], [1, [.8, .4]], [2.6, [.4, .8]], [4, [.8, .5]]], wide: [[0, 0], [1.5, .4], [4, .2]] } },
  }, { type: 'out', at: outAt, d: 1.2 });
  for (let k = 0; k < 3; k++) { const tw = a6 + 1.1 + k * TAU / OM; if (tw < a7) ev(tw, 'whoosh', { d: .6 }); }

  // 7) 옆에서 본 원심분리기: 캡슐이 바깥으로 기울며 돈다. 실제 연구: 맨몸 평균 약 5G
  const d7 = a8 - a7;
  add(a7, {
    bg: C.n2, cam: { at: [[0, [960, 600]], [d7, [980, 590]]], zoom: [[0, 1], [d7, 1.06]] }, fov: [[0, 1920 / RS * 8], [d7, 1920 / RS * 8 / 1.06]],
    draw(D, u, t) { D.layer(1, () => centriSide(D.g, A0 + 1.2 + OM * u, t)); },
  });
  for (let k = 0; k < 3; k++) { const tw = a7 + .5 + k * TAU / OM; if (tw < a8) ev(tw, 'whoosh', { d: .6 }); }
  fact(S('l20'), E('l20') + .2, '원심분리기 연구 · DTIC');
  big(wd('l20', '평균') - .2, E('l20') + .1, '약 5', 'G', { x: 1480, y: 300, tag: '맨몸 평균, 의식 잃는 선' });

  // 8) 막대: 지금 1G · 이 우주 2G · 맨몸 기절선 약 5G
  const d8 = a9 - a8, tB = S('l21') - .2, LP8 = [1650, 330];
  const LK8 = { look: [[0, [-.8, .3]], [2, [-.9, .4]]], smile: [[2.4, 0], [2.9, 1]], tilt: [[2.6, 0], [2.9, 9], [3.2, -3], [3.5, 8], [3.8, 0]], zoom: [[d8 - 1.1, 0], [d8 - .7, 1]] };
  add(a8, {
    bg: 'night', cam: { at: [[0, [900, 540]], [d8, [1010, 545]]], zoom: [[0, 1], [d8, 1.02]] },
    draw(D, u, t) {
      D.stars(24, 150);
      D.layer(1, () => {
        const g = D.g, k = seg(t, tB, tB + 1.8);
        const items = [{ name: '지금 1G', v: 1, col: C.mist }, { name: '이 우주 2G', v: 2, col: C.sun }, { name: '맨몸 기절선 약 5G', v: 5, col: C.coral }];
        const bx = SC.bars(g, 240, 420, 1250, items, k);
        if (k > 0) line(g, [[1490, 330], [1490, 620]], C.coral, 4, [10, 12]);
        items.forEach((it, i) => { if (eo(k * 1.4 - i * .2) > .05) K.note('bar', it.name, screenBox(D, bx[i])); });
      });
    },
    lupe: { at: [[0, LP8], [d8, [LP8[0] - 6, LP8[1] + 4]]], size: 200, keys: LK8 },
  });
  ev(wd('l21', '한참'), 'chime'); ev(a8 + 2.6, 'tick'); ev(a9 - 1.1, 'servo');
  const lens8 = lensAt([LP8[0] - 6, LP8[1] + 4], 200, LK8, d8, a9);

  // 9) 렌즈 속 계단: 모두 무겁지만 정신은 멀쩡하다(두리번 → 안도)
  const d9 = a10 - a9, tOk = wd('l22', '않는다고');
  add(a9, {
    bg: C.n2, light: true, cam: { at: [[0, [820, 560]], [d9, [900, 548]]], zoom: [[0, .92], [d9, .95]] }, fov: [[0, STATION_FOV / .92], [d9, STATION_FOV / .95]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; station(g); const ok = t > tOk;
        CROWD.forEach((c, i) => sitAt(g, tread(c.i), c, ok ? (i === 1 ? 'smile' : 'calm') : 'worry'));
        const xw = tread(6) + 12 * eio(seg(t, a9 + .6, tOk));
        G.person(g, xw, stairY(xw), PH, 'hold', { ...WORKER, mood: ok ? 'calm' : 'worry' });
      });
    },
  }, { type: 'lens', at: lens8, d: 1.2 });
  ev(tOk, 'blink');

  // 10) 계단에 앉아 숨 고르기. 가방을 들어 보지만 내려놓을 수도, 들 수도 없다
  // 계단 아래쪽을 보고 디딤판에 걸터앉는다(엉덩이 = 디딤판 높이), 가방은 두 칸 아래
  const d10 = a11 - a10, X10 = tread(7), HIP10 = stairY(X10), BAGX = tread(5) - 6, BAGY = stairY(BAGX);
  const tugs = [a10 + 1.3, wd('l23', '내려놓을') - .2];
  add(a10, {
    bg: C.n2, light: true, cam: { at: [[0, [X10 - 120, HIP10 - 60]], [d10, [X10 - 110, HIP10 - 52]]], zoom: [[0, 1.6], [d10, 1.67]] }, fov: [[0, STATION_FOV / 1.6], [d10, STATION_FOV / 1.67]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; station(g);
        const lift = tugs.reduce((m, tt) => Math.max(m, Math.sin(Math.PI * seg(t, tt, tt + .5)) * 8), 0);
        const by = BAGY - lift;
        shade(g, rrectP(BAGX - 52, by - 78, 104, 78, 14), C.sand, C.sandD, 6, 6); fillP(g, rrectP(BAGX - 52, by - 52, 104, 10, 4), C.sandD);
        const br = 1 + .014 * Math.sin(t * 3.4), y = HIP10 + 70 * PS;
        g.save(); g.translate(X10, y); g.scale(1, br); const P = G.person(g, 0, 0, PH, 'sit', { ...WORKER, flip: true, mood: 'worry' }); g.restore();
        const hand = [X10 + P.hand[0], y + P.hand[1] * br];
        line(g, [hand, [BAGX + 26, by - 96], [BAGX - 20, by - 96], [BAGX - 30, by - 78]], C.sandD, 7);
      });
    },
  });
  ev(a10 + .4, 'wind', { d: 2 }); tugs.forEach((tt) => ev(tt + .45, 'tick'));

  // 11) 구름을 지나 같은 시각의 서울: 아파트 단지, 우리 동 15층 창에 링이 잠긴다
  const d11 = a12 - a11, tR = wd('l24', '십오') - a11 - .2;
  add(a11, {
    bg: 'day', light: true, cam: { at: [[0, [930, 610]], [d11, [960, 540]]], zoom: [[0, .92], [d11, 1]] }, fov: [[0, 192 / .92], [d11, 192]],
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 720 }));
      D.layer(.3, () => G.skyClouds(D.g, 14, 6, { drift: t * 12, y0: 60, h: 200 }));
      D.layer(.5, () => G.seoul(D.g, { y: 780, bridge: false }));
      D.layer(1, () => {
        const g = D.g; fillP(g, rrectP(-900, AFL, 3800, 700, 0), C.mintD); fillP(g, rrectP(-900, AFL, 3800, 14, 0), C.mint);
        for (const [x, w, f, me] of BLOCKS) block(g, x, w, f, me ? C.coral : C.mist, me ? C.coralD : '#8088C8');
        for (const x of [230, 460, 700, 840, 1100, 1320, 1540, 1760]) G.tree(g, x, AFL + 12, 96);
      });
      if (u > tR - .1) D.ring(D.at(RING15), 0, 40, { t0: tR, tag: '15F', text: '15층', dx: -1 });
    },
    lupe: { at: [[0, [1650, 250]], [d11, [1640, 255]]], size: 190, keys: { look: [[0, [-.6, .3]], [tR, [-.9, .5]]], point: [[0, null], [tR + .1, [1000, 452]]], smile: [[tR + .6, 0], [tR + 1, .4]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(a11 + tR + .05, 'lock');

  // 12) 링 속 15층 방: 할머니가 일어나려다 그대로 주저앉는다
  const d12 = a13 - a12, tUp = wd('l25', '일어나려다'), tDown = wd('l25', '그대로');
  const GH = 400, GS = GH / 180, GX = 700, GY = 652 + 70 * GS;
  const gLift = (t) => (t < tUp ? 0 : t < tDown ? 46 * eo(seg(t, tUp, tUp + .7)) : 46 * (1 - clamp(spr(t, tDown, 14, 6), 0, 1.15)));
  add(a12, {
    bg: C.n2, light: true, cam: { at: [[0, [960, 540]], [d12, [930, 548]]], zoom: [[0, 1], [d12, 1.015]] }, fov: [[0, ROOM_FOV], [d12, ROOM_FOV / 1.015]],
    draw(D, u, t) {
      D.layer(1, () => { const g = D.g; room(g, t); bed(g); blanket(g); G.person(g, GX, GY - gLift(t), GH, 'sit', { ...GRAN, mood: t > tDown + .2 ? 'wow' : 'worry' }); });
      D.label([GX - 10, GY - 178 * GS], 1, '15F', '할머니', { t0: .9, dx: -150, dy: -80 });
    },
  }, { type: 'ring', at: RING15, d: 1.2 });
  ev(tDown + .05, 'hit', { kind: 'timp' });

  // 13) 같은 방 벽 앞: 같은 높이에서 떨어지는 공 둘. 2G 쪽이 더 빨리, 더 세게 부딪힌다
  const d13 = a14 - a13, tDrop = .7, T1 = 1.0, T2 = 1.0 / Math.SQRT2, BY0 = 300, BR = 46;
  const balls = [{ x: -900, T: T1, col: C.mist, colD: '#7C82C2', tag: '1G', R: 95 }, { x: -380, T: T2, col: C.coral, colD: C.coralD, tag: '2G', R: 160 }];
  add(a13, {
    bg: C.n2, light: true, cam: { at: [[0, [-600, 540]], [d13, [-500, 545]]], zoom: [[0, 1], [d13, 1.02]] }, fov: [[0, ROOM_FOV], [d13, ROOM_FOV / 1.02]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g); blanket(g);
        line(g, [[-1150, BY0], [-150, BY0]], C.mist, 4, [12, 14]);
        for (const b of balls) {
          const tt = u - tDrop, y = tt <= 0 ? BY0 : tt < b.T ? lerp(BY0, FL - BR, Math.pow(tt / b.T, 2)) : FL - BR, hit = tt - b.T;
          if (hit > 0) { const k = eo(seg(hit, 0, .5)); oval(g, b.x, FL + 6, b.R * k, b.R * .28 * k, 0, C.cream, 7); oval(g, b.x, FL + 6, b.R * 1.35 * k, b.R * .38 * k, 0, C.creamD, 4); }
          const sq = hit > 0 ? 1 - .25 * Math.exp(-hit * 9) : 1;
          g.save(); g.translate(b.x, FL); g.scale(1 / sq, sq); shade(g, circleP(0, -(FL - y) / sq, BR), b.col, b.colD, 8, 8); g.restore();
        }
      });
      D.screen((g) => {
        g.save(); g.font = `700 52px ${FONT.num}`; g.textAlign = 'center'; g.fillStyle = C.cream;
        for (const b of balls) { const p = D.at([b.x, BY0 - 92]); g.fillText(b.tag, p[0], p[1]); K.note('tag', b.tag, [p[0] - 40, p[1] - 46, 80, 56]); }
        g.restore();
      });
      D.label([-380 + 60, FL - 20], 1, 'IMPACT', '충격 2배', { t0: tDrop + T2 + .35, dx: 150, dy: -230 });
    },
  });
  ev(a13 + tDrop + T2, 'hit', { kind: 'timp' }); ev(a13 + tDrop + T1, 'pop');

  // 14) 엄마가 아이를 안고 바닥에 눕는다
  const d14 = a15 - a14, tLie = wd('l27', '바닥에') - .5, MH = 420, MX = 1560;
  const KIDO = { h: 190, o: { ...KID, mood: 'worry' } };
  add(a14, {
    bg: C.n2, light: true, cam: { at: [[0, [1160, 600]], [d14, [1185, 632]]], zoom: [[0, 1.12], [d14, 1.15]] }, fov: [[0, ROOM_FOV / 1.12], [d14, ROOM_FOV / 1.15]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g); blanket(g);
        G.person(g, GX, GY, GH, 'sit', { ...GRAN, mood: 'worry' });
        const k = eio(seg(t, tLie, tLie + 1.1)), calm = t > tLie + 1.4;
        lying(g, MX, FL, MH, { ...MOM, mood: calm ? 'calm' : 'worry' }, k, { h: KIDO.h, o: { ...KID, mood: calm ? 'calm' : 'worry' } });
      });
    },
  });
  ev(tLie + 1.0, 'blink');

  // 15) 서 있을 때와 누웠을 때: 심장에서 머리까지 올려야 할 높이
  const d15 = a16 - a15, tA = wd('l28', '심장') - a15 - .2, tBb = wd('l28', '필요가') - a15 - .2;
  const SX = -1000, LX = -120, HL = [-6, -122], HD = [0, -196];   // 가슴(심장)·정수리 지역 좌표
  add(a15, {
    bg: C.n2, light: true, cam: { at: [[0, [-560, 520]], [d15, [-545, 590]]], zoom: [[0, 1.08], [d15, 1.12]] }, fov: [[0, ROOM_FOV / 1.08], [d15, ROOM_FOV / 1.12]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g); blanket(g);
        G.person(g, SX, FL, MH, 'stand', { ...MOM, mood: 'worry' });
        lying(g, LX, FL, MH, { ...MOM, mood: 'smile' }, 1);
        const h1 = lyPt(SX, FL, MH, 0, ...HL), h2 = lyPt(LX, FL, MH, 1, ...HL);
        shade(g, heartP(h1[0], h1[1] - 10, 22 * (1 + .1 * beat(t))), C.coral, C.coralD, 3, 3);
        shade(g, heartP(h2[0], h2[1] - 10, 22 * (1 + .1 * beat(t + .3))), C.coral, C.coralD, 3, 3);
      });
      D.screen((g) => {
        const s1 = D.at(lyPt(SX, FL, MH, 0, ...HL)), e1 = D.at(lyPt(SX, FL, MH, 0, ...HD)), tx = D.at([SX + 150, 0])[0];
        const s2 = D.at(lyPt(LX, FL, MH, 1, ...HL)), e2 = D.at(lyPt(LX, FL, MH, 1, ...HD)), tx2 = e2[0] - 90;
        const k1 = seg(u, tA, tA + 1), k2 = seg(u, tBb, tBb + .8);
        if (k1 > 0) { line(g, [s1, [tx, s1[1]]], C.mist, 3, [6, 8]); line(g, [e1, [tx, e1[1]]], C.mist, 3, [6, 8]); SC.tape(g, [tx, s1[1]], [tx, e1[1]], k1, { ticks: 6 }); }
        if (k2 > 0) { line(g, [[s2[0], s2[1] - 60], [tx2, s2[1] - 60]], C.mist, 3, [6, 8]); line(g, [s2, [s2[0], s2[1] - 60]], C.mist, 3, [6, 8]); SC.tape(g, [tx2, s2[1] - 60], [tx2, e2[1] - 60], k2, { ticks: 2 }); }
      });
    },
  });
  ev(a15 + tA + .5, 'tick'); ev(a15 + tBb + .4, 'tick');

  // 16) 방 전체로 물러나기: 할머니는 침대에, 엄마와 아이는 바닥에, 루페도 털썩 엎드린다
  const tFlop = .8;
  add(a16, {
    bg: C.n2, light: true, cam: { at: [[0, [900, 560]], [5.5, [905, 566]]], zoom: [[0, 1.02], [5.5, .97]] }, fov: [[0, ROOM_FOV / 1.02], [5.5, ROOM_FOV / .97]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g);
        lying(g, 690, 650, 380, { ...GRAN, mood: 'smile' }, 1); blanket(g, 530, 556);
        lying(g, 1430, FL, MH, { ...MOM, mood: 'calm' }, 1, { h: 190, o: { ...KID, mood: 'smile' } });
      });
    },
    lupe: { at: [[0, [1580, 715]], [tFlop, [1580, 715]], [tFlop + .4, [1580, 708]], [5.5, [1572, 702]]], size: 180, keys: { look: [[0, [-.6, .4]], [tFlop + .4, [-.2, .1]]], hop: [tFlop - .35], tilt: [[0, 0], [tFlop, 0], [tFlop + .4, 80]], sq: [[tFlop, 0], [tFlop + .4, .22]], smile: [[1.5, 0], [2, 1]], blink: [3.0] } },
  });
  ev(a16 + tFlop - .35, 'pop'); ev(a16 + tFlop + .4, 'pop');
}
