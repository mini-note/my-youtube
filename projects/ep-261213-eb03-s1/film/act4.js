// 4막 「아파트보다 먼저」(l46~l67, T+1시간). 우리 집 창에서 물러나 아파트 단지(오해: 아파트부터 무너진다?) → 링 속 아파트 단면(설계도처럼 선다)
// → 지붕에 쌓이는 부풀린 무게 상자 → 기둥 돋보기(강도는 깎아서) → 여유 막대(1.5~2배) → 여유를 거의 다 쓰는 무게 → 아래에서 본 우리 동(오해에 줄)
// → 벽의 금과 처지는 바닥 → 한강의 긴 다리 → 15층 방, 루페가 창밖 하늘을 본다 → 링 속 하늘 단면(공기, 8.5 km) → 공기가 내려앉는다
// → 땅의 기압 2배 → 자전거 펌프 → 하늘이 뜨거워진다(+60℃) → 바다가 열을 빨아들인다 → 한증막 같은 거리 → 두꺼운 콘크리트 벽 → 방 안 → 창 밖으로 물러나기.
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring } from '../kit/flat.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { FONT } from '../kit/ui.js';
import { spr, seg, eo, eio, env, wob, hash, roll, track } from './core.js';

// ── 도우미
// 창 하나에서 물러나기: 줌(로그)과 함께 화면 가운데가 from → to 로 옮겨 간다(작은 것이 화면 밖으로 먼저 빠지지 않게). 0.2초마다 열쇠
const pullCam = (zk, from, to, d) => {
  const zf = track(zk.map(([u, z]) => [u, Math.log(z)])), z0 = zk[0][1], z1 = zk[zk.length - 1][1], at = [], zoom = [], n = Math.ceil((d + 1.6) / .2);
  for (let i = 0; i <= n; i++) { const u = i * .2, z = Math.exp(zf(u)), k = clamp((1 / z - 1 / z0) / (1 / z1 - 1 / z0)); at.push([u, [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]]); zoom.push([u, z]); }
  return { at, zoom };
};
// 열쇠 카메라의 한 순간({ at, zoom })에서 세계 점 → 화면 점(층 f)
const scr = (cam, p, f = 1) => { const z = Math.pow(cam.zoom, f), cx = 960 + (cam.at[0] - 960) * f, cy = 540 + (cam.at[1] - 540) * f; return [(p[0] - cx) * z + 960, (p[1] - cy) * z + 540]; };
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
const visX = (D, pad = 300) => { const c = D.cam; return [c.at[0] - 960 / c.zoom - pad, c.at[0] + 960 / c.zoom + pad]; };
let NOTE = () => {};
// 세계 상자 → 화면 상자
const boxOf = (D, b) => { const p = D.at([b[0], b[1]]), q = D.at([b[0] + b[2], b[1] + b[3]]); return [p[0], p[1], q[0] - p[0], q[1] - p[1]]; };
// 굵은 화살
function arrow(g, A, B, w, col, colD) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) return;
  const hl = Math.min(L * .5, w * 1.9);
  g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.15], [L, 0], [L - hl, w * 1.15], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, w * .22);
  g.restore();
}
// 화면 글자 한 줄(알린다)
function say(g, id, text, x, y, o = {}) {
  g.save(); const s = o.size || 34; g.font = `700 ${s}px ${o.font || FONT.ko}`; g.textBaseline = 'alphabetic'; g.textAlign = o.align || 'left'; g.fillStyle = o.col || C.cream;
  g.fillText(text, x, y); const w = g.measureText(text).width; g.restore();
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; NOTE(id, text, [x0, y - s, w, s * 1.2]);
}

// ── 아파트 단지(1막·2막과 같은 서울). zoom 1 에서 한 층 40px = 3 m
const AFL = 900, FLH = 40, FOV_C = 1920 / (FLH / 3);
const BLK = [[-160, 230, 13], [130, 240, 12], [450, 250, 14], [860, 260, 15, 1], [1180, 240, 13], [1480, 230, 11], [1770, 240, 14], [2060, 230, 12]];
const CELL = [958, AFL - 15 * FLH + 2, 64, 36], CC = [CELL[0] + 32, CELL[1] + 18];   // 15층 우리 집 창(방이 보인다)
function block(g, x, w, floors, col, colD) {
  const h = floors * FLH + 20, n = Math.floor((w - 24) / 36), x0 = x + (w - (n * 36 - 14)) / 2;
  shade(g, rrectP(x, AFL - h, w, h + 4, 4), col, colD, 16, 0);
  for (let i = 0; i < floors; i++) { const wy = AFL - (i + 1) * FLH + 8; for (let j = 0; j < n; j++) fillP(g, rrectP(x0 + j * 36, wy, 22, 20, 3), C.cream); }
  fillP(g, rrectP(x + w * .3, AFL - h - 18, w * .4, 18, 3), colD);
}
function complexWorld(D, t, o = {}) {
  const g = D.g, dusk = o.sky === 'dusk';
  D.layer(.15, () => G.sky(g, o.sky || 'day', { horizon: 760, x0: -5000, x1: 7000, y0: -5000, band: dusk ? 250 : 110 }));
  D.layer(.28, () => G.skyClouds(g, 14, 8, { drift: t * 10, y0: 0, h: 300, x0: -2000, w: 6000, ...(dusk ? { col: '#FFD9C2', colD: C.dusk4 } : {}) }));
  D.layer(.5, () => {
    G.seoul(g, { y: 800, bridge: false, x0: -2000, x1: 4000, seed: 11 });
    if (o.haze) for (let i = 0; i < 4; i++) { const y = 700 - ((t * 34 + i * 95) % 380), pts = []; for (let x = -1500; x <= 3500; x += 30) pts.push([x, y + 9 * Math.sin(x / 55 + t * 2.4 + i * 1.7)]); line(g, pts, C.dusk4, 6); }
  });
  D.layer(1, () => {
    fillP(g, rrectP(-3000, AFL, 8000, 3000, 0), C.mintD); fillP(g, rrectP(-3000, AFL, 8000, 14, 0), C.mint);
    for (const [x, w, f, me] of BLK) block(g, x, w, f, me ? C.coral : C.mist, me ? C.coralD : '#8088C8');
    fillP(g, rrectP(974, AFL - 30, 32, 30, 4), C.n3);   // 우리 동 현관
    for (let x = -200; x < 2400; x += 150) if (Math.abs(x + 40 - 990) > 60) G.tree(g, x + 40, AFL + 12, 90);
    if (o.cell) roomCell(g, t, o.sky || 'day');
    o.more?.(g);
  });
}

