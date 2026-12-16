// 7막 「몇 시간 버틸까」(l98~l112, 실제 우주). 처음 질문의 답: 밤하늘에 세 칸(몸·집·먼저 무너진 것)이 선다 → 누우면 하루(창밖 낮밤, 달력 첫 칸)
// → 며칠은 기록 없음(달력의 물음표) → 금 간 우리 동이 뜨거운 하늘을 막는다 → 먼저 무너진 건 하늘·물·길(세 칸 전체, 셋째 칸에 빛)
// → 물러나 평소의 지구 → 구름을 지나 놀이기구 고리(4~5G, 하늘의 전투기에 링) → 전투기 선회(9G) → 루페와 초시계(잠깐은 알지만 계속은 모른다)
// → 같은 원: 초시계 → 지구, 물러나 목성(실제 비율) → 목성 구름 꼭대기 2.5배 넘게 → 렌즈 속 목성 구름(땅이 없다)
// → 구름 띠를 지나 서울 아침(역 입구에 링) → 1막의 지하철역 계단(하품) → 역 밖 아침, 루페 인사와 끝 제목.
import { C, TAU, clamp, lerp, rng, mixCol, circleP, ellipseP, rrectP, polyP, fillP, shade, line, halo, sparkle } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import { lupePose, lupeLens } from '../kit/lupe.js';
import { FONT } from '../kit/ui.js';
import { spr, seg, eo, eio, hash, track } from './core.js';

// ── 도우미
const scr = (cam, p, f = 1) => { const z = Math.pow(cam.zoom, f), cx = 960 + (cam.at[0] - 960) * f, cy = 540 + (cam.at[1] - 540) * f; return [(p[0] - cx) * z + 960, (p[1] - cy) * z + 540]; };
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
// 함수 카메라를 열쇠로 바꾼다(계기판 fov 가 줌을 따라가게)
function sampleCam(fn, d, step = .1) { const at = [], zoom = []; for (let i = 0; i * step <= d + 1.6; i++) { const u = i * step, c = fn(u); at.push([u, c.at]); zoom.push([u, c.zoom]); } return { at, zoom }; }
const lensAt = (L, u, t) => { const at = track(L.at)(u), P = lupePose(u, L.keys || {}, t); return lupeLens(at[0], at[1] + P.dy * L.size, L.size, P); };
function arrow(g, A, Bp, w, col, colD) {
  const L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); if (L < 6) return;
  const hl = Math.min(L * .5, w * 1.9);
  g.save(); g.translate(A[0], A[1]); g.rotate(Math.atan2(Bp[1] - A[1], Bp[0] - A[0]));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.15], [L, 0], [L - hl, w * 1.15], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, w * .22);
  g.restore();
}
// 누운 사람(발끝 xf, 바닥 yb). G.person 을 발 기준으로 눕힌다
function lying(g, xf, yb, h, o, breath = 1) {
  const s = h / 180; g.save(); g.translate(xf - 70 * s, yb - 24 * s); g.rotate(-Math.PI / 2); g.scale(breath, 1);
  G.person(g, 0, 70 * s, h, 'stand', o); g.restore();
}
const COMMUTER = { top: C.blue, low: '#2E3470', hair: '#5A3A6E', long: true };   // 1막의 그 직장인

