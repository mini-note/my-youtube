// 5막 「15층 가족의 하루」(l68~l83, T+1일). 노을빛 더운 하늘 아래 아파트 단지 → 링 속 15층 부엌 수도꼭지(물이 끊긴다)
// → 물러나 아파트 단면(지하 펌프가 물을 꼭대기까지) → 같은 펌프가 올리는 높이 1/2 → 링 속 계단실(빈 물통 들고 내려가는 엄마와 아이)
// → 1층, 멈춘 엘리베이터와 무거운 계단 → 밤, 송전탑(전기도 아슬아슬) → 링 속 아파트 벽의 냉방기가 한꺼번에 → 서울 곳곳 정전
// → 링 속 밤길 트럭(짐 절반만) → 바퀴(견디는 힘 그대로, 짐 무게 2배) → 막힌 길 → 같은 모양 잇기로 비어 가는 편의점 선반
// → 15층 방(빈 냉장고) → 부엌 냄비(루페의 렌즈) → 렌즈 속 끓는 물 120℃ → 물러나 밥상(온 세상이 압력밥솥).
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, line, halo, sparkle } from '../kit/flat.js';
import * as G from '../kit/ground.js';
import { lupeLens, lupePose } from '../kit/lupe.js';
import { spr, seg, eo, eio, ei, env, wob, hash, roll, track } from './core.js';

// ── 도우미
const scr = (cam, p, f = 1) => { const z = Math.pow(cam.zoom, f), cx = 960 + (cam.at[0] - 960) * f, cy = 540 + (cam.at[1] - 540) * f; return [(p[0] - cx) * z + 960, (p[1] - cy) * z + 540]; };
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
const visX = (D, pad = 300) => { const c = D.cam; return [c.at[0] - 960 / c.zoom - pad, c.at[0] + 960 / c.zoom + pad]; };
const camKeys = (fn, d) => { const D2 = d + 1.6, n = Math.max(2, Math.ceil(D2 / .2)), at = [], zoom = []; for (let i = 0; i <= n; i++) { const u = D2 * i / n, c = fn(Math.min(u, d)); at.push([u, c.at]); zoom.push([u, c.zoom]); } return { at, zoom }; };
const lensAt = (pos, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(pos[0], pos[1] + P.dy * size, size, P); };
function arrow(g, A, B, w, col, colD) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) return;
  const hl = Math.min(L * .5, w * 1.9);
  g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.15], [L, 0], [L - hl, w * 1.15], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, w * .22);
  g.restore();
}
const wavy = (g, x, y, h, t, col, w = 6) => { const pts = []; for (let k = 0; k <= 8; k++) pts.push([x + 6 * Math.sin(k * .9 + t * 5), y - k * h / 8]); line(g, pts, col, w); };

// ── 아파트 단지(1·2·4막과 같은 서울). zoom 1 에서 한 층 40px = 3 m
const AFL = 900, FLH = 40, FOV_C = 1920 / (FLH / 3);
const BLK = [[-160, 230, 13], [130, 240, 12], [450, 250, 14], [860, 260, 15, 1], [1180, 240, 13], [1480, 230, 11], [1770, 240, 14], [2060, 230, 12]];
const CELL = [958, AFL - 15 * FLH + 2, 64, 36], CC = [CELL[0] + 32, CELL[1] + 18];
function block(g, x, w, floors, col, colD) {
  const h = floors * FLH + 20, n = Math.floor((w - 24) / 36), x0 = x + (w - (n * 36 - 14)) / 2;
  shade(g, rrectP(x, AFL - h, w, h + 4, 4), col, colD, 16, 0);
  for (let i = 0; i < floors; i++) { const wy = AFL - (i + 1) * FLH + 8; for (let j = 0; j < n; j++) fillP(g, rrectP(x0 + j * 36, wy, 22, 20, 3), C.cream); }
  fillP(g, rrectP(x + w * .3, AFL - h - 18, w * .4, 18, 3), colD);
}
function complexWorld(D, t, o = {}) {
  const g = D.g;
  D.layer(.15, () => G.sky(g, 'dusk', { horizon: 760, x0: -5000, x1: 7000, y0: -5000, band: 250 }));
  D.layer(.28, () => G.skyClouds(g, 14, 8, { drift: t * 10, y0: 0, h: 300, x0: -2000, w: 6000, col: '#FFD9C2', colD: C.dusk4 }));
  D.layer(.5, () => {
    G.seoul(g, { y: 800, bridge: false, x0: -2000, x1: 4000, seed: 11 });
    for (let i = 0; i < 4; i++) { const y = 700 - ((t * 34 + i * 95) % 380), pts = []; for (let x = -1500; x <= 3500; x += 30) pts.push([x, y + 9 * Math.sin(x / 55 + t * 2.4 + i * 1.7)]); line(g, pts, C.dusk4, 6); }
  });
  D.layer(1, () => {
    fillP(g, rrectP(-3000, AFL, 8000, 3000, 0), C.mintD); fillP(g, rrectP(-3000, AFL, 8000, 14, 0), C.mint);
    for (const [x, w, f, me] of BLK) block(g, x, w, f, me ? C.coral : C.mist, me ? C.coralD : '#8088C8');
    fillP(g, rrectP(974, AFL - 30, 32, 30, 4), C.n3);
    for (let x = -200; x < 2400; x += 150) if (Math.abs(x + 40 - 990) > 60) G.tree(g, x + 40, AFL + 12, 90);
    roomCell(g, t);
    // 단지 앞, 물통을 든 사람들(아주 작게)
    for (const [x0, v, col] of [[700, 9, C.blue], [1290, -7, C.sand]]) { const x = x0 + v * t % 200; G.person(g, x, AFL + 2, 22, 'walk', { top: col, flip: v < 0, phase: t * .6, mood: 'worry' }); }
  });
}