// ── 15층 집 안(2막과 같은 방). 할머니 키 400px = 1.6 m
const FL = 840, ROOM_FOV = 1920 / 400 * 1.6, MH = 420;
const GRAN = { top: C.sand, low: '#5E6BD0', hair: '#D9CCF5' };
const MOM = { top: C.mint, low: '#2E3470', hair: C.hair, long: true };
const KID = { body: 'child', top: C.coral, low: C.blueD, hair: C.hair };
function room(g, t, kind = 'day') {
  fillP(g, rrectP(-2600, -1400, 6000, 3400, 0), C.n2);
  for (let x = -2600; x < 3400; x += 150) fillP(g, rrectP(x, -1400, 6, FL + 1400, 0), C.n3);
  fillP(g, rrectP(-2600, FL - 40, 6000, 40, 0), C.n3);
  fillP(g, rrectP(-2600, FL, 6000, 900, 0), C.sandD); fillP(g, rrectP(-2600, FL, 6000, 12, 0), C.sand);
  for (let x = -2600; x < 3400; x += 210) fillP(g, rrectP(x, FL + 12, 5, 900, 0), '#C48A4E');
  G.windowFrame(g, 1040, 200, 600, 400, (gg) => { gg.save(); gg.translate(1040, 200); gg.scale(.42, .42); G.sky(gg, kind, { horizon: 700, x0: -200, x1: 1700 }); G.skyClouds(gg, 9, 4, { drift: t * 10, y0: 60, h: 200, w: 1400, ...(kind === 'dusk' ? { col: '#FFD9C2', colD: C.dusk4 } : {}) }); G.seoul(gg, { y: 760, x0: -200, x1: 1700, bridge: false }); gg.restore(); });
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
// 아이를 안은 팔: 엄마(발 기준 지역 좌표, 키 180 단위) 어깨에서 굽혀 아이 등을 감싼다. 아이를 그린 뒤 위에 그린다
const dk = (hex) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * .82).toString(16).padStart(2, '0')).join(''); };
function hugArm(g, s, o) {
  const P = [[22, -60], [40, -50], [45, -26]].map(([x, y]) => [x * s, y * s]);
  line(g, P, o.topD || dk(o.top || C.coral), 13 * s); fillP(g, circleP(P[2][0], P[2][1], 7 * s), C.skin);
}
const lyHip = (xf, yb, s, k) => [xf - 70 * s * k, lerp(yb - 70 * s, yb - 24 * s, k)];
function lying(g, xf, yb, h, o, k, kid, breath = 1) {
  const s = h / 180, [hx, hy] = lyHip(xf, yb, s, k); g.save(); g.translate(hx, hy); g.rotate(-Math.PI / 2 * k); g.scale(breath, 1);
  G.person(g, 0, 70 * s, h, 'stand', kid ? { ...o, arms: [-1.2, .15] } : o);
  if (kid) { G.person(g, 28 * s, -6 * s, kid.h, 'stand', { ...kid.o, flip: true }); hugArm(g, s, o); }
  g.restore();
}
function roomCell(g, t, kind) {
  const [x, y, w, h] = CELL, s = w / 1920;
  fillP(g, rrectP(x - 5, y - 5, w + 10, h + 10, 3), C.creamD);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(s, s);
  room(g, t, kind); bed(g); lying(g, 690, 650, 380, { ...GRAN, mood: 'calm' }, 1); blanket(g, 530, 556);
  lying(g, 1430, FL, MH, { ...MOM, mood: 'calm' }, 1, { h: 190, o: { ...KID, mood: 'smile' } });
  g.restore();
}

// ── 아파트 단면(설계도). 한 층 44px = 3 m
const SX0 = 560, SX1 = 1360, SGY = 900, SFH = 44, SN = 15, STOP = SGY - SN * SFH, FOV_S = 1920 / (SFH / 3);
const SCOLS = [0, .25, .5, .75, 1].map((k) => lerp(SX0, SX1 - 22, k));
function section(g, o = {}) {
  if (o.grid) { for (let x = -1200; x < 3200; x += 80) fillP(g, rrectP(x, -1200, 2, 3400, 0), C.n3); for (let y = -1200; y < 2200; y += 80) fillP(g, rrectP(-1200, y, 4400, 2, 0), C.n3); }
  fillP(g, rrectP(-2400, SGY, 6800, 1400, 0), C.deep); fillP(g, rrectP(-2400, SGY, 6800, 10, 0), C.n3);
  shade(g, rrectP(SX0 - 40, SGY, SX1 - SX0 + 80, 60, 6), C.n3, '#262C68', 0, -6);
  const nb = o.build ?? SN;
  for (let i = 0; i < SN; i++) {
    const kf = clamp(nb - i); if (kf <= 0) break;
    const y = SGY - (i + 1) * SFH;
    g.save(); if (kf < 1) { g.beginPath(); g.rect(SX0 - 30, y + SFH * (1 - kf) - 12, SX1 - SX0 + 60, SFH * kf + 14); g.clip(); }
    fillP(g, rrectP(SX0, y, SX1 - SX0, SFH, 0), C.n3);
    const R = rng(100 + i);
    for (let j = 0; j < 4; j++) { const x = SX0 + 46 + j * 190 + R() * 60; if (R() < .5) shade(g, rrectP(x, y + SFH - 16, 56, 14, 5), C.lilac, C.lilacD, 0, -3); else shade(g, rrectP(x, y + SFH - 22, 30, 20, 3), C.sand, C.sandD, 0, -3); }
    for (const c of SCOLS) shade(g, rrectP(c, y, 22, SFH, 0), C.coral, C.coralD, -6, 0);
    shade(g, rrectP(SX0 - 14, y - 4, SX1 - SX0 + 28, 10, 2), C.cream, C.creamD, 0, -3);
    if (o.load > 0) for (const x of [SX0 + 290, SX0 + 510]) arrow(g, [x, y + 8], [x, y + 8 + 14 * o.load], 9, C.sun, C.sunD);
    g.restore();
  }
  if (nb >= SN) { fillP(g, rrectP(SX0 - 14, STOP - 16, 14, 14, 2), C.cream); fillP(g, rrectP(SX1, STOP - 16, 14, 14, 2), C.cream); }
}
// 지붕 위 무게 상자(세계 좌표, yb = 바닥)
function roofBox(D, g, cx, yb, w, h, col, colD, text, tcol) {
  shade(g, rrectP(cx - w / 2, yb - h, w, h, 12), col, colD, 0, -8);
  g.save(); g.font = `700 36px ${FONT.ko}`; g.textAlign = 'center'; g.fillStyle = tcol; g.fillText(text, cx, yb - h / 2 + 13); const tw = g.measureText(text).width; g.restore();
  NOTE('box', text, boxOf(D, [cx - tw / 2, yb - h / 2 - 24, tw, 44]));
}

// ── 벽 가까이(우리 동 바깥벽). 1 m = 120px, 한 층 360px
const FOV_W = 1920 / 120, WINC = [480, 960, 1440];
const CRACK1 = [[1055, 512], [1092, 476], [1083, 446], [1140, 408], [1186, 368], [1176, 330], [1236, 286], [1292, 252]];
const CRACK2 = [[866, 676], [832, 704], [842, 734], [794, 768], [762, 806], [772, 842], [720, 884]];
function crackP(pts, k, w0) {
  const n = pts.length - 1, m = k * n, cut = Math.floor(m), fr = m - cut; if (k <= 0) return null;
  const P = pts.slice(0, cut + 1); if (cut < n) P.push([lerp(pts[cut][0], pts[cut + 1][0], fr), lerp(pts[cut][1], pts[cut + 1][1], fr)]);
  const L = [], R = [];
  P.forEach((p, i) => { const q = P[Math.min(i + 1, P.length - 1)], o = P[Math.max(i - 1, 0)], a = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2, w = w0 * (1 - i / (n + 1)) + 1.5; L.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]); R.push([p[0] - Math.cos(a) * w, p[1] - Math.sin(a) * w]); });
  return polyP([...L, ...R.reverse()]);
}
function wallClose(g, sag, kc) {
  fillP(g, rrectP(-1000, -1000, 4000, 3000, 0), C.coral);
  for (const x of [720, 1200]) fillP(g, rrectP(x, -1000, 8, 3000, 0), C.coralD);
  const sagY = (x) => sag * Math.max(0, 1 - Math.pow((x - 960) / 760, 2));
  for (const y0 of [40, 400, 760, 1120]) {
    const s = y0 === 760 ? 1 : 0, pts = [], bot = [];
    for (let x = -600; x <= 2600; x += 40) { pts.push([x, y0 + s * sagY(x)]); bot.push([x, y0 + 22 + s * sagY(x)]); }
    fillP(g, polyP([...pts, ...bot.reverse()]), C.coralD);
  }
  for (const top of [-250, 110, 470, 830]) for (const c of WINC) {
    const dy = top === 470 ? sagY(c) * .8 : 0, tilt = top === 470 ? (c - 960) / 760 * -sag * .0012 : 0;
    g.save(); g.translate(c, top + 80 + dy); g.rotate(tilt);
    shade(g, rrectP(-104, -88, 208, 176, 8), C.cream, C.creamD, 0, -6);
    fillP(g, rrectP(-90, -76, 180, 150, 4), C.n3); fillP(g, rrectP(-5, -76, 10, 150, 0), C.creamD);
    fillP(g, rrectP(-90, 34, 180, 8, 0), C.n2);
    g.restore();
  }
  const p1 = crackP(CRACK1, kc, 7), p2 = crackP(CRACK2, clamp(kc * 1.2 - .2), 6);
  if (p1) fillP(g, p1, C.night); if (p2) fillP(g, p2, C.night);
}