// ── 세 칸(밤하늘 위 판). 판 하나 520×380(세계 좌표)
const PW = 520, PHh = 380, PY = 330, PX = [140, 700, 1260];
const PC = PX.map((x) => [x + PW / 2, PY + PHh / 2]);
const F1 = 1920 / PW * 4, F2 = 1920 / PW * 80;   // 1번 칸(방, 폭 4 m)·2번 칸(단지, 폭 80 m)을 zoom 1 로 볼 때의 화면 폭(m)
function panel(g, i, t, o, draw) {
  const k = o.pop ?? 1; if (k <= .001) return;
  const x = PX[i], y = PY, [cx, cy] = PC[i];
  g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy);
  if (o.glow > 0) { const e = 14 + 26 * o.glow; fillP(g, rrectP(x - e - 20, y - e - 20, PW + 2 * (e + 20), PHh + 2 * (e + 20), 34), C.n2); fillP(g, rrectP(x - e, y - e, PW + 2 * e, PHh + 2 * e, 28), C.n3); }
  fillP(g, rrectP(x - 14, y - 14, PW + 28, PHh + 28, 18), o.frame || C.cream);
  g.beginPath(); g.rect(x, y, PW, PHh); g.clip(); g.translate(x, y);
  draw(g, t, o);
  g.restore();
}
// ① 몸: 방바닥에 누운 직장인, 창밖 낮·밤, 벽 달력
function room1(g, t, o) {
  fillP(g, rrectP(0, 0, PW, PHh, 0), C.n2);
  for (let x = 24; x < PW; x += 64) fillP(g, rrectP(x, 0, 4, 290, 0), C.n3);
  const night = o.cycle != null && Math.floor(o.cycle) % 2 === 1;
  fillP(g, rrectP(24, 30, 142, 112, 8), C.creamD);
  g.save(); g.beginPath(); g.rect(34, 40, 122, 92); g.clip();
  fillP(g, rrectP(34, 40, 122, 92, 0), night ? C.night : C.day2);
  if (night) { fillP(g, circleP(122, 72, 17), C.moon); fillP(g, circleP(130, 66, 15), C.night); for (const [sx, sy] of [[52, 58], [78, 104], [146, 116], [96, 52], [60, 92]]) fillP(g, circleP(sx, sy, 2.6), C.cream); }
  else { fillP(g, circleP(66, 74, 19), C.sun); shade(g, rrectP(98, 98, 64, 22, 11), C.cream, C.creamD, 0, -4); }
  g.restore();
  fillP(g, rrectP(92, 40, 6, 92, 0), C.creamD);
  // 달력: 첫 칸(하루)이 차오르고, 나머지 칸은 물음표
  fillP(g, rrectP(196, 36, 288, 12, 4), C.coral);
  for (let i = 0; i < 5; i++) {
    const bx = 200 + i * 56, by = 54;
    if (i === 0) {
      fillP(g, rrectP(bx, by, 48, 48, 6), C.cream); const f = clamp(o.day1 || 0);
      if (f > 0) { g.save(); g.beginPath(); g.rect(bx, by + 48 * (1 - f), 48, 48 * f); g.clip(); fillP(g, rrectP(bx, by, 48, 48, 6), C.sun); g.restore(); }
      if (o.check > 0) { g.save(); g.translate(bx + 24, by + 24); g.scale(o.check, o.check); line(g, [[-14, 0], [-4, 10], [14, -12]], C.night, 6); g.restore(); }
    } else {
      fillP(g, rrectP(bx, by, 48, 48, 6), C.n3);
      const q = o.q ? clamp(o.q[i - 1] ?? 0, 0, 1.15) : 0;
      if (q > 0) { g.save(); g.translate(bx + 24, by + 37); g.scale(q, q); g.font = `700 34px ${FONT.num}`; g.textAlign = 'center'; g.fillStyle = C.mist; g.fillText('?', 0, 0); g.restore(); }
    }
  }
  fillP(g, rrectP(0, 290, PW, 90, 0), C.sandD); fillP(g, rrectP(0, 290, PW, 8, 0), C.sand);
  shade(g, rrectP(200, 268, 84, 24, 12), C.cream, C.creamD, 0, -5);
  lying(g, 440, 292, 200, { ...COMMUTER, mood: o.mood || 'calm' }, 1 + .02 * Math.sin(t * 2.2));
}
// ② 집: 뜨거운 하늘(노을빛 계단 띠) 아래 금 간 우리 동, 열기 화살이 벽에서 멈춘다
const CR2 = [[212, 140], [230, 158], [222, 176], [246, 196], [238, 214], [262, 238], [256, 256], [280, 282]];
function home2(g, t, o) {
  G.sky(g, 'dusk', { horizon: 330, x0: 0, x1: PW, y0: 0, band: 62 });
  for (let i = 0; i < 3; i++) { const y = 300 - ((t * 26 + i * 80) % 240), pts = []; for (let x = 0; x <= PW; x += 16) pts.push([x, y + 6 * Math.sin(x / 30 + t * 2.4 + i)]); line(g, pts, C.dusk4, 4); }
  fillP(g, rrectP(0, 330, PW, 50, 0), C.mintD); fillP(g, rrectP(0, 330, PW, 6, 0), C.mint);
  for (const [x, h] of [[14, 150], [384, 176], [458, 118]]) { shade(g, rrectP(x, 330 - h, 60, h + 2, 3), C.mist, '#8088C8', 8, 0); for (let wy = 330 - h + 12; wy < 322; wy += 16) for (let wx = x + 9; wx < x + 52; wx += 16) fillP(g, rrectP(wx, wy, 8, 9, 2), C.cream); }
  const bx = 170, bw = 170, fh = 15, top = 330 - 15 * fh;
  // 열기 화살: 양옆 하늘에서 벽으로 와서 멈춘다(벽이 막는다)
  const hk = o.heat || 0;
  if (hk > 0) for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1, p = (t * .7 + i * .37) % 1, y = top + 40 + (i >> 1) * 62, wallX = side < 0 ? bx - 4 : bx + bw + 4, x0 = wallX + side * 150;
    const tip = lerp(x0, wallX, eo(clamp(p * 1.4)));
    if (p < .78) arrow(g, [tip + side * 64, y], [tip, y], 9 * hk, C.coral, C.coralD);
    else sparkle(g, wallX + side * 6, y, 12 * hk * (1 - (p - .78) / .22), C.cream);
  }
  shade(g, rrectP(bx, top, bw, 15 * fh + 2, 4), C.coral, C.coralD, 12, 0);
  fillP(g, rrectP(bx + bw * .3, top - 12, bw * .4, 12, 3), C.coralD);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 6; j++) fillP(g, rrectP(bx + 14 + j * 25, 330 - (i + 1) * fh + 4, 13, 8, 2), i === 14 && j === 3 ? C.sun : C.cream);
  const kc = clamp(o.crack || 0); if (kc > 0) { const n = CR2.length - 1, m = kc * n, c = Math.floor(m), P = CR2.slice(0, c + 1); if (c < n) P.push([lerp(CR2[c][0], CR2[c + 1][0], m - c), lerp(CR2[c][1], CR2[c + 1][1], m - c)]); line(g, P, C.night, 5); }
}
// ③ 먼저 무너진 것: 내려앉은 하늘 · 마른 수도꼭지 · 막힌 길
function first3(g, t, o) {
  fillP(g, rrectP(0, 0, PW, PHh, 0), C.deep);
  const R = rng(5); for (let i = 0; i < 14; i++) fillP(g, circleP(R() * 166, 10 + R() * 200, 1.6 + R() * 1.4), R() < .6 ? C.mist : C.cream);
  line(g, [[10, 140], [160, 140]], C.mist, 4, [10, 9]);   // 원래 하늘 두께
  shade(g, rrectP(0, 236, 172, 120, 0), C.coral, C.coralD, 0, -10);   // 내려앉아 뜨거워진 공기
  for (const [x, h] of [[12, 34], [40, 52], [70, 28], [96, 60], [128, 40]]) fillP(g, rrectP(x, 330 - h, 22, h, 2), C.n2);
  fillP(g, rrectP(0, 330, 172, 50, 0), C.mintD);
  fillP(g, rrectP(175, 0, 172, PHh, 0), C.n2); for (let y = 40; y < PHh; y += 56) fillP(g, rrectP(175, y, 172, 3, 0), C.n3);
  shade(g, rrectP(232, -10, 30, 100, 8), C.rock, C.rockD, 6, 0);
  shade(g, rrectP(232, 74, 96, 30, 14), C.rock, C.rockD, 0, 6);
  shade(g, rrectP(300, 96, 26, 26, 6), C.rockD, '#77729F', 4, 0);
  shade(g, rrectP(210, 50, 74, 16, 8), C.coral, C.coralD, 0, 4);
  const dk = (t * .45) % 1, dy = dk < .6 ? 0 : (dk - .6) * 420; if (126 + dy < 286) fillP(g, ellipseP(313, 128 + dy, 5, 7, 0), C.blue);
  shade(g, rrectP(205, 290, 132, 40, 16), C.cream, C.creamD, 0, -6); fillP(g, rrectP(216, 293, 110, 12, 6), C.rockD);
  fillP(g, rrectP(350, 0, 170, PHh, 0), C.n2);
  for (const [x, h] of [[356, 120], [404, 170], [452, 100], [490, 140]]) fillP(g, rrectP(x, 250 - h, 40, h, 3), C.n3);
  fillP(g, rrectP(350, 250, 170, 130, 0), C.rockD); for (let x = 356; x < 520; x += 34) fillP(g, rrectP(x, 300, 18, 5, 2), C.creamD);
  const cols = [[C.mist, '#7C82C2'], [C.coral, C.coralD], [C.mint, C.mintD], [C.sand, C.sandD]];
  [[272, 352], [328, 362]].forEach(([y, x0], r) => { for (let i = 0; i < 4; i++) { const x = x0 + i * 42, [c, cd] = cols[(i + r) % 4]; shade(g, rrectP(x, y - 20, 40, 20, 7), c, cd, 0, -4); fillP(g, circleP(x + 9, y, 5), C.ink); fillP(g, circleP(x + 31, y, 5), C.ink); if (Math.floor(t * 2 + i + r) % 2 === 0) fillP(g, rrectP(x, y - 15, 5, 6, 2), C.red); } });
  fillP(g, rrectP(170, 0, 6, PHh, 0), o.frame || C.cream); fillP(g, rrectP(345, 0, 6, PHh, 0), o.frame || C.cream);
}
function panels(D, t, P) {
  D.layer(1, () => { panel(D.g, 0, t, P[0], room1); panel(D.g, 1, t, P[1], home2); panel(D.g, 2, t, P[2], first3); });
}