// ── 15층 집 안(2·4막과 같은 방). 할머니 키 400px = 1.6 m
const FL = 840, ROOM_FOV = 1920 / 400 * 1.6, MH = 420;
const GRAN = { top: C.sand, low: '#5E6BD0', hair: '#D9CCF5' };
const MOM = { top: C.mint, low: '#2E3470', hair: C.hair, long: true };
const KID = { body: 'child', top: C.coral, low: C.blueD, hair: C.hair };
function room(g, t) {
  fillP(g, rrectP(-2600, -1400, 6000, 3400, 0), C.n2);
  for (let x = -2600; x < 3400; x += 150) fillP(g, rrectP(x, -1400, 6, FL + 1400, 0), C.n3);
  fillP(g, rrectP(-2600, FL - 40, 6000, 40, 0), C.n3);
  fillP(g, rrectP(-2600, FL, 6000, 900, 0), C.sandD); fillP(g, rrectP(-2600, FL, 6000, 12, 0), C.sand);
  for (let x = -2600; x < 3400; x += 210) fillP(g, rrectP(x, FL + 12, 5, 900, 0), '#C48A4E');
  G.windowFrame(g, 1040, 200, 600, 400, (gg) => { gg.save(); gg.translate(1040, 200); gg.scale(.42, .42); G.sky(gg, 'dusk', { horizon: 700, x0: -200, x1: 1700 }); G.skyClouds(gg, 9, 4, { drift: t * 10, y0: 60, h: 200, w: 1400, col: '#FFD9C2', colD: C.dusk4 }); G.seoul(gg, { y: 760, x0: -200, x1: 1700, bridge: false }); gg.restore(); });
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
const lyHip = (xf, yb, s, k) => [xf - 70 * s * k, lerp(yb - 70 * s, yb - 24 * s, k)];
function lying(g, xf, yb, h, o, k, kid, breath = 1) {
  const s = h / 180, [hx, hy] = lyHip(xf, yb, s, k); g.save(); g.translate(hx, hy); g.rotate(-Math.PI / 2 * k); g.scale(breath, 1);
  G.person(g, 0, 70 * s, h, kid ? 'hold' : 'stand', o);
  if (kid) G.person(g, 28 * s, -6 * s, kid.h, 'sit', kid.o);
  g.restore();
}
function roomCell(g, t) {
  const [x, y, w, h] = CELL, s = w / 1920;
  fillP(g, rrectP(x - 5, y - 5, w + 10, h + 10, 3), C.creamD);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(s, s);
  room(g, t); bed(g); lying(g, 690, 650, 380, { ...GRAN, mood: 'calm' }, 1); blanket(g, 530, 556);
  lying(g, 1430, FL, MH, { ...MOM, mood: 'calm' }, 1, { h: 190, o: { ...KID, mood: 'smile' } });
  g.restore();
}
// 물통(옆모습): (x, y) 손잡이, full 이면 물이 찬 파랑
function jug(g, x, y, s, full) {
  const [c, cd] = full ? [C.blue, C.blueD] : [C.day3, C.day2];
  shade(g, rrectP(x - 17 * s, y + 4 * s, 34 * s, 48 * s, 9 * s), c, cd, -4 * s, 0);
  fillP(g, rrectP(x - 6 * s, y - 4 * s, 12 * s, 10 * s, 3 * s), C.creamD);
}
// 냉장고(옆에서 본 앞면). open 0..1 이면 오른쪽 문이 열린다
function fridge(g, x, yb, open) {
  const w = 220, h = 450;
  shade(g, rrectP(x, yb - h, w, h, 14), C.cream, C.creamD, -8, 0);
  if (open > .02) {
    fillP(g, rrectP(x + 12, yb - h + 12, w - 24, h - 24, 8), C.n3);
    for (const y of [yb - 330, yb - 220, yb - 110]) fillP(g, rrectP(x + 12, y, w - 24, 8, 3), C.mist);
    shade(g, rrectP(x + 40, yb - 140, 46, 30, 5), C.sand, C.sandD, -3, 0);   // 남은 것 하나
    const dw = 200 * Math.sin(open * Math.PI / 2) + 10;
    shade(g, rrectP(x + w - 6, yb - h, dw * .38, h, 10), C.creamD, '#D9C3A2', -4, 0);
  } else {
    fillP(g, rrectP(x + w - 30, yb - h + 90, 10, 120, 5), C.rock);
    fillP(g, rrectP(x + 6, yb - 300, w - 12, 5, 2), C.creamD);
  }
}

// ── 부엌(15층). 1 m = 400px
const KT = 640, KF = 1000, TIP = [903, KT - 128], POTX = 1570;
function faucet(g, lever) {
  shade(g, rrectP(772, KT - 26, 56, 28, 8), C.cream, C.creamD, -4, 0);
  shade(g, rrectP(786, KT - 214, 28, 196, 12), C.cream, C.creamD, -5, 0);
  line(g, [[800, KT - 200], [840, KT - 228], [886, KT - 218], [903, KT - 176], [903, KT - 142]], C.creamD, 30);
  line(g, [[798, KT - 203], [838, KT - 231], [883, KT - 221], [900, KT - 178], [900, KT - 144]], C.cream, 20);
  fillP(g, rrectP(889, KT - 146, 28, 16, 5), C.rockD);
  g.save(); g.translate(800, KT - 214); g.rotate(.25 + .45 * lever); shade(g, rrectP(-108, -8, 116, 16, 8), C.cream, C.creamD, 0, -3); g.restore();
}
const leverTip = (lever) => { const a = .25 + .45 * lever; return [800 - 104 * Math.cos(a), KT - 214 - 104 * Math.sin(a)]; };
function potShape(g, x, yb, s, t, steam, fire) {
  if (fire > 0) for (let i = 0; i < 7; i++) { const fx = x - 96 * s + i * 32 * s, fh = (24 + 10 * Math.sin(t * 13 + i * 2.1)) * s * fire; fillP(g, polyP([[fx - 11 * s, yb + 2 * s], [fx, yb - fh], [fx + 11 * s, yb + 2 * s]]), i % 2 ? C.coral : C.sun); }
  shade(g, rrectP(x - 125 * s, yb - 150 * s, 250 * s, 146 * s, 20 * s), C.rock, C.rockD, 12 * s, 0);
  fillP(g, rrectP(x - 136 * s, yb - 160 * s, 272 * s, 18 * s, 9 * s), C.rockD);
  for (const k of [-1, 1]) fillP(g, rrectP(x + k * 136 * s - (k < 0 ? 34 * s : 0), yb - 132 * s, 34 * s, 14 * s, 7 * s), C.ink);
  if (steam > 0) for (let i = 0; i < 5; i++) { const ph = ((t * .45 + i * .2) % 1 + 1) % 1, y = yb - 180 * s - ph * 300 * s, x2 = x + (i - 2) * 40 * s + 18 * s * Math.sin(t * 1.4 + i), w = (46 + 40 * ph) * s * steam; shade(g, rrectP(x2 - w / 2, y, w, 26 * s, 13 * s), C.cream, C.creamD, 0, -4 * s); }
}
function kitchen(g, t, o = {}) {
  fillP(g, rrectP(-2000, -1500, 6000, 4000, 0), C.n2);
  for (let x = -2000; x < 4000; x += 70) fillP(g, rrectP(x, 380, 4, KT - 380, 0), C.n3);
  for (let y = 380; y < KT; y += 70) fillP(g, rrectP(-2000, y, 6000, 4, 0), C.n3);
  G.windowFrame(g, 560, 90, 440, 230, (gg) => { gg.save(); gg.translate(560, 90); gg.scale(.3, .3); G.sky(gg, 'dusk', { horizon: 700, x0: -200, x1: 1700 }); G.skyClouds(gg, 4, 4, { drift: t * 10, y0: 60, h: 200, w: 1400, col: '#FFD9C2', colD: C.dusk4 }); G.seoul(gg, { y: 760, x0: -200, x1: 1700, bridge: false }); gg.restore(); });
  shade(g, rrectP(1300, 30, 540, 250, 10), C.lilac, C.lilacD, 0, -8); fillP(g, rrectP(1568, 30, 4, 250, 0), C.lilacD);
  fillP(g, rrectP(-2000, KF, 6000, 900, 0), C.sandD); fillP(g, rrectP(-2000, KF, 6000, 12, 0), C.sand);
  shade(g, rrectP(200, KT + 30, 1800, KF - KT - 30, 6), C.lilac, C.lilacD, 0, -8);
  for (const x of [200, 560, 920, 1280, 1640]) { fillP(g, rrectP(x + 10, KT + 50, 340, KF - KT - 70, 8), C.lilacD); fillP(g, rrectP(x + 22, KT + 62, 316, KF - KT - 94, 6), C.lilac); fillP(g, rrectP(x + 150, KT + 82, 40, 10, 5), C.cream); }
  shade(g, rrectP(180, KT, 1840, 34, 8), C.sand, C.sandD, 0, -6);
  fillP(g, rrectP(610, KT + 4, 380, 14, 6), C.ink);
  faucet(g, o.lever ?? 0);
  fillP(g, rrectP(1360, KT - 16, 420, 20, 6), C.ink);
  for (const x of [1400, 1740]) fillP(g, circleP(x, KT + 50, 12), C.rock);
  if (o.pot !== false) potShape(g, POTX, KT - 16, 1, t, o.steam || 0, o.fire || 0);
}

// ── 아파트 단면(4막과 같은 설계도 크기). 한 층 44px = 3 m. 지하 펌프와 물 올림관(오른쪽 칸)
const SX0 = 560, SX1 = 1360, SGY = 900, SFH = 44, SN = 15, STOP = SGY - SN * SFH, FOV_S = 1920 / (SFH / 3), RX = 1250, TAPX = 1214;
const SCOLS = [0, .25, .5, .75, 1].map((k) => lerp(SX0, SX1 - 22, k));
const TAP15 = [TAPX - 6, STOP + 18], STAIR15 = [668, STOP + 22];
function sectionW(g, t, lvl, o = {}) {
  fillP(g, rrectP(-2400, SGY, 6800, 1400, 0), C.deep); fillP(g, rrectP(-2400, SGY, 6800, 10, 0), C.n3);
  shade(g, rrectP(SX0 - 40, SGY, SX1 - SX0 + 80, 50, 6), C.n3, '#262C68', 0, -6);
  fillP(g, rrectP(1110, SGY + 56, 290, 130, 12), C.n3);   // 지하 펌프실
  for (let i = 0; i < SN; i++) {
    const y = SGY - (i + 1) * SFH, R = rng(100 + i);
    fillP(g, rrectP(SX0, y, SX1 - SX0, SFH, 0), C.n3);
    for (let j = 1; j < 3; j++) { const x = SX0 + 236 + (j - 1) * 210 + R() * 60; if (R() < .5) shade(g, rrectP(x, y + SFH - 16, 56, 14, 5), C.lilac, C.lilacD, 0, -3); else shade(g, rrectP(x, y + SFH - 22, 30, 20, 3), C.sand, C.sandD, 0, -3); }
    // 계단실(왼쪽 칸): 층마다 꺾이는 계단
    const L = SCOLS[0] + 30, Rr = SCOLS[1] - 14;
    line(g, i % 2 ? [[L, y + SFH - 3], [Rr, y + 5]] : [[Rr, y + SFH - 3], [L, y + 5]], C.mist, 5);
    for (const c of SCOLS) shade(g, rrectP(c, y, 22, SFH, 0), C.coral, C.coralD, -6, 0);
    shade(g, rrectP(SX0 - 14, y - 4, SX1 - SX0 + 28, 10, 2), C.cream, C.creamD, 0, -3);
    // 층마다 수도꼭지(가지관) — 물이 닿은 층만 방울이 떨어진다
    fillP(g, rrectP(TAPX, y + 13, RX - TAPX, 6, 0), C.rockD);
    shade(g, rrectP(TAPX - 14, y + 10, 18, 11, 3), C.cream, C.creamD, 0, -2); fillP(g, rrectP(TAPX - 14, y + 16, 7, 8, 2), C.cream);
    if (lvl >= i + .6) { const ph = ((t * 1.4 + i * .37) % 1 + 1) % 1; fillP(g, circleP(TAPX - 10.5, y + 26 + ph * 11, 3.6), C.blue); }
  }
  fillP(g, rrectP(SX0 - 14, STOP - 16, 14, 14, 2), C.cream); fillP(g, rrectP(SX1, STOP - 16, 14, 14, 2), C.cream);
  // 올림관
  const yb = SGY + 104;
  fillP(g, rrectP(RX - 11, STOP + 8, 22, yb - STOP - 8, 6), C.rockD);
  fillP(g, rrectP(RX - 6, STOP + 12, 12, yb - STOP - 12, 4), C.ink);
  const yW = clamp(SGY - lvl * SFH + 12, STOP + 12, yb);
  fillP(g, rrectP(RX - 6, yW, 12, yb - yW, 4), C.blue);
  // 펌프와 모터
  const spin = o.spin ?? 1;
  shade(g, circleP(RX, SGY + 122, 36), C.mint, C.mintD, -5, -5);
  for (let k = 0; k < 4; k++) { const a = t * 9 * spin + k * TAU / 4; line(g, [[RX, SGY + 122], [RX + Math.cos(a) * 26, SGY + 122 + Math.sin(a) * 26]], C.mintD, 6); }
  fillP(g, circleP(RX, SGY + 122, 8), C.ink);
  shade(g, rrectP(RX + 46, SGY + 98, 72, 50, 8), C.rock, C.rockD, -4, 0);
  if (o.limit > 0) { const y = SGY - 7.5 * SFH, x1 = lerp(SX0 - 60, SX1 + 60, eo(o.limit)); line(g, [[SX0 - 60, y], [x1, y]], C.sun, 6, [16, 12]); }
}

// ── 계단실(1 m = 100px, 한 층 300px). k 층 바닥 y = SF(k)
const SF = (k) => 300 + (15 - k) * 300;
function flight(g, xa, ya, xb, yb, n = 16) {
  const dx = (xb - xa) / n, dy = (yb - ya) / n, pts = [[xa, ya]];
  for (let i = 0; i < n; i++) { pts.push([xa + dx * (i + 1), ya + dy * i]); pts.push([xa + dx * (i + 1), ya + dy * (i + 1)]); }
  pts.push([xb, yb + 34]); pts.push([xa, ya + 34]);
  shade(g, polyP(pts), C.rock, C.rockD, 0, -7);
  line(g, [[xa, ya - 96], [xb, yb - 96]], C.mist, 7);
  for (let i = 1; i < 4; i++) { const k = i / 4, x = lerp(xa, xb, k), y = lerp(ya, yb, k); line(g, [[x, y - 96], [x, y - 4]], C.mist, 4); }
}
function stairWorld(g, D, t) {
  const [x0, x1] = visX(D, 400);
  fillP(g, rrectP(x0, -1200, x1 - x0, 3600, 0), C.n2);
  for (let k = 16; k >= 11; k--) {
    const y = SF(k), right = (15 - k) % 2 === 0;
    const lx = right ? 1040 : 160;
    // 층계참 벽: 집 문과 작은 창(노을)
    shade(g, rrectP(lx + 60, y - 230, 110, 230, 6), C.lilacD, '#7A62C8', -5, 0); fillP(g, circleP(lx + 150, y - 110, 7), C.sand);
    fillP(g, rrectP(lx + 66, y - 262, 98, 20, 5), C.n3);
    fillP(g, rrectP(right ? 1300 : 40, y - 250, 90, 120, 6), C.creamD); fillP(g, rrectP(right ? 1308 : 48, y - 242, 74, 104, 4), C.dusk3); fillP(g, rrectP(right ? 1308 : 48, y - 180, 74, 42, 0), C.dusk4);
    shade(g, rrectP(right ? 1040 : 160, y, 320, 30, 4), C.rock, C.rockD, 0, -6);
    fillP(g, rrectP(right ? 1040 : 160, y + 30, 320, 270, 0), '#20265A');
    flight(g, right ? 1040 : 480, y, right ? 480 : 1040, SF(k - 1));
  }
}
// 계단실 길: 15층 오른쪽 층계참 → 14층 왼쪽 층계참
const PATH5 = [[1240, SF(15)], [1040, SF(15)], [480, SF(14)], [250, SF(14)]];
const PLEN = PATH5.slice(1).map((p, i) => Math.hypot(p[0] - PATH5[i][0], p[1] - PATH5[i][1]));
function pathAt(d) { let i = 0; d = Math.max(0, d); while (i < PLEN.length - 1 && d > PLEN[i]) { d -= PLEN[i]; i++; } const k = clamp(d / PLEN[i]), a = PATH5[i], b = PATH5[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - (i === 1 ? 9 : 0)]; }

// ── 1층 로비(1 m = 160px): 멈춘 엘리베이터와 올라가는 계단
const FL6 = 860, ST0 = 900, STW = 56, STH = 30;
const stairY = (x) => FL6 - clamp((x - ST0) / STW, 0, 16) * STH;
function lobby(g, D, t, u, pressed) {
  const [x0, x1] = visX(D, 400);
  fillP(g, rrectP(x0, -800, x1 - x0, 2600, 0), C.n2);
  for (let x = Math.floor(x0 / 240) * 240; x < x1; x += 240) fillP(g, rrectP(x, -800, 5, FL6 + 800, 0), C.n3);
  fillP(g, rrectP(x0, FL6, x1 - x0, 600, 0), C.sandD); fillP(g, rrectP(x0, FL6, x1 - x0, 12, 0), C.sand);
  // 엘리베이터
  shade(g, rrectP(290, 470, 320, FL6 - 470, 10), C.rock, C.rockD, -8, 0);
  for (const [x, w] of [[312, 136], [452, 136]]) shade(g, rrectP(x, 500, w, FL6 - 500, 4), C.cream, C.creamD, -6, 0);
  fillP(g, rrectP(380, 404, 140, 52, 10), C.ink);
  if (Math.floor(u * 2.2) % 2 === 0) { line(g, [[430, 416], [470, 444]], C.coral, 7); line(g, [[470, 416], [430, 444]], C.coral, 7); }
  shade(g, rrectP(650, 620, 40, 84, 8), C.rock, C.rockD, -3, 0);
  fillP(g, circleP(670, 646, 11), pressed ? C.coral : C.mist); fillP(g, circleP(670, 680, 11), C.mist);
  // 계단(오른쪽 위로)
  const pts = [[ST0, FL6]];
  for (let i = 0; i < 16; i++) { pts.push([ST0 + i * STW, FL6 - (i + 1) * STH]); pts.push([ST0 + (i + 1) * STW, FL6 - (i + 1) * STH]); }
  pts.push([ST0 + 16 * STW + 400, FL6 - 16 * STH]); pts.push([ST0 + 16 * STW + 400, FL6]);
  shade(g, polyP(pts), C.rock, C.rockD, 0, -7);
  line(g, [[ST0 + 20, FL6 - 150], [ST0 + 16 * STW, FL6 - 16 * STH - 150]], C.mist, 8);
  for (let i = 0; i <= 4; i++) { const x = ST0 + 20 + i * (16 * STW - 20) / 4; line(g, [[x, stairY(x) - 150 - (i ? 0 : 0)], [x, stairY(x) - 4]], C.mist, 5); }
}

// ── 밤, 송전탑과 서울
function pylon(g, x, yb, h, t, spark) {
  const top = yb - h, wB = 240, wT = 46, L = (k) => [lerp(x - wB / 2, x - wT / 2, k), lerp(yb, top, k)], R = (k) => [lerp(x + wB / 2, x + wT / 2, k), lerp(yb, top, k)];
  for (let i = 0; i < 10; i++) { const a = i / 10, b = (i + 1) / 10; line(g, [L(a), R(b)], C.rockD, 5); line(g, [R(a), L(b)], C.rockD, 5); line(g, [L(a), R(a)], C.rockD, 6); }
  line(g, [L(0), L(1)], C.rock, 13); line(g, [R(0), R(1)], C.rock, 13);
  const ends = [];
  for (const [k, w] of [[.62, 320], [.8, 270], [.97, 210]]) { const y = lerp(yb, top, k); shade(g, rrectP(x - w, y - 9, w * 2, 18, 5), C.rock, C.rockD, 0, -3); for (const s of [-1, 1]) { fillP(g, rrectP(x + s * w - 7, y + 8, 14, 46, 5), C.mist); for (let j = 0; j < 4; j++) fillP(g, rrectP(x + s * w - 12, y + 14 + j * 10, 24, 5, 2), C.cream); ends.push([x + s * w, y + 54]); } }
  if (spark > 0) { const [sx, sy] = ends[1]; halo(g, sx, sy, 34 * spark, 60 * spark, C.n3, C.n2); sparkle(g, sx, sy, 46 * spark, C.cream); sparkle(g, sx, sy, 22 * spark, C.sun); }
  return ends;
}
function wires(g, ends, t, amp) {
  for (const [ex, ey] of ends) for (const dir of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20, x = ex + dir * k * 2600, sag = 260 * 4 * k * (1 - k) * .5; pts.push([x, ey + sag * (1 + .02 * dir) + amp * Math.sin(t * 7 + k * 6) * Math.sin(Math.PI * k) + k * 120]); }
    line(g, pts, C.mist, 4);
  }
}