// ── 한강의 긴 다리(옆모습). 1 m = 4px
const FOV_B = 1920 / 4, BDK = 600, BWAT = 700, PIERS = [270, 870, 1470, 2070, 2670], FARB = [1540, 640 - 118];
function oldBuilding(g, x, yb) {
  shade(g, rrectP(x, yb - 62, 240, 64, 3), C.sand, C.sandD, 10, 0); fillP(g, rrectP(x - 6, yb - 70, 252, 10, 3), C.sandD);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) fillP(g, rrectP(x + 12 + j * 28, yb - 54 + i * 13, 14, 8, 2), C.n3);
  line(g, [[x + 60, yb - 62], [x + 66, yb - 44], [x + 58, yb - 30], [x + 70, yb - 12]], C.night, 3);
  line(g, [[x + 170, yb - 62], [x + 162, yb - 48], [x + 176, yb - 36]], C.night, 3);
}
function bridgeWorld(D, t, sag) {
  const g = D.g;
  D.layer(.15, () => G.sky(g, 'day', { horizon: 640, x0: -5000, x1: 8000, y0: -3000 }));
  D.layer(.25, () => G.skyClouds(g, 27, 9, { drift: t * 8, y0: 20, h: 240, x0: -2500, w: 7000 }));
  D.layer(.45, () => {
    G.seoul(g, { y: 640, bridge: false, x0: -2600, x1: 4200, seed: 19 });
    shade(g, rrectP(FARB[0] - 40, 640 - 236, 80, 240, 4), C.coral, C.coralD, 10, 0);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) fillP(g, rrectP(FARB[0] - 28 + j * 34, 640 - 222 + i * 24, 18, 12, 2), C.cream);
  });
  D.layer(1, () => {
    const [x0, x1] = visX(D, 400);
    fillP(g, rrectP(x0, BWAT, x1 - x0, 2000, 0), C.blue);
    for (let k = Math.floor(x0 / 170); k * 170 < x1; k++) fillP(g, rrectP(k * 170 + hash(k) * 90, BWAT + 30 + hash(k * 3.1) * 300, 60 + hash(k * 1.7) * 70, 5, 3), C.day3);
    shade(g, polyP([[-3000, BWAT - 14], [-360, BWAT - 14], [-300, BWAT + 40], [-300, 2000], [-3000, 2000]]), C.mintD, '#1C9474', 0, -8);
    oldBuilding(g, -760, BWAT - 14);
    for (let x = -1400; x < -800; x += 120) G.tree(g, x, BWAT - 12, 40);
    shade(g, rrectP(-340, BDK - 4, 40, BWAT - BDK + 300, 4), C.rock, C.rockD, -5, 0);
    for (const px of PIERS) { shade(g, rrectP(px - 14, BDK + 20, 28, BWAT - BDK - 14, 4), C.lilacD, '#7A62C8', -6, 0); fillP(g, rrectP(px - 24, BWAT - 6, 48, 12, 6), C.day3); }
    const deckY = (x) => BDK + (x > 870 && x < 1470 ? sag * Math.sin(Math.PI * (x - 870) / 600) : 0);
    const top = [], bot = []; for (let x = -320; x <= 3000; x += 20) { top.push([x, deckY(x)]); bot.push([x, deckY(x) + 26]); }
    shade(g, polyP([...top, ...bot.slice().reverse()]), C.lilac, C.lilacD, 0, -8);
    line(g, top.map(([x, y]) => [x, y - 12]), C.night, 4);
    for (let x = -300; x < 3000; x += 40) line(g, [[x, deckY(x)], [x, deckY(x) - 12]], C.night, 3);
    for (const [cx, col, colD] of [[420, C.mist, '#7C82C2'], [1130, C.coral, C.coralD], [1250, C.mint, C.mintD], [1850, C.sand, C.sandD]]) { const y = deckY(cx); shade(g, rrectP(cx - 9, y - 9, 18, 8, 3), col, colD, 0, 2); }
  });
}

// ── 하늘 단면. 1 km = 64px(화면 폭 30 km). 땅 y 900
const SGY2 = 900, KM = 64, FOV_SKY = 1920 / KM * 1000;
const AIRC = [[C.day, C.dusk1], [C.dusk3, C.dusk2], [C.coral, C.dusk3]];
function seoulTiny(g) {
  fillP(g, polyP([[380, SGY2], [520, SGY2 - 30], [600, SGY2 - 53], [680, SGY2 - 36], [760, SGY2 - 47], [880, SGY2 - 20], [960, SGY2]]), C.n3);   // 북한산(약 840 m)
  fillP(g, ellipseP(1060, SGY2, 50, 17, 0), C.n3); fillP(g, rrectP(1058.5, SGY2 - 31, 3, 15, 1), C.cream);   // 남산과 탑
  fillP(g, polyP([[1290, SGY2], [1296, SGY2 - 32], [1298, SGY2 - 36], [1300, SGY2 - 32], [1306, SGY2]]), C.cream);   // 555 m 탑
  for (let x = 560; x < 1500; x += 9) fillP(g, rrectP(x, SGY2 - 4, 6, 4, 0), C.cream);   // 아파트 숲(약 50 m)
}
function skySec(D, t, H, heat = 0) {
  const g = D.g; D.stars(41, 150);
  D.layer(1, () => {
    const [x0, x1] = visX(D, 300), top = SGY2 - H * KM, mid = SGY2 - H * KM * .5, [lo, hi] = AIRC[heat];
    fillP(g, rrectP(x0, top, x1 - x0, SGY2 - top + 4, 0), hi);
    fillP(g, rrectP(x0, mid, x1 - x0, SGY2 - mid + 4, 0), lo);
    const R = rng(53); for (let i = 0; i < 10; i++) { const x = -300 + R() * 2500 + t * 5, hk = .7 + R() * 2.4, y = SGY2 - hk * KM * H / 8.5, w = 40 + R() * 50; shade(g, rrectP(x, y, w, 10, 5), C.cream, C.creamD, 0, -2); }
    fillP(g, rrectP(x0, SGY2, x1 - x0, 1600, 0), C.mintD); fillP(g, rrectP(x0, SGY2, x1 - x0, 8, 0), C.mint);
    fillP(g, rrectP(x0, SGY2 + 30, x1 - x0, 14, 0), C.blue);
    seoulTiny(g);
  });
}
// 높이 눈금(화면 오른쪽): marks = [{ km, text, col }]
function skyTicks(D, marks) {
  D.screen((g) => {
    const X = 1790, yk = (km) => D.at([0, SGY2 - km * KM])[1];
    line(g, [[X, yk(.8)], [X, yk(10)]], C.mist, 4);
    for (let k = 1; k <= 10; k++) fillP(g, rrectP(X - (k % 5 ? 10 : 20), yk(k) - 2, k % 5 ? 10 : 20, 4, 2), C.mist);
    for (const m of marks) { const y = yk(m.km); fillP(g, rrectP(X - 34, y - 4, 52, 8, 4), m.col || C.cream); say(g, 'tick', m.text, X - 46, y + 12, { size: 34, font: FONT.num, align: 'right', col: m.col || C.cream }); }
  });
}
function thermo(g, x, y0, y1, k, col) {
  shade(g, rrectP(x - 28, y0 - 28, 56, y1 - y0 + 56, 28), C.cream, C.creamD, -5, 0);
  fillP(g, rrectP(x - 13, y0 - 10, 26, y1 - y0 + 30, 13), C.n3);
  const top = lerp(y1, y0, clamp(k)); fillP(g, rrectP(x - 13, top, 26, y1 - top + 30, 13), col);
  for (let i = 1; i < 8; i++) { const y = lerp(y1, y0, i / 8); fillP(g, rrectP(x + 34, y - 2, i % 2 ? 14 : 26, 4, 2), C.cream); }
  shade(g, circleP(x, y1 + 48, 54), C.cream, C.creamD, -5, -5); fillP(g, circleP(x, y1 + 48, 38), col);
}