// ── 놀이기구 고리(zoom 1 에서 1px = 6 cm, 화면 폭 115 m)
const FOV_RC = 1920 * .06, LC = [820, 470], LR = 250, GY7 = 900, S0 = LC[0] + 800, SL = TAU * LR;
function coasterAt(s) {
  if (s < S0) return { p: [-800 + s, LC[1] + LR], a: 0 };
  if (s < S0 + SL) { const th = (s - S0) / LR; return { p: [LC[0] + LR * Math.sin(th), LC[1] + LR * Math.cos(th)], a: -th }; }
  return { p: [LC[0] + (s - S0 - SL), LC[1] + LR], a: 0 };
}
function coasterWorld(D, t, s) {
  const g = D.g;
  D.layer(.15, () => G.sky(g, 'day', { horizon: 860, x0: -4000, x1: 6000, y0: -4000, band: 120 }));
  D.layer(.25, () => G.skyClouds(g, 77, 8, { drift: t * 12, y0: -120, h: 320, x0: -1400, w: 3600 }));
  D.layer(.45, () => fillP(g, polyP([[-2000, 1000], [-900, 760], [-300, 820], [400, 720], [1200, 800], [1900, 700], [2800, 790], [3800, 1000], [3800, 1600], [-2000, 1600]]), '#6B8FE0'));
  D.layer(1, () => {
    fillP(g, rrectP(-3000, GY7, 8000, 900, 0), C.mintD); fillP(g, rrectP(-3000, GY7, 8000, 12, 0), C.mint);
    for (let x = -1500; x < 3200; x += 150) line(g, [[x, LC[1] + LR + 10], [x, GY7]], C.rockD, 10);
    for (const x of [LC[0] - LR + 20, LC[0] + LR - 20]) line(g, [[x, LC[1] + 60], [x, GY7]], C.rockD, 14);
    line(g, [[LC[0], LC[1] + LR + 8], [LC[0], GY7]], C.rockD, 14);
    for (let x = -1400; x < 3200; x += 260) G.tree(g, x, GY7 + 8, 120);
    // 레일: 크림 띠(아래 그림자 띠 한 단계)
    line(g, [[-2000, LC[1] + LR + 7], [4000, LC[1] + LR + 7]], C.creamD, 16); line(g, [[-2000, LC[1] + LR], [4000, LC[1] + LR]], C.cream, 12);
    g.save(); g.strokeStyle = C.creamD; g.lineWidth = 16; g.beginPath(); g.arc(LC[0], LC[1], LR + 7, 0, TAU); g.stroke(); g.strokeStyle = C.cream; g.lineWidth = 12; g.beginPath(); g.arc(LC[0], LC[1], LR, 0, TAU); g.stroke(); g.restore();
    // 차량 두 칸
    for (const back of [0, 96]) {
      const c = coasterAt(Math.max(0, s - back));
      g.save(); g.translate(c.p[0], c.p[1]); g.rotate(c.a);
      for (const hx of [-24, 14]) { fillP(g, circleP(hx, -50, 13), C.skin); fillP(g, ellipseP(hx - 2, -58, 14, 8, 0), back ? '#5A3A6E' : C.hair); line(g, [[hx - 6, -40], [hx - 14, -72]], back ? C.mintD : C.blueD, 7); }
      shade(g, rrectP(-46, -44, 92, 36, 12), back ? C.mint : C.coral, back ? C.mintD : C.coralD, 0, -6);
      fillP(g, circleP(-26, -6, 8), C.ink); fillP(g, circleP(26, -6, 8), C.ink);
      g.restore();
    }
  });
}

// ── 전투기(옆모습, 코가 +x). s 배율
function jet(g, x, y, s, rot, t) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const fl = 20 + 8 * Math.sin(t * 40);
  fillP(g, polyP([[-86, -8], [-100 - fl, 0], [-86, 8]]), C.coral); fillP(g, polyP([[-86, -4], [-92 - fl * .6, 0], [-86, 4]]), C.sun);
  fillP(g, polyP([[-80, -8], [-50, -8], [-90, -58], [-104, -58]]), '#262C6A');
  shade(g, polyP([[-90, -13], [52, -13], [100, 0], [52, 13], [-90, 13]]), C.n3, '#262C6A', 0, -6);
  fillP(g, ellipseP(34, -14, 28, 12, 0), C.day3); fillP(g, circleP(28, -17, 7), C.coral);
  fillP(g, polyP([[-46, 4], [24, 4], [-66, 36]]), '#262C6A');
  g.restore();
}
// 선회 길(zoom 1 에서 1px = 10 cm). 아래에서 오른쪽 위로 끌어올리는 고리
const FOV_J = 1920 * .1, JR = 1400, JC = [960, 540 - JR], W8 = .55, TH0 = -.38;
const jetP = (th) => [JC[0] + JR * Math.sin(th), JC[1] + JR * Math.cos(th)];