// ── 아파트 벽(밤, 1 m = 40px): 창마다 냉방기 실외기
function facade(D, t, tA) {
  const g = D.g, [x0, x1] = visX(D, 300);
  fillP(g, rrectP(x0, -900, x1 - x0, 3000, 0), '#283070');
  for (let i = -3; i < 9; i++) {
    const y = 40 + i * 170;
    fillP(g, rrectP(x0, y + 150, x1 - x0, 20, 0), C.n2);
    for (let j = -2; j < 8; j++) {
      const x = 120 + j * 330, lit = hash(i * 13.1 + j * 7.3 + 1) < .78;
      fillP(g, rrectP(x - 6, y + 4, 202, 132, 8), C.n3);
      fillP(g, rrectP(x, y + 10, 190, 120, 6), lit ? C.cream : C.n2); fillP(g, rrectP(x + 93, y + 10, 4, 120, 0), lit ? C.creamD : C.n3);
      const ux = x + 214, uy = y + 64, tOn = tA + hash(i * 5.3 + j * 1.7 + 3) * 1.3, on = t >= tOn;
      shade(g, rrectP(ux, uy, 96, 72, 7), C.rock, C.rockD, -5, -4);
      for (let k = 0; k < 4; k++) fillP(g, rrectP(ux + 76, uy + 12 + k * 13, 12, 5, 2), C.rockD);
      fillP(g, circleP(ux + 38, uy + 36, 27), C.ink);
      const rot = on ? (t - tOn) * 16 : hash(i + j) * 3;
      for (let k = 0; k < 3; k++) { const a = rot + k * TAU / 3; fillP(g, ellipseP(ux + 38 + Math.cos(a) * 12, uy + 36 + Math.sin(a) * 12, 13, 6, a), C.mist); }
      fillP(g, circleP(ux + 38, uy + 36, 6), C.rockD);
      if (on) for (let k = 0; k < 2; k++) wavy(g, ux + 28 + k * 30, uy - 6 - 6 * Math.sin(t * 3 + k), 44, t + k, C.coral, 5);
    }
  }
}