// ── 자전거 펌프(옆모습). 통 높이 480px ≈ 0.45 m
const PGY = 880, FOV_P = 1.8;
const PUMPC = [[C.n3, '#262C68'], [C.coralD, '#B83F39'], [C.coral, C.coralD]];
function pumpScene(g, t, hy, stage) {
  fillP(g, rrectP(-1500, -1500, 5000, 4000, 0), C.n2);
  for (let x = -1500; x < 3500; x += 150) fillP(g, rrectP(x, -1500, 6, PGY + 1500, 0), C.n3);
  fillP(g, rrectP(-1500, PGY, 5000, 900, 0), C.sandD); fillP(g, rrectP(-1500, PGY, 5000, 12, 0), C.sand);
  ring(g, 1520, 560, 260, C.ink, 34); ring(g, 1520, 560, 236, C.rockD, 8);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .1; line(g, [[1520, 560], [1520 + Math.cos(a) * 230, 560 + Math.sin(a) * 230]], C.rock, 3); }
  fillP(g, circleP(1520, 560, 26), C.rockD);
  line(g, [[975, 830], [1080, 868], [1200, 830], [1300, 748]], C.lilacD, 18); fillP(g, rrectP(1288, 728, 26, 30, 6), C.rockD);
  shade(g, rrectP(760, PGY - 26, 320, 30, 12), C.rock, C.rockD, 0, -6);
  const [c1, c2] = PUMPC[stage]; shade(g, rrectP(880, 380, 100, 480, 40), c1, c2, -10, 0);
  fillP(g, rrectP(870, 372, 120, 24, 10), C.rockD);
  if (stage > 0) for (let k = 0; k < 3; k++) { const y0 = 820 - ((t * 120 + k * 60) % 180), pts = []; for (let y = y0; y > y0 - 90; y -= 10) pts.push([1012 + k * 30 + 7 * Math.sin(y / 14 + t * 6), y]); line(g, pts, stage > 1 ? C.coral : C.coralD, 7); }
  fillP(g, rrectP(922, hy, 16, 384 - hy, 4), C.rock);
  line(g, [[700, -260], [842, hy - 16]], C.blue, 46); line(g, [[1240, -260], [1018, hy - 16]], C.blue, 46);
  shade(g, rrectP(800, hy - 34, 260, 40, 20), C.mint, C.mintD, 0, -6);
  for (const x of [842, 1018]) shade(g, circleP(x, hy - 16, 30), C.skin, C.skinD, -5, -5);
}

