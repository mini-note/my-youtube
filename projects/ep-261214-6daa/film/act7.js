// 7막 · 다시 오늘 · 진짜 달로 돌아오기 (l92–l103)
// 한반도 지도(인천·서울) → 링: 노을의 인천 단지, 밀물마다 바다가 들고 난다(서해안: 못 버팀) → 링: 바닷가 거리, 물이 들었다 빠지고 흙 자국
// → 구름 → 언덕 동네에서 본 서울(언덕은 그대로, 한강만 숨 쉼) → 링: 다리 위 준호 씨, 강가 길이 잠겼다 드러난다(서울: 한강이 바뀜)
// → 구름 → 우주(실제 비율): 달이 192,000 km 에서 384,400 km 제자리로 → 링: 달 가까이, 해마다 3.8 cm 멀어진다
// → 링: 고요의 바다의 레이저 반사경, 지구에서 온 레이저가 튀어 돌아간다 → 구름 → 오늘의 인천(실제): 9 m 가까이 오르내림
// → 옥상의 지민이네가 보통 크기 달을 본다 → 루페가 렌즈를 천천히 닫는다 → 손 흔들며 인사, 끝 제목
import { C, TAU, rng, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, sparkle, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const WIN = (() => { const R = rng(7007), a = []; for (let i = 0; i < 4096; i++) a.push(R()); return a; })();
// 아파트 한 동(1막과 같은 꼴). base = 땅 높이, n 층, fh 층 높이(px). o.day 면 낮 색
function apt(g, x, base, w, n, fh, o = {}) {
  const h = n * fh, top = base - h;
  shade(g, rrectP(x, top, w, h + 60, 3), o.col || '#333C84', o.colD || '#283070', 12, 0);
  fillP(g, rrectP(x - 6, top - 12, w + 12, 14, 4), o.cap || '#3D4894');
  const cols = Math.max(2, Math.floor((w - 16) / (o.cw || 30))), gap = (w - 16) / cols, s = (o.seed || 0) * 131, ww = Math.min(o.ww || 16, gap - 8);
  for (let f = 0; f < n; f++) for (let c = 0; c < cols; c++) { const on = WIN[(s + f * 17 + c * 5) % WIN.length] < (o.lit ?? .5); fillP(g, rrectP(x + 8 + c * gap + (gap - ww) / 2, top + f * fh + fh * .26, ww, fh * .48, 2), on ? (o.winOn || C.sun) : (o.winOff || '#232A66')); }
}
// 물 면(바다색 + 밝은 물결 줄 + 크림 물가 줄). y = 물 높이, yb = 아래 끝
function water(g, x0, x1, y, yb, t, seed = 1, o = {}) {
  if (yb <= y) return;
  fillP(g, rrectP(x0, y, x1 - x0, yb - y, 0), o.col || C.blueD);
  const R = rng(seed), L = x1 - x0, n = Math.min(90, Math.ceil(L / 70)), dep = Math.min(320, yb - y - 14);
  for (let i = 0; i < n; i++) { const ox = R() * L, oy = 10 + R() * Math.max(0, dep), w = 40 + R() * 70, sp = (R() < .5 ? -1 : 1) * (14 + R() * 22); if (dep < 6) continue; const x = x0 + ((((ox + t * sp) % L) + L) % L); fillP(g, rrectP(x, y + oy, w, 5, 3), o.rip || C.blue); }
  fillP(g, rrectP(x0, y - 4, x1 - x0, 8, 4), C.cream);
}
// 가게 한 채(2층): 벽 + 창 + 줄무늬 차양 + 가게 창 + 문
function shop(g, x, base, w, h, wall, aw) {
  shade(g, rrectP(x, base - h, w, h, 4), wall, '#C9B79A', -8, 0);
  fillP(g, rrectP(x - 8, base - h - 14, w + 16, 18, 4), '#7A6FA8');
  for (const k of [.16, .6]) shade(g, rrectP(x + w * k, base - h + 40, w * .24, h * .2, 4), C.n3, C.n2, -4, -4);
  const ay = base - h * .5;
  fillP(g, polyP([[x - 10, ay], [x + w + 10, ay], [x + w - 6, ay + 46], [x + 6, ay + 46]]), aw);
  for (let i = 0; i < 6; i++) fillP(g, rrectP(x + 10 + (i * (w - 20)) / 6, ay + 4, (w - 20) / 12, 38, 2), C.cream);
  shade(g, rrectP(x + 20, ay + 70, w * .44, base - ay - 92, 4), C.day3, C.day2, -4, -4);
  fillP(g, rrectP(x + w * .62, ay + 70, w * .26, base - ay - 70, 4), '#7A5A8C');
}
// 언덕 집(3막과 같은 꼴)
function house(g, x, y, w, h, col, roof) {
  shade(g, rrectP(x, y - h, w, h, 3), col, '#C9B79A', -6, 0);
  fillP(g, polyP([[x - 10, y - h + 2], [x + w / 2, y - h - h * .55], [x + w + 10, y - h + 2]]), roof);
  fillP(g, rrectP(x + w * .35, y - h * .55, w * .3, h * .55, 3), '#7A5A8C');
}
// 넥타이(준호 씨): G.person 과 같은 발끝 x, y, 키 h
function tie(g, x, y, h) { const s = h / 180; fillP(g, polyP([[x - 3 * s, y - 138 * s], [x + 3 * s, y - 138 * s], [x + 5 * s, y - 104 * s], [x, y - 96 * s], [x - 5 * s, y - 104 * s]]), C.cream); }
function arrow(g, x0, y0, x1, y1, w, col = C.cream, colD = C.creamD) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
  const hl = Math.min(L * .55, w * 2.1);
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.2], [L, 0], [L - hl, w * 1.2], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, -w * .28);
  g.restore();
}
// 레이저 반사경(아폴로 11, 폭 46cm): 땅 위 받침 + 지구 쪽으로 기운 판 + 모서리 거울 격자
// (x, y) = 받침이 땅에 닿는 가운데. 판 가운데는 y - h*.8
function reflector(g, x, y, w, k) {
  const h = w * .66, py = y - h * .8;
  line(g, [[x - w * .3, y - h * .05], [x - w * .16, py + h * .1]], C.rockD, w * .045); line(g, [[x + w * .3, y - h * .05], [x + w * .16, py + h * .1]], C.rockD, w * .045);
  shade(g, rrectP(x - w * .62, y - h * .16, w * 1.24, h * .2, 6), C.rock, C.rockD, 0, -6);
  g.save(); g.translate(x, py); g.rotate(-.28);
  shade(g, rrectP(-w / 2, -h / 2, w, h, 10), '#C9C4E6', C.rockD, -8, -8);
  fillP(g, rrectP(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6), C.n2);
  const nx = 9, ny = 6, cw = (w - 40) / nx, chh = (h - 40) / ny;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cx = -w / 2 + 20 + cw * (i + .5), cy = -h / 2 + 20 + chh * (j + .5); fillP(g, circleP(cx, cy, Math.min(cw, chh) * .38), C.n3); fillP(g, circleP(cx - 2, cy - 2, Math.min(cw, chh) * .14), k > 0 && (i + j) % 3 === 0 ? C.sun : C.mist); }
  g.restore();
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, title, seg, eo, eio, spr, track } = K;
  const cm = (atK, zK) => {
    const at = track(atK), lz = track(zK.map(([u, z]) => [u, Math.log(z)])); const z = (u) => Math.exp(lz(u));
    const scrF = (p, f, u) => { const c = at(u), zz = Math.pow(z(u), f), Cx = 960 + (c[0] - 960) * f, Cy = 540 + (c[1] - 540) * f; return [(p[0] - Cx) * zz + 960, (p[1] - Cy) * zz + 540]; };
    return { cam: { at: atK, zoom: zK }, at, z, scr: (p, u) => scrF(p, 1, u), scrF };
  };
  const fovK = (F0, zK) => zK.map(([u, z]) => [u, F0 / z]);

  // ── 시각(숏 경계는 문장·낱말 시각에서)
  const ch0 = S('l92') - .3, ch1 = ch0 + 5.5;
  const a1 = S('l92') - .4, a2 = Math.max(ch1 + 1.35, wd('l93', '못합니다') + .1), a3 = Math.max(a2 + 4.2, wd('l94', '동네는') - .3), a4 = S('l95') - .3, a5 = S('l96') - .3;
  const a6 = S('l97') - .3, a7 = S('l98') - .3, a8 = S('l99') - .3, a9 = S('l100') - .3, a10 = S('l101') - .3, a11 = S('l102') - .4, a12 = S('l103') - .3;
  const END = K.T.DUR;

  chapter(ch0, ch1, '7막', '다시 오늘', '진짜 달로 돌아오기');
  clock(ch0, null);

  // ── 7-1 (l92–l93 앞) 한반도 지도: 인천(해 노랑)과 서울(크림). 인천 쪽으로 밀며 루페가 링을 잠근다
  const KX = Math.cos((37 * Math.PI) / 180), MB = [-500, -200, 2720, 1480], MO = { lon0: 121.2, lon1: 133, lat0: 32.4, lat1: 40 };
  const MSC = Math.min(MB[2] / ((MO.lon1 - MO.lon0) * KX), MB[3] / (MO.lat1 - MO.lat0));
  const mapAt = (lon, lat) => [MB[0] + (lon - MO.lon0) * KX * MSC, MB[1] + (MO.lat1 - lat) * MSC];
  const INC = mapAt(...B.CITY.인천), SEO = mapAt(...B.CITY.서울);
  const durA = a2 - a1, lockA = durA - .55, sightA = lockA - .7;
  const zA = [[0, 1.0], [durA, 1.5]], camA = cm([[0, [600, 470]], [durA, [420, 360]]], zA);
  add(a1, {
    bg: 'night', cam: camA.cam, fov: fovK(1920 * 111200 / MSC, zA),
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => B.koreaMap(g, MB, MO));
      D.screen((gg) => { const s = D.at(SEO), i = D.at(INC); B.marker(gg, s[0], s[1], 7, C.cream); B.marker(gg, i[0], i[1], 7, C.sun); });
      D.sight(D.lupeLens(), D.at(INC), sightA, { dur: .6 });
      D.ring(INC, 1, 30, { t0: lockA });
    },
    lupe: { at: [[0, [300, 250]]], size: 180, keys: { look: [[0, [.8, .4]]], zoom: [[0, 0], [sightA - .3, 0], [sightA, 1]], tilt: [[0, 0], [sightA, -6]] } },
  });
  ev(a1 + sightA - .3, 'servo'); ev(a1 + sightA, 'sight', { n: 12, dur: .6 }); ev(a1 + lockA, 'lock');
  const ringA = camA.scr(INC, durA);

  // ── 7-2 (l93) 링 → 노을의 인천 단지(이 우주, 두 배 달): 밀물마다 바다가 1층 위까지 들었다 빠진다. 1층 = 24px = 3 m
  const GY = 820, FH = 24, BLK = [[130, 210, 16, 3], [420, 240, 18, 7], [740, 210, 14, 11]];
  const durB = a3 - a2, perB = 2.3, lockB = durB - .85, RB = [1060, GY - 12];
  const wlB = (u) => lerp(GY + 34, GY - FH * 1.5, .5 - .5 * Math.cos((TAU * Math.max(0, u - .3)) / perB));
  const zB = [[0, 1.12], [durB, 1.07]], camB = cm([[0, [900, 560]], [durB, [870, 545]]], zB);
  add(a2, {
    bg: 'dusk', light: true, cam: camB.cam, fov: fovK(240, zB),
    draw(D, u, t) {
      const g = D.g, wl = wlB(u);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 780 }));
      D.layer(.45, () => B.moon(g, 1480, 240, 150, { sun: [-1, -.15], phase: .12 }));
      D.layer(.6, () => { fillP(g, rrectP(-3000, 712, 9000, 3000, 0), C.blue); const R = rng(8); for (let i = 0; i < 22; i++) fillP(g, rrectP(1150 + R() * 900, 724 + R() * 110, 30 + R() * 60, 4, 2), C.day3); });
      D.layer(1, () => {
        fillP(g, rrectP(-3000, GY, 4240, 2400, 0), '#3A3F8F'); fillP(g, rrectP(-3000, GY, 4240, 10, 0), '#4A4E96');
        for (const [x, w, n, s] of BLK) apt(g, x, GY, w, n, FH, { seed: s, lit: .45 });
        for (const x of [70, 380, 680, 990]) G.tree(g, x, GY, 64, { col: '#2E9C80', colD: '#227A66', trunk: '#4A3F7A' });
        shade(g, rrectP(1150, GY - 34, 90, 2400, 6), '#6E6AA8', '#57538F', 8, 0);
        if (wl < GY) water(g, -3000, 1150, wl, GY + 6, t, 3);
        water(g, 1240, 6000, wl, 3400, t, 5);
      });
      D.label([600, GY - 12], 1, 'WEST COAST', '서해안: 못 버팀', { t0: .45, dx: 110, dy: -330 });
      D.sight(D.lupeLens(), D.at(RB), lockB - .75, { dur: .6 });
      D.ring(RB, 1, 30, { t0: lockB });
    },
    lupe: { at: [[0, [300, 290]]], size: 190, keys: { look: [[0, [.7, .7]], [lockB - 1, [.8, .8]]], tilt: [[0, 0], [1.0, -9], [2.4, -9], [3.0, 0]], wide: [[0, .2], [1.2, .5]], zoom: [[0, 0], [lockB - 1.05, 0], [lockB - .75, 1]] } },
  }, { type: 'ring', at: ringA, d: 1.2 });
  ev(a2 + .5, 'wave'); ev(a2 + .5 + perB, 'wave');
  ev(a2 + lockB - 1.05, 'servo'); ev(a2 + lockB - .75, 'sight', { n: 12, dur: .6 }); ev(a2 + lockB, 'lock');
  const ringB = camB.scr(RB, durB);

  // ── 7-3 (l94) 링 → 바닷가 거리(1 m = 80 px): 물이 거리로 들었다 빠지고, 벽에 물 자국과 흙이 남는다. 주민이 짐을 안고 걸어 나간다
  const GY2 = 860, durC = a4 - a3, H2 = 136;
  const wlC = track([[0, GY2 + 60], [1.5, GY2 - 46], [2.5, GY2 - 46], [4.0, GY2 + 60]]);
  const xC = track([[0, 1500], [durC, 780]]);
  const SHOPS = [[-420, 380, 470, '#F3D9B5', C.coral], [0, 330, 420, C.cream, C.lilacD], [380, 360, 450, '#F3D9B5', C.mintD], [790, 340, 430, C.cream, C.coralD], [1180, 380, 470, '#F3D9B5', C.lilac], [1610, 330, 440, C.cream, C.mint]];
  const MUD = (() => { const R = rng(91), a = []; for (let i = 0; i < 16; i++) a.push([-300 + R() * 2300, GY2 + 24 + R() * 150, 30 + R() * 50]); return a; })();
  const zC = [[0, 1.15], [durC, 1.05]], camC = cm([[0, [1180, 650]], [durC, [920, 620]]], zC);
  add(a3, {
    bg: 'dusk', light: true, cam: camC.cam, fov: fovK(1920 / 80, zC),
    draw(D, u, t) {
      const g = D.g, wl = wlC(u) + 3 * Math.sin(t * 2.2), km = eo(seg(u, 2.9, 3.9)), x = xC(u);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 640 }));
      D.layer(.3, () => B.moon(g, 560, 150, 110, { sun: [-1, -.15], phase: .12 }));
      D.layer(1, () => {
        fillP(g, rrectP(-1600, GY2, 5000, 1400, 0), C.rockD); fillP(g, rrectP(-1600, GY2, 5000, 22, 0), C.rock);
        for (let xx = -1500; xx < 3000; xx += 220) fillP(g, rrectP(xx, GY2 + 120, 120, 10, 5), C.rock);
        for (const [sx, w, h, wall, aw] of SHOPS) shop(g, sx, GY2, w, h, wall, aw);
        if (km > 0) { fillP(g, rrectP(-1600, GY2 - 50, 5000, 6, 3), '#B8A07C'); for (const [mx, my, mw] of MUD) fillP(g, ellipseP(mx, my, mw * km, 8 * km, 0), C.sandD); }
        const r = G.person(g, x, GY2 + 6, H2, 'walk', { top: '#9BD35A', low: C.ink, flip: true, phase: t * 1.5, mood: 'worry', arms: [.5, .62] });
        shade(g, rrectP(r.hand[0] - 30, r.hand[1] - 34, 54, 44, 6), C.sand, C.sandD, -4, 0);
        if (wl < GY2 + 30) water(g, -1600, 3400, wl, GY2 + 600, t, 12);
      });
    },
    lupe: { at: [[0, [1660, 280]]], size: 170, keys: { look: [[0, [-.6, .8]], [3.0, [-.8, .6]]], tilt: [[0, 0], [1.4, 8], [3.2, 0]], wide: [[0, .3], [1.4, .7], [3.6, .3]] } },
  }, { type: 'ring', at: ringB, d: 1.2 });
  ev(a3 + .5, 'wave'); ev(a3 + 1.1, 'splash');

  // ── 7-4 (l95) 구름 → 언덕 동네에서 본 서울(노을): 언덕 집과 사람은 그대로, 강만 숨 쉰다 → 다리에 링
  const durD = a5 - a4, lockD = durD - .8, RD = [1300, 760];
  const zD = [[0, 1.12], [durD, 1.04]], camD = cm([[0, [620, 640]], [durD, [960, 590]]], zD);
  add(a4, {
    bg: 'dusk', light: true, cam: camD.cam, fov: fovK(20000, zD),
    draw(D, u, t) {
      const g = D.g, br = .5 - .5 * Math.cos((TAU * u) / 3.2), lv = lerp(790, 722, br);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 660 }));
      D.layer(.3, () => B.moon(g, 820, 150, 90, { sun: [-1, -.2], phase: .15 }));
      D.layer(.5, () => {
        G.seoul(g, { y: 700, seed: 61, bridge: false, x0: -900, x1: 3000 });
        fillP(g, rrectP(-900, lv, 3900, 900, 0), C.blue); for (let i = 0; i < 14; i++) fillP(g, rrectP(-800 + i * 280 + ((t * 20) % 280), lv + 30 + (i % 3) * 40, 90, 5, 3), C.day3);
        fillP(g, rrectP(-900, lv - 4, 3900, 8, 4), C.cream);
        fillP(g, rrectP(-900, 748, 3900, 16, 4), C.creamD); for (let x = -840; x < 3000; x += 180) fillP(g, rrectP(x, 762, 18, 300, 3), '#D9C6A6');
      });
      D.layer(1, () => {
        shade(g, polyP([[-900, 700], [200, 735], [700, 820], [1100, 980], [1300, 1300], [-900, 1300]]), '#6BC79E', '#55B28A', 0, -12);
        house(g, -60, 760, 120, 96, C.cream, C.coral); house(g, 150, 790, 110, 90, C.creamD, C.lilacD); house(g, 360, 830, 120, 96, C.cream, C.coralD);
        G.tree(g, 560, 860, 150);
        G.person(g, 270, 812, 74, 'stand', { top: C.lilac, low: C.ink, mood: 'smile' });
        G.person(g, 470, 845, 60, 'stand', { body: 'child', top: C.sun, low: C.ink, mood: 'smile', arms: [.15, 1.4] });
      });
      D.sight(D.lupeLens(), D.at(RD, .5), lockD - .75, { dur: .6 });
      D.ring(RD, .5, 28, { t0: lockD });
    },
    lupe: { at: [[0, [1660, 320]]], size: 180, keys: { look: [[0, [-.8, .5]], [lockD - 1, [-.6, .8]]], smile: [[0, 0], [.9, .45]], zoom: [[0, 0], [lockD - 1.05, 0], [lockD - .75, 1]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(a4 + 1.3, 'wave');
  ev(a4 + lockD - 1.05, 'servo'); ev(a4 + lockD - .75, 'sight', { n: 12, dur: .6 }); ev(a4 + lockD, 'lock');
  const ringD = camD.scrF(RD, .5, durD);

  // ── 7-5 (l96) 링 → 다리 위 준호 씨(1 m = 60 px): 한강이 숨 쉴 때마다 강가 길이 잠겼다 드러난다
  const DK = 560, HJ = 105, durE = a6 - a5, uStopE = Math.min(durE - 2.4, 2.0);
  const lvE = (u) => lerp(990, 820, .5 - .5 * Math.cos((TAU * (u - .2)) / 3.4));
  const xE = track([[0, 760], [uStopE, 1010]]);
  const zE = [[0, 1.0], [durE, 1.07]], camE = cm([[0, [900, 610]], [durE, [960, 670]]], zE);
  add(a5, {
    bg: 'dusk', light: true, cam: camE.cam, fov: fovK(1920 / 60, zE),
    draw(D, u, t) {
      const g = D.g, lv = lvE(u), walking = u < uStopE, x = xE(u);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 700 }));
      D.layer(.35, () => { fillP(g, rrectP(-2000, 545, 6000, 2400, 0), C.blue); g.save(); g.translate(384, 300); g.scale(.6, .6); G.seoul(g, { y: 410, seed: 77, bridge: false, x0: -2200, x1: 3600 }); g.restore(); });
      D.layer(1, () => {
        // 왼쪽 강둑: 강가 길(벤치) + 계단
        shade(g, polyP([[-900, 872], [420, 872], [560, 1300], [-900, 1300]]), C.rock, C.rockD, 0, -10);
        for (let i = 0; i < 5; i++) fillP(g, rrectP(-900, 910 + i * 46, 1340 + i * 30, 8, 4), C.rockD);
        fillP(g, rrectP(-900, 862, 1320, 14, 6), '#8F8ABD');
        shade(g, rrectP(120, 820, 130, 14, 6), C.sand, C.sandD, 0, -4); fillP(g, rrectP(132, 834, 10, 32, 3), C.sandD); fillP(g, rrectP(228, 834, 10, 32, 3), C.sandD);
        G.tree(g, -120, 868, 220);
        water(g, -900, 3200, lv, 1500, t, 21, { col: C.blue, rip: C.day3 });
        // 다리: 기둥 → 상판 → 난간
        for (const px of [700, 1520]) shade(g, rrectP(px - 40, DK + 30, 80, 1000, 6), C.creamD, '#D9C6A6', -8, 0);
        shade(g, rrectP(-900, DK, 4000, 44, 6), C.cream, C.creamD, 0, -8);
        G.person(g, x, DK + 2, HJ, walking ? 'walk' : 'stand', { top: '#2B3A8C', low: C.ink, phase: t * 1.4, mood: walking ? 'calm' : 'worry', arms: walking ? undefined : [.15, track([[uStopE, .15], [uStopE + .6, .9]])(u)] });
        tie(g, x, DK + 2, HJ);
        line(g, [[-900, DK - 34], [3100, DK - 34]], '#7A6FA8', 6); for (let px = -880; px < 3100; px += 90) line(g, [[px, DK - 34], [px, DK]], '#7A6FA8', 5);
      });
      D.label([560, 870], 1, 'HAN RIVER', '서울: 한강이 바뀜', { t0: wd('l96', '한강이') - a5 - .3, dx: 90, dy: -150 });
    },
    lupe: { at: [[0, [1660, 280]]], size: 170, keys: { look: [[0, [-.7, .6]], [uStopE, [-.6, .9]]], wide: [[0, .2], [uStopE + .4, .6]], blink: [uStopE + 1.6] } },
  }, { type: 'ring', at: ringD, d: 1.2 });
  ev(a5 + .6, 'wave'); ev(a5 + 4.0, 'wave');

  // ── 우주(실제 비율, fov 5e8: 지구 r 24.5 · 192,000 km = 737 px · 384,400 km = 1,476 px)
  const PXS = 1920 / 5e8, EX = 230, EY = 540, ER = 6.371e6 * PXS, MR = 1.737e6 * PXS, DN = 1.92e8 * PXS, DO = 3.844e8 * PXS;

  // ── 7-6 (l97) 구름 → 우주: 달이 192,000 km 에서 제자리(384,400 km)로 돌아간다. 새 궤도 실선은 점선으로, 옛 궤도 점선은 실선으로
  const durF = a7 - a6, uM0 = .9, uM1 = Math.min(durF - 1.5, 3.0), lockF = durF - .7;
  const mxF = track([[uM0, EX + DN], [uM1, EX + DO]]);
  const zF = [[0, 1.3], [uM0, 1.25], [uM1, 1.0], [durF, .96]], camF = cm([[0, [820, 540]], [uM0, [900, 545]], [uM1, [968, 545]], [durF, [975, 545]]], zF);
  add(a6, {
    bg: 'night', cam: camF.cam, fov: fovK(5e8, zF),
    draw(D, u, t) {
      const k = eio(seg(u, uM0, uM1)), mx = mxF(u);
      D.stars(81, 170);
      D.screen((gg) => {
        const c = D.at([EX, EY]), zz = D.size(1), m = D.at([mx, EY]);
        B.orbit(gg, c[0], c[1], DN * zz, DN * zz, 0, k < .5 ? C.cream : C.mist, { dash: k < .5 ? [] : [2, 12], w: 3 });
        B.orbit(gg, c[0], c[1], DO * zz, DO * zz, 0, k < .5 ? C.mist : C.cream, { dash: k < .5 ? [2, 12] : [], w: 3 });
        B.earth(gg, c[0], c[1], Math.max(10, ER * zz), { lon: 127, lat: 25, sun: [-1, -.2], phase: .5, clouds: false });
        B.moon(gg, m[0], m[1], Math.max(5, MR * zz), { sun: [-1, -.2], phase: .5, craters: false });
        if (u < lockF) ringL(gg, m[0], m[1], 16, C.sun, 3);
      });
      D.sight(D.lupeLens(), D.at([mx, EY]), lockF - .6, { dur: .5 });
      D.ring([mx, EY], 1, 26, { t0: lockF });
    },
    lupe: { at: [[0, [1260, 250]]], size: 180, keys: { look: [[0, [-.5, .5]], [uM1, [.8, .6]]], smile: [[0, 0], [uM1 - .3, 0], [uM1, .7]], zoom: [[0, 0], [lockF - .85, 0], [lockF - .6, 1]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(a6 + uM0, 'whoosh', { d: uM1 - uM0 }); ev(a6 + lockF - .85, 'servo'); ev(a6 + lockF - .6, 'sight', { n: 10, dur: .5 }); ev(a6 + lockF, 'lock');
  const ringF = camF.scr([EX + DO, EY], durF);

  // ── 7-7 (l98) 링 → 달 가까이(r 260): '다가오지 않는다' 루페가 고개를 젓고, 달이 바깥으로 3.8 cm 씩 → 아폴로 11 자리에 링
  const MC = [1250, 560], MCR = 260, AP = [MC[0] + .4 * MCR, MC[1] - .01 * MCR], durG = a8 - a7;
  const uNo = wd('l98', '다가오지') - a7, uFar = wd('l98', '멀어지고') - a7 - .4, lockG = durG - .75;
  const zG = [[0, 1.0], [durG, 1.1]], camG = cm([[0, [1100, 560]], [durG, [1180, 560]]], zG);
  add(a7, {
    bg: 'night', cam: camG.cam, fov: fovK((1920 / MCR) * 1.737e6, zG),
    draw(D, u, t) {
      const g = D.g, ka = eo(seg(u, uFar, uFar + .8));
      D.stars(83, 150);
      D.layer(1, () => {
        line(g, [[MC[0] - MCR - 40, MC[1]], [-900, MC[1]]], C.mist, 3, [3, 14]);
        B.moon(g, MC[0], MC[1], MCR, { sun: [-1, -.25], phase: .35, seed: 9 });
        if (ka > 0) arrow(g, MC[0] + MCR + 30, MC[1], MC[0] + MCR + 30 + 160 * ka, MC[1], 22, C.coral, C.coralD);
      });
      D.sight(D.lupeLens(), D.at(AP), lockG - .6, { dur: .5 });
      D.ring(AP, 1, 24, { t0: lockG });
    },
    lupe: { at: [[0, [1700, 240]]], size: 170, keys: { look: [[0, [-.8, .5]], [lockG - .8, [-.8, .6]]], tilt: [[0, 0], [uNo, 0], [uNo + .2, -9], [uNo + .45, 9], [uNo + .7, -9], [uNo + .95, 0]], smile: [[0, .3], [uNo, 0], [uFar + .6, .4]], zoom: [[0, 0], [lockG - .85, 0], [lockG - .6, 1]] } },
  }, { type: 'ring', at: ringF, d: 1.2 });
  big(wd('l98', '해마다') - .1, a8 - .05, '3.8', 'cm', { x: 520, y: 470, tag: '해마다 멀어지는 거리' });
  fact(S('l98'), E('l99'), 'NASA');
  ev(wd('l98', '해마다'), 'hit', { kind: 'glock' }); ev(a7 + uFar, 'whoosh', { d: .8 });
  ev(a7 + lockG - .85, 'servo'); ev(a7 + lockG - .6, 'sight', { n: 10, dur: .5 }); ev(a7 + lockG, 'lock');
  const ringG = camG.scr(AP, durG);

  // ── 7-8 (l99) 링 → 고요의 바다의 레이저 반사경(폭 46 cm = 320 px): 지구에서 온 레이저가 거울에 닿아 튀어 돌아간다
  const RX0 = [900, 735], RW = 320, RX = [RX0[0], RX0[1] - RW * .66 * .8], durH = a9 - a8, ERth = [430, 200];
  const uL0 = Math.min(durH - 2.4, wd('l99', '레이저를') - a8 - .2), uHit = uL0 + .8, uL1 = uHit + .15;
  const zH = [[0, 1.0], [durH, 1.08]], camH = cm([[0, [880, 520]], [durH, [910, 560]]], zH);
  const STEPS = [[560, 790], [640, 830], [700, 900], [780, 940], [1180, 860], [1260, 905], [1330, 960]];
  add(a8, {
    bg: 'deep', cam: camH.cam, fov: fovK(1920 / (RW / .46), zH),
    draw(D, u, t) {
      const g = D.g, kh = seg(u, uHit, uHit + 1.2);
      D.stars(85, 120);
      D.layer(.3, () => B.earth(g, ERth[0], ERth[1], 64, { lon: 127, lat: 20, sun: [1, -.2], phase: .6, clouds: 5, cloudT: t }));
      D.layer(1, () => {
        fillP(g, polyP([[-900, 700], [400, 672], [1200, 680], [2900, 700], [2900, 1500], [-900, 1500]]), C.moonD);
        fillP(g, polyP([[-900, 740], [500, 724], [1400, 734], [2900, 760], [2900, 1500], [-900, 1500]]), C.moon);
        for (const [cx, cy, r] of [[180, 900, 90], [1540, 820, 60], [1240, 1040, 110], [-200, 800, 50]]) { fillP(g, ellipseP(cx, cy, r, r * .3, 0), C.moonD); fillP(g, ellipseP(cx + r * .1, cy + r * .05, r * .8, r * .22, 0), '#C8C3E8'); }
        for (const [sx, sy] of STEPS) fillP(g, rrectP(sx - 12, sy - 7, 24, 14, 6), C.moonD);
        reflector(g, RX0[0], RX0[1], RW, kh > 0 && kh < 1 ? 1 : 0);
        if (kh > 0 && kh < 1) sparkle(g, RX[0] - 40, RX[1] - 30, 70 * Math.sin(kh * Math.PI), C.sun);
      });
      const es = D.at(ERth, .3), rs = D.at([RX[0] - 40, RX[1] - 30]);
      D.sight(es, rs, uL0, { dur: .8 });
      D.sight([rs[0] + 14, rs[1] + 10], [es[0] + 20, es[1] + 16], uL1, { dur: .8, col: C.sun, r: 4 });
      D.label([RX[0] + 150, RX[1] - 90], 1, 'APOLLO 11', '레이저 반사경', { t0: wd('l99', '거울에') - a8 - .6, dx: 110, dy: -150 });
    },
    lupe: { at: [[0, [1640, 560]]], size: 190, keys: { look: [[0, [-.8, .2]], [uL0, [-.9, -.5]], [uHit, [-.9, .1]]], point: [[0, null], [.9, camH.scr([RX[0] + 120, RX[1] - 40], 1.4)]], wide: [[0, .2], [uHit, .8], [uHit + 1, .4]] } },
  }, { type: 'ring', at: ringG, d: 1.2 });
  ev(a8 + uL0, 'sight', { n: 14, dur: .8 }); ev(a8 + uHit, 'ring'); ev(a8 + uL1, 'sight', { n: 14, dur: .8 });

  // ── 7-9 (l100) 구름 → 오늘의 인천(실제, 낮, 1 m = 40 px): 방파제 앞 바닷물이 9 m 가까이 오르내린다. 옆에 아파트 3층(점선)
  const LO = 820, HI = 460, TOP = 400, WX = 1200, durI = a10 - a9, uFl = Math.max(1.6, wd('l100', '아파트') - a9 - .2);
  const wlI = (u) => lerp(LO, HI, .5 - .5 * Math.cos((TAU * (u - .1)) / 6.6));
  const zI = [[0, 1.0], [durI, 1.035]], camI = cm([[0, [900, 560]], [durI, [935, 575]]], zI);
  add(a9, {
    bg: 'day', light: true, cam: camI.cam, fov: fovK(1920 / 40, zI),
    draw(D, u, t) {
      const g = D.g, wl = wlI(u), kf = eo(seg(u, uFl, uFl + .8));
      D.layer(.2, () => G.sky(g, 'day', { horizon: 600 }));
      D.layer(.25, () => G.skyClouds(g, 72, 5, { drift: t * 10, y0: 40, h: 220 }));
      D.layer(.4, () => { fillP(g, rrectP(-2000, 560, 6000, 1200, 0), C.blue); for (let i = 0; i < 10; i++) fillP(g, rrectP(-1200 + i * 330 + ((t * 12) % 330), 590 + (i % 3) * 26, 80, 5, 3), C.day3); });
      D.layer(1, () => {
        fillP(g, polyP([[-1400, 900], [WX, 790], [WX, 1600], [-1400, 1600]]), C.sandD);
        water(g, -1400, WX, wl, 1600, t, 31, { col: C.blue, rip: C.day3 });
        // 방파제 벽(물 쪽 면) + 눈금, 위는 산책길과 잔디
        shade(g, rrectP(WX, TOP, 2400, 1400, 0), C.rock, C.rockD, -10, 0);
        for (let i = 0; i <= 9; i++) fillP(g, rrectP(WX + 6, LO - i * 40 - 2, i % 3 ? 16 : 30, 4, 2), C.ink);
        fillP(g, rrectP(WX, TOP - 14, 2400, 18, 6), C.mint);
        apt(g, 1600, TOP, 300, 14, 120, { seed: 4, lit: .3, col: '#F3E3C8', colD: C.creamD, cap: '#E3CFAE', winOn: C.day3, winOff: '#9FB8EE', cw: 70, ww: 40 });
        G.person(g, 1370, TOP - 10, 68, 'stand', { top: '#9BD35A', low: C.ink, flip: true, mood: 'calm' });
        // 아파트 3층(점선): 썰물 높이에서 밀물 높이까지
        if (kf > 0) for (let f = 0; f < 3; f++) { const y1 = LO - f * 120, y0 = y1 - 120 * kf; g.save(); g.strokeStyle = C.cream; g.lineWidth = 4; g.setLineDash([12, 10]); g.strokeRect(1010, y0, 150, y1 - y0); g.restore(); if (kf > .9) { fillP(g, rrectP(1035, y1 - 84, 30, 44, 4), C.cream); fillP(g, rrectP(1105, y1 - 84, 30, 44, 4), C.cream); } }
      });
      D.screen((gg) => SC.tape(gg, D.at([WX - 20, LO]), D.at([WX - 20, HI]), seg(u, .5, 1.6), { ticks: 9 }));
      D.label([WX - 20, HI], 1, 'TIDAL RANGE', '9m 가까이', { t0: 1.4, dx: -160, dy: -110 });
    },
    lupe: { at: [[0, [320, 300]]], size: 170, keys: { look: [[0, [.8, .6]], [3.4, [.8, .2]]], smile: [[0, .2]], blink: [2.2] } },
  }, { type: 'cloud', d: 1.1 });
  fact(S('l100'), E('l100'), '한국해양학회지');
  ev(a9 + .6, 'wave'); ev(a9 + 3.6, 'wave'); ev(a9 + .6, 'tick');

  // ── 옥상의 밤(1 m = 88 px): 보통 크기 달(r 75), 잔잔한 바다, 지민이네 가족
  const RF = 860;
  function rooftop(D, u, t, o = {}) {
    const g = D.g;
    D.layer(.2, () => G.sky(g, 'night', { horizon: 1100 }));
    D.stars(87, 150);
    D.layer(.3, () => B.moon(g, 560, 220, 75, { sun: [1, -.15], phase: .1 }));
    D.layer(.45, () => { fillP(g, rrectP(-3000, 700 + (o.sea || 0), 9000, 3000, 0), '#262E70'); const R = rng(17); for (let i = 0; i < 26; i++) fillP(g, rrectP(-400 + R() * 2600, 716 + R() * 160 + (o.sea || 0), 30 + R() * 70, 4, 2), R() < .4 ? C.moonD : '#30377A'); });
    D.layer(.6, () => { [[-700, 260, 12], [-380, 220, 9], [1900, 280, 11], [2240, 240, 14]].forEach(([x, w, n], i) => apt(g, x, 860, w, n, 30, { seed: 60 + i, lit: .35, col: '#262C6C', colD: '#20265E', cap: '#2C3374' })); });
    D.layer(1, () => {
      // 옥상 끝 낮은 담(사람 뒤) → 바닥(타일 줄) → 물탱크·안테나·화분 → 가족(담 앞에 선다)
      shade(g, rrectP(-1500, RF - 48, 5000, 48, 4), C.n3, '#283070', 0, -8); fillP(g, rrectP(-1500, RF - 56, 5000, 12, 5), '#3D4894');
      fillP(g, rrectP(-1500, RF, 5000, 1200, 0), '#2A3274');
      for (let i = 0; i < 6; i++) fillP(g, rrectP(-1500, RF + 40 + i * i * 22, 5000, 4, 2), '#30377A');
      shade(g, rrectP(1560, RF - 210, 170, 210, 10), C.n3, C.n2, -8, 0); fillP(g, rrectP(1580, RF - 232, 130, 24, 8), C.n3);
      line(g, [[1490, RF], [1490, RF - 300]], C.mist, 5); line(g, [[1460, RF - 260], [1520, RF - 260]], C.mist, 4);
      for (const px of [700, 820]) { shade(g, rrectP(px - 26, RF - 46, 52, 50, 8), C.coralD, '#C23F3B', -4, 0); shade(g, circleP(px, RF - 70, 34), C.mintD, '#1C8F6F', -5, -5); }
      const fam = [[1180, 150, C.mint, C.ink, false, 'up', 0], [1290, 142, C.coral, C.lilacD, true, 'up', 0], [1060, 100, C.mint, C.coralD, false, o.childPose || 'point', 1]];
      for (const [x, h, top, low, long, pose, ch] of fam) G.person(g, x, RF + 4, h, pose, { body: ch ? 'child' : 'adult', top, low, long, hair: long ? '#3A2E5E' : undefined, flip: true, phase: t * .8, mood: o.mood?.(ch) || 'smile' });
    });
  }

  // ── 7-10 (l101) 옥상의 지민이네가 보통 크기 달을 본다 → 물러나 하늘로. '저 거리' = 달에서 바다로 내려오는 점선
  const durJ = a11 - a10, uS = wd('l101', '저') - a10 - .1;
  const zJ = [[0, 1.7], [durJ, 1.0]], camJ = cm([[0, [1180, 700]], [durJ, [900, 520]]], zJ);
  add(a10, {
    bg: 'night', cam: camJ.cam, fov: fovK(1920 / 88, zJ),
    draw(D, u, t) {
      rooftop(D, u, t, { sea: -10 * eo(seg(u, uS + .8, uS + 1.8)), mood: (ch) => (ch && u < 1.4 ? 'wow' : 'smile') });
      D.sight(D.at([560, 300], .3), D.at([620, 700], .45), uS, { dur: .8, col: C.cream });
    },
    lupe: { at: [[0, [280, 560]]], size: 180, keys: { look: [[0, [.8, -.2]], [uS - .3, [.6, -.6]], [uS + .8, [.6, .6]]], smile: [[0, .3], [1.2, .7]] } },
  });
  ev(a10 + .5, 'sparkle'); ev(a10 + uS, 'sight', { n: 12, dur: .8 }); ev(a10 + uS + 1.0, 'wave');

  // ── 7-11 (l102) 루페 가까이: 달을 올려다보며 렌즈를 천천히 닫는다
  const durK = a12 - a11, uC0 = wd('l102', '천천히') - a11 - .2, uC1 = Math.min(durK - .2, E('l102') - a11);
  const zK = [[0, 1.25], [durK, 1.3]], camK = cm([[0, [700, 430]], [durK, [690, 420]]], zK);
  add(a11, {
    bg: 'night', cam: camK.cam, fov: fovK(1920 / 88, zK),
    draw(D, u, t) { rooftop(D, u, t, { childPose: 'up' }); },
    lupe: { at: [[0, [1240, 620]]], size: 380, keys: { look: [[0, [-.5, -.6]], [uC0, [-.4, -.5]]], smile: [[0, .2], [uC0, .3]], lid: [[0, 0], [uC0, 0], [uC1, .8]], blush: [[0, .2], [uC1, .5]] } },
  });

  // ── 7-12 (l103) 물러나기: 루페가 화면을 보며 손 흔들어 인사(웃는 렌즈) → 끝 제목 → 마지막에 렌즈를 닫는다
  const durL = Math.max(4, END - a12), uW = Math.max(.6, wd('l103', '관측루페') - a12 - .6);
  const waveK = [[0, .35], [uW, .35]]; for (let i = 0; i < 6; i++) waveK.push([uW + .3 + i * .32, i % 2 ? 2.1 : 2.7]); waveK.push([uW + .3 + 6 * .32 + .4, .35]);
  const zL = [[0, .92], [durL, .86]], camL = cm([[0, [960, 470]], [durL, [960, 485]]], zL);
  add(a12, {
    bg: 'night', cam: camL.cam, fov: fovK(1920 / 88, zL),
    draw(D, u, t) { rooftop(D, u, t, { childPose: 'wave' }); },
    lupe: { at: [[0, [1650, 470]]], size: 240, keys: { look: [[0, [-.3, -.2]], [.8, [0, 0]]], smile: [[0, .3], [.7, 1], [durL - 1.3, 1], [durL - .9, .3]], armR: waveK, lid: [[0, 0], [durL - 1.0, 0], [durL - .3, 1]], hop: [uW + .1] } },
  });
  title(S('l103') - .1, END, '달이 절반 거리로 온다면', '관측루페 #0004');
  ev(S('l103'), 'chime'); ev(a12 + uW + .1, 'pop');
}