// ── 밤 서울(정전): 구역마다 따로 그려 불빛을 끈다
const ZONES = [[-900, 520], [520, 1080], [1080, 1640], [1640, 3000]];
function seoulNight(D, t, lit) {
  const g = D.g;
  D.layer(1, () => {
    ZONES.forEach(([a, b], i) => { g.save(); g.beginPath(); g.rect(a, -2000, b - a, 5000); g.clip(); G.seoul(g, { y: 780, night: true, lights: lit[i], x0: -900, x1: 3000, seed: 23, tower: 1200, spire: 1760 }); g.restore(); });
  });
}

// ── 밤길 트럭(1 m = 80px). (x, y) 바닥 가운데
function wheel(g, x, y, r, rot, sq = 0) {
  const ry = r * (1 - .1 * sq), rx = r * (1 + .07 * sq), cy = y - ry;
  fillP(g, ellipseP(x, cy, rx, ry, 0), C.ink);
  fillP(g, circleP(x, cy, r * .58), C.rock);
  for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; line(g, [[x, cy], [x + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5]], C.rockD, r * .13); }
  fillP(g, circleP(x, cy, r * .17), C.rockD);
}
const BOXC = [[C.sand, C.sandD], [C.lilac, C.lilacD], [C.mint, C.mintD]];
function truck(g, x, y, o = {}) {
  const rot = -x / 56, sq = o.sq || 0;
  fillP(g, rrectP(x - 390, y - 128, 780, 30, 8), C.n3);
  shade(g, rrectP(x - 390, y - 160, 570, 36, 6), C.rockD, '#6F6A9E', 0, -5);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const lift = r === 1 ? (o.lift?.[c] || 0) : 0; if (lift >= 1) continue;
    const bx = x - 380 + c * 186, by = y - 160 - (r + 1) * 118 - 900 * ei(lift), [col, colD] = BOXC[(r + c) % 3];
    shade(g, rrectP(bx, by, 174, 114, 8), col, colD, -6, -6); fillP(g, rrectP(bx + 74, by, 26, 114, 0), colD);
  }
  shade(g, rrectP(x + 196, y - 350, 194, 230, 28), C.coral, C.coralD, 10, 0);
  fillP(g, polyP([[x + 290, y - 330], [x + 368, y - 330], [x + 378, y - 250], [x + 290, y - 250]]), C.n3);
  fillP(g, rrectP(x + 370, y - 190, 24, 26, 6), C.cream);
  fillP(g, rrectP(x + 200, y - 128, 196, 22, 8), C.coralD);
  for (const wx of [-280, -130]) wheel(g, x + wx, y, 58, rot, sq);
  wheel(g, x + 290, y, 58, rot, 0);
}
function roadNight(D, t, o = {}) {
  const g = D.g;
  D.stars(53, 140);
  D.layer(.3, () => G.seoul(g, { y: 760, night: true, lights: .3, x0: -1500, x1: 3500, seed: 31, bridge: false }));
  D.layer(1, () => {
    const [x0, x1] = visX(D, 500);
    if (o.lamps !== false) for (let i = Math.floor(x0 / 700); i * 700 < x1; i++) { const x = i * 700 + 200, on = hash(i * 3.7) < .55; if (on) halo(g, x + 70, 330, 70, 120, C.n3, C.n2); fillP(g, rrectP(x - 7, 320, 14, 540, 4), C.rockD); fillP(g, rrectP(x - 7, 316, 90, 12, 5), C.rockD); fillP(g, rrectP(x + 46, 322, 50, 20, 8), on ? C.cream : C.rock); }
    fillP(g, rrectP(x0, 860, x1 - x0, 600, 0), C.n3); fillP(g, rrectP(x0, 860, x1 - x0, 10, 0), C.mist);
    if (o.lamps !== false) for (let k = Math.floor(x0 / 260); k * 260 < x1; k++) fillP(g, rrectP(k * 260, 1095, 130, 12, 6), C.cream);
  });
}