// ── 바깥벽 단면(뜨거운 바깥 | 두꺼운 콘크리트 벽 | 방). 1 m = 300px
const WX0 = 600, WX1 = 690, WF = 800, WC = 80, FOV_WL = 1920 / 300;
function wallSec(g, D, t, hf) {
  const [x0, x1] = visX(D, 300);
  fillP(g, rrectP(x0, -2000, WX0 - x0, 5000, 0), C.dusk3);
  for (let i = 0; i < 6; i++) { const y = 1000 - ((t * 60 + i * 200) % 1200), pts = []; for (let x = x0; x <= WX0; x += 20) pts.push([x, y + 10 * Math.sin(x / 40 + t * 3 + i)]); line(g, pts, C.dusk4, 8); }
  for (const [i, y] of [[0, 230], [1, 460], [2, 690]]) { const ph = ((t * .5 + i * .33) % 1 + 1) % 1, xs = lerp(WX0 - 360, WX0 - 30, eo(ph)); arrow(g, [xs - 160, y], [xs, y], 26, C.coral, C.coralD); }
  fillP(g, rrectP(WX1, -2000, x1 - WX1, 5000, 0), '#20265A');
  fillP(g, rrectP(WX1, WC, x1 - WX1, WF - WC, 0), C.n2);
  for (let x = WX1 + 140; x < x1; x += 150) fillP(g, rrectP(x, WC, 6, WF - WC, 0), C.n3);
  fillP(g, rrectP(WX1, WF - 34, x1 - WX1, 34, 0), C.n3);
  shade(g, rrectP(WX1 - 2, WC - 75, x1 - WX1 + 2, 75, 0), C.rock, C.rockD, 0, -8);
  shade(g, rrectP(WX1 - 2, WF, x1 - WX1 + 2, 75, 0), C.rock, C.rockD, 0, -8);
  fillP(g, rrectP(WX1, WF, x1 - WX1, 14, 0), C.sand);
  shade(g, rrectP(WX0, -2000, WX1 - WX0, 5000, 0), C.rock, C.rockD, -10, 0);
  const R = rng(71); for (let i = 0; i < 70; i++) { const y = -400 + R() * 1700, x = WX0 + 10 + R() * 70; fillP(g, circleP(x, y, 3 + R() * 4), C.rockD); }
  fillP(g, rrectP(WX0, -2000, (WX1 - WX0) * hf, 5000, 0), C.coralD);
  fillP(g, rrectP(WX0, -2000, (WX1 - WX0) * hf * .5, 5000, 0), C.coral);
  shade(g, circleP(1980, 300, 56), C.cream, C.creamD, 6, 6); line(g, [[1980, 300], [1980, 262]], C.night, 7); line(g, [[1980, 300], [2006, 314]], C.night, 7);
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, myth, big, overlay } = K;
  NOTE = K.note;

  // 막 카드: 앞 막 마지막 문장 끝 무렵에 덮고 "한 시간 뒤" 동안 보인다
  chapter(E('l45') - 2.0, S('l46') + 2.6, '4막', 'T+1시간', '아파트보다 먼저');
  clock(S('l46'), 'T+1시간');

  const a1 = S('l46') - .4, a2 = S('l47') - .3, a3 = S('l48') - .3, a4 = S('l49') - .3, a5 = S('l50') - .3, a6 = S('l51') + .2, a7 = S('l52') - .1;
  const a8 = S('l53') - .4, a9 = S('l54') - .3, a10 = S('l55') - .3, a11 = S('l56') - .3, a12 = S('l57') - .3, a13 = S('l58') - .3, a14 = S('l59') - .3;
  const a15 = S('l60') - .3, a16 = S('l61') - .3, a17 = S('l62') - .3, a18 = S('l63') - .3, a19 = S('l64') - .3, a20 = S('l65') - .3, a21 = S('l66') - .3, a22 = S('l67') - .3;

  // 흔한 오해(두 번: 처음 생각 → 설계 기준을 본 뒤 줄이 그어진다). 밝은 하늘에서도 읽히게 밤색 판을 깐다
  const MYTH = '중력 2배면 아파트부터 무너진다?';
  const MY = [{ t0: S('l47') - .3, t1: S('l48') + 1.3 }, { t0: a8 + .1, t1: E('l53') + .6, strike: wd('l53', '당장') + .1 }];
  for (const m of MY) {
    myth(m.t0, m.t1, MYTH, m.strike);
    overlay((g, t) => { const a = env(t, m.t0, m.t1, .4, .3); if (a <= 0) return; g.font = `700 52px ${FONT.ko}`; const w = (g.measureText(MYTH).width + 80) * eo(a * 1.6); fillP(g, rrectP(960 - w / 2, 72, w, 166, 24), C.night); });
  }

  // 1) 우리 집 창(15층)에서 물러나 아파트 한 동으로. 막 카드 뒤에서 시작한다
  const d1 = a2 - a1, z1 = [[0, 9], [2.9, 7.2], [d1, 1.45]];
  add(a1, {
    bg: 'day', light: true,
    cam: pullCam(z1, CC, [990, 590], d1), fov: fovZ(FOV_C, z1),
    draw(D, u, t) { complexWorld(D, t, { cell: true }); },
  });

  // 2) 아파트 단지 전체(오해가 선다) → 우리 동에 링
  const d2 = a3 - a2, P2 = [990, 600], tR2 = d2 - 1.3, cam2 = { at: [985, 575], zoom: 1 };
  add(a2, {
    bg: 'day', light: true, cam: { at: [[0, [930, 560]], [d2, cam2.at]], zoom: [[0, .93], [d2, cam2.zoom]] }, fov: [[0, FOV_C / .93], [d2, FOV_C]],
    draw(D, u, t) { complexWorld(D, t, { cell: true }); if (u > tR2 - .1) D.ring(P2, 1, 60, { t0: tR2 }); },
  });
  ev(a2 + tR2 + .05, 'lock');

  // 3) 링 속 아파트 단면: 설계도 위에 한 층씩 선다. 루페가 렌즈를 내민다
  const d3 = a4 - a3, tZ3 = wd('l48', '부풀려') - a3 - .3;
  add(a3, {
    bg: C.n2, cam: { at: [[0, [960, 560]], [d3, [960, 548]]], zoom: [[0, .96], [d3, .99]] }, fov: [[0, FOV_S / .96], [d3, FOV_S / .99]],
    draw(D, u, t) { D.layer(1, () => section(D.g, { grid: true, build: SN * eo(seg(u, .5, 3.2)) })); },
    lupe: { at: [[0, [1690, 520]], [d3, [1684, 514]]], size: 200, keys: { look: [[0, [-.8, .4]], [2.2, [-.8, -.2]]], zoom: [[tZ3, 0], [tZ3 + .4, 1]], smile: [[tZ3 + .6, 0], [tZ3 + 1, .3]] } },
  }, { type: 'ring', at: scr(cam2, P2), d: 1.2 });
  ev(a3 + tZ3, 'servo');
  fact(S('l48') - .2, E('l49') + .3, '하중 설계 기준 · NIST');

  // 4) 지붕 위로 부풀린 무게 상자 둘이 떨어져 쌓인다(자기 무게 ×1.2, 사람·가구 ×1.6)
  const d4 = a5 - a4, tA = wd('l49', '자기') - .1, tA2 = wd('l49', '무게는', true) + .3, tB = wd('l49', '사람과') - .5, tB2 = wd('l49', '가구') + .5;
  const RB = STOP - 16;
  add(a4, {
    bg: C.n2, cam: { at: [[0, [960, 520]], [d4, [960, 340]]], zoom: [[0, 1], [d4, 1.28]] }, fov: [[0, FOV_S], [d4, FOV_S / 1.28]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; section(g, { grid: true });
        const sA = clamp(spr(t, tA, 11, 6), 0, 1.15), sB = clamp(spr(t, tB, 11, 6), 0, 1.15), hA = 84, hB = 84;
        const wA = lerp(430, 516, clamp(spr(t, tA2, 12, 7), 0, 1.1)), wB = lerp(320, 512, clamp(spr(t, tB2, 12, 7), 0, 1.1));
        if (t > tA) roofBox(D, g, 960, RB - 600 * (1 - sA), wA, hA, C.lilacD, '#7A62C8', '자기 무게 ×1.2', C.cream);
        if (t > tB) roofBox(D, g, 960, RB - hA - 600 * (1 - sB), wB, hB, C.sand, C.sandD, '사람·가구 ×1.6', C.night);
      });
    },
    lupe: { at: [[0, [1690, 560]], [d4, [1684, 556]]], size: 200, keys: { look: [[0, [-.8, -.2]], [tB - a4, [-.8, -.5]]], zoom: [[0, 1], [1.4, 1], [2, 0]], wide: [[tB2 - a4, 0], [tB2 - a4 + .3, .4]] } },
  });
  ev(tA + .2, 'tick'); ev(tB + .2, 'tick'); ev(tA2 + .05, 'pop'); ev(tB2 + .05, 'pop');

  // 5) 아래층 기둥 돋보기: 재료의 힘은 거꾸로 깎아서 본다(기둥이 가늘어진다)
  const d5 = a6 - a5, tIn5 = .4, tCut = wd('l50', '깎아서') - a5 - .2, IN5 = [1420, 420], R5 = 230;
  const COLP = [SCOLS[1] + 11, SGY - 2.5 * SFH];
  add(a5, {
    bg: C.n2, cam: { at: [[0, [820, 700]], [d5, [836, 690]]], zoom: [[0, 1.55], [d5, 1.6]] }, fov: [[0, FOV_S / 1.55], [d5, FOV_S / 1.6]],
    draw(D, u, t) {
      D.layer(1, () => section(D.g, {}));
      const src = D.at(COLP), kc = eo(seg(u, tCut, tCut + .8));
      D.screen((g) => SC.inset(g, src[0], src[1], IN5[0], IN5[1], R5, seg(u, tIn5, tIn5 + .7), (gg) => {
        fillP(gg, rrectP(-R5, -R5, R5 * 2, R5 * 2, 0), C.n3);
        const w = lerp(170, 120, kc);
        fillP(gg, rrectP(-85, -260, 170, 520, 0), '#262C68');
        shade(gg, rrectP(-w / 2, -260, w, 520, 0), C.coral, C.coralD, -10, 0);
        shade(gg, rrectP(-260, -200, 520, 40, 0), C.cream, C.creamD, 0, -6); shade(gg, rrectP(-260, 170, 520, 40, 0), C.cream, C.creamD, 0, -6);
        if (kc > 0) { arrow(gg, [-200, 0], [-w / 2 - 12, 0], 22, C.mint, C.mintD); arrow(gg, [200, 0], [w / 2 + 12, 0], 22, C.mint, C.mintD); }
      }));
      D.label([IN5[0] - 150, IN5[1] + 170], 0, null, '강도는 깎아서', { t0: tIn5 + .5, dx: -80, dy: 150, light: true });
    },
  });
  ev(a5 + tIn5 + .1, 'click'); ev(a5 + tCut + .4, 'tick');

  // 6) 여유 막대: 평소 무게 1, 설계 여유 1.5~2(끝이 밝은 띠). 큰 숫자 1.5~2배
  const d6 = a7 - a6, tM = wd('l51', '여유가') - .2, BX = 260, BU = 500;
  add(a6, {
    bg: 'night', cam: { at: [[0, [900, 560]], [d6, [960, 535]]], zoom: [[0, 1], [d6, 1.03]] },
    draw(D, u, t) {
      D.stars(44, 150);
      D.layer(1, () => {
        const g = D.g, k1 = eo(seg(u, .3, 1.1)), k2 = eo(seg(t, tM, tM + 1.1)), Y1 = 600, Y2 = 730;
        if (k1 > 0) { fillP(g, rrectP(BX, Y1, BU * k1, 40, 20), C.mist); say(g, 'bar', '평소 무게', BX, Y1 - 16, { size: 34 }); }
        if (k2 > 0) {
          fillP(g, rrectP(BX, Y2, BU * 2 * k2, 40, 20), C.mint);
          fillP(g, rrectP(BX, Y2, Math.min(BU * 1.5, BU * 2 * k2), 40, 20), C.mintD);
          say(g, 'bar', '설계 여유', BX, Y2 - 16, { size: 34 });
        }
        if (k2 > .9) for (const v of [1.5, 2]) line(g, [[BX + BU * v, Y2 - 30], [BX + BU * v, Y2 + 70]], C.cream, 4, [8, 10]);
      });
    },
    lupe: { at: [[0, [1700, 560]], [d6, [1694, 556]]], size: 180, keys: { look: [[0, [-.8, .3]], [tM - a6 + 1, [-.7, .5]]], tilt: [[tM - a6 + .6, 0], [tM - a6 + 1, -10], [tM - a6 + 2.2, -6], [tM - a6 + 2.6, 0]] } },
  });
  big(tM + .1, a7 - .05, '1.5~2', '배', { x: 960, y: 330, tag: '설계 여유(추론)' });
  ev(tM + .4, 'hit', { kind: 'timp' });

  // 7) 다시 단면: 층마다 무게 화살이 2배로, 옆의 여유 눈금이 끝 가까이까지 찬다
  const d7 = a8 - a7, tFill = wd('l52', '여유를') - .5, GX = 1300, GY0 = 260, GY1 = 800, gy = (v) => GY1 - v / 2.2 * (GY1 - GY0);
  add(a7, {
    bg: C.n2, cam: { at: [[0, [1230, 570]], [d7, [1215, 560]]], zoom: [[0, .95], [d7, .97]] }, fov: [[0, FOV_S / .95], [d7, FOV_S / .97]],
    draw(D, u, t) {
      const kf = eio(seg(t, tFill, tFill + 1.6)), lv = 1 + .95 * kf + .02 * wob(t, tFill + 1.6, 10, 3);
      D.layer(1, () => section(D.g, { load: 1 + kf }));
      D.screen((g) => {
        shade(g, rrectP(GX - 50, GY0 - 30, 100, GY1 - GY0 + 60, 30), C.cream, C.creamD, -5, 0);
        fillP(g, rrectP(GX - 34, GY0 - 14, 68, GY1 - GY0 + 28, 18), C.n3);
        fillP(g, rrectP(GX - 34, gy(2), 14, gy(1.5) - gy(2), 4), C.mint);
        fillP(g, rrectP(GX - 18, gy(lv), 52, GY1 + 14 - gy(lv), 12), C.sun);
        for (const [v, s] of [[1, '×1'], [2, '×2']]) { fillP(g, rrectP(GX + 50, gy(v) - 3, 26, 6, 3), C.cream); say(g, 'gauge', s, GX + 88, gy(v) + 13, { size: 38, font: FONT.num }); }
      });
    },
    lupe: { at: [[0, [1660, 430]], [d7, [1654, 424]]], size: 190, keys: { look: [[0, [-.8, .2]], [tFill - a7, [-.9, .4]], [tFill - a7 + 1.4, [-.9, -.2]]], wide: [[tFill - a7 + .8, 0], [tFill - a7 + 1.4, .5]] } },
  });
  ev(tFill + .2, 'tick'); ev(tFill + 1.4, 'hit', { kind: 'timp' });

  // 8) 아래에서 본 우리 동: 사람들이 걱정스레 올려다본다 → "당장 주저앉지는 않을 수" 에서 놓인다(오해에 줄). 벽에 링
  const d8 = a9 - a8, tSafe = wd('l53', '않을'), P8 = [1050, 640], z8 = [[0, 2], [d8, 2.06]], cam8 = { at: [990, 690], zoom: 2.06 }, tR8 = d8 - 1.25;
  add(a8, {
    bg: 'day', light: true, cam: { at: [[0, [980, 700]], [d8, cam8.at]], zoom: z8 }, fov: fovZ(FOV_C, z8),
    draw(D, u, t) {
      complexWorld(D, t, {
        more: (g) => {
          const ok = t > tSafe, xw = 990 + 70 * eio(seg(u, .3, 2.6));
          G.person(g, xw, AFL + 2, 23, u < 2.6 ? 'walk' : 'up', { top: C.blue, hair: C.hair, flip: false, phase: t * .7, mood: ok ? 'calm' : 'worry' });
          G.person(g, 900, AFL + 2, 23, ok ? 'stand' : 'up', { top: C.sand, low: '#2E3470', long: true, mood: ok ? 'smile' : 'worry' });
          G.person(g, 1130, AFL + 2, 17, 'up', { body: 'child', top: C.lilac, flip: true, mood: ok ? 'smile' : 'wow' });
        },
      });
      if (u > tR8 - .1) D.ring(P8, 1, 46, { t0: tR8 });
    },
  });
  ev(a8 + tR8 + .05, 'lock');

  // 9) 링 속 바깥벽: 창 귀퉁이에서 금이 자라고, 가운데 바닥 선이 처진다(흔들림)
  const d9 = a10 - a9, tCr = wd('l54', '금이') - .15, tSg = wd('l54', '바닥이');
  add(a9, {
    bg: C.coral, light: true, cam: { at: [[0, [960, 560]], [d9, [995, 530]]], zoom: [[0, 1], [d9, 1.015]] }, fov: [[0, FOV_W], [d9, FOV_W / 1.015]],
    draw(D, u, t) {
      const sh = 4 * wob(t, tCr, 32, 5) + 3 * wob(t, tSg, 28, 5);
      D.layer(1, () => { const g = D.g; g.translate(sh, 0); wallClose(g, 26 * eio(seg(t, tSg, tSg + 1.6)), eo(seg(t, tCr, tCr + 1.6))); });
      D.label(CRACK1[CRACK1.length - 1], 1, 'CRACK', '금, 처짐', { t0: tCr - a9 + 1.2, dx: 60, dy: -70 });
    },
    lupe: { at: [[0, [300, 330]], [d9, [306, 326]]], size: 190, keys: { look: [[0, [.7, .2]], [tCr - a9 + .3, [.9, .1]], [tSg - a9 + .3, [.8, .6]]], wide: [[tCr - a9, 0], [tCr - a9 + .3, .6]] } },
  }, { type: 'ring', at: scr(cam8, P8), d: 1.2 });
  ev(tCr, 'rumble', { d: 1.5 }); ev(tCr + .5, 'hit', { kind: 'timp' });

  // 10) 줄어들며 한강: 오래된 건물에서 긴 다리를 따라 옆으로. 가운데 긴 칸이 조금 처진다 → 건너편 우리 동에 링
  const d10 = a11 - a10, tBr = wd('l55', '다리처럼'), cam10 = { at: [1170, 600], zoom: 1.22 }, tR10 = d10 - 1.25;
  const z10 = [[0, 1.12], [d10, cam10.zoom]];
  add(a10, {
    bg: 'day', light: true, cam: { at: [[0, [-420, 560]], [d10 * .62, [1080, 594]], [d10, cam10.at]], zoom: z10 }, fov: fovZ(FOV_B, z10),
    draw(D, u, t) {
      const sag = 18 * eio(seg(t, tBr, tBr + 2));
      bridgeWorld(D, t, sag);
      D.label([1170, BDK + 20 + sag], 1, 'BRIDGE', '여유가 적은 긴 다리', { t0: 1.3, dx: 70, dy: 170 });
      if (u > tR10 - .1) D.ring(FARB, .45, 44, { t0: tR10 });
    },
  }, { type: 'out', at: scr({ at: [-420, 560], zoom: 1.12 }, [-640, BWAT - 44]), d: 1.2 });
  ev(a10 + .6, 'wind', { d: 2 }); ev(a10 + tR10 + .05, 'lock');

  // 11) 링 속 15층 방: 할머니는 침대에, 엄마는 바닥에. 아이가 일어나 창밖을 가리키고, 루페가 렌즈를 창밖 하늘로
  const d11 = a12 - a11, tZ11 = wd('l56', '렌즈가') - a11, tS11 = wd('l56', '하늘로') - a11 - .3, SKYP = [1490, 330];
  const LK11 = { look: [[0, [.3, .3]], [tZ11 - .4, [.9, -.5]]], zoom: [[tZ11, 0], [tZ11 + .4, 1]] };
  add(a11, {
    bg: C.n2, light: true, cam: { at: [[0, [1000, 560]], [d11, [1040, 530]]], zoom: [[0, 1], [d11, 1.06]] }, fov: [[0, ROOM_FOV], [d11, ROOM_FOV / 1.06]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g, up = u > tS11 - .4; room(g, t); bed(g);
        lying(g, 690, 650, 380, { ...GRAN, mood: 'worry' }, 1); blanket(g, 530, 556);
        lying(g, 1330, FL, MH, { ...MOM, mood: up ? 'wow' : 'calm' }, 1);
        const s = 190 / 180;
        if (up) G.person(g, 930, FL, 190, 'point', { ...KID, mood: 'wow' }); else G.person(g, 930, FL + 52 * s, 190, 'sit', { ...KID, lookUp: true, mood: 'worry' });
      });
      if (u > tS11) D.sight(D.lupeLens(), D.at(SKYP), tS11, { dur: .8 });
    },
    lupe: { at: [[0, [620, 400]], [d11, [600, 420]]], size: 200, keys: LK11 },
  }, { type: 'ring', at: scr(cam10, FARB, .45), d: 1.2 });
  ev(a11 + tZ11, 'servo'); ev(a11 + tS11, 'sight', { n: 12, dur: .8 });

  // 12) 창으로 밀기: "사람보다, 집보다 먼저 무너진 것" → 하늘에 링이 잠기고 잠깐 고요
  const d12 = a13 - a12, tL12 = wd('l57', '먼저') - a12, cam12 = { at: [1340, 400], zoom: 1.7 };
  add(a12, {
    bg: C.n2, light: true, cam: { at: [[0, [1040, 530]], [d12 - 1.6, cam12.at]], zoom: [[0, 1.06], [d12 - 1.6, cam12.zoom]] }, fov: [[0, ROOM_FOV / 1.06], [d12 - 1.6, ROOM_FOV / cam12.zoom]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; room(g, t); bed(g);
        lying(g, 690, 650, 380, { ...GRAN, mood: 'worry' }, 1); blanket(g, 530, 556);
        lying(g, 1330, FL, MH, { ...MOM, mood: 'wow' }, 1);
        G.person(g, 930, FL, 190, 'point', { ...KID, mood: 'wow' });
      });
      if (u > tL12 - 1) D.sight(D.lupeLens(), D.at(SKYP), tL12 - 1, { dur: .7 });
      if (u > tL12 - .1) D.ring(SKYP, 1, 56, { t0: tL12 });
    },
    lupe: { at: [[0, [600, 420]], [1.3, [330, 610]], [d12, [324, 604]]], size: 200, keys: { look: [[0, [.9, -.5]], [1.3, [.9, -.3]]], zoom: [[0, 1], [d12, 1]], wide: [[tL12, 0], [tL12 + .3, .6]] } },
  });
  ev(a12 + tL12 - 1, 'sight', { n: 12, dur: .7 }); ev(a12 + tL12 + .05, 'lock'); ev(E('l57'), 'silence', { d: 1.8 });

  // 13) 링 속 하늘 단면(화면 폭 30 km): 땅 위 공기층, 두께 눈금 8.5 km
  const d13 = a14 - a13, M85 = { km: 8.5, text: '8.5 km' };
  add(a13, {
    bg: 'night', cam: { at: [[0, [960, 540]], [d13, [960, 532]]], zoom: [[0, 1], [d13, 1.012]] }, fov: [[0, FOV_SKY], [d13, FOV_SKY / 1.012]],
    draw(D, u, t) {
      skySec(D, t, 8.5); skyTicks(D, u > 1.2 ? [M85] : []);
      D.label([1180, SGY2 - 6.4 * KM], 1, 'AIR', '하늘, 공기', { t0: Math.max(1.3, wd('l58', '하늘') - a13), dx: -80, dy: -200 });
    },
  }, { type: 'ring', at: scr(cam12, SKYP), d: 1.2 });
  ev(a13 + 1.3, 'tick');

  // 14) 무거워진 공기가 내려앉는다: 공기층 윗선이 8.5 km → 약 5 km
  const d14 = a15 - a14, tDrop = wd('l59', '공기가') - .1, Hd = (t) => 8.5 - 3.9 * clamp(spr(t, tDrop, 4.2, 2.1), 0, 1.15);
  add(a14, {
    bg: 'night', cam: { at: [[0, [960, 532]], [d14, [960, 545]]], zoom: [[0, 1.012], [d14, 1]] }, fov: [[0, FOV_SKY / 1.012], [d14, FOV_SKY]],
    draw(D, u, t) {
      const H = Hd(t); skySec(D, t, H);
      D.label([1180, SGY2 - 6.4 * KM], 1, 'AIR', '하늘, 공기', { t0: -1, t1: tDrop - a14 - .5, dx: -80, dy: -200 });   // 앞 숏에서 이어진다
      const k = env(t, tDrop - .4, tDrop + 2.6, .3, .4);
      if (k > 0) D.layer(1, () => { for (const x of [240, 560, 880, 1200, 1520]) { const y = SGY2 - H * KM; arrow(D.g, [x, y - 150 * k], [x, y - 14], 26, C.cream, C.creamD); } });
      skyTicks(D, t > tDrop + 1.2 ? [M85, { km: 4.6, text: '약 5 km', col: C.mint }] : [M85]);
    },
  });
  ev(tDrop, 'rumble', { d: 3 }); ev(tDrop + .2, 'wind', { d: 3 });

  // 15) 땅으로 밀기: 땅을 누르는 힘(화살) 2배, 땅의 기압 2배 → 서울 땅에 링
  const d15 = a16 - a15, tP = wd('l60', '땅의') - .3, PG = [1000, SGY2 - 4], cam15 = { at: [1000, 760], zoom: 1.9 }, tR15 = d15 - 1.25;
  const z15 = [[0, 1], [d15 - .6, cam15.zoom]];
  add(a15, {
    bg: 'night', cam: { at: [[0, [960, 545]], [d15 - .6, cam15.at]], zoom: z15 }, fov: fovZ(FOV_SKY, z15),
    draw(D, u, t) {
      skySec(D, t, 4.6); skyTicks(D, [M85, { km: 4.6, text: '약 5 km', col: C.mint }]);
      const kp = eo(seg(t, tP, tP + .8));
      D.layer(1, () => { for (const x of [620, 760, 900, 1100, 1240, 1380]) arrow(D.g, [x, SGY2 - 40 - 30 * kp], [x, SGY2 - 8], 12, C.coral, C.coralD); });
      if (u > tR15 - .1) D.ring(PG, 1, 40, { t0: tR15 });
    },
  });
  big(tP - .2, a16 + .9, '2', '기압', { x: 1380, y: 330, tag: '땅의 기압' });
  ev(a15 + tR15 + .05, 'lock');

  // 16) 링 속 자전거 펌프: 누를 때마다 통이 데워진다(남색 → 산호 두 단계)
  const d16 = a17 - a16, p1 = wd('l61', '누르면') - a16 - .3, PR = [p1, p1 + 1.05, p1 + 2.1, p1 + 3.15];
  const press = (u) => PR.reduce((m, p) => Math.max(m, eio(seg(u, p, p + .3)) - eio(seg(u, p + .45, p + .85))), 0);
  add(a16, {
    bg: C.n2, light: true, cam: { at: [[0, [1000, 560]], [d16, [990, 590]]], zoom: [[0, .98], [d16, 1]] }, fov: [[0, FOV_P / .98], [d16, FOV_P]],
    draw(D, u, t) {
      const st = u > PR[2] + .3 ? 2 : u > PR[0] + .3 ? 1 : 0;
      D.layer(1, () => pumpScene(D.g, t, 210 + 150 * press(u), st));
      D.label([880, 640], 1, 'PUMP', '누르면 뜨거워진다', { t0: p1 + .5, dx: -110, dy: -170 });
    },
  }, { type: 'ring', at: scr(cam15, PG), d: 1.2 });
  PR.forEach((p) => ev(a16 + p + .3, 'click'));
  fact(S('l61') + .2, E('l61') + .3, 'NASA 글렌 연구소');

  // 17) 물러나 하늘 단면: 눌린 하늘 전체가 데워진다(두 단계), 온도계가 오르고 +60℃
  const d17 = a18 - a17, tH1 = 1.5, tRoll = wd('l62', '공기가') - .2, tH2 = tRoll - a17 + .8, cam17s = { at: [1000, 560], zoom: 1.15 };
  add(a17, {
    bg: 'night', cam: { at: [[0, cam17s.at], [d17, [1060, 590]]], zoom: [[0, cam17s.zoom], [d17, 1.2]] }, fov: [[0, FOV_SKY / 1.15], [d17, FOV_SKY / 1.2]],
    draw(D, u, t) {
      skySec(D, t, 4.6, u > tH2 ? 2 : u > tH1 ? 1 : 0);
      const k = eo(seg(t, tRoll, tRoll + 1.6));
      D.screen((g) => thermo(g, 1520, 250, 700, .18 + .7 * k, C.coral));
    },
    lupe: { at: [[0, [300, 280]], [d17, [306, 284]]], size: 190, keys: { look: [[0, [.6, .5]], [tH2, [.9, .2]]], wide: [[tH2 - .2, 0], [tH2 + .2, 1]] } },
  }, { type: 'out', at: scr(cam17s, PG), d: 1.2 });
  big(tRoll, a18 + .1, (t) => '+' + Math.round(roll(t, tRoll, .42, 0, 60)), '℃', { x: 900, y: 330, tag: '단순 계산, 땅 가까운 공기' });
  ev(tRoll + 1.6, 'hit', { kind: 'timp' }); ev(a17 + tH2, 'rumble', { d: 2 });

  // 18) 구름을 지나 바닷가: 열이 바다로 스며들고 김이 피어오른다
  const d18 = a19 - a18;
  add(a18, {
    bg: 'day', light: true, cam: { at: [[0, [930, 540]], [d18, [1010, 545]]], zoom: [[0, 1], [d18, 1.03]] }, fov: [[0, 300], [d18, 300 / 1.03]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 620, x0: -3000, x1: 5000 }));
      D.layer(1, () => {
        G.coast(g, .5);
        const ka = eo(seg(u, 1.2, 2));
        if (ka > 0) for (const [i, x] of [[0, 760], [1, 1000], [2, 1240], [3, 1480]]) { const ph = ((u * .45 + i * .27) % 1 + 1) % 1, y = lerp(180, 560, eo(ph)); arrow(g, [x, y - 150 * ka], [x, y], 24, C.coral, C.coralD); }
        for (let i = 0; i < 9; i++) { const x = 640 + hash(i * 3.3) * 1000, ph = ((t * .12 + hash(i) ) % 1), y = 650 - ph * 420, w = 70 + hash(i * 1.9) * 70; shade(g, rrectP(x + 20 * Math.sin(t + i), y, w * (.6 + ph), 26, 13), C.cream, C.creamD, 0, -4); }
      });
      D.label([560, 690], 1, 'SEA', '열을 빨아들이는 바다', { t0: 1.1, dx: -60, dy: -200 });
    },
  }, { type: 'cloud', d: 1.1 });
  ev(a18 + 1.5, 'wave'); ev(a18 + 3.6, 'wave');

  // 19) 한증막 같은 서울: 노을빛 하늘, 아지랑이, 그늘을 찾아 천천히 걷는 사람 → 우리 동 벽에 링
  const d19 = a20 - a19, P19 = [990, AFL - 7 * FLH - 10], cam19 = { at: [985, 680], zoom: 1.86 }, tR19 = d19 - 1.2, z19 = [[0, 1.8], [d19, cam19.zoom]];
  add(a19, {
    bg: 'dusk', light: true, cam: { at: [[0, [960, 690]], [d19, cam19.at]], zoom: z19 }, fov: fovZ(FOV_C, z19),
    draw(D, u, t) {
      complexWorld(D, t, {
        sky: 'dusk', haze: true,
        more: (g) => {
          const xw = 1040 + 9 * Math.min(u, 3.2), stop = u > 3.2;
          G.person(g, xw, AFL + 2, 23, stop ? 'up' : 'walk', { top: C.mint, low: '#2E3470', hair: C.hair, phase: t * .5, mood: 'worry' });
          G.person(g, 1290, AFL + 2, 23, 'sit', { top: C.sand, long: true, flip: true, mood: 'worry' });
        },
      });
      if (u > tR19 - .1) D.ring(P19, 1, 44, { t0: tR19 });
    },
  });
  ev(a19 + .3, 'wind', { d: 3 }); ev(a19 + tR19 + .05, 'lock');

  // 20) 링 속 바깥벽 단면: 뜨거운 바깥 | 두꺼운 콘크리트 벽 | 방 안의 가족
  const d20 = a21 - a20, tW = wd('l65', '두꺼운') - a20 - .2, HF = (t) => .12 + .3 * seg(t, a20, a22);
  const famW = (g, t, smile) => lying(g, 1560, WF, 480, { ...MOM, mood: smile ? 'calm' : 'worry' }, 1, { h: 220, o: { ...KID, mood: smile ? 'smile' : 'calm' } }, 1 + .012 * Math.sin(t * 2.2));
  add(a20, {
    bg: C.n2, cam: { at: [[0, [930, 540]], [d20, [950, 535]]], zoom: [[0, 1], [d20, 1.03]] }, fov: [[0, FOV_WL], [d20, FOV_WL / 1.03]],
    draw(D, u, t) {
      D.layer(1, () => { wallSec(D.g, D, t, HF(t)); famW(D.g, t, false); });
      D.label([645, 330], 1, 'WALL', '두꺼운 콘크리트 벽', { t0: 1.3, dx: 80, dy: -130 });
    },
  }, { type: 'ring', at: scr(cam19, P19), d: 1.2 });
  ev(a20 + 1.6, 'tick'); ev(a20 + tW + .3, 'tick');

  // 21) 벽에서 방 안으로 따라가기: 열은 벽 속으로 천천히, 방은 아직 덜 뜨겁다. 아이가 웃고 루페도 웃는다
  const d21 = a22 - a21, tSm = wd('l66', '천천히') - a21;
  add(a21, {
    bg: C.n2, cam: { at: [[0, [950, 535]], [d21, [1250, 560]]], zoom: [[0, 1.03], [d21, 1.22]] }, fov: [[0, FOV_WL / 1.03], [d21, FOV_WL / 1.22]],
    draw(D, u, t) { D.layer(1, () => { wallSec(D.g, D, t, HF(t)); famW(D.g, t, u > tSm + 1.2); }); },
    lupe: { at: [[0, [1760, 380]], [1.2, [1660, 400]], [d21, [1654, 396]]], size: 190, keys: { look: [[0, [-.8, .3]], [2.4, [-.6, .6]]], smile: [[tSm + 1, 0], [tSm + 1.5, .5]] } },
  });

  // 22) 방에서 창 밖으로 물러나기: 15층 우리 집 → 노을빛 하늘 아래 아파트 단지(글자 없음, 다음 막 카드가 덮는다)
  const z22 = [[0, 30], [.6, 26], [3.2, 1.3], [6, 1.15]];
  add(a22, {
    bg: 'dusk', light: true, cam: pullCam(z22, CC, [990, 570], 6), fov: fovZ(FOV_C, z22),
    draw(D, u, t) { complexWorld(D, t, { sky: 'dusk', cell: true }); },
    lupe: { at: [[0, [330, 300]], [6, [336, 296]]], size: 190, keys: { look: [[0, [.4, .4]], [2.5, [.6, .5]]], tilt: [[.6, 0], [.85, 9], [1.1, -2], [1.35, 8], [1.6, 0]], smile: [[1.2, 0], [1.6, .6]], blink: [2.3] } },
  });
  ev(a22 + .7, 'chime');
}
