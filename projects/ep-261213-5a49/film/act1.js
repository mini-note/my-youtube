// 1막 — 해가 번쩍인 아침 (l1~l17). 훅(해의 번쩍임) → 2024 보현산의 붉은 빛 → 1859 캐링턴 → IFVERSE 인트로 → 오늘 오전 8시, 플레어와 태양 구름.
import { C, sparkle } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as ST from '../kit/storm.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

const D2R = Math.PI / 180, KX = Math.cos(37 * D2R);
const EARTH = (r) => 1920 / r * 6.371e6, SUN = (r) => 1920 / r * 6.96e8;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
// 카메라(세계 점 at, 배율 z)가 세계 점 p 를 화면 어디에 두는가
const scr = (p, at, z) => [(p[0] - at[0]) * z + 960, (p[1] - at[1]) * z + 540];
// 지도 상자: 경위도(cLon, cLat)가 세계 (cx, cy) 에 오도록, 1° 위도 = sc px
function mapBox(lon0, lon1, lat0, lat1, sc, cLon, cLat, cx = 960, cy = 540) {
  const bx = cx - (cLon - lon0) * KX * sc, by = cy - (lat1 - cLat) * sc;
  return { box: [bx, by, (lon1 - lon0) * KX * sc, (lat1 - lat0) * sc], o: { lon0, lon1, lat0, lat1 }, at: (lon, lat) => [bx + (lon - lon0) * KX * sc, by + (lat1 - lat) * sc] };
}
const BOH = [128.98, 36.16], SEOUL = B.CITY.서울, POLE = [-72, 80];