// ── 막힌 길 → 편의점 선반(같은 자리, 같은 색)
function car(g, x, y, L, col, colD) {
  const r = L * .075, wx = L * .3;
  g.save(); g.translate(x, y);
  const cab = polyP([[-.31 * L, -.2 * L], [-.2 * L, -.33 * L], [.07 * L, -.33 * L], [.22 * L, -.2 * L]]);
  shade(g, cab, col, colD, L * .01, L * .012);
  fillP(g, polyP([[-.27 * L, -.215 * L], [-.185 * L, -.305 * L], [.06 * L, -.305 * L], [.175 * L, -.215 * L]]), C.n3);
  const body = rrectP(-.5 * L, -.215 * L, L, .155 * L, .05 * L); shade(g, body, col, colD, L * .01, L * .018);
  fillP(g, rrectP(-.505 * L, -.195 * L, .03 * L, .045 * L, L * .01), C.red);
  fillP(g, circleP(-.49 * L, -.17 * L, .06 * L), '#FFC4BB');
  for (const k of [-1, 1]) wheel(g, k * wx, 0, r, 0, 0);
  g.restore();
}
const CARS = [[C.coral, C.coralD], [C.mint, C.mintD], [C.lilac, C.lilacD], [C.sand, C.sandD], [C.blue, C.blueD], [C.mist, '#7C82C2'], [C.coral, C.coralD], [C.mint, C.mintD]];
const JX = (i) => -40 + i * 320, JY = 780;

