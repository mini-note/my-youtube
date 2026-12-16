// 5막 — 흔들리는 위성과 GPS (l70~l85). 날이 밝은 서울 하늘 → 구름 위로 → 지구 둘레의 낮은 궤도 위성 → 데워진 공기가 부풀어 →
// 낮게 나는 위성이 공기에 막혀 느려진다(돋보기) → 2022년 2월 위성 49개 중 38개가 떨어져 탄다 → 캐링턴급이면 훨씬 더 →
// 궤도가 흔들려 위치를 다시 잰다 → 물러나기: 고도 2만 200km 의 GPS → 신호가 흔들리는 전리층을 지난다 →
// 2024년 5월 미국 농장의 자동 트랙터가 길을 잃는다 → 서울 내비 화살표가 튄다 → 북극 항로를 피하는 비행기 →
// 높이 날수록 방사선을 조금 더 → 지구로 물러나며 "원래대로 얼마나?"
import { C, TAU, circleP, fillP, line, rrectP, ring, polyP, ellipseP } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as ST from '../kit/storm.js';
import * as O from '../kit/orbit5.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

const D2R = Math.PI / 180;
const EARTH = (r) => 1920 / r * 6.371e6;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
const scrF = (p, at, z, f = 1) => { const zf = Math.pow(z, f), cx = 960 + (at[0] - 960) * f, cy = 540 + (at[1] - 540) * f; return [(p[0] - cx) * zf + 960, (p[1] - cy) * zf + 540]; };
const scr = (p, at, z) => scrF(p, at, z, 1);
const SEOUL = B.CITY.서울, NYC = [-74.0, 40.7];
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d); };

// ── 지구 원판(낮쪽, 해는 왼쪽 위): 2·3·7·8·16 숏
const EX = 960, EY = 560, ER = 400, V = { lon: 127, lat: 30 }, SUNA = Math.atan2(-.3, -1);
const EOPT = { ...V, sun: [-1, -.3], phase: .5, clouds: 12 };
// 낮은 궤도(고도 약 500 km = 지구 반지름의 1.078배)
const LEO = [
  { a: 1.078, ry: 1, rot: 0, n: 6, w: .05, ph: .3, s: 9 },
  { a: 1.078, ry: .34, rot: -.42, n: 7, w: .07, ph: 1.1, s: 9 },
  { a: 1.085, ry: .22, rot: .5, n: 6, w: -.06, ph: 2.2, s: 9 },
];
// 원 궤도(LEO[0])에서 시각 t 에 화면 각 ang 에 가장 가까운 위성 번호
const pickSat = (ob, t, ang) => { let best = 0, bd = 9; for (let j = 0; j < ob.n; j++) { const th = ob.ph + (j / ob.n) * TAU + t * ob.w, d = angDiff(th, ang); if (d < bd) { bd = d; best = j; } } return best; };
const satW = (ob, j, t, x = EX, y = EY, r = ER) => { const p = O.satPos(ob, j, t, x, y, r); return [p[0], p[1]]; };

// ── 큰 지구의 가장자리(낮은 궤도를 옆에서): 4·5·6 숏. 1 km = RB/6371 px
const RB = 1500, GBX = 960, GBY = 640 + RB, KM = RB / 6371, SUNB = -Math.PI / 2, FOV_B = EARTH(RB);
const BOPT = { lon: 127, lat: -18, sun: [0, -1], phase: .35, clouds: 14 };
const onB = (th, h) => [GBX + Math.cos(th) * (RB + h * KM), GBY + Math.sin(th) * (RB + h * KM)];

// ── GPS 궤도(고도 2만 200 km = 지구 반지름의 4.17배): 9·10 숏
const GX = 960, GY = 560, GR = 100;
const GPS = [
  { a: 4.17, ry: 1, rot: 0, n: 4, w: .02, ph: .4, s: 14 },
  { a: 4.17, ry: .38, rot: -.5, n: 4, w: .025, ph: 1.3, s: 14 },
  { a: 4.17, ry: .3, rot: .62, n: 4, w: -.022, ph: 2.5, s: 14 },
];
const LEO_G = [{ a: 1.078, ry: 1, rot: 0, n: 0, w: 0, ph: 0 }];

