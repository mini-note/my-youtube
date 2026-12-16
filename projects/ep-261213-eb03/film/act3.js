// 3막 「도로와 하늘」(l30~l45, T+1분). 루페가 렌즈로 도로를 본다 → 차체가 푹 가라앉는 차 → 빨간불 앞 브레이크(오해: 더 늦게 선다?)
// → 1G·2G 두 길 → 타이어 속(누르는 힘·마찰 2배) → 서는 거리 절반 → 오르막에서 멈춘 버스 → 하늘로 → 인천공항 이륙
// → 날개의 두 힘 → 필요한 속도 1.4배 → 고작 수백 m → 기수를 내리는 길 → 날개(2.5G 설계) → 짙은 아래 공기로 내려오는 비행기들.
import { C, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring } from '../kit/flat.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { lupeLens, lupePose } from '../kit/lupe.js';
import { FONT } from '../kit/ui.js';
import { spr, seg, eo, eio, env, wob, track, hash } from './core.js';

const lensAt = (pos, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(pos[0], pos[1] + P.dy * size, size, P); };
const scr = (cam, p) => [(p[0] - cam.at[0]) * cam.zoom + 960, (p[1] - cam.at[1]) * cam.zoom + 540];
const fovKeys = (d, fn, n = 10) => [...Array(n + 1)].map((_, i) => [d * i / n, fn(d * i / n)]);
// 함수 카메라 → 열쇠(엔진이 계기판 fov 를 열쇠 카메라에서만 읽는다). 0.2초마다
// 넘김 동안 앞 숏이 끝 뒤로도 그려지므로 1.6초 더 이어 둔다
const camKeys = (fn, d) => { const D2 = d + 1.6, n = Math.max(2, Math.ceil(D2 / .2)), at = [], zoom = []; for (let i = 0; i <= n; i++) { const u = D2 * i / n, c = fn(u); at.push([u, c.at]); zoom.push([u, c.zoom]); } return { at, zoom }; };
const wrap = (x, a, w) => a + ((((x - a) % w) + w) % w);
const smin = (a, b, k = 50) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));
const visX = (D, pad = 300) => { const c = D.cam; return [c.at[0] - 960 / c.zoom - pad, c.at[0] + 960 / c.zoom + pad]; };

// 굵은 화살(화면 좌표)
function arrow(g, A, B, w, col, colD) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) return;
  const hl = Math.min(L * .5, w * 1.9);
  g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.15], [L, 0], [L - hl, w * 1.15], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, w * .22);
  g.restore();
}
// 밤색 판 위 짧은 글(1G·2G 꼬리표). 글자 상자를 돌려준다
function tagPlate(g, x, y, text) {
  g.save(); g.font = `700 46px ${FONT.num}`; const w = g.measureText(text).width + 36;
  fillP(g, rrectP(x - w / 2, y - 40, w, 60, 14), C.night); g.fillStyle = C.cream; g.textAlign = 'center'; g.fillText(text, x, y + 6); g.restore();
  return [x - w / 2, y - 40, w, 60];
}