export function build(add, K) {
  const { S, E, wd, ev, chapter, clock, fact, big } = K;

  // 막 카드: 앞 막 마지막 문장 끝 무렵에 덮고 "하루 뒤" 동안 보인다
  chapter(E('l67') - 2.2, S('l68') + 2.1, '5막', 'T+1일', '15층 가족의 하루');
  clock(S('l68'), 'T+1일');

  const b1 = S('l68') - .4, b2 = wd('l69', '가족의') - .1, b3 = wd('l70', '펌프가') + .2, b4 = wd('l71', '같은') - .3, b5 = S('l72') - .3;
  const b6 = S('l73') - .3, b7 = S('l74') - .3, b8 = wd('l75', '더위에') - .6, b9 = S('l76') + .5, b10 = S('l77') - .3, b11 = wd('l78', '견디는') + .3;
  const b12 = S('l79') - .3, b13 = S('l80') - .3, b14 = S('l81') - .3, b15 = S('l82') - .3, b16 = S('l83') - .3;

  // 1) 하루 뒤, 노을빛 더운 하늘 아래 단지. 높은 곳에서 내려오며 우리 집(15층) 창에 링
  const d1 = b2 - b1, cam1 = { at: [990, 430], zoom: 1.32 }, tR1 = d1 - .95, z1 = [[0, .8], [d1, cam1.zoom]];
  add(b1, {
    bg: 'dusk', light: true, cam: { at: [[0, [1010, 300]], [d1, cam1.at]], zoom: z1 }, fov: fovZ(FOV_C, z1),
    draw(D, u, t) {
      complexWorld(D, t);
      if (u > tR1 - 1) D.sight(D.lupeLens(), D.at(CC), tR1 - 1, { dur: .7 });
      if (u > tR1 - .1) D.ring(CC, 1, 50, { t0: tR1 });
    },
    lupe: { at: [[0, [330, 250]], [d1, [340, 262]]], size: 180, keys: { look: [[0, [.5, .3]], [tR1 - 1.3, [.9, .5]]], zoom: [[tR1 - 1.2, 0], [tR1 - .9, 1]] } },
  });
  ev(b1 + tR1 - 1, 'sight', { n: 12, dur: .7 }); ev(b1 + tR1 + .05, 'lock');

  // 2) 링 속 15층 부엌: 수도꼭지 물줄기가 가늘어지다 끊긴다. 엄마 손이 손잡이를 다시 올려 본다
  const d2 = b3 - b2, tThin = wd('l69', '물이') - b2, tLast = wd('l69', '끊깁니다') - b2, DROPS = [tThin + .35, tThin + .8, tLast];
  const lev = (u) => u < tLast + .5 ? 1 : 1 - .7 * Math.abs(Math.sin((u - tLast - .5) * 4.2)) * (u < tLast + 2.4 ? 1 : 0);
  add(b2, {
    bg: C.n2, light: true, cam: { at: [[0, [830, 470]], [d2, [845, 545]]], zoom: [[0, 2.3], [d2, 2.45]] }, fov: [[0, 4.8 / 2.3], [d2, 4.8 / 2.45]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g, lv = lev(u); kitchen(g, t, { lever: lv, pot: true });
        const flow = 1 - seg(u, tThin - .1, tThin + .3);
        if (flow > 0) fillP(g, rrectP(TIP[0] - 6 * flow, TIP[1] - 2, 12 * flow, KT - TIP[1] + 6, 6 * flow), C.blue);
        for (const td of DROPS) { const x = u - td; if (x < 0 || x > .45) continue; const y = TIP[1] + 6 + 900 * x * x; if (y < KT + 4) { fillP(g, circleP(TIP[0], y, 9), C.blue); fillP(g, polyP([[TIP[0] - 6, y - 4], [TIP[0], y - 18], [TIP[0] + 6, y - 4]]), C.blue); } }
        const hp = leverTip(lv); line(g, [[520, KT - 560], [hp[0] - 26, hp[1] - 22]], C.mint, 40); shade(g, circleP(hp[0] - 6, hp[1] - 6, 24), C.skin, C.skinD, -4, -4);
      });
      D.label(TIP, 1, '15F', '물이 끊긴다', { t0: tThin + .5, dx: 90, dy: -120 });
    },
  }, { type: 'ring', at: scr(cam1, CC), d: 1.2 });
  ev(b2 + tLast + .55, 'click'); ev(b2 + tLast + 1.3, 'click'); ev(E('l69') - .2, 'silence', { d: .6 });

  // 3) 물러나 아파트 단면: 지하 펌프가 물을 꼭대기 15층까지 밀어 올린다
  const d3 = b4 - b3, cam3s = { at: [960, 590], zoom: .93 }, tUp = E('l70') - b3 - .2, lv3 = (u) => 15 * eio(seg(u, .5, tUp));
  add(b3, {
    bg: C.n2, cam: { at: [[0, cam3s.at], [d3, [1060, 520]]], zoom: [[0, cam3s.zoom], [d3, 1.0]] }, fov: [[0, FOV_S / .93], [d3, FOV_S]],
    draw(D, u, t) {
      D.layer(1, () => { sectionW(D.g, t, lv3(u)); });
      if (u > tUp) D.screen((g) => { const [x, y] = D.at(TAP15), k = eo(seg(u, tUp, tUp + .5)); sparkle(g, x - 10, y - 26, 26 * k, C.cream); });
    },
  }, { type: 'out', at: scr(cam3s, TAP15), d: 1.2 });
  ev(b3 + .5, 'whoosh', { d: 1.8 }); ev(b3 + tUp + .1, 'chime');

  // 4) 같은 펌프, 중력 2배: 물기둥이 절반(7.5층)까지 내려앉는다. 위층 수도꼭지는 마른다 → 계단실에 링
  const d4 = b5 - b4, tDrop = wd('l71', '펌프로') - .1, cam4 = { at: [1120, 560], zoom: 1.18 }, tR4 = d4 - 1.15;
  const lv4 = (t) => 15 - 7.5 * clamp(spr(t, tDrop, 5, 2.6), 0, 1.12);
  add(b4, {
    bg: C.n2, cam: { at: [[0, [1180, 430]], [d4, cam4.at]], zoom: [[0, 1.45], [d4, cam4.zoom]] }, fov: [[0, FOV_S / 1.45], [d4, FOV_S / cam4.zoom]],
    draw(D, u, t) {
      D.layer(1, () => sectionW(D.g, t, lv4(t), { limit: seg(t, tDrop + .9, tDrop + 1.6) }));
      if (u > tR4 - .1) D.ring(STAIR15, 1, 40, { t0: tR4 });
    },
    lupe: { at: [[0, [1650, 660]], [d4, [1640, 650]]], size: 180, keys: { look: [[0, [-.8, -.2]], [tDrop - b4 + .2, [-.9, .5]], [tR4 - .6, [-1, -.6]]], wide: [[tDrop - b4, 0], [tDrop - b4 + .3, .5]] } },
  });
  big(wd('l71', '올릴') - .1, b5 + 1.2, '1/2', '', { x: 1560, y: 330, tag: '같은 펌프가 올리는 높이' });
  ev(tDrop + .2, 'rumble', { d: 1 }); ev(tDrop + .9, 'hit', { kind: 'timp' }); ev(b4 + tR4 + .05, 'lock');

  // 5) 링 속 계단실: 빈 물통을 든 엄마와 아이가 15층에서 14층으로 내려간다
  const d5 = b6 - b5, mom5 = (u) => pathAt((u - .2) * 168), kid5 = (u) => pathAt((u - .2) * 168 - 190);
  const cam5 = camKeys((u) => { const [x, y] = mom5(u); return { at: [x - 60, y - 120], zoom: 1.5 - .06 * seg(u, 0, d5) }; }, d5);
  add(b5, {
    bg: C.n2, cam: cam5, fov: [[0, 19.2 / 1.5], [d5, 19.2 / 1.44]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; stairWorld(g, D, t);
        const [kx, ky] = kid5(u), kw = u > 1.3;
        const k = G.person(g, kx, ky, 112, kw ? 'walk' : 'stand', { ...KID, flip: true, phase: t * 1.7, mood: 'calm' }); jug(g, k.hand[0], k.hand[1], .7, false);
        const [mx, my] = mom5(u), m = G.person(g, mx, my, 160, 'walk', { ...MOM, flip: true, phase: t * 1.4, mood: 'worry' }); jug(g, m.hand[0], m.hand[1], 1, false);
      });
    },
  }, { type: 'ring', at: scr(cam4, STAIR15), d: 1.2 });
  [1.4, 2.2, 3.0, 3.8].forEach((x) => ev(b5 + x, 'tick'));

  // 6) 1층: 엘리베이터는 멈춰 있고(아이가 눌러도 X), 엄마가 물이 찬 통을 들고 계단을 오른다
  const d6 = b7 - b6, tPress = .5, tLab6 = wd('l73', '계단') - b6;
  const momX6 = track([[0, 760], [1.6, 900], [d6, 1230]]), kidX6 = track([[0, 680], [2.6, 690], [d6, 960]]);
  add(b6, {
    bg: C.n2, light: true, cam: { at: [[0, [620, 620]], [1.8, [760, 610]], [d6, [1060, 520]]], zoom: [[0, 1.05], [d6, 1.12]] }, fov: [[0, 12 / 1.05], [d6, 12 / 1.12]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; lobby(g, D, t, u, u > tPress && u < tPress + 1.2);
        const kx = kidX6(u), kidWalk = u > 2.6;
        const kp = u > tPress - .3 && u < tPress + .8 ? 'point' : kidWalk ? 'walk' : 'stand';
        G.person(g, kx, kidWalk ? stairY(kx) : FL6, 180, kp, { ...KID, flip: false, phase: t * 1.2, mood: u > tPress + .9 ? 'worry' : 'calm' });
        const mx = momX6(u), m = G.person(g, mx, stairY(mx), 256, 'walk', { ...MOM, phase: t * (u < 1.6 ? 1.2 : .75), mood: 'worry' });
        jug(g, m.hand[0], m.hand[1] + 4, 1.6, true);
      });
      D.label([1420, stairY(1420) - 60], 1, 'STAIRS', '1층 = 2층의 힘', { t0: tLab6, dx: 70, dy: -170 });
    },
  });
  ev(b6 + tPress, 'click'); ev(b6 + tPress + .6, 'bell'); ev(b6 + 2.2, 'wind', { d: 1.5 });

  // 7) 밤, 송전탑: 전기도 아슬아슬(전선이 떨리고 애자에 불꽃). 뒤의 우리 단지에 링
  const d7 = b8 - b7, tSp = wd('l74', '아슬아슬') - b7, P7 = [700, 720], cam7 = { at: [900, 600], zoom: 1.05 }, tR7 = d7 - 1.1, cam7s = { at: [960, 560], zoom: 1 };
  add(b7, {
    bg: 'night', cam: { at: [[0, cam7s.at], [d7, cam7.at]], zoom: [[0, 1], [d7, cam7.zoom]] }, fov: [[0, 100], [d7, 100 / 1.05]],
    draw(D, u, t) {
      const g = D.g; D.stars(61, 170);
      D.layer(.45, () => G.seoul(g, { y: 860, night: true, lights: 1, x0: -1500, x1: 3200, seed: 17, bridge: false }));
      D.layer(1, () => { const sp = env(u, tSp, tSp + .9, .08, .4) * (.8 + .2 * Math.sin(u * 40)); const ends = pylon(g, 1170, 1240, 1150, t, sp); wires(g, ends, t, 3 + 9 * env(u, tSp - .2, tSp + 1.6, .2, .6)); });
      if (u > tR7 - .1) D.ring(P7, .45, 40, { t0: tR7 });
    },
    lupe: { at: [[0, [330, 300]], [d7, [336, 296]]], size: 170, keys: { look: [[0, [.8, -.3]], [tSp + .4, [.9, -.1]], [tR7 - .5, [.3, .8]]], wide: [[tSp, 0], [tSp + .2, .7], [tSp + 1.4, .2]], blink: [tSp + 1.6] } },
  }, { type: 'out', at: scr(cam7s, [1080, 640], .45), d: 1.2 });
  ev(b7 + tSp, 'click'); ev(b7 + tSp + .1, 'rumble', { d: .8 }); ev(b7 + tR7 + .05, 'lock');

  // 8) 링 속 아파트 벽: 더위에 실외기가 한꺼번에 돈다(뜨거운 김)
  const d8 = b9 - b8, tA8 = wd('l75', '냉방기가') - b8 - .1;
  add(b8, {
    bg: 'night', light: true, cam: { at: [[0, [980, 520]], [d8, [940, 560]]], zoom: [[0, 1.16], [d8, 1.0]] }, fov: [[0, 48 / 1.16], [d8, 48]],
    draw(D, u, t) { D.layer(1, () => facade(D, u, tA8)); },
  }, { type: 'ring', at: scr(cam7, P7, .45), d: 1.2 });
  [0, .45, .9].forEach((x) => ev(b8 + tA8 + x, 'click'));

  // 9) 물러나 밤 서울: 곳곳에서 불이 구역마다 꺼진다(정전) → 다리에 링
  const d9 = b10 - b9, tO = wd('l76', '곳곳에서') - b9, cam9s = { at: [1000, 520], zoom: 1.05 }, cam9 = { at: [1150, 590], zoom: 1 }, P9 = [1280, 846], tR9 = d9 - 1.05;
  const LT = [[tO, .1], [null, 1], [tO + .7, .12], [tO + 1.4, .4]];
  add(b9, {
    bg: 'night', cam: { at: [[0, cam9s.at], [d9, cam9.at]], zoom: [[0, cam9s.zoom], [d9, cam9.zoom]] }, fov: [[0, 2500 / 1.05], [d9, 2500]],
    draw(D, u, t) {
      D.stars(71, 160);
      seoulNight(D, t, LT.map(([to, v]) => (to == null || u < to ? 1 : v)));
      D.label([260, 600], 1, 'POWER', '정전', { t0: tO + .25, dx: 90, dy: -200 });
      if (u > tR9 - .1) D.ring(P9, 1, 40, { t0: tR9 });
    },
    lupe: { at: [[0, [1500, 230]], [d9, [1494, 236]]], size: 170, keys: { look: [[0, [-.6, .6]], [tO, [-.9, .5]]], wide: [[tO, 0], [tO + .2, .8], [tO + 1.6, .3]], blink: [tO + 2] } },
  }, { type: 'out', at: scr(cam9s, [700, 640]), d: 1.2 });
  ev(b9 + tO, 'click'); ev(b9 + tO + .7, 'click'); ev(b9 + tO + 1.4, 'click'); ev(b9 + tR9 + .05, 'lock');

  // 10) 링 속 밤길 트럭: 위층 상자 셋을 내린다(짐 절반만)
  const d10 = b11 - b10, tLift = wd('l77', '절반만') - .45, TX = track([[0, 650], [2.6, 1020], [3.8, 1080]]);
  const lifts = (t) => [0, 1, 2].map((c) => seg(t, tLift + c * .22, tLift + c * .22 + .7));
  add(b10, {
    bg: 'night', cam: { at: [[0, [700, 620]], [3.8, [1100, 600]], [d10, [1120, 600]]], zoom: [[0, .95], [d10, 1]] }, fov: [[0, 24 / .95], [d10, 24]],
    draw(D, u, t) {
      roadNight(D, t);
      D.layer(1, () => truck(D.g, TX(u), 860, { lift: lifts(t) }));
      D.label([TX(u) + 120, 860 - 278], 1, 'TRUCK', '짐 절반만', { t0: tLift - b10 + .55, dx: 200, dy: -230 });
    },
  }, { type: 'ring', at: scr(cam9, P9), d: 1.2 });
  [0, 1, 2].forEach((c) => ev(tLift + c * .22 + .1, 'pop'));

  // 11) 뒷바퀴 가까이: 바퀴가 버티는 힘(민트, 그대로)과 짐 무게(산호, 2배로 자란다). 타이어가 눌린다
  const d11 = b12 - b11, XT = 1080, tHold = wd('l78', '그대로') - b11, tDbl = wd('l78', '두') - b11;
  add(b11, {
    bg: 'night', cam: { at: [[0, [XT - 150, 715]], [d11, [XT - 190, 725]]], zoom: [[0, 1.55], [d11, 1.62]] }, fov: [[0, 24 / 1.55], [d11, 24 / 1.62]],
    draw(D, u, t) {
      roadNight(D, t, { lamps: false });
      const kd =eo(seg(u, tDbl, tDbl + .8)), sq = kd * .9 + .25 * wob(u, tDbl + .3, 18, 5);
      D.layer(1, () => {
        const g = D.g; truck(g, XT, 860, { lift: [1, 1, 1], sq });
        const L = 70 * (1 + kd), ytop = 860 - 160 - 118;
        arrow(g, [XT - 186, ytop - 30 - L * 1.6], [XT - 186, ytop - 14], 30, C.coral, C.coralD);
        const pulse = 1 + .12 * env(u, tHold, tHold + .8, .2, .4);
        for (const wx of [-280, -130]) arrow(g, [XT + wx, 860 + 170], [XT + wx, 860 + 170 - 92 * pulse], 26 * pulse, C.mint, C.mintD);
      });
    },
  });
  ev(b11 + tHold, 'tick'); ev(b11 + tDbl + .3, 'hit', { kind: 'timp' }); ev(b11 + tDbl + .3, 'rumble', { d: .8 });

  // 12) 막힌 길 → 같은 모양 잇기: 차 줄이 편의점 선반의 상자 줄이 되고, 칸이 하나씩 빈다
  const d12 = b13 - b12, tM = wd('l79', '편의점') - b12 - .35, kM = (u) => eio(seg(u, tM, tM + .8));
  const ITEMS = []; for (let i = 0; i < 8; i++) ITEMS.push({ x: JX(i), y: JY, w: 200, h: 150, c: CARS[i], row: 1 }); for (let i = 0; i < 12; i++) ITEMS.push({ x: -100 + i * 210, y: 470, w: 120 + 40 * hash(i), h: 120 + 30 * hash(i + 9), c: CARS[(i + 3) % 8], row: 0 });
  const VAN = ITEMS.map((it, i) => tM + 1.2 + ((it.x + 200) / 2600) * 2.6 + (it.row ? .12 : 0) + hash(i * 2.2) * .3);
  add(b12, {
    bg: 'dusk', light: true, cam: { at: [[0, [700, 560]], [d12, [1350, 560]]], zoom: [[0, 1], [d12, 1.02]] }, fov: [[0, 32], [d12, 32 / 1.02]],
    draw(D, u, t) {
      const g = D.g, k = kM(u);
      D.layer(.15, () => G.sky(g, 'dusk', { horizon: 700, x0: -3000, x1: 5000, band: 200 }));
      D.layer(.35, () => G.seoul(g, { y: 700, bridge: false, x0: -1800, x1: 3600, seed: 7 }));
      D.layer(1, () => {
        const [x0, x1] = visX(D, 300);
        fillP(g, rrectP(x0, JY, x1 - x0, 800, 0), C.n3); fillP(g, rrectP(x0, JY - 6, x1 - x0, 12, 0), C.mist);
        for (let q = Math.floor(x0 / 260); q * 260 < x1; q++) fillP(g, rrectP(q * 260, JY + 120, 130, 12, 6), C.cream);
        if (k < 1) for (let i = 0; i < 8; i++) { const s = 1 - k; if (s <= .02) continue; g.save(); g.translate(JX(i), JY); g.scale(s, s); car(g, 0, 0, 280, CARS[i][0], CARS[i][1]); g.restore(); }
        if (k > 0) {
          const oy = lerp(1200, 0, k); g.save(); g.translate(0, oy);
          fillP(g, rrectP(x0, -1400, x1 - x0, 1600, 0), C.n2); for (let q = Math.floor(x0 / 150); q * 150 < x1; q++) fillP(g, rrectP(q * 150, -1400, 6, 1550, 0), C.n3);
          fillP(g, rrectP(x0, 140, x1 - x0, 1400, 0), C.sandD); fillP(g, rrectP(x0, 170, x1 - x0, 1400, 0), C.n3);
          for (let q = Math.floor(x0 / 880); q * 880 < x1; q++) fillP(g, rrectP(q * 880 - 14, 170, 28, 1400, 0), C.sandD);
          for (const y of [470, JY]) shade(g, rrectP(x0, y, x1 - x0, 22, 0), C.cream, C.creamD, 0, -5);
          g.restore();
          for (let i = 0; i < ITEMS.length; i++) {
            const it = ITEMS[i], grow = it.row ? k : k, gone = ei(seg(u, VAN[i], VAN[i] + .22)), s = grow * (1 - gone); if (s <= .02) continue;
            const y = it.row ? JY : it.y + oy;
            g.save(); g.translate(it.x, y); g.scale(s, s); shade(g, rrectP(-it.w / 2, -it.h, it.w, it.h, 12), it.c[0], it.c[1], -7, -7); fillP(g, rrectP(-it.w / 2 + 16, -it.h * .62, it.w - 32, it.h * .24, 6), C.cream); g.restore();
          }
        }
      });
    },
  });
  ev(b12 + .3, 'rumble', { d: 1 });
  VAN.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).filter((_, j) => j % 3 === 0).forEach(([v]) => ev(b12 + v, 'vanish'));

  // 13) 15층 방: 밖은 뜨겁고 물통은 바닥에, 아이가 연 냉장고는 비어 있다. 루페는 창가에 앉아 갸웃
  const d13 = b14 - b13, tOpen = wd('l80', '음식은') - b13 - .3, kidX13 = track([[0, 420], [1.8, 70], [d13, 64]]);
  add(b13, {
    bg: C.n2, light: true, cam: { at: [[0, [620, 565]], [d13, [690, 570]]], zoom: [[0, .92], [d13, .96]] }, fov: [[0, ROOM_FOV / .92], [d13, ROOM_FOV / .96]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g);
        lying(g, 690, 650, 380, { ...GRAN, mood: u > tOpen + .8 ? 'worry' : 'calm' }, 1); blanket(g, 530, 556);
        lying(g, 1330, FL, MH, { ...MOM, mood: 'calm' }, 1, null, 1 + .012 * Math.sin(t * 2.2));
        for (const x of [1450, 1530, 1610]) jug(g, x, FL - 70, 1.3, x < 1600);
        fridge(g, -300, FL, eo(seg(u, tOpen, tOpen + .6)));
        const kx = kidX13(u), walking = u < 1.8;
        G.person(g, kx, FL, 200, walking ? 'walk' : u > tOpen - .2 && u < tOpen + .6 ? 'hold' : 'stand', { ...KID, flip: true, phase: t * 1.6, mood: u > tOpen + .7 ? 'worry' : 'calm' });
      });
    },
    lupe: { at: [[0, [1560, 590]], [d13, [1556, 588]]], size: 170, keys: { look: [[0, [-.6, .4]], [tOpen + .4, [-1, .3]]], tilt: [[tOpen + .8, 0], [tOpen + 1.2, -12], [tOpen + 2.6, -10], [tOpen + 3, 0]], blink: [tOpen + 1.8] } },
  });
  ev(b13 + tOpen + .1, 'click');

  // 14) 부엌: 마른 수도꼭지 옆, 엄마가 냄비를 불에 올린다. 루페가 렌즈를 내밀어 냄비를 본다
  const d14 = b15 - b14, tZ14 = .8, LP14 = [[0, [1700, 420]], [d14, [1690, 426]]], LK14 = { look: [[0, [-.6, .3]], [.6, [-.9, .6]]], zoom: [[tZ14, 0], [tZ14 + .4, 1]], smile: [[1.6, 0], [2, .4]] };
  add(b14, {
    bg: C.n2, light: true, cam: { at: [[0, [1080, 560]], [d14, [1430, 600]]], zoom: [[0, 1], [d14, 1.3]] }, fov: [[0, 4.8], [d14, 4.8 / 1.3]],
    draw(D, u, t) {
      D.layer(1, () => { const g = D.g; kitchen(g, t, { lever: 0, steam: seg(u, 1, 2.5) * .6, fire: 1 }); G.person(g, 1190, KF, 640, 'hold', { ...MOM, mood: u > 2 ? 'wow' : 'calm' }); });
      if (u > 1.6) D.sight(D.lupeLens(), D.at([POTX, KT - 120]), 1.6, { dur: .6 });
    },
    lupe: { at: LP14, size: 190, keys: LK14 },
  });
  ev(b14 + tZ14, 'servo'); ev(b14 + 1.6, 'sight', { n: 10, dur: .6 });

  // 15) 렌즈 속 냄비(단면): 물이 100℃ 를 넘어도 끓지 않다가 약 120℃ 에서 끓는다
  const d15 = b16 - b15, t120 = wd('l82', '백이십') - .3, tBoil = t120 + .9;
  add(b15, {
    bg: C.n2, cam: { at: [[0, [900, 560]], [d15, [920, 545]]], zoom: [[0, 1], [d15, 1.03]] }, fov: [[0, 1.2], [d15, 1.2 / 1.03]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g, boil = seg(t, tBoil - .3, tBoil + .6);
        fillP(g, rrectP(-1000, -1000, 4000, 3000, 0), C.n2);
        for (let y = -1000; y < 860; y += 120) fillP(g, rrectP(-1000, y, 4000, 4, 0), C.n3);
        fillP(g, rrectP(-1000, 900, 4000, 400, 0), C.ink); fillP(g, rrectP(-1000, 900, 4000, 16, 0), C.n3);
        for (let i = 0; i < 9; i++) { const fx = 470 + i * 72, fh = 40 + 18 * Math.sin(t * 13 + i * 2.1); fillP(g, polyP([[fx - 26, 902], [fx, 900 - fh], [fx + 26, 902]]), i % 2 ? C.coral : C.sun); }
        shade(g, rrectP(420, 330, 680, 540, 34), C.rock, C.rockD, 16, 0);
        fillP(g, rrectP(446, 356, 628, 488, 22), C.n3);
        const wl = 430 + 6 * Math.sin(t * 6) * boil;
        fillP(g, rrectP(446, wl, 628, 844 - wl, 20), C.blue); fillP(g, rrectP(446, wl, 628, 14, 7), C.day2);
        const R = rng(9);
        for (let i = 0; i < 26; i++) { const x = 480 + R() * 560, sp = 200 + R() * 260, ph = ((t * sp / 400 + R()) % 1), y = 830 - ph * (830 - wl), r = (5 + R() * 13) * (.25 + .75 * boil) * (.6 + ph * .6); if (boil > .02 || i < 5) fillP(g, circleP(x + 8 * Math.sin(t * 5 + i), y, Math.max(2.5, r)), C.cream); }
        fillP(g, rrectP(396, 318, 728, 26, 13), C.rockD);
        if (boil > 0) for (let i = 0; i < 6; i++) { const ph = ((t * .55 + i * .17) % 1 + 1) % 1, y = 290 - ph * 420, x = 520 + i * 92 + 26 * Math.sin(t * 1.3 + i), w = (70 + 80 * ph) * boil; shade(g, rrectP(x - w / 2, y, w, 34, 17), C.cream, C.creamD, 0, -5); }
        // 온도계(냄비 속에 꽂힌)
        const kT = .55 + .45 * eo(seg(t, t120, t120 + 1));
        g.save(); g.translate(990, 120); g.rotate(.12);
        shade(g, rrectP(-22, 0, 44, 640, 22), C.cream, C.creamD, -4, 0); fillP(g, rrectP(-9, 26, 18, 590, 9), C.n3);
        const top = lerp(600, 40, kT); fillP(g, rrectP(-9, top, 18, 616 - top, 9), C.coral);
        shade(g, circleP(0, 650, 40), C.cream, C.creamD, -4, -4); fillP(g, circleP(0, 650, 27), C.coral);
        g.restore();
      });
    },
  }, { type: 'lens', at: lensAt(LP14[1][1], 190, LK14, d14, b15), d: 1.2 });
  big(wd('l82', '아니라') - .2, b16 + .3, '120', '℃', { x: 1500, y: 330, tag: '물이 끓는 온도, 2기압' });
  fact(S('l82') - .1, E('l82') + .3, 'NIST 물의 끓는점');
  ev(tBoil, 'sparkle'); ev(t120 + 1, 'hit', { kind: 'glock' });

  // 16) 물러나 밥상: 냄비 밥이 빨리 익어 가족이 둘러앉는다(온 세상이 압력밥솥). 루페가 웃으며 깡충
  const d16 = E('l83') + .3 - b16,cam16s = { at: [1020, 690], zoom: 1.6 }, TB = FL - 88;
  add(b16, {
    bg: C.n2, light: true, cam: { at: [[0, cam16s.at], [d16, [990, 630]]], zoom: [[0, cam16s.zoom], [d16, 1.45]] }, fov: [[0, ROOM_FOV / 1.6], [d16, ROOM_FOV / 1.45]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g);
        lying(g, 690, 650, 380, { ...GRAN, mood: u > 1.2 ? 'smile' : 'calm' }, 1); blanket(g, 530, 556);
        shade(g, rrectP(860, TB, 320, 26, 8), C.sand, C.sandD, 0, -6); for (const x of [880, 1140]) fillP(g, rrectP(x, TB + 20, 20, 68, 4), C.sandD);
        potShape(g, 1020, TB, .42, t, 1, 0);
        for (const x of [915, 1125]) { shade(g, ellipseP(x, TB - 14, 34, 18, 0), C.cream, C.creamD, -3, -3); fillP(g, ellipseP(x, TB - 26, 26, 8, 0), C.cream); }
        const sm = 400 / 180, sk = 210 / 180;
        shade(g, rrectP(640, FL - 40, 250, 46, 18), C.coral, C.coralD, 0, -6); shade(g, rrectP(1160, FL - 30, 170, 36, 14), C.lilac, C.lilacD, 0, -5);
        G.person(g, 760, FL - 40 + 30 * sm, 400, 'sit',{ ...MOM, mood: u > .8 ? 'smile' : 'calm' });
        G.person(g, 1235, FL - 30 + 30 * sk, 210,u > 1.6 && u < 3.2 ? 'wave' : 'sit', { ...KID, flip: true, phase: t, mood: 'smile' });
      });
    },
    lupe: { at: [[0, [1700, 420]], [d16, [1694, 414]]], size: 190, keys: { look: [[0, [-.7, .5]], [2.4, [-.4, .2]]], smile: [[.4, 0], [.8, 1]], hop: [1.3], blink: [3.2] } },
  }, { type: 'out', at: scr(cam16s, [1020, TB - 60]), d: 1.2 });
  ev(b16 + .5, 'chime'); ev(b16 + 1.3, 'pop');
}