export function build(add, K, F) {
  const { S, E, wd, ev, ident, clock, fact, big, seg, eo, spr, track } = K;
  F.setStops([1.2e1, 3.0e4, 1.5e6, 1.3e7, 2.0e8, 1.8e11]);

  // ── 해 클로즈업 1(훅): 해는 왼쪽, 가장자리 플레어
  const SX = 300, SY = 600, SR = 445, FA = -.35, FP = ST.limbPoint(SX, SY, SR, FA);
  const flareAt = (x, y, R, ang, rr, u, k) => ST.flareLoop(K_G.g, x, y, R, ang, rr * .6, u, k);
  const K_G = { g: null };
  const sun1 = (D, u, t, flashT) => {
    D.stars(11, 170);
    D.layer(1, () => {
      K_G.g = D.g; B.sun(D.g, SX, SY, SR); ST.sunSpots(D.g, SX, SY, SR, FA, .86, 6, 3);
      const k = .3 + .7 * Math.min(1, spr(t, flashT, 9, 5));
      flareAt(SX, SY, SR, FA, 190, u, k);
      ST.flash(D.g, FP[0], FP[1], 60, seg(t, flashT, flashT + .8));
    });
  };

  // 1) l1 — 플레어 아주 가까이에서 물러나며 해 한쪽이 번쩍
  const a1 = S('l1') - .4, flash1 = wd('l1', '번쩍');
  const z1 = [[0, 3], [3.6, 1]];
  add(a1, {
    bg: 'night', cam: { at: [[0, FP], [3.6, [930, 540]]], zoom: z1 }, fov: fovZ(SUN(SR), z1),
    draw(D, u, t) { sun1(D, u, t, flash1); },
  });
  ev(flash1, 'boom');
  clock(a1, 'T+0초');

  // 2) l2 — 같은 해, 가장자리에서 태양 구름이 부풀어 나온다
  const a2 = S('l2') - .2, z2 = [[0, 1], [5.2, 1.03]];
  add(a2, {
    bg: 'night', cam: { at: [[0, [930, 540]], [5.2, [960, 530]]], zoom: z2 }, fov: fovZ(SUN(SR), z2),
    draw(D, u, t) {
      sun1(D, u, t, flash1);
      D.layer(1, () => { const k = eo(seg(u, .3, 5)), d = SR * (.06 + .5 * k); B.cme(D.g, FP[0] + Math.cos(FA) * d, FP[1] + Math.sin(FA) * d, SR * (.08 + .3 * k), FA, 3); });
      D.label(FP, 1, 'FLARE', '1859년급 폭발', { t0: wd('l2', '태양폭풍') - a2, dx: 120, dy: 190 });
    },
    lupe: { at: [[0, [1580, 320]]], size: 210, keys: { look: [[0, [-.5, .3]], [1.2, [-.9, .35]]], wide: [[0, 0], [1.2, 0], [1.6, 1]] } },
  });
  ev(a2 + .4, 'whoosh', { d: 1.5 });

  // 3) l3 — 물러나기: 지구 원판(낮쪽에 서울). 서울에 링이 잠긴다
  const a3 = S('l3') - .3, EX3 = 760, EY3 = 600, ER3 = 380, V3 = { lon: 80, lat: 25 };
  const z3 = [[0, 1], [5.6, 1.05]], C3 = [960, 540];
  const seoul3 = B.earthAt(EX3, EY3, ER3, V3, ...SEOUL), ring3T = wd('l3', '서울') - a3;
  const RING3 = scr(seoul3, C3, 1.05);
  add(a3, {
    bg: 'night', cam: { at: [[0, C3]], zoom: z3 }, fov: fovZ(EARTH(ER3), z3),
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => B.earth(D.g, EX3, EY3, ER3, { ...V3, sun: [1, -.3], phase: .8, lights: 1, clouds: 3, cloudT: t }));
      D.ring(seoul3, 1, 34, { t0: ring3T, tag: 'SEOUL', text: '서울 하늘' });
    },
    lupe: { at: [[0, [1600, 640]]], size: 220, keys: { look: [[0, [-.4, -.5]], [1.4, [-.9, -.5]]], wide: [[ring3T, 0], [ring3T + .4, .6]] } },
  }, { type: 'out', at: [1700, 220], d: 1.2 });
  ev(a3 + ring3T + .15, 'lock');

  // 4) l4 — 서울 링으로 뛰어들어 한반도 지도. 보현산으로 천천히 옮겨 가며 '힌트' 링
  clock(S('l4') - .3, null);
  const a4 = S('l4') - .2, M1 = mapBox(119, 133.95, 31, 44.5, 1920 * 111.2e3 / 1e6, 127.6, 37.0);
  const seoul4 = M1.at(...SEOUL), boh4 = M1.at(...BOH), mid4 = [(seoul4[0] * .35 + boh4[0] * .65), (seoul4[1] * .35 + boh4[1] * .65)];
  const z4 = [[0, 1], [4.2, 1.06]], ring4T = wd('l4', '한국') - a4;
  const RING4 = scr(boh4, mid4, 1.06);
  add(a4, {
    bg: 'night', light: true, cam: { at: [[0, seoul4], [4.2, mid4]], zoom: z4 }, fov: fovZ(1e6, z4),
    draw(D, u, t) {
      D.layer(1, () => { B.koreaMap(D.g, M1.box, M1.o); B.marker(D.g, ...seoul4, 6, C.cream); if (u > .6) B.marker(D.g, ...boh4, 7 * Math.min(1, spr(u, .6)), C.sun); });
      D.ring(boh4, 1, 30, { t0: ring4T, tag: 'HINT', text: '힌트', dx: 1 });
    },
    lupe: { at: [[0, [1610, 250]]], size: 200, keys: { look: [[0, [-.6, .4]]], point: [[0, null], [ring4T - .1, null], [ring4T + .3, RING4]] } },
  }, { type: 'ring', at: RING3, d: 1.2 });
  ev(a4 + ring4T + .15, 'lock'); ev(a4 + .7, 'tick');

  // 5) l5 — 링으로 뛰어들어 영천 둘레 가까운 지도: 보현산천문대
  const a5 = S('l5') - .2, M2 = mapBox(126.5, 131.5, 34.5, 38, 1920 * 111.2e3 / 2.5e5, 129.12, 36.12);
  const boh5 = M2.at(...BOH), z5 = [[0, 1], [5.8, 1.04]];
  const PEAKS = [[128.98, 36.16, 46], [128.78, 36.3, 34], [129.18, 36.02, 30], [128.62, 35.96, 32], [128.86, 36.55, 36], [129.15, 36.42, 28], [128.4, 36.2, 30], [128.55, 35.7, 26], [129.0, 35.82, 30], [128.3, 35.95, 24], [128.7, 36.75, 28]];
  add(a5, {
    bg: 'night', light: true, cam: { at: [[0, [960, 540]], [5.8, [boh5[0] * .4 + 960 * .6, boh5[1] * .4 + 540 * .6]]], zoom: z5 }, fov: fovZ(2.5e5, z5),
    draw(D, u, t) {
      D.layer(1, () => {
        B.koreaMap(D.g, M2.box, M2.o);
        for (const [lo, la, s] of PEAKS) { const [x, y] = M2.at(lo, la); ST.peak(D.g, x, y + s * .45, s * 1.2); }
        D.g.fillStyle = C.cream; D.g.fill(new Path2D(`M${boh5[0] - 7} ${boh5[1] - 30}a7 7 0 0 1 14 0z`));
      });
      D.label([boh5[0], boh5[1] - 34], 1, 'BOHYUNSAN', '보현산천문대', { t0: 1.0, dx: -110, dy: -120, light: true });
    },
    lupe: { at: [[0, [1660, 300]]], size: 190, keys: { look: [[0, [-.8, .4]]], zoom: [[3.6, 0], [4.1, 1]] } },
  }, { type: 'ring', at: RING4, d: 1.2 });
  fact(S('l6') + .2, E('l7') + .2, '한국천문연구원');
  ev(a5 + 3.7, 'servo');

  // 6) l6 — 구름 띠를 지나 산꼭대기 밤: 천문대 돔 → 하늘로. 전천 카메라 화면에 북쪽 붉은 띠
  const a6 = S('l6') - .3, DOME = [760, 880], SKY = (D, t, aur) => {
    D.stars(5, 210);
    D.layer(.25, () => B.aurora(D.g, 420, 1250, 800, 150, t, 'red', aur));
    D.layer(.5, () => G.hills(D.g, 790, '#2A3274', '#232A66', 4));
    let cam = null;
    D.layer(1, () => {
      const p = new Path2D(); p.moveTo(-700, 1500); p.lineTo(-700, 960); p.bezierCurveTo(100, 900, 400, 870, 900, 872); p.bezierCurveTo(1400, 874, 1900, 920, 2700, 1000); p.lineTo(2700, 1500); p.closePath();
      D.g.fillStyle = '#20265E'; D.g.fill(p);
      cam = ST.observatory(D.g, DOME[0], DOME[1] - 8, 110, { open: 1 });
      for (const [x, h] of [[200, 120], [290, 90], [1400, 110], [1490, 80], [1580, 130]]) G.tree(D.g, x, 905 + (x > 1000 ? 4 : 0), h, { col: '#2C5F77', colD: '#244E66', trunk: '#252B63' });
    });
    return cam;
  };
  const camT6 = wd('l6', '카메라') - a6, red6 = wd('l6', '붉은') - a6, INS6 = [1450, 330, 190];
  add(a6, {
    bg: 'night', cam: { at: [[0, [960, 660]], [5.6, [960, 480]]], zoom: [[0, 1.05], [5.6, 1]] }, fov: [[0, 80 / 1.05], [5.6, 80]],
    draw(D, u, t) {
      const camP = SKY(D, t, 0), sp = D.at(camP);
      D.screen((g) => SC.inset(g, sp[0], sp[1], INS6[0], INS6[1], INS6[2], seg(u, camT6, camT6 + .9), (gg, s) => ST.allSky(gg, INS6[2] * s, t, .55 * eo(seg(u, red6, red6 + 1.2)))));
      D.label([INS6[0] + INS6[2] * .72, INS6[1] + INS6[2] * .72], 0, 'ALL-SKY CAM', '전천 카메라', { t0: camT6 + .1, dx: 40, dy: 120 });
    },
    lupe: { at: [[0, [330, 430]]], size: 200, keys: { look: [[0, [.4, .6]], [camT6, [.9, -.5]]], zoom: [[camT6 - .2, 0], [camT6 + .3, 1]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(a6 + camT6, 'servo'); ev(a6 + red6 + .3, 'sparkle');

  // 7) l7 — 같은 밤, 전천 카메라 화면을 크게: 오로라. 21년 만
  const a7 = S('l7') - .2, INS7 = [760, 430, 300], aurT7 = wd('l7', '오로라') - a7;
  add(a7, {
    bg: 'night', cam: { at: [[0, [960, 430]], [5.6, [975, 415]]], zoom: [[0, 1.02], [5.6, 1.05]] }, fov: [[0, 80 / 1.02], [5.6, 80 / 1.05]],
    draw(D, u, t) {
      const camP = SKY(D, t, 0), sp = D.at(camP);
      D.screen((g) => SC.inset(g, sp[0], sp[1], INS7[0], INS7[1], INS7[2], 1, (gg, s) => ST.allSky(gg, INS7[2] * s, t, .55 + .45 * eo(seg(u, aurT7, aurT7 + 1.5)))));
    },
    lupe: { at: [[0, [250, 330]]], size: 190, keys: { look: [[0, [.8, .2]]], smile: [[aurT7, 0], [aurT7 + .5, 1]], blush: [[aurT7, 0], [aurT7 + .5, 1]] } },
  });
  const n21 = wd('l7', '이십일');
  big(Math.min(n21 - .1, wd('l7', '한국에서')), E('l7') + .6, '21', '년 만', { x: 1480, y: 560, tag: '한국에서 찍힌 오로라' });
  ev(n21, 'hit', { kind: 'glock' }); ev(a7 + aurT7 + .2, 'sparkle');

  // 8) l8 — 렌즈(전천 카메라 원) 속으로 → 2024년 5월의 지구: 오로라 띠가 내려온다. 해 쪽에 '역사 최고' 링
  const a8 = S('l8') - .3, EX8 = 900, EY8 = 600, ER8 = 360, V8 = { lon: 127, lat: 45 };
  const d1f8 = 46, edge8 = ST.bandEdge(EX8, EY8, ER8, V8, POLE, d1f8, 1), boh8 = B.earthAt(EX8, EY8, ER8, V8, ...BOH);
  const sight8 = wd('l8', '역사') - a8, RING8 = [300, 260], z8 = [[0, 1], [6.2, 1.03]];
  add(a8, {
    bg: 'night', cam: { at: [[0, [960, 540]], [6.2, [940, 555]]], zoom: z8 }, fov: fovZ(EARTH(ER8), z8),
    draw(D, u, t) {
      D.stars(8, 170);
      const k = eo(seg(u, .6, 3.4));
      D.layer(1, () => { B.earth(D.g, EX8, EY8, ER8, { ...V8, sun: [-1, -.3], phase: 1.25, lights: .9, clouds: 4, cloudT: t }); ST.auroraBand(D.g, EX8, EY8, ER8, V8, { pole: POLE, d0: 14 + (d1f8 - 25) * k, d1: 22 + (d1f8 - 22) * k, t }); B.marker(D.g, boh8[0], boh8[1], 5, C.sun); });
      D.label(edge8, 1, '2024 · G5', '가장 센 등급', { t0: 2.2, dx: 120, dy: -90, light: true });
      D.screen((g) => { if (u > sight8 + .2) B.marker(g, RING8[0], RING8[1], 7 * Math.min(1, spr(u, sight8 + .2)), C.sun); });
      D.sight(D.lupeLens(), RING8, sight8, { dur: .8 });
      D.ring(RING8, 0, 34, { t0: sight8 + .8, tag: '1859', text: '역사 최고' });
    },
    lupe: { at: [[0, [1640, 600]]], size: 200, keys: { look: [[0, [-.9, -.2]], [sight8 - .3, [-.9, -.2]], [sight8, [-1, -.6]]], tilt: [[0, 0], [2.4, 0], [2.8, -10]] } },
  }, { type: 'lens', at: [INS7[0], INS7[1]], d: 1.2 });
  fact(S('l8') + .3, E('l8') - .2, 'NASA');
  ev(a8 + sight8, 'sight', { n: 12, dur: .8 }); ev(a8 + sight8 + .95, 'lock');

  // 9) l9 — 링으로 뛰어들어 1859년의 해: 해 위의 하얀 빛 두 덩이(캐링턴 사건)
  const a9 = S('l9') - .3, SX9 = 960, SY9 = 1520, SR9 = 1000, z9 = [[0, 1], [5.5, 1.04]], pop9 = Math.max(1.4, wd('l9', '천팔백') - a9);
  const W9 = [[1010, 705, 26], [1105, 682, 20]];
  add(a9, {
    bg: 'night', light: true, cam: { at: [[0, [960, 540]], [5.5, [1000, 600]]], zoom: z9 }, fov: fovZ(SUN(SR9), z9),
    draw(D, u, t) {
      D.stars(13, 160);
      D.layer(1, () => {
        B.sun(D.g, SX9, SY9, SR9, { glow: .45 }); ST.sunSpots(D.g, SX9, SY9, SR9, -1.48, .78, 9, 7);
        W9.forEach(([x, y, r], i) => { const k = Math.min(1.15, spr(u, pop9 + i * .35, 12, 6)); if (k > 0) { D.g.fillStyle = C.creamD; D.g.beginPath(); D.g.ellipse(x, y, r * 1.5 * k, r * k, -.3, 0, 7); D.g.fill(); D.g.fillStyle = C.cream; D.g.beginPath(); D.g.ellipse(x - 3, y - 2, r * 1.1 * k, r * .7 * k, -.3, 0, 7); D.g.fill(); } });
        if (u > pop9 && u < pop9 + 1.2) sparkle(D.g, 1060, 660, 30 * Math.sin(Math.PI * (u - pop9) / 1.2), C.cream);
      });
      D.label([1060, 690], 1, '1859 · CARRINGTON', '캐링턴 사건', { t0: pop9 + .3, dx: 140, dy: -250 });
    },
    lupe: { at: [[0, [1650, 300]]], size: 190, keys: { look: [[0, [-.7, .5]]], tilt: [[pop9, 0], [pop9 + .4, 12]], wide: [[pop9, 0], [pop9 + .3, .7]] } },
  }, { type: 'ring', at: RING8, d: 1.2 });
  fact(S('l9') + .2, E('l10') + .2, 'NOAA');
  ev(a9 + pop9, 'sparkle');

  // 10) l10 — 1859년의 지구(아메리카 쪽 밤): 붉은 띠가 북쪽에서 카리브해까지 내려온다. 북에서 남으로 따라가며 물러나기
  const a10 = S('l10') - .3, EX10 = 960, EY10 = 560, ER10 = 420, V10 = { lon: -78, lat: 32 };
  const cuba = B.earthAt(EX10, EY10, ER10, V10, -78.5, 22), z10 = [[0, 1.35], [3.9, 1]];
  add(a10, {
    bg: 'night', cam: { at: [[0, [960, 290]], [3.9, [960, 560]]], zoom: z10 }, fov: fovZ(EARTH(ER10), z10),
    draw(D, u, t) {
      D.stars(17, 170);
      const k = eo(seg(u, .2, 3.4));
      D.layer(1, () => { B.earth(D.g, EX10, EY10, ER10, { ...V10, sun: [1, -.2], phase: 1.45, lights: 0, clouds: 6, cloudT: t }); ST.auroraBand(D.g, EX10, EY10, ER10, V10, { pole: POLE, d0: 16 + 30 * k, d1: 26 + 42 * k, t }); B.marker(D.g, cuba[0], cuba[1], 6, C.sun); });
      D.label(cuba, 1, 'CARIBBEAN', '카리브해까지', { t0: wd('l10', '카리브') - a10, dx: -150, dy: 150, light: true });
    },
  }, { type: 'out', at: [1700, 230], d: 1.1 });
  ev(a10 + .3, 'wind', { d: 3 });

  // 11) l11 — 오늘의 해로 돌아온다: 플레어 자리에 링
  const a11 = S('l11') - .3, SX11 = 600, SY11 = 590, SR11 = 360, FA11 = -.18, FP11 = ST.limbPoint(SX11, SY11, SR11, FA11), z11 = [[0, 1], [5.9, 1.05]];
  const ring11 = wd('l11', '오늘') - a11;
  add(a11, {
    bg: 'night', cam: { at: [[0, [960, 540]], [5.9, [990, 535]]], zoom: z11 }, fov: fovZ(SUN(SR11), z11),
    draw(D, u, t) {
      D.stars(21, 170);
      D.layer(1, () => { K_G.g = D.g; B.sun(D.g, SX11, SY11, SR11); ST.sunSpots(D.g, SX11, SY11, SR11, FA11, .85, 6, 5); flareAt(SX11, SY11, SR11, FA11, 150, u, .4 + .6 * Math.min(1, spr(u, ring11, 9, 5))); });
      D.ring(FP11, 1, 48, { t0: ring11, tag: 'TODAY', text: '오늘 다시' });
    },
    lupe: { at: [[0, [1600, 290]]], size: 210, keys: { look: [[0, [-.9, .3]]], wide: [[ring11, 0], [ring11 + .3, 1]], hop: [ring11 + .5] } },
  }, { type: 'out', at: [1820, 640], d: 1.2 });
  ev(a11 + ring11 + .15, 'lock'); ev(a11 + ring11 + .5, 'pop');
  // IFVERSE 인트로(훅 바로 뒤)
  ident(E('l11') + .1, { no: '#0002', verse: '지구와 우주' });

  // 12) l12 — 별밭의 루페. 끝에 렌즈를 내밀고(확대) 그 렌즈 속으로
  const a12 = E('l11') + .4, end12 = S('l13') - .3 - a12, L12 = [1200, 560], LS12 = 270;
  const smile12 = wd('l12', '루페') - a12;
  const keys12 = { look: [[0, [-.5, -.2]], [smile12 + 1.2, [-.5, -.2]], [end12 - 1, [0, 0]]], smile: [[smile12, 0], [smile12 + .4, 1], [end12 - 1.3, 1], [end12 - 1, 0]], hop: [smile12 + .1], blink: [1.0], zoom: [[end12 - .9, 0], [end12 - .5, 1]] };
  const P12 = lupePose(end12, keys12), LENS12 = lupeLens(L12[0], L12[1] + P12.dy * LS12, LS12, P12);
  add(a12, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [end12, [1010, 540]]], zoom: [[0, 1], [end12, 1.03]] },
    draw(D, u, t) {
      D.stars(31, 230);
      D.layer(.3, () => B.sun(D.g, 330, 300, 14, { glow: 1.4 }));
      D.label([L12[0] - 130, L12[1] - 40], 0, null, '관측자 루페', { t0: Math.min(wd('l12', '관측자') - a12, 1.45), t1: end12 - .25, dx: -140, dy: -110 });
    },
    lupe: { at: [[0, L12]], size: LS12, keys: keys12 },
  });
  ev(a12 + smile12 + .1, 'pop'); ev(a12 + end12 - .9, 'servo');

  // 13) l13 — 렌즈 속으로 → 오전 8시의 지구(서울은 낮쪽). 해 쪽에 링
  const a13 = S('l13') - .3, EX13 = 760, EY13 = 600, ER13 = 420, V13 = { lon: 122, lat: 33 }, z13 = [[0, 1], [4.9, 1.02]];
  const seoul13 = B.earthAt(EX13, EY13, ER13, V13, ...SEOUL), RING13 = [1720, 640], ring13 = E('l13') - a13 - 1.7;
  add(a13, {
    bg: 'night', cam: { at: [[0, [900, 560]], [4.9, [880, 565]]], zoom: z13 }, fov: fovZ(EARTH(ER13), z13),
    draw(D, u, t) {
      D.stars(4, 170);
      D.layer(1, () => { B.earth(D.g, EX13, EY13, ER13, { ...V13, sun: [1, -.25], phase: .75, lights: .8, clouds: 2, cloudT: t }); B.marker(D.g, seoul13[0], seoul13[1], 6, C.sun); });
      D.label(seoul13, 1, 'SEOUL 08:00', '오전 8시', { t0: wd('l13', '서울') - a13, dx: -150, dy: -150, light: true });
      D.screen((g) => { if (u > ring13 - .2) B.sun(g, RING13[0], RING13[1], 12 * Math.min(1, spr(u, ring13 - .2)), { glow: 1.2 }); });
      D.ring(RING13, 0, 34, { t0: Math.max(ring13, 2.6), tag: 'SUN', text: '해 쪽', dx: -1 });
    },
    lupe: { at: [[0, [1600, 290]]], size: 200, keys: { look: [[0, [-.8, .5]], [2.4, [-.8, .5]], [2.8, [.4, 1]]] } },
  }, { type: 'lens', at: LENS12, d: 1.2 });
  clock(S('l13'), 'T+0초');
  ev(a13 + Math.max(ring13, 2.6) + .15, 'lock');

  // ── 해 세계(14~17): 해는 왼쪽 아래, 플레어는 오른쪽 위 가장자리, 태양 구름은 오른쪽(지구 쪽)으로
  const SXw = 600, SYw = 1000, SRw = 640, FAw = -.75, FPw = ST.limbPoint(SXw, SYw, SRw, FAw), BASE = SUN(SRw);
  const tL = S('l15') + .3, DIR = [Math.cos(-.25), Math.sin(-.25)];
  const cmeD = track([[tL, 30], [tL + 3.6, 720], [E('l16'), 1000], [E('l17') + 1.5, 1230]]), cmeR = track([[tL, 40], [tL + 3.6, 220], [E('l16'), 290], [E('l17') + 1.5, 330]]);
  const cmeAt = (t) => { const d = cmeD(t); return [FPw[0] + DIR[0] * d, FPw[1] + DIR[1] * d, cmeR(t)]; };
  const flash14 = wd('l14', '번쩍');
  const sunW = (D, u, t) => {
    D.stars(23, 180);
    D.layer(1, () => {
      K_G.g = D.g; B.sun(D.g, SXw, SYw, SRw); ST.sunSpots(D.g, SXw, SYw, SRw, FAw, .87, 7, 9);
      flareAt(SXw, SYw, SRw, FAw, 260, t, .45 + .55 * Math.min(1, spr(t, flash14, 9, 5)));
      ST.flash(D.g, FPw[0], FPw[1], 70, seg(t, flash14, flash14 + .8));
      if (t > tL) { const [x, y, r] = cmeAt(t); B.cme(D.g, x, y, r, -.25, 5); }
    });
  };

  // 14) l14 — 해 쪽 링으로 뛰어들어 플레어로 밀기
  const a14 = S('l14') - .3, z14 = [[0, 1], [4.8, 1.22]], C14 = [[0, [960, 560]], [4.8, [1010, 560]]];
  add(a14, {
    bg: 'night', cam: { at: C14, zoom: z14 }, fov: fovZ(BASE, z14),
    draw(D, u, t) { sunW(D, u, t); D.label(FPw, 1, 'FLARE', '해 표면의 폭발', { t0: Math.min(wd('l14', '태양') - a14, wd('l14', '플레어') - a14 - .2), dx: 150, dy: -170 }); },
  }, { type: 'ring', at: RING13, d: 1.2 });
  ev(flash14, 'boom');

  // 15) l15 — 태양 구름이 지구 쪽(오른쪽)으로 튀어나온다: 따라가며 물러나기
  const a15 = S('l15') - .3, z15 = [[0, 1.22], [4.9, .74]];
  add(a15, {
    bg: 'night', cam: { at: [[0, [1010, 560]], [4.9, [1480, 470]]], zoom: z15 }, fov: fovZ(BASE, z15),
    draw(D, u, t) { sunW(D, u, t); D.label(FPw, 1, 'FLARE', '해 표면의 폭발', { t0: -1, t1: 1.6, dx: 150, dy: -170 }); },
    lupe: { at: [[0, [1650, 250]]], size: 190, keys: { look: [[0, [-.9, .4]], [3, [-.2, .6]], [4.5, [.3, .5]]], wide: [[.6, 0], [1, .8]] } },
  });
  ev(tL, 'whoosh', { d: 2 });

  // 16) l16 — 구름 가까이: 돋보기 속 플라스마(전기를 띤 알갱이)
  const a16 = S('l16') - .3, z16 = [[0, .95], [4.3, .98]], INS16 = [520, 380, 220];
  add(a16, {
    bg: 'night', cam: { at: [[0, [1640, 430]], [4.3, [1700, 420]]], zoom: z16 }, fov: fovZ(BASE, z16),
    draw(D, u, t) {
      sunW(D, u, t);
      const [x, y] = cmeAt(t), sp = D.at([x, y]);
      D.screen((g) => SC.inset(g, sp[0] - 60, sp[1], INS16[0], INS16[1], INS16[2], seg(u, .4, 1.2), (gg, s) => ST.plasma(gg, INS16[2] * s, t)));
      D.label([INS16[0] + 160, INS16[1] - 155], 0, 'PLASMA', '전기 띤 뜨거운 기체', { t0: Math.min(wd('l16', '전기') - a16 - .2, .9), dx: 70, dy: -40 });
    },
    lupe: { at: [[0, [1660, 230]]], size: 180, keys: { look: [[0, [-.6, .5]], [1, [-1, .1]]], zoom: [[.4, 0], [.8, 1]] } },
  });
  ev(a16 + .4, 'servo'); ev(a16 + .6, 'appear');

  // 17) l17 — 같은 구름이 화면 가운데, 둘레에 점선 테: 태양 구름
  const a17 = S('l17') + .9, z17 = [[0, .82], [6.5, .83]], ring17 = .5;
  const c17a = cmeAt(a17), c17b = cmeAt(a17 + 6.5);
  add(a17, {
    bg: 'night', cam: { at: [[0, [c17a[0] + 60, c17a[1] + 20]], [6.5, [c17b[0] + 60, c17b[1] + 20]]], zoom: z17 }, fov: fovZ(BASE, z17),
    draw(D, u, t) {
      sunW(D, u, t);
      const [x, y, r] = cmeAt(t), sp = D.at([x, y]), rs = D.size(r) * 1.35 * Math.min(1, spr(u, ring17));
      D.screen((g) => { if (u > ring17) { B.orbit(g, sp[0], sp[1], rs, rs, 0, C.cream, { dash: [10, 12], w: 4 }); } });
      D.label([x - r * .25, y - r * .55], 1, 'CME', '태양 구름', { t0: 1.2, dx: -150, dy: -190 });
    },
    lupe: { at: [[0, [1640, 470]]], size: 210, keys: { look: [[0, [-.9, .1]]], point: [[0, null], [.7, null], [1.1, [1150, 470]]], smile: [[4, 0], [4.4, .6]] } },
  });
  ev(a17 + ring17, 'click');
}