// ── 바퀴: (x, y) = 타이어가 땅에 닿는 점, sq 0..1 이면 눌려 납작해진다
function wheel(g, x, y, r, rot, sq = 0) {
  const ry = r * (1 - .1 * sq), rx = r * (1 + .07 * sq), cy = y - ry;
  fillP(g, ellipseP(x, cy, rx, ry, 0), C.ink);
  fillP(g, circleP(x, cy, r * .58), C.rock);
  for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; line(g, [[x, cy], [x + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5]], C.rockD, r * .13); }
  fillP(g, circleP(x, cy, r * .17), C.rockD);
}
// ── 승용차(옆모습, 오른쪽을 본다): x = 차 가운데, y = 바닥, L = 길이(px). o = { col, colD, sink(차체), sq(타이어), rot, brake, pitch, flip, driver }
function car(g, x, y, L, o = {}) {
  const r = L * .075, wx = L * .3, by = (o.sink || 0) * L * .028, col = o.col || C.coral, colD = o.colD || C.coralD;
  g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1);
  g.save(); g.translate(0, by); if (o.pitch) g.rotate(o.pitch);
  const cab = polyP([[-.31 * L, -.2 * L], [-.2 * L, -.33 * L], [.07 * L, -.33 * L], [.22 * L, -.2 * L]]);
  shade(g, cab, col, colD, L * .01, L * .012);
  const win = polyP([[-.27 * L, -.215 * L], [-.185 * L, -.305 * L], [.06 * L, -.305 * L], [.175 * L, -.215 * L]]);
  fillP(g, win, C.n3);
  if (o.driver) { g.save(); g.clip(win); const s = (.38 * L) / 180; G.person(g, .03 * L, -.265 * L + 169 * s, .38 * L, 'sit', { top: C.blue, hair: C.hair, mood: o.driver }); g.restore(); }
  fillP(g, rrectP(-.075 * L, -.31 * L, .028 * L, .1 * L, 2), col);
  const body = rrectP(-.5 * L, -.215 * L, L, .155 * L, .05 * L);
  shade(g, body, col, colD, L * .01, L * .018);
  g.save(); g.clip(body); for (const k of [-1, 1]) fillP(g, circleP(k * wx, -r - by, r * 1.25), C.night); g.restore();
  line(g, [[-.075 * L, -.2 * L], [-.075 * L, -.085 * L]], colD, Math.max(1.2, L * .008));
  fillP(g, rrectP(.465 * L, -.19 * L, .03 * L, .035 * L, L * .01), C.cream);
  const bl = o.brake || 0;
  if (bl > 0) { fillP(g, circleP(-.49 * L, -.17 * L, .085 * L * bl), '#FFC4BB'); fillP(g, circleP(-.49 * L, -.17 * L, .055 * L * bl), '#FF968B'); }
  fillP(g, rrectP(-.505 * L, -.195 * L, .03 * L, .045 * L, L * .01), bl > .5 ? C.red : C.redD);
  g.restore();
  for (const k of [-1, 1]) wheel(g, k * wx, 0, r, o.rot || 0, o.sq || 0);
  g.restore();
}
// ── 시내버스(옆모습, 오른쪽을 본다): (x, y) 바닥 가운데, ang 기울기(라디안)
function bus(g, x, y, L, ang, rot) {
  const r = L * .045;
  g.save(); g.translate(x, y); g.rotate(ang);
  const body = rrectP(-.5 * L, -.285 * L, L, .235 * L, .035 * L);
  shade(g, body, C.mint, C.mintD, L * .006, L * .01);
  g.save(); g.clip(body); for (const k of [-.33, .3]) fillP(g, circleP(k * L, -r, r * 1.3), C.night); g.restore();
  fillP(g, rrectP(-.5 * L, -.125 * L, L, .02 * L, 0), C.cream);
  for (let i = 0; i < 7; i++) {
    const wx0 = -.45 * L + i * .1 * L; fillP(g, rrectP(wx0, -.262 * L, .085 * L, .09 * L, .012 * L), C.n3);
    if (i % 3 !== 1) { const hx = wx0 + .045 * L, hy = -.19 * L; fillP(g, circleP(hx, hy, .02 * L), C.skin); fillP(g, ellipseP(hx - .002 * L, hy - .011 * L, .021 * L, .012 * L, 0), C.hair); }
  }
  fillP(g, rrectP(.27 * L, -.262 * L, .1 * L, .21 * L, .01 * L), C.n3); line(g, [[.32 * L, -.26 * L], [.32 * L, -.055 * L]], C.mintD, L * .006);
  fillP(g, rrectP(.42 * L, -.265 * L, .065 * L, .15 * L, .015 * L), C.n3);
  fillP(g, rrectP(-.42 * L, -.282 * L, .16 * L, .018 * L, .008 * L), C.cream);
  fillP(g, rrectP(.475 * L, -.09 * L, .022 * L, .03 * L, 3), C.cream);
  for (const k of [-.33, .3]) wheel(g, k * L, 0, r, rot);
  g.restore();
}
// ── 여객기(옆모습, 오른쪽을 본다): (x, y) 동체 가운데, s = 1 이면 길이 140(70 m), pitch + 면 기수가 든다
const WING = '#3A4290', WINGD = '#2E3470';
const planePt = (P, lx, ly) => { const c = Math.cos(-P.pitch), s = Math.sin(-P.pitch); return [P.x + lx * c - ly * s, P.y + lx * s + ly * c]; };
function plane(g, x, y, s, pitch, o = {}) {
  g.save(); g.translate(x, y); g.rotate(-pitch); g.scale(s, s);
  fillP(g, polyP([[10, -1], [-6, -1], [-30, -9], [-22, -9]]), WINGD);
  fillP(g, polyP([[-56, -2], [-70, -6], [-73, -6], [-66, -2]]), WINGD);
  const gr = o.gear ?? 0;
  if (gr > 0) for (const gx of [40, -8]) { line(g, [[gx, 4], [gx, 6 + 8 * gr]], C.rockD, 2); fillP(g, circleP(gx, 6 + 8 * gr + 2.5 * gr - 2.5, 2.5 * gr), C.ink); }
  const F = new Path2D(); F.addPath(rrectP(-62, -6, 124, 12, 6)); F.addPath(ellipseP(60, .6, 11, 5.6, 0)); F.addPath(polyP([[-60, -6], [-74, -4.5], [-74, -2], [-60, 6]]));
  shade(g, F, C.cream, C.creamD, 0, 2.2);
  fillP(g, rrectP(-60, 1.6, 118, 1.6, .8), C.coral);
  for (let wx = -48; wx < 50; wx += 4.6) fillP(g, rrectP(wx, -2.8, 2, 2.4, 1), C.n3);
  fillP(g, polyP([[61, -3.6], [67, -3], [69.5, -.6], [62, -.6]]), C.n3);
  shade(g, polyP([[-48, -5], [-64, -28], [-73, -28], [-71, -5]]), WING, WINGD, 0, 1.5);
  shade(g, polyP([[18, 2], [-8, 2.5], [-40, 15], [-30, 16]]), WING, WINGD, 0, 1.2);
  shade(g, rrectP(-2, 6.5, 22, 8.5, 4.2), C.rock, C.rockD, 0, 1.4); fillP(g, rrectP(18, 6.5, 2.6, 8.5, 1.2), C.n3);
  shade(g, polyP([[-58, 0], [-74, -3], [-76, 0], [-64, 2]]), WING, WINGD, 0, 1);
  g.restore();
}
// ── 여객기 앞모습: 가운데 (cx, cy), 1 m = 24px. bend = 날개 끝이 위로 휜 높이(m)
const FS = 24, FHALF = 30 * FS;
const fWingY = (cy, x, bend) => cy + 1.1 * FS - Math.abs(x) * Math.tan(5 * Math.PI / 180) - bend * FS * Math.pow(Math.abs(x) / FHALF, 2);
function planeFront(g, cx, cy, bend) {
  fillP(g, rrectP(cx - 10 * FS, cy - 1.5 * FS, 20 * FS, .45 * FS, .2 * FS), WINGD);
  shade(g, polyP([[cx - .5 * FS, cy - 2 * FS], [cx - .22 * FS, cy - 11 * FS], [cx + .22 * FS, cy - 11 * FS], [cx + .5 * FS, cy - 2 * FS]]), WING, WINGD, .12 * FS, 0);
  for (const k of [-1, 1]) {
    const top = [], bot = [];
    for (let i = 0; i <= 18; i++) { const x = (i / 18) * FHALF, th = lerp(1.05, .3, i / 18) * FS, y = fWingY(cy, x, bend); top.push([cx + k * x, y - th / 2]); bot.push([cx + k * x, y + th / 2]); }
    shade(g, polyP([...top, ...bot.reverse()]), WING, WINGD, 0, .22 * FS);
    const tx = cx + k * FHALF, ty = fWingY(cy, FHALF, bend);
    shade(g, polyP([[tx - k * .2 * FS, ty + .1 * FS], [tx + k * .3 * FS, ty - 2.3 * FS], [tx + k * .7 * FS, ty - 2.3 * FS], [tx + k * .35 * FS, ty + .1 * FS]]), WING, WINGD, 0, .1 * FS);
    const ex = cx + k * 10 * FS, wy = fWingY(cy, 10 * FS, bend), ey = wy + 1.9 * FS;
    fillP(g, rrectP(ex - .3 * FS, wy, .6 * FS, .8 * FS, 3), WINGD);
    shade(g, circleP(ex, ey, 1.6 * FS), C.rock, C.rockD, .14 * FS, .16 * FS);
    fillP(g, circleP(ex, ey, 1.22 * FS), C.n3); fillP(g, circleP(ex, ey, .42 * FS), C.rockD);
  }
  shade(g, circleP(cx, cy, 3 * FS), C.cream, C.creamD, .35 * FS, .45 * FS);
  fillP(g, circleP(cx, cy + .35 * FS, 1.25 * FS), C.creamD);
  for (const k of [-1, 1]) fillP(g, polyP([[cx + k * 2 * FS, cy - 1.15 * FS], [cx + k * .18 * FS, cy - 1.62 * FS], [cx + k * .18 * FS, cy - .95 * FS], [cx + k * 1.9 * FS, cy - .55 * FS]]), C.n3);
  fillP(g, rrectP(cx - 3 * FS, cy + .75 * FS, 6 * FS, .22 * FS, 2), C.coral);
}

// ── 서울 도로(옆모습). zoom 1 에서 1 m = 40px, 차 길이 4.5 m = 180px
const PXM = 40, CL = 4.5 * PXM, CR = CL * .075;
const Y_FS = 700, Y_FL = 792, Y_CD = 803, Y_NL = 892, Y_CB = 900;
function streetSky(D, t) {
  D.layer(.12, () => G.sky(D.g, 'day', { horizon: 700, x0: -6000, x1: 9000 }));
  D.layer(.22, () => G.skyClouds(D.g, 5, 10, { drift: t * 10, y0: 30, h: 300, x0: -3000, w: 9000 }));
  D.layer(.4, () => G.seoul(D.g, { y: 700, bridge: false, x0: -3500, x1: 6500, seed: 23 }));
}
function streetRoad(D, g) {
  const [x0, x1] = visX(D), w = x1 - x0;
  fillP(g, rrectP(x0, Y_FS, w, 22, 0), C.rock); fillP(g, rrectP(x0, Y_FS, w, 5, 0), C.cream);
  for (let x = Math.floor(x0 / 520) * 520; x < x1; x += 520) { line(g, [[x + 300, Y_FS + 4], [x + 300, Y_FS - 250]], C.rockD, 7); line(g, [[x + 300, Y_FS - 250], [x + 336, Y_FS - 256]], C.rockD, 7); fillP(g, rrectP(x + 326, Y_FS - 263, 36, 12, 6), C.cream); }
  for (let x = Math.floor(x0 / 260) * 260; x < x1; x += 260) G.tree(g, x + 60, Y_FS + 6, 150);
  fillP(g, rrectP(x0, Y_FS + 20, w, Y_CB - Y_FS - 20, 0), C.n3);
  for (let x = Math.floor(x0 / 240) * 240; x < x1; x += 240) fillP(g, rrectP(x, Y_CD - 3, 120, 6, 3), C.cream);
  fillP(g, rrectP(x0, Y_CB, w, 14, 0), C.rock); fillP(g, rrectP(x0, Y_CB + 14, w, 900, 0), C.rockD);
  for (let x = Math.floor(x0 / 90) * 90; x < x1; x += 90) fillP(g, rrectP(x, Y_CB + 14, 4, 900, 0), C.rock);
}
const NEAR = [{ x0: 0, col: C.coral, colD: C.coralD }, { x0: 1000, col: C.mint, colD: C.mintD }, { x0: 2150, col: C.sand, colD: C.sandD }];
const FAR = [{ x0: 400, col: C.blue, colD: C.blueD }, { x0: 1750, col: C.lilac, colD: C.lilacD }];
const WALKERS = [{ x0: 200, v: 16, top: C.coral, mood: 'worry' }, { x0: 1250, v: -14, top: C.sand, low: '#2E3470', hair: '#5A3A6E', long: true, mood: 'worry' }];