// ── 북극 위에서 본 지구(항로): 14 숏
const PX = 960, PY = 590, PR = 440, PV = { lon: -170, lat: 66 };
const v3 = (lon, lat) => { const a = lon * D2R, b = lat * D2R; return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; };
const ll = (v) => [Math.atan2(v[1], v[0]) / D2R, Math.asin(Math.max(-1, Math.min(1, v[2]))) / D2R];
const slerp = (A, Bp, k) => { const a = v3(...A), b = v3(...Bp), d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), s = Math.sin(d) || 1; return ll(a.map((x, i) => (Math.sin((1 - k) * d) * x + Math.sin(k * d) * b[i]) / s)); };
const route = (pts, n = 40) => { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) out.push(slerp(pts[i], pts[i + 1], j / n)); out.push(pts[pts.length - 1]); return out; };
const PRJ = B.ortho(PV.lon, PV.lat);
const toP = (q) => { const [px, py, c] = PRJ(q[0], q[1]); return [PX + px * PR, PY + py * PR, c]; };
const POLAR_LL = route([SEOUL, NYC], 120), POLAR = POLAR_LL.map(toP);
const DETOUR = route([SEOUL, [150, 45], [-170, 48], [-135, 50], [-100, 47], NYC], 30).map(toP);
const POLAR_TOP = POLAR[POLAR_LL.reduce((bi, q, i, arr) => (q[1] > arr[bi][1] ? i : bi), 0)];   // 가장 높은 위도(북극 가까이)
const along = (P, k) => { const f = Math.max(0, Math.min(1, k)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), q = f - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q, Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; };
const drawVis = (g, P, k, col, w, dash) => { const n = Math.floor((P.length - 1) * k) + 1; let run = []; const fl = () => { if (run.length > 1) line(g, run, col, w, dash); run = []; }; for (let i = 0; i < n; i++) { if (P[i][2] > .02) run.push([P[i][0], P[i][1]]); else fl(); } fl(); };

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, seg, eo, ei, spr, track } = K;
  const hash = K.hash;

  // 막 카드(앞 막 마지막 문장이 끝나는 자리에서 열려 l70 을 덮는다). 흐른 시간은 다음 날 08:00
  const ch0 = E('l69') - .7, ch1 = ch0 + 5.2;
  chapter(ch0, ch1, '5막', 'T+1일', '흔들리는 위성과 GPS');
  clock(ch1 - .2, 'T+1일');

  // 지구 원판 그리기(뒤 궤도 → 공기층 → 지구 → 앞 궤도)
  const globe = (D, t, o = {}) => {
    D.stars(o.seed ?? 81, 190);
    let pts = null;
    D.layer(1, () => {
      const g = D.g, wob = o.wob ?? 0;
      O.orbits(g, EX, EY, ER, LEO, t, 'back', { wob });
      O.airBand(g, EX, EY, ER, o.air ?? 150, SUNA, { wob: o.airWob ?? wob, t });
      if (o.edge) O.airEdge(g, EX, EY, ER, o.edge, SUNA, C.cream, 3, [6, 10]);
      B.earth(g, EX, EY, ER, { ...EOPT, cloudT: t });
      pts = O.orbits(g, EX, EY, ER, LEO, t, 'front', { wob });
      o.after?.(g, pts);
    });
    return pts;
  };

  // ════ 1) l70 — (카드 뒤에서 시작) 날이 밝은 서울. 도시에서 하늘 위로 틸트 → 구름 띠
  const a1 = S('l70') - .4, a2 = S('l71') + .2, end1 = a2 - a1, z1 = [[0, 1], [end1, 1.06]];
  add(a1, {
    bg: 'day', light: true, cam: { at: [[0, [960, 640]], [end1, [960, 330]]], zoom: z1 }, fov: fovZ(3.0e4, z1),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 820 }));
      D.layer(.35, () => G.skyClouds(D.g, 7, 9, { drift: t * 14, y0: -260, h: 640 }));
      D.layer(.6, () => G.seoul(D.g, { y: 840 }));
    },
  });

  // ════ 2) l71 — 구름 위로 → 지구 둘레를 도는 낮은 궤도 위성들. 천천히 돌며 다가간다
  const a3 = S('l72') + .6, end2 = a3 - a2, z2 = [[0, 1], [end2, 1.12]], CAM2b = [925, 535];
  const uL2 = .75, jL2 = pickSat(LEO[0], a2 + uL2 + 1, -.62);
  const LP23 = [300, 300], LS23 = 180;
  add(a2, {
    bg: 'night', cam: { at: [[0, [975, 575]], [end2, CAM2b]], zoom: z2 }, fov: fovZ(EARTH(ER), z2),
    draw(D, u, t) {
      globe(D, t, {});
      D.label(satW(LEO[0], jL2, t), 1, 'LOW ORBIT', '낮은 궤도 위성', { t0: uL2, dx: 70, dy: -80 });
    },
    lupe: { at: [[0, LP23]], size: LS23, keys: { look: [[0, [.5, .4]], [uL2, [.9, -.2]]], smile: [[uL2 + .4, 0], [uL2 + .9, .6]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(a2 + uL2, 'tick');

  // ════ 3) l72 — (같은 카메라 이어서) 해 쪽 가장자리로 밀기: 데워진 높은 하늘의 공기가 위로 부푼다. 낮은 위성 하나에 링
  const a4 = S('l73') - .3, end3 = a4 - a3, z3 = [[0, 1.12], [end3, 2.5]], CAM3b = [650, 320];
  const uA3 = Math.max(.3, wd('l72', '부풀어') - a3 - .6), jR3 = pickSat(LEO[0], a4 - .6, -2.45), uR3 = end3 - 1.25;
  const air3 = (u) => 150 + 370 * eo(seg(u, uA3, uA3 + 2.2));
  const RING3 = scr(satW(LEO[0], jR3, a4), CAM3b, 2.5);
  add(a3, {
    bg: 'night', cam: { at: [[0, CAM2b], [end3, CAM3b]], zoom: z3 }, fov: fovZ(EARTH(ER), z3),
    draw(D, u, t) {
      globe(D, t, { air: air3(u), airWob: .5 * seg(u, uA3, uA3 + 1) });
      D.ring(satW(LEO[0], jR3, t), 1, 26, { t0: uR3 });
    },
    lupe: { at: [[0, LP23]], size: LS23, keys: { look: [[0, [.8, .3]], [uA3, [.5, .1]]], wide: [[uA3, 0], [uA3 + .3, .5]] } },
  });
  ev(a3 + uA3, 'rumble', { d: 2 }); ev(a3 + uR3 + .15, 'lock');

  // ── 큰 지구의 가장자리 그리기
  const limbB = (D, t, air, wob = 0) => {
    D.stars(83, 190);
    D.layer(1, () => { const g = D.g; O.airBand(g, GBX, GBY, RB, air, SUNB, { wob, t }); B.earth(g, GBX, GBY, RB, { ...BOPT, cloudT: t }); });
  };

  // ════ 4) l73 — 링으로 → 위성 하나를 옆에서: 부푼 공기 속을 지나며 부딪혀 느려지고(돋보기), 궤도가 아래로 휜다
  const a5 = S('l74') - .3, end4 = a5 - a4, z4 = [[0, 1.05], [end4, 1.1]], CAM4a = [880, 640];
  const uD4 = Math.max(1.2, wd('l73', '부딪혀') - a4 - .3), uI4 = Math.max(.7, wd('l73', '낮게') - a4 - .2);
  const th4 = (u) => -Math.PI / 2 - .26 + u * .03, h4 = (u) => 500 - 70 * ei(seg(u, uD4, end4 + 1.5));
  const sat4 = (u) => onB(th4(u), h4(u));
  add(a4, {
    bg: 'night', cam: { at: [[0, CAM4a], [end4, [960, 628]]], zoom: z4 }, fov: fovZ(FOV_B, z4),
    draw(D, u, t) {
      limbB(D, t, 560, .4);
      const p = sat4(u);
      D.layer(1, () => {
        const g = D.g, tr = [];
        for (let k = Math.max(0, u - 4); k <= u; k += .08) tr.push(sat4(k));
        if (tr.length > 1) line(g, tr, C.cream, 3, [3, 9]);
        B.satellite(g, p[0], p[1], 9, th4(u) + Math.PI / 2);
      });
      D.screen((g) => {
        const sp = D.at(p), slow = seg(u, uD4, end4);
        SC.inset(g, sp[0], sp[1], 1400, 330, 200, seg(u, uI4, uI4 + .8), (gg) => {
          fillP(gg, circleP(0, 0, 200), '#232C72');
          for (let i = 0; i < 46; i++) {
            const y = (hash(i * 3.1 + 1) * 2 - 1) * 185, v = 260 + 140 * hash(i * 5.7 + 2), x = 230 - ((t * v + hash(i * 1.3) * 460) % 460);
            if (Math.abs(y) < 40 && x < 96) { if (x > 70) fillP(gg, circleP(98, y, 7), C.cream); continue; }
            fillP(gg, circleP(x, y, 6.5), C.mist); fillP(gg, circleP(x - 1.5, y - 1.5, 4.2), C.moon);
          }
          for (let i = 0; i < 3; i++) { const L = 120 * (1 - .75 * slow), y = -26 + i * 26; if (L > 4) fillP(gg, rrectP(-110 - L, y - 3, L, 6, 3), C.sun); }
          B.satellite(gg, 0, 0, 52, 0);
        });
      });
      D.label([1400, 535], 0, null, '공기 저항', { t0: uI4 + .7, dx: 90, dy: 50 });
    },
    lupe: { at: [[0, [280, 270]]], size: 180, keys: { look: [[0, [.6, .5]], [uI4, [1, -.3]]], zoom: [[uI4, 0], [uI4 + .4, 1]] } },
  }, { type: 'ring', at: RING3, d: 1.2 });
  ev(a4 + uI4, 'servo'); ev(a4 + uD4 + .3, 'wind', { d: 2 });

  // ── 2022년 2월의 위성 줄(49개, 고도 약 210 km). 줄 가운데 각은 전체 시각 t 로 흐른다(5·6 숏 이어짐)
  const N49 = 49, H49 = 210, DTH = .0062, thc = (t) => -Math.PI / 2 - .4 + (t - a5) * .045;
  const order = [...Array(N49).keys()].sort((p, q) => hash(p * 7.3 + .5) - hash(q * 7.3 + .5));
  const FALL = new Map(order.slice(0, 38).map((j, k) => [j, k]));
  const drawTrain = (g, t, fallAt) => {
    for (let j = 0; j < N49; j++) {
      let th = thc(t) + (j - 24) * DTH, h = H49, col = C.cream, gone = false;
      const k = FALL.get(j);
      if (fallAt && k != null) {
        const s0 = fallAt + (k / 38) * 2.6, q = seg(t, s0, s0 + 1.7);
        h = H49 - 200 * ei(q); th -= .012 * q; col = q > 0 ? (q > .3 ? C.coral : C.sun) : C.cream;
        if (q >= 1) { const qb = seg(t, s0 + 1.7, s0 + 2.2); if (qb < 1) { const p = onB(th, h); ST.flash(g, p[0], p[1], 9, qb); } gone = true; }
      }
      if (gone) continue;
      const p = onB(th, h), a = th + Math.PI / 2;
      g.save(); g.translate(p[0], p[1]); g.rotate(a);
      fillP(g, rrectP(-9, -1.8, 18, 3.6, 1.5), col === C.cream ? C.blue : C.coralD); fillP(g, circleP(0, 0, 3.4), col);
      g.restore();
    }
  };
  const trainC = (t, h = H49) => onB(thc(t), h);

  // ════ 5) l74 — 줄지어 나는 위성 49개를 따라간다(2022년 2월)
  const a6 = S('l75') - .3, end5 = a6 - a5, uL5 = 1.3;
  add(a5, {
    bg: 'night', cam: (u) => { const c = trainC(a5 + u); return { at: [c[0] + 70, c[1] + 95], zoom: 1.45 + .05 * u / end5 }; }, fov: FOV_B / 1.47,
    draw(D, u, t) {
      limbB(D, t, 150);
      D.layer(1, () => drawTrain(D.g, t, null));
      D.label(onB(thc(t) + 24 * DTH, H49), 1, 'FEB 2022', '막 쏘아 올린 위성 49개', { t0: uL5, dx: 60, dy: -110 });
    },
    lupe: { at: [[0, [280, 260]]], size: 170, keys: { look: [[0, [.9, .2]]], blink: [uL5 + .3] } },
  });
  fact(S('l74') + .1, E('l75') + .2, 'NOAA · 2022');
  ev(a5 + .4, 'whoosh', { d: 1.5 });

  // ════ 6) l75 — 약한 폭풍에 공기가 부풀고, 38개가 차례로 내려가 타 버린다
  const a7 = S('l76') - .3, end6 = a7 - a6, uF6 = Math.max(.6, wd('l75', '그중') - a6 - .6);
  add(a6, {
    bg: 'night', cam: (u) => { const c = trainC(a6 + u); return { at: [c[0] - 90, c[1] + 150 - 10 * u / end6], zoom: 1.22 + .05 * u / end6 }; }, fov: FOV_B / 1.24,
    draw(D, u, t) {
      limbB(D, t, 150 + 110 * eo(seg(u, 0, 1.6)), .3);
      D.layer(1, () => drawTrain(D.g, t, a6 + uF6));
    },
    lupe: { at: [[0, [280, 250]]], size: 170, keys: { look: [[0, [.8, .4]], [uF6 + 1, [.7, .8]]], wide: [[uF6 + .6, 0], [uF6 + 1, 1]] } },
  });
  big(Math.max(a6 + .4, wd('l75', '그중') - .4), a7 + .1, '38', '개', { x: 1470, y: 250, tag: '49개 중 떨어진 위성' });
  for (let i = 0; i < 6; i++) ev(a6 + uF6 + 1.8 + i * .42, 'vanish');

  // ════ 7) l76 — 물러나기 → 지구: 캐링턴급이면 공기가 훨씬 더 부푼다(점선 = 2022년 높이)
  const a8 = S('l77') - .3, end7 = a8 - a7, z7 = [[0, 1.28], [end7, 1.24]], CAM7a = [1190, 560];
  const uA7 = Math.max(.6, wd('l76', '훨씬') - a7 - .5), air7 = (u) => 260 + 640 * eo(seg(u, uA7, uA7 + 2));
  add(a7, {
    bg: 'night', cam: { at: [[0, CAM7a], [end7, [1210, 555]]], zoom: z7 }, fov: fovZ(EARTH(ER), z7),
    draw(D, u, t) { globe(D, t, { air: air7(u), airWob: .6, edge: 260 }); },
    lupe: { at: [[0, [1640, 330]]], size: 200, keys: { look: [[0, [-.9, .1]], [uA7, [-.8, -.3]]], tilt: [[uA7 + .4, 0], [uA7 + .9, -12]] } },
  }, { type: 'out', at: scr([EX + Math.cos(-2.1) * ER, EY + Math.sin(-2.1) * ER], CAM7a, 1.28), d: 1.2 });
  ev(a7 + uA7, 'wind', { d: 3 });

  // ════ 8) l77 — 지구가 오른쪽: 궤도가 흔들리고, 위성마다 위치를 다시 잰다(민트 과녁)
  const a9 = S('l78') - .3, end8 = a9 - a8, z8 = [[0, 1.36], [end8, 1.31]];
  const uF8 = Math.max(.8, wd('l77', '위치를') - a8 - .5), jL8 = pickSat(LEO[0], a8 + uF8 + 1, Math.PI * .97);
  add(a8, {
    bg: 'night', cam: { at: [[0, [700, 520]], [end8, [690, 535]]], zoom: z8 }, fov: fovZ(EARTH(ER), z8),
    draw(D, u, t) {
      globe(D, t, {
        air: 900, wob: 1, airWob: .6,
        after: (g, pts) => pts.forEach((P, i) => P.forEach((p, j) => { if (!p[2]) return; const s0 = uF8 + ((i * 5 + j * 3) % 9) * .2; O.fixMark(g, p[0], p[1], 10, seg(u, s0, s0 + 1)); })),
      });
      const p = O.satPos(LEO[0], jL8, t, EX, EY, ER, 1, 0);
      D.label([p[0], p[1]], 1, null, '위치 다시 계산', { t0: Math.max(.5, uF8 - 1.2), dx: -80, dy: -100 });
    },
    lupe: { at: [[0, [290, 250]]], size: 180, keys: { look: [[0, [.8, .5]]], tilt: [[uF8, 0], [uF8 + .5, 10]], blink: [uF8 + 1.6] } },
  });
  for (let i = 0; i < 4; i++) ev(a8 + uF8 + .3 + i * .45, 'tick');

  // ════ 9) l78 — 물러나기 → 더 높은 곳, GPS 궤도(지구 반지름의 4.17배)
  const a10 = S('l79') - .2, end9 = a10 - a9, z9 = [[0, 1.5], [end9, .98]];
  const uL9 = 1.3, jG = pickSat(GPS[0], a9 + uL9, -2.35);
  const gpsW = (t) => satW(GPS[0], jG, t, GX, GY, GR);
  const drawGPS = (D, t) => {
    D.stars(85, 200);
    D.layer(1, () => {
      const g = D.g;
      O.orbits(g, GX, GY, GR, GPS, t, 'back', { lw: 2.5, dash: [3, 12] });
      O.airBand(g, GX, GY, GR, 900, SUNA, { wob: .5, t });
      B.earth(g, GX, GY, GR, { ...EOPT, cloudT: t });
      ring(g, GX, GY, GR * 1.078, C.mist, 1.5, [2, 6]);
      O.orbits(g, GX, GY, GR, GPS, t, 'front', { lw: 2.5, dash: [3, 12] });
    });
  };
  add(a9, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end9, [980, 545]]], zoom: z9 }, fov: fovZ(EARTH(GR), z9),
    draw(D, u, t) {
      drawGPS(D, t);
      D.label(gpsW(t), 1, 'GPS', '고도 2만 200km', { t0: uL9, dx: -70, dy: -80 });
    },
    lupe: { at: [[0, [1690, 290]]], size: 180, keys: { look: [[0, [-.4, .5]], [uL9 - .3, [-.9, -.4]]], zoom: [[uL9, 0], [uL9 + .4, .8]] } },
  }, { type: 'out', at: [960, 540], d: 1.2 });
  ev(a9 + uL9, 'servo');

  // ════ 10) l79 — 더 가까이: GPS 신호(민트 점선)가 땅에 오기 전에 흔들리는 전리층을 지난다(돋보기)
  const a11 = S('l80') - .3, end10 = a11 - a10, z10 = [[0, 1.3], [end10, 1.38]];
  const SP10 = B.earthAt(GX, GY, GR, V, ...SEOUL), uS10 = .5, uI10 = 1.0;
  add(a10, {
    bg: 'night', cam: { at: [[0, [860, 450]], [end10, [850, 440]]], zoom: z10 }, fov: fovZ(EARTH(GR), z10),
    draw(D, u, t) {
      drawGPS(D, t);
      const A = D.at(gpsW(t)), Bp = D.at(SP10), L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), cross = [Bp[0] + (A[0] - Bp[0]) / L * 22, Bp[1] + (A[1] - Bp[1]) / L * 22];
      D.sight(A, Bp, uS10, { col: C.mint, dur: 1.1 });
      D.screen((g) => SC.inset(g, cross[0], cross[1], 1440, 330, 200, seg(u, uI10, uI10 + .8), (gg) => {
        fillP(gg, circleP(0, 0, 200), C.night);
        const edge = (y0, ph) => { const p = []; for (let x = -210; x <= 210; x += 10) p.push([x, y0 + Math.sin(x * .03 + t * 2 + ph) * 10]); return p; };
        const top = edge(-60, 0), bot = edge(55, 1.7), band = (a, b, col) => fillP(gg, polyP([...a, ...b.slice().reverse()]), col);
        band(top, bot, C.lilacD); band(edge(-30, .8), edge(30, 2.4), C.lilac);
        fillP(gg, rrectP(-210, 150, 420, 80, 0), C.mint); fillP(gg, rrectP(-210, 150, 420, 14, 0), C.mintD);
        for (let i = 0; i < 26; i++) {
          const y = -200 + ((i * 15 + t * 60) % 390), inb = y > -60 && y < 55;
          const x = y < -60 ? 0 : inb ? 42 * Math.sin(y * .09 + t * 7) : 28 * Math.sin(t * 5 + i) + 30;
          fillP(gg, circleP(x, y, 6), C.mint);
        }
        B.satellite(gg, 0, -196, 20, 0);
      }));
      D.label([1440, 535], 0, null, '흔들리는 전리층', { t0: uI10 + .6, dx: 90, dy: 50 });
    },
    lupe: { at: [[0, [300, 290]]], size: 180, keys: { look: [[0, [.8, .1]], [uS10 + .6, [.9, .6]], [uI10, [1, -.2]]] } },
  });
  ev(a10 + uS10, 'sight', { n: 12, dur: 1.1 });

  // ── 밭(사람 크기, 1 m = 48 px → 화면 폭 40 m)
  const M = 48, FOV_F = 1920 / M;
  const ROWS = (() => { const ys = []; let y = 556, h = 10; while (y < 1500) { ys.push(y + h / 2); y += h * 3.1; h *= 1.16; } return ys; })();
  const RY = ROWS.reduce((a, b) => (Math.abs(b - 790) < Math.abs(a - 790) ? b : a));
  const a12 = S('l81') - .3, end11 = a12 - a11, uL11 = Math.min(4.2, Math.max(2.4, wd('l80', '길을') - a11 - .8));
  const tx = (u) => 260 + 96 * u, ty = (u) => { const q = Math.max(0, u - uL11), k = eo(seg(u, uL11, uL11 + .8)); return RY + k * (62 * Math.sin(q * 2.6) + 34 * q); };
  const farm = (D, t, u11, o = {}) => {
    D.layer(.2, () => G.sky(D.g, 'day', { horizon: 540 }));
    D.layer(.3, () => G.skyClouds(D.g, 15, 6, { drift: t * 10, y0: -60, h: 300 }));
    D.layer(.45, () => G.hills(D.g, 560, C.mint, C.mintD, 6));
    D.layer(1, () => {
      const g = D.g;
      O.field(g, -1600, 5200, 556, 1500);
      // 앞서 뿌린 줄(곧게) + 이번 줄(트랙터가 지나간 자리)
      for (const y of ROWS) { if (y === RY) continue; const s = 8 + (y - 556) * .02; for (let x = -1500; x < 5000; x += 44) O.sprout(g, x, y - 2, s); }
      const sRY = 8 + (RY - 556) * .02;
      for (let x = -1500; x < tx(0) - 3.9 * M; x += 44) O.sprout(g, x, RY - 2, sRY);
      for (let k = 0; k <= u11; k += .46) O.sprout(g, tx(k) - 3.9 * M, ty(k) - 2, sRY);
      o.under?.(g);
      const tr = O.tractor(g, tx(u11), ty(u11), M, { roll: tx(u11) });
      ST.radioArcs(g, tr.gps[0], tr.gps[1] - 6, 70, -Math.PI / 2, t, o.sig ?? 1, C.blueD);
      o.over?.(g, tr);
    });
  };

  // ════ 11) l80 — 구름 띠 → 2024년 5월 미국 농장: 자동 트랙터가 이랑을 따라가다 지그재그로 벗어난다
  const z11 = [[0, 1], [end11, 1.04]];
  add(a11, {
    bg: 'day', light: true, cam: { at: [[0, [500, 640]], [end11, [500 + 96 * end11, 700]]], zoom: z11 }, fov: fovZ(FOV_F, z11),
    draw(D, u, t) {
      farm(D, t, u, { sig: 1 - .8 * seg(u, uL11 - .3, uL11 + .6) });
      D.label([tx(u) - 1.15 * M, ty(u) - 3.7 * M], 1, 'MAY 2024', '자동 트랙터', { t0: .9, dx: 90, dy: -110 });
    },
  }, { type: 'cloud', d: 1.1 });
  fact(S('l80') + .1, E('l81') + .2, '캔자스주립대');
  ev(a11 + .3, 'rumble', { d: 2 }); ev(a11 + uL11, 'click');

  // ════ 12) l81 — 더 가까이: 트랙터가 멈추고 씨 뿌리기도 멈춘다. 농부가 걸어와 굽은 줄을 가리킨다(걱정)
  const a13 = S('l82') - .3, end12 = a13 - a12, z12 = [[0, 1.9], [end12, 2.0]];
  const TX = tx(end11), TY = ty(end11), uP12 = Math.min(2.2, end12 - 1.6);
  const K12 = { look: [[0, [.8, .5]]], zoom: [[end12 - 1.1, 0], [end12 - .7, 1]] }, LP12 = [290, 230], LS12 = 160;
  add(a12, {
    bg: 'day', light: true, cam: { at: [[0, [TX - 270, TY - 120]], [end12, [TX - 300, TY - 105]]], zoom: z12 }, fov: fovZ(FOV_F, z12),
    draw(D, u, t) {
      const px = track([[0, TX - 860], [uP12, TX - 610]])(u), walking = u < uP12;
      farm(D, t, end11, {
        sig: .2,
        over: (g) => G.person(g, px, TY + 40, 1.75 * M, walking ? 'walk' : 'point', { top: C.blueD, low: '#3A3F86', hair: C.hair, phase: t * 1.6, mood: u > uP12 - .5 ? 'worry' : 'calm' }),
      });
      D.label([TX - 3.9 * M, TY - 2.0 * M], 1, null, '씨 뿌리기 멈춤', { t0: .35, dx: 40, dy: -90 });
    },
    lupe: { at: [[0, LP12]], size: LS12, keys: K12 },
  });
  ev(a12 + end12 - 1.1, 'servo');
  const P12 = lupePose(end12, K12, a13), LENS12 = lupeLens(LP12[0], LP12[1] + P12.dy * LS12, LS12, P12);

  // ════ 13) l82 — 렌즈 속으로 → 서울 낮: 다리 위 차 한 대의 내비 화면(돋보기), 화살표가 옆 골목으로 튄다
  const a14 = S('l83') - .3, end13 = a14 - a13, z13 = [[0, 1], [end13, 1.04]], CAR = [640, 896];
  const uJ13 = Math.max(1.2, wd('l82', '화살표') - a13 - .2);
  add(a13, {
    bg: 'day', light: true, cam: { at: [[0, [900, 600]], [end13, [930, 585]]], zoom: z13 }, fov: fovZ(3.0e4, z13),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 820 }));
      D.layer(.35, () => G.skyClouds(D.g, 9, 7, { drift: t * 14, y0: -100, h: 420 }));
      D.layer(1, () => { G.seoul(D.g, { y: 826 }); });
      const cp = D.at([CAR[0] + u * 26, CAR[1]]);
      D.screen((g) => {
        B.marker(g, cp[0], cp[1], 6, C.coral);
        SC.inset(g, cp[0], cp[1], 1400, 360, 215, seg(u, .4, 1.2), (gg) => { fillP(gg, circleP(0, 0, 215), C.n3); O.navScreen(gg, 200, t, Math.min(1, spr(u, uJ13))); });
      });
      D.label([1400, 575], 0, null, '화살표가 튄다', { t0: Math.max(.8, uJ13 - .8), dx: 90, dy: 50 });
    },
    lupe: { at: [[0, [300, 270]]], size: 180, keys: { look: [[0, [.8, .3]], [uJ13 - .4, [1, -.1]]], wide: [[uJ13, 0], [uJ13 + .3, 1]] } },
  }, { type: 'lens', at: LENS12, d: 1.2 });
  ev(a13 + uJ13, 'pop');

  // ════ 14) l83 — 물러나기 → 북극 위에서 본 지구: 오로라 띠를 지나는 북극 항로 대신, 비행기가 남쪽으로 비켜 간다
  const a15 = S('l84') - .3, end14 = a15 - a14, z14 = [[0, 1], [end14, 1.05]], CAM14a = [960, 600], CAM14b = [1000, 585];
  const uP14 = Math.max(.6, wd('l83', '북극') - a14 - .7), uR14 = end14 - 1.25, pk14 = (u) => .08 + .5 * seg(u, .6, end14 + .4);
  const SP14 = toP(SEOUL), RING14 = scr(along(DETOUR, pk14(end14)), CAM14b, 1.05);
  add(a14, {
    bg: 'night', cam: { at: [[0, CAM14a], [end14, CAM14b]], zoom: z14 }, fov: fovZ(EARTH(PR), z14),
    draw(D, u, t) {
      D.stars(86, 190);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, PX, PY, PR, { ...PV, sun: [-1, -.4], phase: .7, clouds: 16, cloudT: t });
        ST.auroraBand(g, PX, PY, PR, PV, { pole: [-72, 80], d0: 14, d1: 30, t, col: 'red' });
        drawVis(g, POLAR, 1, C.ink, 6, [12, 10]);
        if (u > uP14 + .5) { const k = Math.min(1, spr(u, uP14 + .5)), s = 18 * k; line(g, [[POLAR_TOP[0] - s, POLAR_TOP[1] - s], [POLAR_TOP[0] + s, POLAR_TOP[1] + s]], C.cream, 7); line(g, [[POLAR_TOP[0] + s, POLAR_TOP[1] - s], [POLAR_TOP[0] - s, POLAR_TOP[1] + s]], C.cream, 7); }
        drawVis(g, DETOUR, Math.min(1, pk14(u) + .45), C.cream, 4, [2, 10]);
        B.marker(g, SP14[0], SP14[1], 5, C.cream); const n = toP(NYC); B.marker(g, n[0], n[1], 5, C.cream);
        const pl = along(DETOUR, pk14(u)); O.plane(g, pl[0], pl[1], 16, pl[2]);
      });
      D.label([POLAR_TOP[0], POLAR_TOP[1]], 1, 'POLAR ROUTE', '북극 항로 피하기', { t0: uP14, dx: 450, dy: -130 });
      const pl = along(DETOUR, pk14(u)); D.ring([pl[0], pl[1]], 1, 30, { t0: uR14 });
    },
    lupe: { at: [[0, [290, 300]]], size: 180, keys: { look: [[0, [.8, .2]]], point: [[0, null], [uP14, null], [uP14 + .3, scr([POLAR_TOP[0], POLAR_TOP[1]], CAM14a, 1.02)]] } },
  }, { type: 'out', at: scr([SP14[0], SP14[1]], CAM14a, 1), d: 1.2 });
  ev(a14 + uP14 + .4, 'whoosh', { d: 2 }); ev(a14 + uP14 + .5, 'click'); ev(a14 + uR14 + .15, 'lock');

  // ════ 15) l84 — 링으로 → 옆에서 본 높이: 위에서 오는 알갱이는 대부분 높은 하늘에서 멈춘다. 높이 날수록 조금 더 받는다
  const a16 = S('l85') - .3, end15 = a16 - a15, z15 = [[0, 1], [end15, 1.03]];
  // 1 km = 1.5 px(화면 폭 1,280 km): 비행기 11 km, 우주정거장 높이 약 400 km, 공기층 100 km. 알갱이는 공기 속 여러 깊이에서 멈춘다(땅에는 안 닿는다)
  const PK = 1.5, RX = 6371 * PK, GC = [960, 960 + RX], FOV_H = 1920 / PK * 1000;
  const gy = (x) => GC[1] - Math.sqrt(Math.max(0, RX * RX - (x - GC[0]) ** 2));
  const PLANE15 = [1010, gy(1010) - 11 * PK], ST15 = [1220, gy(1220) - 400 * PK], uL15 = Math.max(1.0, wd('l84', '방사선') - a15 - 1.2);
  add(a15, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end15, [975, 590]]], zoom: z15 }, fov: fovZ(FOV_H, z15),
    draw(D, u, t) {
      D.stars(87, 200);
      D.layer(1, () => {
        const g = D.g;
        fillP(g, circleP(GC[0], GC[1], RX + 100 * PK), '#3550B4'); fillP(g, circleP(GC[0], GC[1], RX + 45 * PK), '#4568D2');
        ST.globeSide(g, GC[0], GC[1], RX, 18);
        for (let i = 0; i < 110; i++) {
          const x = -260 + 2440 * hash(i * 2.7 + .3), r = hash(i * 4.1 + .9), h = r < .04 ? 9 + 10 * hash(i * 3.3) : 22 + 85 * Math.pow(r, .6);
          const ys = gy(x) - h * PK, y0 = -480, span = ys - y0, v = 420 + 220 * hash(i * 6.3), d = (t * v + hash(i * 9.1) * span * 2) % (span * 1.4);
          if (d > span) { const q = (d - span) / (span * .4); if (q < .25) { fillP(g, circleP(x, ys, 10 * (1 - q * 4)), C.cream); } continue; }
          const y = y0 + d; fillP(g, circleP(x, y, 8), C.coralD); fillP(g, circleP(x - 1.5, y - 1.5, 5.5), C.coral);
        }
        B.satellite(g, ST15[0], ST15[1], 16, 0); ring(g, ST15[0], ST15[1], 40, C.cream, 2.5, [4, 7]);
        O.plane(g, PLANE15[0], PLANE15[1] - 4, 18, 0); ring(g, PLANE15[0] - 4, PLANE15[1] - 4, 34, C.cream, 2.5, [4, 7]);
      });
      D.label(ST15, 1, null, '높이 날수록 조금 더', { t0: Math.min(uL15, 1.2), dx: 100, dy: -90 });
    },
    lupe: { at: [[0, [300, 300]]], size: 180, keys: { look: [[0, [.7, .2]], [uL15, [.9, -.1]]], zoom: [[uL15, 0], [uL15 + .4, .8]] } },
  }, { type: 'ring', at: RING14, d: 1.2 });
  ev(a15 + uL15, 'servo');

  // ════ 16) l85 — 물러나기 → 지구: 루페가 계기판(흐른 시간) 쪽을 본다. 원래대로 얼마나?
  const end16 = 6.4, z16 = [[0, 1.07], [end16, 1.03]], CAM16a = [1150, 560], uL16 = Math.max(1.2, wd('l85', '얼마나') - a16 - .6);
  add(a16, {
    bg: 'night', cam: { at: [[0, CAM16a], [end16, [1160, 560]]], zoom: z16 }, fov: fovZ(EARTH(ER), z16),
    draw(D, u, t) { globe(D, t, { air: 700, airWob: .35 }); },
    lupe: { at: [[0, [1630, 400]]], size: 230, keys: { look: [[0, [-.7, .1]], [uL16, [.8, .8]]], tilt: [[uL16 + .3, 0], [uL16 + .8, -14]], blink: [uL16 + 1.4] } },
  }, { type: 'out', at: scr([EX, EY - ER], CAM16a, 1.07), d: 1.2 });
  ev(a16 + uL16, 'tick');
}