// ── 초시계(화면 좌표)
function stopwatch(g, x, y, r, a, wedge, ever, t) {
  halo(g, x, y, r + 26, r + 56);
  shade(g, rrectP(x - 24, y - r - 46, 48, 40, 10), C.rock, C.rockD, -4, -4);
  shade(g, rrectP(x - 46, y - r - 70, 92, 28, 12), C.rock, C.rockD, -4, -4);
  g.save(); g.translate(x, y); g.rotate(.75); shade(g, rrectP(-18, -r - 32, 36, 30, 8), C.rock, C.rockD, -3, -3); g.restore();
  shade(g, circleP(x, y, r), C.cream, C.creamD, -r * .06, -r * .06);
  if (wedge > 0) { const p = new Path2D(); p.moveTo(x, y); p.arc(x, y, r * .84, -Math.PI / 2, -Math.PI / 2 + wedge); p.closePath(); fillP(g, p, C.sun); }
  for (let i = 0; i < 60; i++) { const q = i / 60 * TAU, big5 = i % 5 === 0, r0 = big5 ? r * .8 : r * .87; line(g, [[x + Math.sin(q) * r0, y - Math.cos(q) * r0], [x + Math.sin(q) * r * .93, y - Math.cos(q) * r * .93]], big5 ? C.night : C.mist, big5 ? 7 : 3); }
  if (ever > 0) { g.save(); g.strokeStyle = C.mist; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([4, 16]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(x, y, r + 16, -Math.PI / 2, -Math.PI / 2 + ever * TAU); g.stroke(); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(a); fillP(g, rrectP(-6, -r * .78, 12, r * .9, 6), C.night); g.restore();
  fillP(g, circleP(x, y, 18), C.coral); fillP(g, circleP(x, y, 8), C.coralD);
}

// ── 목성 구름 속(띠가 끝없이 이어진다, 바닥이 없다)
const JCOL = [C.sand, C.cream, C.sandD, '#C98A55', C.coral, C.creamD, '#E7A86A'];
function jupiterInside(D, t) {
  const g = D.g;
  D.layer(.4, (L) => {
    const BH = 230, cy = L.C[1], cx = L.C[0], hz = 540 / L.z + BH, hw = 960 / L.z + 240, i0 = Math.floor((cy - hz) / BH), i1 = Math.ceil((cy + hz) / BH);
    for (let i = i0; i <= i1; i++) {
      const h = hash(i * 1.37 + 3), col = JCOL[Math.floor(h * JCOL.length)], off = t * (30 + 40 * h) * (i % 2 ? 1 : -1.2), pts = [];
      for (let x = cx - hw; x <= cx + hw; x += 40) pts.push([x, i * BH + 22 * Math.sin((x + off) / (110 + 70 * h) + i)]);
      pts.push([cx + hw, i * BH + BH + 90], [cx - hw, i * BH + BH + 90]);
      shade(g, polyP(pts), col, mixCol(col, '#8A4E2E', .28), 0, -14);
      if (h > .72) { const ox = cx - hw + ((i * 523 + off * 2) % (2 * hw + 400) + 2 * hw + 400) % (2 * hw + 400); shade(g, ellipseP(ox, i * BH + BH * .55, 120, 46, 0), C.coral, C.coralD, 0, -8); fillP(g, ellipseP(ox + 10, i * BH + BH * .55 + 4, 60, 20, 0), C.creamD); }
    }
  });
  D.layer(.7, (L) => {
    const BH = 300, cy = L.C[1], cx = L.C[0], hz = 540 / L.z + BH, hw = 960 / L.z + 240, i0 = Math.floor((cy - hz) / BH), i1 = Math.ceil((cy + hz) / BH);
    for (let i = i0; i <= i1; i++) {
      const h = hash(i * 2.11 + 9); if (h < .45) continue;
      const col = JCOL[Math.floor(hash(i * 5.3) * JCOL.length)], off = t * 90 * (i % 2 ? 1 : -1), top = [], bot = [];
      for (let x = cx - hw; x <= cx + hw; x += 40) { const w = Math.sin((x + off) / 140 + i); top.push([x, i * BH + 18 * w]); bot.push([x, i * BH + 70 + 26 * Math.sin((x + off) / 90 + i * 2)]); }
      shade(g, polyP([...top, ...bot.reverse()]), col, mixCol(col, '#8A4E2E', .3), 0, -10);
    }
  });
  D.layer(1, (L) => {
    const cy = L.C[1], cx = L.C[0];
    for (let k = Math.floor((cy - 700) / 170); k * 170 < cy + 700; k++) { const h = hash(k * 3.7), x = cx - 1100 + ((h * 2600 + t * 160 * (h < .5 ? 1 : -1)) % 2600 + 2600) % 2600, y = k * 170 + 40 * h; shade(g, rrectP(x, y, 220 + 160 * h, 46, 23), h < .5 ? C.cream : C.creamD, h < .5 ? C.creamD : '#E2CBAA', 0, -6); }
  });
}

// ── 서울 아침: 아파트 단지와 지하철역 입구(zoom 1 에서 화면 폭 220 m)
const FOV_SE = 220, SUB = [1210, 812];
function apt(g, x, y, w, h, col = C.mist, colD = '#8088C8') {
  shade(g, rrectP(x, y - h, w, h, 4), col, colD, 14, 0);
  for (let wy = y - h + 22; wy < y - 20; wy += 28) for (let wx = x + 12; wx < x + w - 16; wx += 24) fillP(g, rrectP(wx, wy, 12, 15, 2), C.cream);
  fillP(g, rrectP(x + w * .3, y - h - 18, w * .4, 18, 3), colD);
}
function morningWorld(D, t) {
  const g = D.g;
  D.layer(.2, () => G.sky(g, 'day', { horizon: 700, x0: -3000, x1: 5000, y0: -5000 }));
  D.layer(.3, () => G.skyClouds(g, 4, 9, { drift: t * 14, y0: -500, h: 800, x0: -1500, w: 4800 }));
  D.layer(.5, () => G.seoul(g, { y: 760, bridge: false, x0: -1200, x1: 3200 }));
  D.layer(1, () => {
    fillP(g, rrectP(-1500, 820, 5000, 900, 0), C.mintD); fillP(g, rrectP(-1500, 820, 5000, 14, 0), C.mint);
    apt(g, 180, 820, 150, 360); apt(g, 390, 820, 150, 420, C.coral, C.coralD); apt(g, 600, 820, 150, 380); apt(g, 1400, 820, 150, 340); apt(g, 1610, 820, 150, 400);
    for (const x of [140, 360, 570, 790, 900, 1020, 1370, 1580, 1790]) G.tree(g, x, 832, 90);
    fillP(g, rrectP(1150, 836, 5000, 24, 0), C.rock);
    fillP(g, rrectP(SUB[0] - 44, SUB[1] - 18, 8, 36, 2), C.mintD); fillP(g, rrectP(SUB[0] + 36, SUB[1] - 18, 8, 36, 2), C.mintD);
    fillP(g, rrectP(SUB[0] - 38, SUB[1] - 6, 76, 26, 0), C.n3);
    shade(g, rrectP(SUB[0] - 54, SUB[1] - 30, 108, 16, 8), C.mint, C.mintD, 0, -4);
  });
}

// ── 지하철역 계단(1막과 같은 곳). zoom 1 에서 사람 키 420px = 1.7 m
const ST = { x0: 260, y0: 1000, run: 72, rise: 42, n: 16 };
const TOPX = ST.x0 + ST.n * ST.run, TOPY = ST.y0 - ST.n * ST.rise, PHT = 420, STATION_FOV = 1920 / PHT * 1.7;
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
// 평소의 출근길(같은 여섯 사람, 1막과 같은 옷). 2번(민트)이 하품한다
const CREW = [
  { x: 250, v: 34, top: C.coral, hair: C.hair },
  { x: 430, v: 40, ...COMMUTER },
  { x: 640, v: 31, top: C.mint, low: '#2E3470' },
  { x: 830, v: 38, top: C.lilac, long: true },
  { x: 1010, v: 35, top: C.sand, low: '#2E3470' },
  { x: 1190, v: 42, top: '#5E6BD0' },
];
const crewX = (i, u) => CREW[i].x + CREW[i].v * u;

// ── 역 밖 아침 거리(사람 키 200px = 1.7 m)
const FOV_ST = 1920 / 200 * 1.7, GY14 = 880;
function streetWorld(D, t, u) {
  const g = D.g;
  D.layer(.2, () => G.sky(g, 'day', { horizon: 700, x0: -3000, x1: 5000, y0: -3000 }));
  D.layer(.3, () => G.skyClouds(g, 9, 6, { drift: t * 10, y0: 40, h: 220, x0: -800, w: 3600 }));
  D.layer(.5, () => G.seoul(g, { y: 730, bridge: false, x0: -1200, x1: 3200, seed: 13 }));
  D.layer(1, () => {
    fillP(g, rrectP(-1500, GY14 - 30, 5000, 900, 0), C.rock); fillP(g, rrectP(-1500, GY14 - 30, 5000, 14, 0), C.rockD);
    for (let x = -1500; x < 3500; x += 180) fillP(g, rrectP(x, GY14 - 16, 6, 900, 0), C.rockD);
    fillP(g, rrectP(170, 700, 20, 150, 4), C.mintD); fillP(g, rrectP(560, 700, 20, 150, 4), C.mintD);
    fillP(g, rrectP(190, 740, 370, 110, 0), C.n3); for (let i = 0; i < 4; i++) fillP(g, rrectP(190, 774 + i * 20, 370, 7, 0), C.n2);
    shade(g, rrectP(140, 672, 470, 44, 20), C.mint, C.mintD, 0, -8);
    for (const x of [760, 1640]) G.tree(g, x, GY14 - 20, 150);
    const P = [[260 + 64 * u, 'walk', { top: C.coral, hair: C.hair }, 'smile'], [880 + 46 * u, 'walk', { ...COMMUTER }, 'calm'], [1330 + 30 * u, 'walk', { top: C.mint, low: '#2E3470' }, 'smile']];
    P.forEach(([x, pose, o, m], i) => G.person(g, x, GY14 + 14, 185, pose, { ...o, phase: t * (.9 + .1 * i) + i * .3, mood: m }));
  });
}

export function build(add, K) {
  const { S, E, wd, ev, chapter, clock, fact, big, title } = K;

  // 막 카드: 6막 마지막 문장 끝 무렵에 덮고 "처음 질문에 답할 시간" 동안 보인다
  chapter(E('l97') - 2.2, S('l98') + 2.45, '7막', '실제 우주', '몇 시간 버틸까');
  clock(S('l98'), null);

  const a1 = S('l98') - .4, a2 = wd('l99', '누워') - .25, a3 = S('l100') - .3, a4 = S('l101') - .3, a5 = S('l102') - .3, a6 = E('l102') + .7, a7 = S('l104') - .1;
  const a8 = S('l105') - .3, a9 = S('l106') - .3, a10 = S('l107') - .3, a11 = S('l108') - .3, a12 = S('l109') - .3, a13 = S('l110') - .3, a14 = S('l111') - .3, a15 = S('l112') - .3, END = K.T?.DUR || E('l112') + 4;

  // 1) 밤하늘에 세 칸이 차례로 선다(몸·집·먼저 무너진 것) → 첫 칸으로 민다
  const d1 = a2 - a1, tP = S('l98') + 2.15 - a1, pk = (u, i) => clamp(spr(u, tP + i * .3, 14, 6), 0, 1.12);
  add(a1, {
    bg: 'night', cam: { at: [[0, [960, 520]], [tP + 1, [960, 520]], [d1, [560, 545]]], zoom: [[0, 1], [tP + 1, 1], [d1, 1.42]] },
    draw(D, u, t) { D.stars(71, 190); panels(D, t, [{ pop: pk(u, 0), cycle: 0 }, { pop: pk(u, 1) }, { pop: pk(u, 2) }]); },
    lupe: { at: [[0, [960, 168]], [tP + 1, [960, 168]], [d1, [1460, 200]]], size: 150, keys: { look: [[0, [0, .8]], [tP + 1, [-.6, .8]]], hop: [tP + .1] } },
  });
  [0, 1, 2].forEach((i) => ev(a1 + tP + i * .3, 'pop'));

  // 2) 첫 칸 가까이: 누운 직장인. 창밖이 낮·밤으로 바뀌며 달력 첫 칸(하루)이 찬다
  const d2 = a3 - a2, z2 = [[0, 2.55], [d2, 2.7]];
  add(a2, {
    bg: 'night', cam: { at: [[0, [380, 560]], [d2, [430, 548]]], zoom: z2 }, fov: fovZ(F1, z2),
    draw(D, u, t) {
      D.stars(71, 190);
      panels(D, t, [{ cycle: (u - .3) / 1.0, day1: eio(seg(u, .4, d2 - .6)), check: clamp(spr(u, d2 - .5, 14, 6), 0, 1.1), mood: u > 2.4 ? 'smile' : 'calm' }, {}, {}]);
      D.label([PX[0] + 330, PY + 270], 1, 'BODY', '누우면 하루', { t0: .5, dx: 90, dy: -170, light: true });
    },
  });
  for (let i = 1; i <= 3; i++) ev(a2 + .3 + i, 'tick');
  ev(a3 - .5, 'pop');

  // 3) 달력으로 밀기: 하루 뒤 칸들은 물음표(2배 중력에서 며칠을 산 기록은 없다)
  const d3 = a4 - a3, z3 = [[0, 3.0], [d3, 3.25]];
  add(a3, {
    bg: 'night', cam: { at: [[0, [470, 515]], [d3, [500, 500]]], zoom: z3 }, fov: fovZ(F1, z3),
    draw(D, u, t) {
      panels(D, t, [{ cycle: 0, day1: 1, check: 1, q: [0, 1, 2, 3].map((i) => spr(u, .45 + i * .32, 14, 6)), mood: 'calm' }, {}, {}]);
      D.label([PX[0] + 200 + 3 * 56 + 24, PY + 104], 1, 'RECORD', '며칠은 기록 없음', { t0: .2, dx: 70, dy: 150, light: true });
    },
  });
  [0, 1, 2, 3].forEach((i) => ev(a3 + .45 + i * .32, 'pop'));

  // 4) 둘째 칸: 뜨거운 하늘 아래 금 간 우리 동. 열기 화살이 두꺼운 벽에서 멈춘다
  const d4 = a5 - a4, z4 = [[0, 2.25], [d4, 2.45]], tCr = wd('l101', '아슬아슬하게') - a4, tHt = wd('l101', '뜨거운') - a4 - .3;
  add(a4, {
    bg: 'night', cam: { at: [[0, [930, 540]], [d4, [975, 515]]], zoom: z4 }, fov: fovZ(F2, z4),
    draw(D, u, t) {
      D.stars(73, 190);
      panels(D, t, [{ day1: 1, check: 1 }, { crack: seg(u, tCr, tCr + 1.4), heat: eo(seg(u, tHt, tHt + .6)) }, {}]);
      D.label([PX[1] + 340, PY + 140], 1, 'HOME', '아슬아슬하게 버팀', { t0: tCr + .2, dx: 120, dy: -60, light: true });
    },
  });
  ev(a4 + tCr, 'rumble', { d: 1 }); ev(a4 + tHt + .5, 'tick');

  // 5) 셋째 칸(하늘·물·길)에서 물러나 세 칸 전체: 몸과 집은 민트 테(버팀), 하늘·물·길 칸에 빛
  const d5 = a6 - a5, tA = wd('l102', '몸도') - a5 - .3, tB = wd('l102', '하늘과') - a5;
  add(a5, {
    bg: 'night', cam: { at: [[0, [1500, 532]], [tA, [1492, 530]], [tB, [960, 520]], [d5, [1010, 520]]], zoom: [[0, 2.3], [tA, 2.22], [tB, 1.0], [d5, 1.04]] },
    draw(D, u, t) {
      D.stars(75, 190);
      const ok = u > tA + .8 ? C.mint : C.cream, gl = clamp(spr(u, tB, 12, 6), 0, 1.1);
      panels(D, t, [{ day1: 1, check: 1, frame: ok }, { crack: 1, heat: 1, frame: ok }, { frame: u > tB ? C.sun : C.cream, glow: u > tB ? gl : 0 }]);
      D.label([PX[2] + 330, PY - 20], 1, 'FIRST', '하늘, 물, 길', { t0: tB + .15, dx: 60, dy: -90 });
    },
    lupe: { at: [[0, [960, -220]], [tB - .4, [960, -220]], [tB + .3, [960, 160]], [d5, [962, 166]]], size: 150, keys: { look: [[0, [.6, .8]], [tB + .3, [.8, .7]]], wide: [[tB + .2, 0], [tB + .5, .5]] } },
  });
  ev(a5 + tA + .8, 'click'); ev(a5 + tB + .05, 'hit', { kind: 'glock' }); ev(E('l102'), 'silence', { d: 1.5 });

  // 6) 물러나 평소의 지구(구름이 흐른다)
  const d6 = a7 - a6, ER6 = 300, EC6 = [960, 560], EO6 = { lon: 127, lat: 30 }, cam6 = { at: [960, 560], zoom: 1.25 };
  const seoul6 = B.earthAt(EC6[0], EC6[1], ER6, EO6, 126.98, 37.57), z6 = [[0, 1.25], [1.2, 1.25], [d6, 1.02]];
  add(a6, {
    bg: 'night', cam: { at: [[0, cam6.at], [1.2, cam6.at], [d6, [960, 548]]], zoom: z6 }, fov: fovZ(1920 / ER6 * 6.371e6, z6),
    draw(D, u, t) {
      D.stars(77, 200);
      D.layer(1, () => { halo(D.g, EC6[0], EC6[1], ER6 + 14, ER6 + 30); B.earth(D.g, EC6[0], EC6[1], ER6, { ...EO6, sun: [-1, -.35], phase: .4, clouds: 7, cloudT: t, lights: .4 }); });
    },
    lupe: { at: [[0, [1640, 250]], [d6, [1632, 258]]], size: 180, keys: { look: [[0, [-.8, .5]]], smile: [[1.5, 0], [2.0, 1]] } },
  }, { type: 'out', at: scr(cam6, [seoul6[0], seoul6[1]]), d: 1.2 });
  ev(a6 + .3, 'whoosh', { d: 1 });

  // 7) 구름을 지나 놀이기구: 차량이 고리를 한 바퀴(4~5G, 몇 초). 끝에 하늘의 전투기에 링
  const d7 = a8 - a7, tL0 = wd('l104', '네다섯') - a7 - .4, sAt = track([[0, 700], [tL0, S0], [tL0 + 2.2, S0 + SL], [d7 + 1.5, S0 + SL + 1000]]);
  const z7 = [[0, 1.15], [tL0, 1.0], [d7, 1.04]], JR7 = [1500, 610], tR7 = d7 - 1.0;
  add(a7, {
    bg: 'day', light: true, cam: { at: [[0, [520, 560]], [tL0, [760, 500]], [tL0 + 2.2, [860, 480]], [d7, [1100, 520]]], zoom: z7 }, fov: fovZ(FOV_RC, z7),
    draw(D, u, t) {
      coasterWorld(D, t, sAt(u));
      const jk = seg(u, tR7 - 2.2, tR7);
      if (jk > 0) D.screen((g) => jet(g, lerp(2060, JR7[0], eo(jk)) + 10 * seg(u, tR7, d7 + 1), JR7[1] - 40 * (1 - eo(jk)), .3, -.12, t));
      if (u > tR7 - .9) D.sight(D.lupeLens(), JR7, tR7 - .9, { dur: .6 });
      if (u > tR7 - .1) D.ring(JR7, 0, 40, { t0: tR7 });
    },
    lupe: { at: [[0, [300, 380]], [d7, [306, 372]]], size: 170, keys: { look: [[0, [.8, .6]], [tL0, [.9, .3]], [tL0 + 1, [.9, -.3]], [tL0 + 2, [.9, .4]], [tR7 - 1.2, [.9, .3]]], wide: [[tL0, 0], [tL0 + .4, .5], [tL0 + 2.6, .2]] } },
  }, { type: 'cloud', d: 1.1 });
  big(wd('l104', '네다섯') - .1, a8, '4~5', 'G', { x: 1480, y: 300, tag: '놀이기구, 몇 초' });
  fact(S('l104') - .1, E('l104') + .1, 'Physics Education 2020');
  ev(a7 + tL0 + .2, 'whoosh', { d: 1.6 }); ev(a7 + tR7 - .9, 'sight', { n: 10, dur: .6 }); ev(a7 + tR7 + .05, 'lock');

  // 8) 링 속 하늘: 전투기가 크게 끌어올리며 선회한다. 따라가며 물러나기(9G)
  const d8 = a9 - a8, th8 = (u) => TH0 + W8 * u;
  const cam8 = sampleCam((u) => { const k = lerp(.12, .33, eio(seg(u, .3, d8))), z = Math.exp(lerp(Math.log(1.5), Math.log(.8), eio(seg(u, 0, d8 + .4)))), p = jetP(th8(u)); return { at: [lerp(p[0], JC[0], k), lerp(p[1], JC[1], k)], zoom: z }; }, d8);
  add(a8, {
    bg: 'day', light: true, cam: cam8, fov: fovZ(FOV_J, cam8.zoom),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.1, () => G.sky(g, 'day', { horizon: 1150, x0: -6000, x1: 8000, y0: -6000, band: 110 }));
      D.layer(.2, () => G.skyClouds(g, 88, 14, { drift: t * 8, y0: -1800, h: 2600, x0: -2500, w: 6000 }));
      D.layer(.35, () => G.skyClouds(g, 89, 12, { drift: t * 20, y0: 820, h: 360, x0: -3000, w: 8000 }));
      D.layer(1, () => {
        const th = th8(u), pts = []; for (let i = 0; i <= 40; i++) pts.push(jetP(lerp(TH0 - .5, th - .03, i / 40)));
        line(g, pts, C.creamD, 16); line(g, pts.map(([x, y]) => [x - 2, y - 3]), C.cream, 9);
        const p = jetP(th); jet(g, p[0], p[1], 1.35, -th, t);
        for (const s of [-1, 1]) { const q = jetP(th - .05 - .04 * (s + 1)); line(g, [[q[0], q[1] + s * 30], [p[0] - 60 * Math.cos(th), p[1] + 60 * Math.sin(th) + s * 30]], C.cream, 3); }
      });
    },
  }, { type: 'ring', at: JR7, d: 1.2 });
  big(wd('l105', '호흡법으로') - .2, a9, '9', 'G', { x: 520, y: 330, tag: '조종사, 항중력복과 호흡법' });
  fact(S('l105') - .1, E('l105') + .1, 'DTIC · FAA');
  ev(a8 + 1.2, 'whoosh', { d: 1.4 }); ev(a8 + 3.4, 'wind', { d: 1.5 });

  // 9) 루페와 초시계: 몇 초는 견딘다(해 노랑 쐐기) → 계속은? 바늘이 멈추지 않고, 루페가 고개를 갸웃
  const d9 = a10 - a9, tK = wd('l106', '계속') - a9, SWC = [560, 500], SWR = 200, W5 = 5 / 60 * TAU;
  add(a9, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d9, [948, 534]]], zoom: [[0, 1], [d9, 1.02]] }, fov: [[0, 3], [d9, 3 / 1.02]],
    draw(D, u, t) {
      D.stars(79, 120);
      const a = u < tK ? W5 * eio(seg(u, .5, 1.9)) : W5 + (u - tK) * 3.2;
      D.layer(1, () => stopwatch(D.g, SWC[0], SWC[1], SWR, a, W5 * eio(seg(u, .5, 1.9)), eio(seg(u, tK, tK + 1.8)), t));
    },
    lupe: { at: [[0, [1380, 500]], [d9, [1372, 506]]], size: 280, keys: { look: [[0, [-.9, .1]], [tK + 1.6, [-.7, .3]]], tilt: [[0, 0], [tK + 1.4, 0], [tK + 2.0, -14]], blink: [.9, tK + 2.4], smile: [[.8, 0], [1.4, .6], [tK - .2, .6], [tK + .3, 0]] } },
  });
  ev(a9 + .6, 'tick'); ev(a9 + 1.2, 'tick'); ev(a9 + 1.8, 'click'); ev(a9 + tK + .1, 'tick'); ev(a9 + tK + 2.4, 'blink');

  // 10) 같은 원: 초시계 자리의 지구 → 물러나며 목성이 드러난다(실제 크기 비율, 반지름 11.2배)
  const d10 = a11 - a10, EW = [420, 560], ERw = 30.6, JW = [1010, 520], JRw = ERw * 11.2, Z0 = SWR / ERw;
  const cam10 = sampleCam((u) => { const e = eio(seg(u, .3, d10 + .2)), z = Math.exp(lerp(Math.log(Z0), 0, e)), se = [lerp(SWC[0], 470, e), lerp(SWC[1], 560, e)]; return { at: [EW[0] - (se[0] - 960) / z, EW[1] - (se[1] - 540) / z], zoom: z }; }, d10);
  const tJ = wd('l107', '목성입니다') - a10;
  add(a10, {
    bg: 'night', cam: cam10, fov: fovZ(4e8, cam10.zoom),
    draw(D, u, t) {
      D.stars(81, 200);
      D.layer(1, () => {
        const g = D.g;
        halo(g, JW[0], JW[1], JRw + 12, JRw + 28); B.planet(g, JW[0], JW[1], JRw, 'jupiter', { sun: [-1, -.2], phase: .35 });
        halo(g, EW[0], EW[1], ERw * 1.06, ERw * 1.13); B.earth(g, EW[0], EW[1], ERw, { lon: 127, lat: 30, sun: [-1, -.2], phase: .35, clouds: 7, cloudT: t });
      });
    },
    lupe: { at: [[0, [1680, 300]], [d10, [1672, 306]]], size: 180, keys: { look: [[0, [-.9, .4]], [tJ, [-.8, .3]]], wide: [[tJ - .2, 0], [tJ + .2, 1], [tJ + 1.4, .6]] } },
  });
  ev(a10 + tJ, 'hit', { kind: 'harp' }); ev(a10 + .6, 'whoosh', { d: 2.4 });

  // 11) 목성 가까이: 구름 꼭대기 중력은 지구의 2.5배 넘게. 루페가 렌즈를 내민다 → 렌즈 속으로
  const d11 = a12 - a11, JB = [600, 800], JBR = 640, F11 = 1920 / JBR * 7.1492e7, z11 = [[0, 1], [d11, 1.05]], tZ = d11 - 1.5;
  const L11 = { at: [[0, [1580, 640]], [d11, [1572, 632]]], size: 210, keys: { look: [[0, [-.9, -.1]], [tZ, [-.9, .1]]], zoom: [[tZ, 0], [tZ + .4, 1]], wide: [[.6, 0], [1.0, .4]] } };
  add(a11, {
    bg: 'night', cam: { at: [[0, [960, 540]], [d11, [920, 556]]], zoom: z11 }, fov: fovZ(F11, z11),
    draw(D, u, t) {
      D.stars(83, 170);
      D.layer(1, () => { halo(D.g, JB[0], JB[1], JBR + 16, JBR + 36); B.planet(D.g, JB[0], JB[1], JBR, 'jupiter', { sun: [-1, -.3], phase: .3 }); });
    },
    lupe: L11,
  });
  big(wd('l108', '중력은') - .5, a12, '2.5', '배 넘게', { x: 1400, y: 320, tag: '목성 구름 꼭대기 중력' });
  fact(S('l108') - .1, E('l109') + .1, 'NASA');
  ev(a11 + tZ, 'servo');

  // 12) 렌즈 속 목성 구름: 띠가 끝없이 흐르고, 아무리 내려가도 바닥이 없다
  const d12 = a13 - a12;
  add(a12, {
    bg: '#C98A55', light: true, cam: (u) => ({ at: [960 + 30 * u, 540 + 620 * u], zoom: 1 + .01 * u }), fov: 3e5,
    draw(D, u, t) { jupiterInside(D, t); D.label([1060, 760], 0, 'JUPITER', '땅이 없다', { t0: .9, dx: 90, dy: -200 }); },
  }, { type: 'lens', at: lensAt(L11, d11, a12), d: 1.2 });
  ev(a12 + .5, 'wind', { d: 3 });

  // 13) 구름 띠를 지나 서울 아침: 하늘에서 단지로 내려온다 → 지하철역 입구에 링
  const d13 = a14 - a13, cam13e = { at: [930, 520], zoom: 1.12 }, z13 = [[0, 1], [d13 * .65, 1.08], [d13, cam13e.zoom]], tR13 = d13 - 1.05;
  add(a13, {
    bg: 'day', light: true, cam: { at: [[0, [960, -300]], [d13 * .65, [950, 480]], [d13, cam13e.at]], zoom: z13 }, fov: fovZ(FOV_SE, z13),
    draw(D, u, t) {
      morningWorld(D, t);
      if (u > tR13 - .1) D.ring(SUB, 1, 34, { t0: tR13 });
    },
  }, { type: 'cloud', d: 1.1 });
  ev(a13 + tR13 + .05, 'lock');

  // 14) 링 속 지하철역 계단(1막과 같은 곳): 평소처럼 걷는 사람들, 한 명이 하품. 넓게 보다가 하품하는 사람에게 민다
  const d14 = a15 - a14, tY = wd('l111', '그건') - a14, YX = crewX(2, d14), z14 = [[0, .95], [d14, 1.2]];
  add(a14, {
    bg: C.n2, cam: { at: [[0, [960, 520]], [d14, [YX + 40, stairY(YX) - 340]]], zoom: z14 }, fov: fovZ(STATION_FOV, z14),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; station(g);
        CREW.forEach((c, i) => {
          const x = crewX(i, u), mood = i === 2 ? (u > tY - .2 && u < tY + 1.3 ? 'wow' : u >= tY + 1.3 ? 'smile' : 'calm') : (i === 1 || i === 4) && u > 1.0 && u < tY ? 'worry' : 'calm';
          G.person(g, x, stairY(x), PHT, i === 2 && u > tY - .2 && u < tY + 1.3 ? 'up' : 'walk', { ...c, phase: u * 1.25 + i * .31, mood });
        });
      });
    },
    lupe: { at: [[0, [330, 380]], [d14, [322, 372]]], size: 170, keys: { look: [[0, [.8, .4]], [tY, [.9, .2]]], hop: [.6], smile: [[tY + .6, 0], [tY + 1.0, 1]] } },
  }, { type: 'ring', at: scr(cam13e, SUB), d: 1.2 });
  ev(a14 + .6, 'pop'); ev(a14 + tY + .1, 'wind', { d: 1.2 });

  // 15) 역 밖 아침: 루페가 화면을 보며 손을 흔들고, 끝 제목. 마지막에 렌즈를 닫는다
  const d15 = END - a15, tW = wd('l112', '관측루페였습니다') - a15, tT = S('l112') + 2.2;
  add(a15, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [d15, [960, 528]]], zoom: [[0, 1], [d15, 1.03]] }, fov: [[0, FOV_ST], [d15, FOV_ST / 1.03]],
    draw(D, u, t) { streetWorld(D, t, u); },
    lupe: { at: [[0, [960, 215]], [d15, [960, 212]]], size: 220, keys: {
      look: [[0, [-.5, .5]], [tW - .7, [-.4, .5]], [tW - .4, [0, .05]]], hop: [tW - .4],
      smile: [[tW - .4, 0], [tW, 1]], armR: [[tW - .3, .35], [tW, 2.5], [tW + .3, 2.0], [tW + .6, 2.6], [tW + .9, 2.0], [tW + 1.2, 2.6], [tW + 1.7, .35]],
      lid: [[0, 0], [d15 - 1.8, 0], [d15 - 1.0, 1]] } },
  });
  title(tT, END + .6, '만약 지구 중력이 2배가 된다면?', '관측루페 #0003');
  ev(a15 + tW - .4, 'pop'); ev(tT + .1, 'chime'); ev(a15 + d15 - 1.6, 'blink');
}