// ── 1G·2G 두 길(옆모습, 같은 비율). 위 1G, 아래 2G
const TL1 = 520, TL2 = 830, V0 = 13.9 * PXM, AC1 = .7 * 9.8 * PXM, AC2 = 2 * AC1;   // 시속 50 km, 마찰계수 0.7
const D1 = V0 * V0 / (2 * AC1), D2 = V0 * V0 / (2 * AC2);   // 서는 거리 약 14 m · 7 m
const CAR1 = { col: C.mist, colD: '#7C82C2' }, CAR2 = { col: C.coral, colD: C.coralD, sink: 1, sq: 1 };
function twoLanes(D, t) {
  D.layer(.12, () => G.sky(D.g, 'day', { horizon: 520, x0: -6000, x1: 12000 }));
  D.layer(.22, () => G.skyClouds(D.g, 8, 10, { drift: t * 10, y0: -120, h: 260, x0: -3000, w: 9000 }));
  D.layer(.35, () => G.seoul(D.g, { y: 470, bridge: false, x0: -5000, x1: 9000, seed: 31 }));
  D.layer(1, () => {
    const g = D.g, [x0, x1] = visX(D), w = x1 - x0;
    fillP(g, rrectP(x0, TL1 + 40, w, TL2 - TL1, 0), C.mintD); fillP(g, rrectP(x0, TL1 + 40, w, 8, 0), C.mint);
    for (let x = Math.floor(x0 / 300) * 300; x < x1; x += 300) G.tree(g, x + 120, TL2 - 64, 140);
    fillP(g, rrectP(x0, TL2 + 40, w, 900, 0), C.rockD);
    for (const Y of [TL1, TL2]) {
      fillP(g, rrectP(x0, Y - 2, w, 40, 0), C.n3); fillP(g, rrectP(x0, Y + 38, w, 10, 0), C.rock);
      for (let x = Math.floor(x0 / 240) * 240; x < x1; x += 240) fillP(g, rrectP(x, Y + 16, 110, 5, 2.5), C.cream);
    }
  });
}
function laneTags(D, k = 1) {
  if (k <= 0) return;
  D.screen((g) => {
    const y1 = D.at([0, TL1 - 34])[1], y2 = D.at([0, TL2 - 34])[1];
    K_note('tag', '1G', tagPlate(g, 140, y1, '1G')); K_note('tag', '2G', tagPlate(g, 140, y2, '2G'));
  });
}
let K_note = () => {};

// ── 오르막 길(옆모습). 1 m = 36px, 기울기 8°(약 14%), 버스 12 m
const PXH = 36, BL = 12 * PXH, TH = Math.tan(8 * Math.PI / 180), BANG = -Math.atan(TH);
const yS = (x) => 760 - TH * (x - 960);
const HOUSE = [[C.cream, C.creamD], [C.sand, C.sandD], [C.lilac, C.lilacD], [C.rock, C.rockD]];
function hillWorld(D, t) {
  D.layer(.12, () => G.sky(D.g, 'day', { horizon: 760, x0: -6000, x1: 9000, y0: -6000 }));
  D.layer(.22, () => G.skyClouds(D.g, 12, 12, { drift: t * 10, y0: -500, h: 700, x0: -3000, w: 8000 }));
  D.layer(.35, () => G.seoul(D.g, { y: 720, bridge: false, x0: -3500, x1: 6000, seed: 41 }));
  D.layer(1, () => {
    const g = D.g, [x0, x1] = visX(D, 400);
    for (let k = Math.floor(x0 / 230); k * 230 < x1; k++) {
      const x = k * 230, hh = 150 + hash(k * 2.3 + .5) * 170, w = 196, base = yS(x) + 12, [c1, c2] = HOUSE[((k % 4) + 4) % 4];
      shade(g, rrectP(x, base - hh, w, hh + 60, 4), c1, c2, 10, 0);
      fillP(g, rrectP(x - 8, base - hh - 12, w + 16, 16, 4), c2);
      for (let wy = base - hh + 26; wy < base - 60; wy += 50) for (let wx = x + 22; wx < x + w - 30; wx += 54) fillP(g, rrectP(wx, wy, 26, 30, 4), C.n3);
    }
    fillP(g, polyP([[x0, yS(x0)], [x1, yS(x1)], [x1, yS(x1) + 4000], [x0, yS(x0) + 4000]]), C.mintD);
    fillP(g, polyP([[x0, yS(x0) - 2], [x1, yS(x1) - 2], [x1, yS(x1) + 44], [x0, yS(x0) + 44]]), C.n3);
    line(g, [[x0, yS(x0) + 50], [x1, yS(x1) + 50]], C.mint, 10);
    for (let x = Math.floor(x0 / 200) * 200; x < x1; x += 200) line(g, [[x, yS(x) + 22], [x + 100, yS(x + 100) + 22]], C.cream, 5);
  });
}

// ── 인천공항과 하늘. zoom 1 에서 1px = 0.5 m, 여객기 길이 70 m = 140px
const AG = 900, AV = 150, RW0 = -4200, RW1 = 3400;
function airport(D, t) {
  const g = D.g;
  D.layer(.1, () => G.sky(g, 'day', { horizon: 900, x0: -9000, x1: 14000, y0: -9000 }));
  D.layer(.22, (L) => {
    const x0 = L.C[0] - 960 / L.z - 800, x1 = L.C[0] + 960 / L.z + 800;
    fillP(g, rrectP(x0, 800, x1 - x0, 3000, 0), C.blue);
    for (let k = Math.floor(x0 / 900); k * 900 < x1; k++) { const x = k * 900 + hash(k * 1.7) * 400, w = 120 + hash(k * 3.3 + 1) * 220; fillP(g, ellipseP(x, 806, w, 26 + w * .12, 0), C.mintD); fillP(g, ellipseP(x - w * .1, 804, w * .8, 20 + w * .1, 0), C.mint); fillP(g, rrectP(x - w - 10, 806, 2 * w + 20, 40, 0), C.blue); }
    for (let k = Math.floor(x0 / 260); k * 260 < x1; k++) fillP(g, rrectP(k * 260 + hash(k) * 120, 830 + hash(k * 5.1) * 60, 60 + hash(k * 2.2) * 60, 4, 2), C.day3);
  });
  D.layer(.3, (L) => {
    const x0 = L.C[0] - 960 / L.z - 500, x1 = L.C[0] + 960 / L.z + 500;
    for (let k = Math.floor(x0 / 520); k * 520 < x1; k++) {
      const x = k * 520 + hash(k * 3.1) * 260, y = 120 + hash(k * 7.7 + 1) * 480, w = 140 + hash(k * 1.3 + 5) * 220, h = 40 + hash(k * 3.1) * 26;
      shade(g, rrectP(x, y, w, h, h / 2), C.cream, C.creamD, 0, -6); shade(g, rrectP(x + w * .2, y - h * .5, w * .45, h, h / 2), C.cream, C.creamD, 0, -6);
    }
  });
  D.layer(1, () => {
    const [x0, x1] = visX(D, 200), w = x1 - x0;
    // 관제탑과 터미널(활주로 뒤)
    shade(g, rrectP(880, AG - 180, 22, 180, 4), C.cream, C.creamD, 5, 0);
    fillP(g, polyP([[862, AG - 182], [920, AG - 182], [930, AG - 206], [852, AG - 206]]), C.n3); fillP(g, rrectP(850, AG - 214, 82, 10, 4), C.creamD); line(g, [[891, AG - 214], [891, AG - 236]], C.rockD, 3);
    shade(g, rrectP(1300, AG - 46, 1400, 50, 8), C.cream, C.creamD, 0, 6); fillP(g, rrectP(1310, AG - 34, 1380, 12, 4), C.n3);
    for (let x = 1300; x < 2700; x += 140) fillP(g, ellipseP(x + 70, AG - 46, 74, 16, 0), C.creamD);
    fillP(g, rrectP(x0, AG, w, 4000, 0), C.mintD); fillP(g, rrectP(x0, AG, w, 8, 0), C.mint);
    const r0 = Math.max(x0, RW0), r1 = Math.min(x1, RW1);
    if (r1 > r0) { fillP(g, rrectP(r0, AG - 3, r1 - r0, 16, 0), C.n3); for (let x = Math.floor(r0 / 60) * 60; x < r1; x += 60) fillP(g, rrectP(x, AG + 3, 30, 3, 1.5), C.cream); for (let x = Math.floor(r0 / 120) * 120; x < r1; x += 120) fillP(g, circleP(x, AG - 5, 2.4), C.cream); }
  });
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, myth, big, overlay } = K;
  K_note = K.note;

  // 막 카드: 앞 막 끝 무렵에 덮고 "일 분 뒤" 동안 보인다
  chapter(E('l29') - 2.0, S('l30') + 2.6, '3막', 'T+1분', '도로와 하늘');
  clock(S('l30'), 'T+1분');

  const a1 = S('l30') - .4, a2 = S('l31') - .3, a3 = S('l32') - .3, a4 = E('l32') - .8, a5 = S('l34') - .2, a6 = S('l35') - .3, a7 = S('l36') - .3;
  const a8 = E('l36') - 1.0, a9 = S('l38') - .3, a10 = S('l39') - .3, a11 = S('l40') - .3, a12 = S('l41') - .3, a13 = S('l42') - .3, a14 = S('l43') - .3, a15 = S('l45') - .3;
  const aEnd = S('l46') - .4;

  // 1) 서울 도로: 차들이 달린다. 왼쪽 위 루페가 렌즈를 내밀어 도로를 본다
  const d1 = a2 - a1, tZ1 = Math.max(wd('l30', '들어'), S('l30') + 2.9) - a1, LP1 = [330, 250];
  const LK1 = { look: [[0, [.5, .5]], [tZ1 - .4, [.7, .6]]], zoom: [[tZ1, 0], [tZ1 + .4, 1]], smile: [[tZ1 + .6, 0], [tZ1 + 1, .3]] };
  add(a1, {
    bg: 'day', light: true,
    cam: { at: [[0, [960, 560]], [d1, [1060, 565]]], zoom: [[0, .95], [d1, 1]] }, fov: [[0, 1920 / PXM / .95], [d1, 1920 / PXM]],
    draw(D, u, t) {
      streetSky(D, t);
      D.layer(1, () => {
        const g = D.g; streetRoad(D, g); const cx = D.cam.at[0];
        for (const p of WALKERS) G.person(g, p.x0 + p.v * u, Y_FS + 16, 68, 'walk', { ...p, flip: p.v < 0, phase: t * .7 });
        for (const c of FAR) { const x = wrap(c.x0 - 300 * t, cx - 1700, 3500); car(g, x, Y_FL, CL * .9, { ...c, flip: true, rot: -x / (CR * .9) }); }
        for (const c of NEAR) { const x = wrap(c.x0 + 333 * t, cx - 1700, 3500); car(g, x, Y_NL, CL, { ...c, rot: x / CR }); }
      });
    },
    lupe: { at: [[0, LP1], [d1, [LP1[0] + 6, LP1[1] + 4]]], size: 200, keys: LK1 },
  });
  ev(a1 + tZ1, 'servo');
  const lens1 = lensAt([LP1[0] + 6, LP1[1] + 4], 200, LK1, d1, a2);

  // 2) 렌즈 속: 달리는 차 한 대. 타이어가 눌리고, 차체가 푹 가라앉는다. 운전자가 놀란다
  const d2 = a3 - a2, tW = wd('l31', '바퀴가'), tSink = wd('l31', '푹') - .05;
  const hx2 = (t) => 333 * (t - a2);
  add(a2, {
    bg: 'day', light: true,
    cam: camKeys((u) => ({ at: [hx2(a2 + u) + 20, 858], zoom: 4.9 * Math.pow(1.03, u / d2) }), d2),
    fov: [[0, 1920 / PXM / 4.9], [d2, 1920 / PXM / 4.9 / 1.03]],
    draw(D, u, t) {
      streetSky(D, t);
      D.layer(1, () => {
        const g = D.g; streetRoad(D, g); const x = hx2(t);
        const sk = clamp(spr(t, tSink, 13, 5), 0, 1.3), sq = eo(seg(t, tW, tW + .5)), jy = t > tSink ? 1.2 * wob(t, tSink, 30, 6) : 0;
        g.save(); g.translate(0, jy); car(g, x, Y_NL, CL, { col: C.coral, colD: C.coralD, sink: sk, sq, rot: x / CR, driver: t > tSink + .15 ? 'wow' : 'calm' }); g.restore();
      });
    },
  }, { type: 'lens', at: lens1, d: 1.2 });
  ev(tSink, 'rumble', { d: .8 });

  // 3) 빨간불 앞: 차가 브레이크를 밟는다(브레이크 등). 건너편의 사람이 놀란다. 흔한 오해가 선다
  const d3 = a4 - a3, XL = 2000, tB = wd('l32', '밟으면') + .2, Tb = V0 / AC2, xStop = XL - 200, xB = xStop - V0 * Tb / 2;
  const x3 = (t) => { const τ = t - tB; return τ < 0 ? xB + V0 * τ : τ < Tb ? xB + V0 * τ - .5 * AC2 * τ * τ : xStop; };
  const cx3 = track([[0, x3(a3) + 320], [tB - a3, x3(tB) + 300], [tB - a3 + 1.9, XL - 306], [d3, XL - 290]]);
  add(a3, {
    bg: 'day', light: true,
    cam: camKeys((u) => ({ at: [cx3(u), 760], zoom: 1.55 + .07 * u / d3 }), d3), fov: [[0, 1920 / PXM / 1.55], [d3, 1920 / PXM / 1.62]],
    draw(D, u, t) {
      streetSky(D, t);
      D.layer(1, () => {
        const g = D.g; streetRoad(D, g);
        // 횡단보도·정지선·신호등
        for (let x = XL - 80; x < XL + 200; x += 44) fillP(g, rrectP(x, Y_FS + 24, 24, Y_CB - Y_FS - 28, 3), C.cream);
        fillP(g, rrectP(XL - 112, Y_CD + 8, 9, Y_CB - Y_CD - 12, 3), C.cream);
        line(g, [[XL + 250, Y_FS + 8], [XL + 250, Y_FS - 150]], C.rockD, 10);
        shade(g, rrectP(XL + 232, Y_FS - 236, 36, 104, 12), C.n2, C.night, 3, 3);
        fillP(g, circleP(XL + 250, Y_FS - 210, 20), '#FFC4BB'); fillP(g, circleP(XL + 250, Y_FS - 210, 14), '#FF968B'); fillP(g, circleP(XL + 250, Y_FS - 210, 10), C.red);
        fillP(g, circleP(XL + 250, Y_FS - 184, 9), C.n3); fillP(g, circleP(XL + 250, Y_FS - 158, 9), C.n3);
        const look = t > tB + .3;
        G.person(g, XL + 330, Y_FS + 16, 68, look ? 'point' : 'stand', { top: C.lilac, low: '#2E3470', hair: C.hair, flip: true, mood: look ? 'wow' : 'worry' });
        G.person(g, XL + 400 - 10 * u, Y_FS + 16, 50, 'walk', { body: 'child', top: C.mint, low: C.blueD, flip: true, phase: t * .8, mood: 'worry' });
        const cx = D.cam.at[0];
        for (const c of FAR) { const x = wrap(c.x0 - 300 * t, cx - 1400, 2800); car(g, x, Y_FL, CL * .9, { ...c, flip: true, rot: -x / (CR * .9) }); }
        const x = x3(t), br = t > tB ? 1 : 0, τ = t - tB;
        const pitch = τ > 0 && τ < Tb ? .03 * eo(τ / .2) : τ >= Tb ? .03 * Math.exp(-(τ - Tb) * 6) * Math.cos((τ - Tb) * 14) : 0;
        car(g, x, Y_NL, CL, { col: C.coral, colD: C.coralD, sink: 1, sq: 1, rot: x / CR, brake: br, pitch, driver: t > tB ? 'worry' : 'calm' });
      });
    },
  });
  ev(tB, 'click');
  // 흔한 오해: "무거우면 더 늦게 선다?" → "반대일 수" 에서 줄이 그어진다. 밝은 하늘에서도 읽히게 밤색 판을 깐다
  const MY = { t0: wd('l32', '차가') - .2, t1: E('l33') + .05, text: '무거우면 더 늦게 선다?' };
  myth(MY.t0, MY.t1, MY.text, wd('l33', '반대일') + .05);
  overlay((g, t) => {
    const a = env(t, MY.t0, MY.t1, .4, .3); if (a <= 0) return;
    g.font = `700 52px ${FONT.ko}`; const w = (g.measureText(MY.text).width + 80) * eo(a * 1.6);
    fillP(g, rrectP(960 - w / 2, 72, w, 166, 24), C.night);
  });

  // 4) 같은 비율의 두 길: 위 1G, 아래 2G. 둘 다 시속 50 km 로 달린다(카메라가 따라간다). 루페가 고개를 갸웃 → 아래 차 뒷바퀴에 링
  const d4 = a5 - a4, x4 = (t) => V0 * (t - a4);
  const cam4 = (u) => ({ at: [x4(a4 + u) + 60, 640], zoom: 1 + .03 * u / d4 });
  const tR4 = d4 - 1.25, tire4 = (t) => [x4(t) - .3 * CL, TL2 - CR];
  const tStrike = wd('l33', '반대일') - a4;
  const LK4 = { look: [[0, [-.8, .3]], [tStrike, [-.7, .6]]], tilt: [[tStrike - .2, 0], [tStrike + .2, -12], [tStrike + 1.2, -8], [tStrike + 1.6, 0]], wide: [[tStrike, 0], [tStrike + .3, .4]] };
  add(a4, {
    bg: 'day', light: true, cam: camKeys(cam4, d4), fov: [[0, 1920 / PXM], [d4, 1920 / PXM / 1.03]],
    draw(D, u, t) {
      twoLanes(D, t);
      D.layer(1, () => { const g = D.g, x = x4(t); car(g, x, TL1, CL, { ...CAR1, rot: x / CR }); car(g, x, TL2, CL, { ...CAR2, rot: x / CR }); });
      laneTags(D);
      if (u > tR4 - .1) D.ring(tire4(t), 1, 30, { t0: tR4 });
    },
    lupe: { at: [[0, [1720, 610]], [d4, [1712, 606]]], size: 180, keys: LK4 },
  });
  ev(a4 + tR4 + .05, 'lock');
  const at5 = scr(cam4(d4), tire4(a5));

  // 5) 링 속 타이어: 땅을 누르는 힘이 2배 → 붙잡는 힘(마찰)도 2배. 1G 길이는 연보라 막대로 남긴다
  const d5 = a6 - a5, PX5 = 1920 / 4.5, GY5 = 700, L5 = 4.5 * PX5, CX5 = 900 + .3 * L5;
  const tPush = wd('l34', '누르는') - a5, tPush2 = wd('l34', '두') - a5, tGrip = wd('l34', '붙잡는') - a5, tGrip2 = wd('l34', '마찰도') - a5;
  add(a5, {
    bg: 'day', light: true,
    cam: { at: [[0, [960, 560]], [d5, [930, 600]]], zoom: [[0, 1], [d5, 1.06]] }, fov: [[0, 4.5], [d5, 4.5 / 1.06]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.3, () => G.skyClouds(g, 21, 6, { drift: -t * 60, y0: 20, h: 200, x0: -1200, w: 4400 }));
      D.layer(1, () => {
        fillP(g, rrectP(-600, GY5, 3200, 900, 0), C.n3); fillP(g, rrectP(-600, GY5, 3200, 10, 0), C.rockD);
        const sh = -(t * 260) % 140;
        for (let x = -600 + sh; x < 2600; x += 140) { fillP(g, circleP(x, GY5 + 60, 5), C.n2); fillP(g, circleP(x + 70, GY5 + 130, 4), C.n2); fillP(g, circleP(x + 30, GY5 + 220, 6), C.n2); }
        car(g, CX5, GY5, L5, { col: C.coral, colD: C.coralD, sink: 1, sq: 1, rot: t * 260 / (L5 * .075) });
      });
      D.screen((s) => {
        const C0 = D.at([900, GY5]), k1 = eo(seg(u, tPush, tPush + .5)), k2 = eo(seg(u, tPush2, tPush2 + .6)), g1 = eo(seg(u, tGrip, tGrip + .5)), g2 = eo(seg(u, tGrip2, tGrip2 + .6));
        const z = D.cam.zoom, P1 = 120 * z, G1 = 165 * z;
        if (k1 > 0) {
          if (k2 > 0) arrow(s, [C0[0] + 70 * z, C0[1] + 14], [C0[0] + 70 * z, C0[1] + 14 + P1 * k1], 14, C.mist, '#7C82C2');
          arrow(s, [C0[0] + 30 * z, C0[1] + 14], [C0[0] + 30 * z, C0[1] + 14 + P1 * k1 * (1 + k2)], 30, C.lilac, C.lilacD);
        }
        if (g1 > 0) {
          if (g2 > 0) arrow(s, [C0[0] - 20 * z, C0[1] + 96 * z], [C0[0] - 20 * z - G1 * g1, C0[1] + 96 * z], 14, C.mist, '#7C82C2');
          arrow(s, [C0[0] - 20 * z, C0[1] + 40 * z], [C0[0] - 20 * z - G1 * g1 * (1 + g2), C0[1] + 40 * z], 30, C.sun, C.sunD);
        }
      });
      if (u > tGrip2 - .25) D.label([900 - 20 - 330, GY5 + 40], 1, 'FRICTION', '마찰 2배', { t0: tGrip2 - .2, dx: -30, dy: -150 });
    },
  }, { type: 'ring', at: at5, d: 1.2 });
  ev(a5 + tPush + .2, 'tick'); ev(a5 + tPush2 + .2, 'tick'); ev(a5 + tGrip + .2, 'tick'); ev(a5 + tGrip2 + .2, 'tick');

  // 6) 물러나며 두 길로: 같은 선에서 브레이크. 위(1G) 약 14 m, 아래(2G) 약 7 m 에서 선다
  const d6 = a7 - a6, tBr = 1.6, T1 = V0 / AC1, T2 = V0 / AC2;
  const xRun = (u, A, T) => { const τ = u - tBr; return -CL / 2 + (τ < 0 ? V0 * τ : τ < T ? V0 * τ - .5 * A * τ * τ : V0 * T / 2); };
  const xTop = (u) => xRun(u, AC1, T1), xBot = (u) => xRun(u, AC2, T2), botF = xBot(99);
  const off6 = track([[0, 0], [1.3, 0], [tBr + 2.6, 480 - botF]]), z6 = track([[0, 0], [1.3, 0], [d6, Math.log(.94)]]);
  const cam6 = (u) => ({ at: [xBot(u) + off6(u), 640], zoom: Math.exp(z6(u)) });
  const at6 = scr(cam6(0), [xBot(0) - .3 * CL, TL2 - CR]);
  const tStop2 = tBr + T2;
  add(a6, {
    bg: 'day', light: true, cam: camKeys(cam6, d6), fov: fovKeys(d6, (u) => 1920 / PXM / cam6(u).zoom),
    draw(D, u, t) {
      twoLanes(D, t);
      D.layer(1, () => {
        const g = D.g;
        if (u > 1.1) line(g, [[0, TL1 - 110], [0, TL2 + 44]], C.cream, 5, [12, 12]);
        const xt = xTop(u), xb = xBot(u), br = u > tBr ? 1 : 0;
        car(g, xt, TL1, CL, { ...CAR1, rot: xt / CR, brake: br, pitch: u > tBr && u < tBr + T1 ? .025 : 0 });
        car(g, xb, TL2, CL, { ...CAR2, rot: xb / CR, brake: br, pitch: u > tBr && u < tBr + T2 ? .03 : 0 });
      });
      D.screen((g) => {
        const fT = clamp((xTop(u) + CL / 2) / D1), fB = clamp((xBot(u) + CL / 2) / D2), kk = (f) => 1 - Math.cbrt(1 - f);
        if (u > tBr) { SC.tape(g, D.at([0, TL1 + 18]), D.at([D1, TL1 + 18]), kk(fT), { ticks: 14 }); SC.tape(g, D.at([0, TL2 + 18]), D.at([D2, TL2 + 18]), kk(fB), { ticks: 7 }); }
      });
      laneTags(D);
    },
    lupe: { at: [[0, [1720, 610]], [d6, [1716, 604]]], size: 180, keys: { look: [[0, [-.6, .5]], [tStop2, [-.8, .6]], [tBr + T1, [-.9, -.2]]], wide: [[tStop2 - .1, 0], [tStop2 + .3, .4], [d6 - .6, .2]], blink: [tBr + T1 + .6] } },
  }, { type: 'out', at: at6, d: 1.2 });
  ev(a6 + tStop2, 'hit', { kind: 'glock' });
  big(wd('l35', '서는') - .1, a7 - .05, '1/2', '', { x: 960, y: 300, tag: '계산상 서는 거리' });

  // 7) 오르막의 버스: 엔진은 그대로인데 끌어올릴 무게가 2배. 느려지다 언덕에서 멈춘다. 사람은 비탈을 힘겹게 오른다
  const tStall = wd('l36', '멈출') - .2, Tst = Math.max(1, tStall - a7), BV = 70, BX0 = 560;
  const bx = (t) => { const τ = t - a7; if (τ < Tst) return BX0 + BV * (τ - τ * τ / (2 * Tst)); return BX0 + BV * Tst / 2 - 7 * eio(seg(τ, Tst + .2, Tst + 1)); };
  const bxF = bx(a9), zH = (t) => 1.1 + .03 * seg(t, a7, a8);
  const follow = (t) => [bx(t) + 60, yS(bx(t)) - 150], SKY8 = [bxF - 150, yS(bxF) - 560];
  const camH = (t) => { const e = eio(seg(t, a8 + .1, a9 - .4)), f = follow(t); return { at: [lerp(f[0], SKY8[0], e), lerp(f[1], SKY8[1], e)], zoom: Math.exp(lerp(Math.log(zH(t)), Math.log(.58), e)) }; };
  const hillDraw = (D, u, t) => {
    hillWorld(D, t);
    D.layer(1, () => {
      const g = D.g, x = bx(t), y = yS(x), moving = t < tStall + .6;
      const px = 1180 + 14 * (t - a7); G.person(g, px, yS(px) + 4, 64, 'walk', { top: C.coral, low: '#2E3470', hair: C.hair, phase: t * .55, mood: 'worry' });
      for (let i = 0; i < 6; i++) {
        const age = ((t * 1.1 + i / 6) % 1 + 1) % 1, k = moving ? 1 : Math.max(0, 1 - (t - tStall - .6) * 1.5); if (k <= 0) break;
        const ex = x - .5 * BL * Math.cos(BANG) - 12 - age * 70, ey = y + .5 * BL * Math.sin(-BANG) - 14 - age * 46;
        shade(g, circleP(ex, ey, (6 + 16 * age) * k), C.cream, C.creamD, 3, 3);
      }
      bus(g, x, y, BL, BANG, (x - BX0) / (BL * .045));
    });
  };
  const tUp = wd('l36', '오르막에서는', true) - a7;
  const d7 = a8 - a7;
  add(a7, {
    bg: 'day', light: true, cam: camKeys((u) => camH(a7 + u), d7), fov: fovKeys(d7, (u) => 1920 / PXH / camH(a7 + u).zoom, 4),
    draw(D, u, t) {
      hillDraw(D, u, t);
      const x = bx(t); D.label([x + .3 * BL, yS(x + .3 * BL) - .3 * BL], 1, 'UPHILL', '오르막 2배 힘', { t0: tUp, dx: 110, dy: -130 });
    },
  });
  ev(tStall, 'rumble', { d: 1.5 });

  // 8) 같은 언덕에서 하늘로: 카메라가 들리고 루페가 들어와 먼 하늘의 여객기를 본다 → 시선 점선 → 링
  const d8 = a9 - a8, tLk = clamp(wd('l37', '하늘에') - a8, 1.9, d8 - 1.1), tSg = tLk - .9;
  const pl8 = (u) => { u = Math.min(u, a9 - a8); return [470 + 12 * u, 330 - 7 * u]; };
  const LK8 = { look: [[0, [-.4, -.2]], [.9, [-.9, -.7]]], hop: [.75], wide: [[tLk, 0], [tLk + .3, .5]] };
  add(a8, {
    bg: 'day', light: true, cam: camKeys((u) => camH(a8 + u), d8), fov: fovKeys(d8, (u) => 1920 / PXH / camH(a8 + u).zoom, 6),
    draw(D, u, t) {
      hillDraw(D, u, t);
      const p = pl8(u);
      D.screen((g) => plane(g, p[0], p[1], .5, .12, { gear: 1 }));
      if (u > tSg) D.sight(D.lupeLens(), p, tSg, { dur: .7 });
      if (u > tLk - .1) D.ring(p, 0, 52, { t0: tLk });
    },
    lupe: { at: [[0, [2120, 540]], [.75, [1540, 520]], [d8, [1534, 516]]], size: 190, keys: LK8 },
  });
  ev(a8 + .75, 'pop'); ev(a8 + tSg, 'sight', { n: 12, dur: .7 }); ev(a8 + tLk + .05, 'lock');
  const at9 = pl8(d8);

  // ── 여객기의 길(전체 초). 이륙 → 오르기(초당 13 m) → l42 에서 기수를 내린다
  const tLift = a9 + 1.6, tNose = S('l42') + .3;
  const air = (t) => {
    const τ = t - tLift, n = Math.max(0, t - tNose);
    const x = AV * τ + 10 * n * n / (n + 2);
    let h = τ <= 0 ? 0 : 26 * (τ - 1 + Math.exp(-τ));
    if (n > 0) h -= 56 * (n - 1.2 * (1 - Math.exp(-n / 1.2)));
    const pitch = (8 * eio(seg(t, tLift - .8, tLift + .3)) - 11 * eio(seg(t, tNose, tNose + 1.6))) * Math.PI / 180;
    const gear = 1 - eio(seg(t, tLift + 2.4, tLift + 3.6));
    return { x, y: AG - 16.5 - h - (h < 1 ? 8 * Math.sin(Math.max(0, pitch)) : 0), h, pitch, gear };
  };
  const mkAirCam = (zK, dK) => { const zf = track(zK.map(([t, z]) => [t, Math.log(z)])), df = track(dK); return (t) => { const z = Math.exp(zf(t)), P = air(t); return { at: [P.x + df(t) / z, smin(P.y + 10, AG - 320 / z)], zoom: z }; }; };
  const airFov = (cam, t0) => (u) => 1920 / cam(t0 + u).zoom * .5;
  const drawPlane = (D, t) => { const P = air(t); D.layer(1, () => plane(D.g, P.x, P.y, 1, P.pitch, { gear: P.gear })); return P; };

  // 9) 링 속 인천공항: 활주로를 달리던 여객기가 기수를 들고 막 떠오른다(따라가며 물러나기 300 m → 1,200 m)
  const d9 = a10 - a9, cam9 = mkAirCam([[a9, 3.2], [a9 + 1.4, 3.0], [a10, .85]], [[a9, 120], [a10, 170]]);
  const tR9 = d9 - 1.1;
  add(a9, {
    bg: 'day', light: true, cam: camKeys((u) => cam9(a9 + u), d9), fov: fovKeys(d9, airFov(cam9, a9)),
    draw(D, u, t) {
      airport(D, t); const P = drawPlane(D, t);
      D.label(planePt(P, 30, -8), 1, 'ICN', '이륙 중인 여객기', { t0: 1.25, t1: d9 - .3, dx: 90, dy: -120 });
      if (u > tR9 - .1) D.ring([P.x, P.y], 1, 64, { t0: tR9 });
    },
  }, { type: 'ring', at: at9, d: 1.2 });
  ev(tLift - .6, 'whoosh', { d: 1.5 }); ev(a9 + tR9 + .05, 'lock');
  const at10 = scr(cam9(a10), [air(a10).x, air(a10).y]);

  // 10~13) 하나로 이어지는 카메라: 가까이(날개의 두 힘) → 물러나며 속도 화살 → 고작 수백 m → 기수를 내리는 길
  const camA = mkAirCam([[a10, 6], [a11, 5.4], [a11 + 3, 2.6], [a12, 2.5], [a12 + 3.2, .72], [a13, .66], [a14, .54]],
    [[a10, -150], [a11, -150], [a11 + 2.6, 340], [a12, 340], [a12 + 3, 160], [a13, 200], [a14, 380]]);

  // 10) 날개가 드는 힘(민트, 위)과 무게(산호, 아래). 무게 화살이 2배로 늘어난다
  const d10 = a11 - a10, tWt = wd('l39', '무게를') - .15;
  add(a10, {
    bg: 'day', light: true, cam: camKeys((u) => camA(a10 + u), d10), fov: fovKeys(d10, airFov(camA, a10)),
    draw(D, u, t) {
      airport(D, t); const P = drawPlane(D, t);
      D.screen((g) => {
        const k = eo(seg(u, 1.3, 1.8)), k2 = eo(seg(t, tWt, tWt + .7)), W = scr(D.cam, planePt(P, -10, -6)), M = scr(D.cam, planePt(P, -4, 8));
        if (k > 0) { arrow(g, [W[0], W[1] - 30], [W[0], W[1] - 30 - 150 * k], 34, C.mint, C.mintD); arrow(g, [M[0] + 40, M[1] + 30], [M[0] + 40, M[1] + 30 + 150 * k * (1 + k2)], 34, C.coral, C.coralD); }
        if (k2 > 0) arrow(g, [M[0] + 92, M[1] + 30], [M[0] + 92, M[1] + 30 + 150 * k], 14, C.mist, '#7C82C2');
      });
    },
  }, { type: 'ring', at: at10, d: 1.2 });
  ev(tWt + .3, 'hit', { kind: 'timp' });

  // 11) 물러나며 앞으로: 지금 속도(크림)와 필요한 속도(해 노랑, 1.4배)
  const d11 = a12 - a11, tNeed = wd('l40', '속도가', true) - .15;
  add(a11, {
    bg: 'day', light: true, cam: camKeys((u) => camA(a11 + u), d11), fov: fovKeys(d11, airFov(camA, a11)),
    draw(D, u, t) {
      airport(D, t); const P = drawPlane(D, t);
      D.screen((g) => {
        const N = scr(D.cam, planePt(P, 74, 0)), dv = [Math.cos(P.pitch), -Math.sin(P.pitch)], k = eo(seg(u, .8, 1.4)), kn = eo(seg(t, tNeed, tNeed + .7));
        const pt = (L) => [N[0] + dv[0] * L, N[1] + dv[1] * L];
        if (kn > 0) arrow(g, pt(30), pt(30 + 340 * (1 + .4 * kn)), 22, C.sun, C.sunD);
        if (k > 0) arrow(g, pt(30), pt(30 + 340 * k), 34, C.cream, C.creamD);
      });
    },
  });
  big(tNeed, E('l40') + .3, '1.4', '배', { x: 1420, y: 300, tag: '필요한 속도' });

  // 12) 땅에서 고작 수백 m: 줄자가 땅에서 비행기까지 풀린다. 루페가 왼쪽 위로 뛰어 들어와 크게 놀란다
  const d12 = a13 - a12, tTape = Math.max(2.4, wd('l41', '땅에서') - a12 - 1.0);
  const LP12 = [300, 290], LK12 = { look: [[0, [.5, .3]], [1.2, [.8, .5]], [tTape, [.7, .9]]], hop: [.6], wide: [[0, .2], [tTape + .3, 1]] };
  add(a12, {
    bg: 'day', light: true, cam: camKeys((u) => camA(a12 + u), d12), fov: fovKeys(d12, airFov(camA, a12)),
    draw(D, u, t) {
      airport(D, t); const P = drawPlane(D, t);
      const k = seg(u, tTape, tTape + 1.2);
      if (k > 0) D.screen((g) => { const B = scr(D.cam, [P.x, P.y + 10]), A = scr(D.cam, [P.x, AG]); SC.tape(g, A, B, k, { ticks: 6 }); });
      D.label([P.x, (P.y + AG) / 2], 1, 'ALTITUDE', '수백 m', { t0: tTape + .7, dx: 70, dy: 10 });
    },
    lupe: { at: [[0, [-200, 260]], [.6, LP12], [d12, [LP12[0] + 6, LP12[1] + 4]]], size: 190, keys: LK12 },
  });
  ev(a12 + .6, 'pop'); ev(a12 + .4, 'wind', { d: 3 }); ev(a12 + tTape + .3, 'tick');

  // 13) 기수를 내려 속도를 얻는다: 고도가 준다. 앞으로 그려진 길(점선)이 땅 쪽으로 휜다 → 루페가 날개를 보고 링
  const d13 = a14 - a13, tRing = d13 - 1.3, tSg13 = tRing - .9;
  const LK13 = { look: [[0, [.7, .9]], [tSg13, [.8, .4]]], wide: [[0, 1], [d13, .8]] };
  const wing13 = (t) => planePt(air(t), -12, 9);
  add(a13, {
    bg: 'day', light: true, cam: camKeys((u) => camA(a13 + u), d13), fov: fovKeys(d13, airFov(camA, a13)),
    draw(D, u, t) {
      airport(D, t); const P = drawPlane(D, t);
      const kp = eo(seg(t, tNose + .8, tNose + 2.4));
      if (kp > 0) D.screen((g) => {
        const N = scr(D.cam, planePt(P, 76, 0)), gy = scr(D.cam, [0, AG])[1], P2 = [N[0] + 980, gy - 70], P1 = [N[0] + 520, N[1] + 10], pts = [];
        for (let i = 0; i <= 40 * kp; i++) { const s = i / 40, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; pts.push([a * N[0] + b * P1[0] + c * P2[0], a * N[1] + b * P1[1] + c * P2[1]]); }
        line(g, pts, C.coral, 12, [1, 20]);
      });
      const w = D.at(wing13(t));
      if (u > tSg13) D.sight(D.lupeLens(), w, tSg13, { dur: .6 });
      if (u > tRing - .1) D.ring(wing13(t), 1, 40, { t0: tRing });
    },
    lupe: { at: [[0, [LP12[0] + 6, LP12[1] + 4]], [d13, [LP12[0] + 14, LP12[1] + 10]]], size: 190, keys: LK13 },
  });
  ev(tNose, 'whoosh', { d: 1 }); ev(a13 + tSg13, 'sight', { n: 12, dur: .6 }); ev(a13 + tRing + .05, 'lock');
  const at14 = scr(camA(a14), wing13(a14));

  // 14) 링 속 날개(앞모습): "부러질까?"에 날개 끝이 더 휘어 떨리고, 규정의 2.5G 에서 버틴다. 날개 끝으로 밀기
  const d14 = a15 - a14, tQ = wd('l43', '부러질까요') - a14;
  const bendF = (u) => 2.0 + 1.3 * eio(seg(u, tQ, tQ + .8)) + .35 * wob(u, tQ + .8, 13, 2.2) + .05 * Math.sin(u * 9);
  add(a14, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [d14, [1230, 500]]], zoom: [[0, 1], [d14, 1.3]] }, fov: [[0, 80], [d14, 80 / 1.3]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.15, () => { fillP(g, rrectP(-3000, 940, 8000, 3000, 0), C.mintD); fillP(g, rrectP(-3000, 940, 8000, 30, 0), C.blue); });
      D.layer(.35, () => G.skyClouds(g, 33, 9, { drift: -t * 90, y0: 60, h: 760, x0: -1000, w: 6000 }));
      D.layer(1, () => planeFront(g, 960, 560, bendF(u)));
    },
  }, { type: 'ring', at: at14, d: 1.2 });
  ev(a14 + tQ + .4, 'wind', { d: 2 });
  fact(S('l44') - .3, E('l44') + .45, '미국 연방항공규정 14 CFR 25.337');
  const tBig14 = wd('l44', '중력의', true) - .15;
  big(tBig14, E('l44') + .15, '2.5', 'G', { x: 1420, y: 300, tag: '여객기 설계 하중' });
  ev(tBig14 + .3, 'hit', { kind: 'glock' });

  // 15) 물러나 넓은 하늘(3 km): 날개는 버틴다. 높이 날던 비행기들이 짙은 아래 공기로 내려온다. 루페가 끄덕인다
  const d15 = aEnd - a15, OUR0 = [700, 300];
  const FLEET = [{ p0: OUR0, p1: [1000, 560], our: true }, { p0: [250, 200], p1: [510, 440] }, { p0: [1090, 150], p1: [1320, 400] }, { p0: [360, 430], p1: [600, 640] }];
  const tN = wd('l45', '버팁니다') - a15;
  add(a15, {
    bg: C.day3, light: true, cam: { at: [[0, [960, 540]], [d15, [960, 560]]], zoom: [[0, 1], [d15, .95]] }, fov: [[0, 3000], [d15, 3000 / .95]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => {
        fillP(g, rrectP(-1000, 360, 4000, 3000, 0), C.day2); fillP(g, rrectP(-1000, 620, 4000, 3000, 0), C.day);
        G.skyClouds(g, 44, 7, { drift: t * 8, y0: 680, h: 120, x0: -400, w: 2600 });
        fillP(g, rrectP(-1000, 930, 4000, 40, 0), C.blue); fillP(g, rrectP(-1000, 966, 4000, 3000, 0), C.mintD);
        for (let i = 0; i < 9; i++) fillP(g, ellipseP(-200 + i * 300 + hash(i) * 120, 968, 90 + hash(i * 3) * 80, 22, 0), C.mint);
        const k = eio(seg(u, 0, d15 + .8));
        for (const f of FLEET) {
          const p = [lerp(f.p0[0], f.p1[0], k), lerp(f.p0[1], f.p1[1], k)], pitch = -Math.atan2(f.p1[1] - f.p0[1], f.p1[0] - f.p0[0]) * .45;
          line(g, [f.p0, p], C.cream, 4, [10, 12]);
          plane(g, p[0], p[1], .32, pitch);
          if (f.our) ring(g, p[0], p[1], 44, C.sun, 4);
        }
      });
    },
    lupe: { at: [[0, [1660, 520]], [d15, [1654, 516]]], size: 200, keys: { look: [[0, [-.8, -.3]], [2, [-.7, .1]]], tilt: [[tN - .1, 0], [tN + .15, 9], [tN + .4, -2], [tN + .65, 8], [tN + .9, 0]], smile: [[tN + .9, 0], [tN + 1.3, .8]] } },
  }, { type: 'out', at: OUR0, d: 1.2 });
  ev(a15 + .4, 'wind', { d: 2 }); ev(a15 + tN + .15, 'pop');
}
