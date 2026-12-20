// 1막 「하늘에 지구가 하나 더」 (l1–l15, 0초). 훅 → 관측루페 인트로 → 다리 위의 사람들 → 달과 같은 거리 → 엄지손톱 → 그림자 → 저쪽 한반도.
// 하늘의 새 지구는 사람 크기 시야 60° = 1920px 기준 지름 61px(반지름 30.5). 두 지구 숏은 fov 5e8(지구 반지름 24.5px, 중심 거리 1,476px).
import { C, W, H, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, halo, sparkle, line, ring, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const darker = (c, k = .22) => mixCol(c, C.ink, k);
// 옆에서 본 자동차(오른쪽을 본다). x 가운데, y 바퀴 바닥
function car(g, x, y, w, col, o = {}) {
  const h = w * .3, cd = darker(col);
  shade(g, rrectP(x - w / 2, y - h * .98, w, h * .62, h * .2), col, cd, 0, -h * .08);
  shade(g, rrectP(x - w * .3, y - h * 1.38, w * .52, h * .5, h * .2), col, cd, 0, -h * .06);
  fillP(g, rrectP(x - w * .25, y - h * 1.3, w * .2, h * .36, h * .08), C.n2);
  fillP(g, rrectP(x - w * .01, y - h * 1.3, w * .19, h * .36, h * .08), C.n2);
  for (const k of [-.3, .3]) { fillP(g, circleP(x + k * w, y - h * .3, h * .3), C.ink); fillP(g, circleP(x + k * w, y - h * .3, h * .12), C.rock); }
  fillP(g, rrectP(x + w / 2 - w * .05, y - h * .86, w * .05, h * .16, 3), C.cream);
  fillP(g, rrectP(x - w / 2, y - h * .86, w * .045, h * .16, 3), o.brake ? C.red : C.coralD);
}
// 먼 서울(스카이라인을 s 배로 줄여 base 높이에)
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
// 하늘의 새 지구(빛나는 원판: 두 겹 링 + 보름처럼 밝은 지구)
function skyEarth(g, x, y, r, t, o = {}) { halo(g, x, y, r * 1.5, r * 2.05, o.c1 || C.n3, o.c2 || C.n2); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); }
// 휴대폰(손에 든 뒷면 + 카메라 점)
function phone(g, x, y, s, rot = -.25, col = C.ink) { g.save(); g.translate(x, y); g.rotate(rot); fillP(g, rrectP(-s * .32, -s * .62, s * .64, s, s * .1), col); fillP(g, circleP(-s * .14, -s * .46, s * .07), C.mist); g.restore(); }
// 땅에 진 그림자(빛이 왼쪽 위에서): 밑변 x0..x1 at y, 길이 L 로 오른쪽 아래로
function groundShadow(g, x0, x1, y, L, col) { if (L <= 1) return; fillP(g, polyP([[x0, y], [x1, y], [x1 + L, y + L * .28], [x0 + L, y + L * .28]]), col); }
// 다리(옆에서): 상판·난간·교각
function bridgeSide(g, y, x0, x1) {
  for (let x = x0 + 80; x < x1; x += 320) fillP(g, rrectP(x, y + 40, 44, 600, 4), '#262E6C');
  fillP(g, rrectP(x0, y + 30, x1 - x0, 20, 0), '#262E6C');
  fillP(g, rrectP(x0, y, x1 - x0, 32, 4), C.n3);
  fillP(g, rrectP(x0, y - 26, x1 - x0, 6, 3), C.mist);
  for (let x = x0; x < x1; x += 36) fillP(g, rrectP(x, y - 24, 4, 24, 2), C.n3);
}

export function build(add, K, F) {
  const { S, E, wd, ev, ident, clock, big, seg, eo, spr, track } = K;
  F.setStops([20, 1.2e4, 1.2e6, 1.3e7, 5e8]);

  // 두 지구 세계(fov 5e8): 우리 지구 왼쪽, 새 지구 오른쪽
  const FOV2 = 5e8, ER = 24.5, OX = 222, NX = 1698, EY = 540;
  const lensAt = (L, u, t) => { const at = track(L.at)(u), P = lupePose(u, L.keys || {}, t), s = L.size || 240; return lupeLens(at[0], at[1] + P.dy * s, s, P); };

  // ── 1) 훅: 하늘의 새 지구 아주 가까이에서 물러나 밤의 서울이 드러난다
  const a1 = S('l1') - .4, E1 = [560, 250];
  clock(a1, '0초');
  ev(a1, 'wind', { d: 5 }); ev(a1 + .3, 'appear');
  add(a1, {
    bg: 'night', cam: { at: [[0, E1], [1.2, E1], [5.8, [960, 540]]], zoom: [[0, 6], [1.2, 5.2], [5.8, 1]] }, fov: [[0, 2e3], [1.2, 2.3e3], [5.8, 1.2e4]],
    draw(D, u, t) {
      D.stars(11, 200);
      D.layer(1, (L) => {
        skyEarth(D.g, E1[0], E1[1], 30.5, t);
        G.seoul(D.g, { night: true, y: 760 });
        // 다리 위 차 행렬(퇴근길): 단색 알약이 흐른다
        for (let i = 0; i < 26; i++) { const dir = i % 2 ? 1 : -1, sp = 26 + (i * 7) % 11, x = -600 + ((i * 131 + dir * t * sp) % 3100 + 3100) % 3100; D.g.fillStyle = [C.coral, C.mint, C.lilac, C.creamD, C.blue][i % 5]; D.g.fill(rrectP(x, 806, 20, 9, 4)); fillP(D.g, circleP(x + (dir > 0 ? 20 : 0), 812, 2.2), dir > 0 ? C.cream : C.red); }
      });
    },
  });

  // ── 2) 두 지구(fov 5e8): 서로 당기기 시작한다. 서울이 우리 지구 속으로 줄어든다
  const a2 = S('l2') - .3;
  add(a2, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [4.4, [960, 536]]], zoom: [[0, 1], [4.4, 1.03]] }, fov: [[0, FOV2], [4.4, FOV2 / 1.03]],
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => {
        const g = D.g, k = eo(seg(u, 1.4, 3.6));
        B.earth(g, OX, EY, ER, { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 });
        B.earth(g, NX, EY, ER, { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 });
        if (k > 0) for (const [x, d] of [[OX + 44, 1], [NX - 44, -1]]) {
          const L = 300 * k, ex = x + d * L; line(g, [[x, EY], [ex, EY]], C.cream, 5, [3, 16]);
          fillP(g, polyP([[ex + d * 22, EY], [ex - d * 2, EY - 14], [ex - d * 2, EY + 14]]), C.cream);
        }
      });
      D.label([NX, EY], 1, 'OTHER EARTH', '새 지구', { t0: .9, dx: -80, dy: -110 });
    },
  }, { type: 'out', at: [OX, EY], d: 1.2, r0: ER });

  // ── 3) 미래의 맞닿음(점선 유령 둘) + 남은 시간
  const a2b = S('l3') - .3;
  ev(wd('l3', '남은'), 'heartbeat');
  big(S('l3') + .1, a2b + 4.15, '3', '일 10시간', { x: 960, y: 330, tag: '부딪히기까지' });
  add(a2b, {
    bg: 'deep', cam: { at: [[0, [960, 552]], [4.2, [960, 540]]], zoom: [[0, 2.2], [4.2, 2.32]] }, fov: [[0, FOV2 / 2.2], [4.2, FOV2 / 2.32]],
    draw(D, u, t) {
      D.stars(5, 170);
      D.layer(1, () => {
        const g = D.g, fl = (u * 30) % 19;
        for (const d of [1, -1]) { g.save(); g.lineDashOffset = -fl; line(g, [[960 - d * 700, EY], [960 - d * 70, EY]], C.cream, 3, [3, 16]); g.restore(); fillP(g, polyP([[960 - d * 54, EY], [960 - d * 72, EY - 8], [960 - d * 72, EY + 8]]), C.cream); }
        const kg = eo(seg(u, .6, 1.4)); if (kg > 0) { ring(g, 960 - ER, EY, ER * kg, C.mist, 2.5, [5, 7]); ring(g, 960 + ER, EY, ER * kg, C.mist, 2.5, [5, 7]); }
        const kb = seg(u, 1.6, 2.6); if (kb > 0) sparkle(g, 960, EY, 9 * (.6 + .4 * spr(u, 1.6)), C.sun);
      });
    },
  });

  // ── 4) 다리 위: 차에서 내린 사람이 하늘을 찍는다(등 뒤에서 하늘로 올려 본다)
  const a3 = S('l4') - .3, it = E('l4') + .05;
  ev(E('l4') - .35, 'silence', { d: .6 });
  add(a3, {
    bg: 'night', cam: { at: [[0, [960, 610]], [4.9, [990, 500]]], zoom: [[0, 1.08], [4.9, 1]] }, fov: [[0, 10 / 1.08], [4.9, 10]],
    draw(D, u, t) {
      D.stars(8, 170, .1);
      D.screen((g) => skyEarth(g, 1290, 230, 30.5, t));
      D.layer(.3, () => farSeoul(D.g, 700, .45));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-400, 760, 2800, 10, 4), C.mist); for (let x = -400; x < 2400; x += 110) fillP(g, rrectP(x, 768, 12, 110, 3), C.n3);
        fillP(g, rrectP(-400, 870, 2800, 600, 0), C.n3); fillP(g, rrectP(-400, 870, 2800, 8, 0), C.creamD);
        car(g, 1340, 960, 600, C.lilac, { brake: true });
        const ph = G.person(g, 800, 960, 330, 'up', { top: '#34488F', topD: '#2A3A78', low: C.ink, mood: u > 2.2 ? 'worry' : 'calm', arms: [.25, 2.55] });
        phone(g, ph.hand[0] + 4, ph.hand[1] - 12, 34, .35);
      });
    },
  }, { type: 'cloud', d: 1.1 });
  ident(it, { no: '#0006', verse: '지구와 우주' });

  // ── 5) 다리를 옆에서: 퇴근길 차들이 느려진다, 루페 등장
  const a4 = it + .8;
  ev(a4 + .55, 'pop');
  add(a4, {
    bg: 'night', cam: { at: [[0, [880, 560]], [4.1, [1080, 552]]], zoom: [[0, 1], [4.1, 1.03]] }, fov: [[0, 100], [4.1, 97]],
    draw(D, u, t) {
      D.stars(6, 170, .1);
      D.screen((g) => skyEarth(g, 1330, 200, 30.5, t));
      D.layer(.3, () => farSeoul(D.g, 560, .4));
      D.layer(.6, () => { const g = D.g; fillP(g, rrectP(-1200, 560, 4400, 800, 0), '#20275E'); for (let i = 0; i < 26; i++) fillP(g, rrectP(-1000 + ((i * 397) % 4000), 600 + ((i * 53) % 300), 50 + (i % 4) * 25, 5, 3), i % 3 ? '#2B3373' : C.sunD); });
      D.layer(1, () => {
        const g = D.g; bridgeSide(g, 640, -800, 3000);
        for (let i = 0; i < 9; i++) { const v = 230 - 26 * u, x = -500 + i * 330 + (230 * u - 13 * u * u); car(g, x, 640, 84, [C.coral, C.mint, C.lilac, C.creamD, C.blue][i % 5], { brake: u > 2 }); }
      });
    },
    lupe: { at: [[0, [330, -160]], [.55, [330, 330]]], size: 200, keys: { hop: [.55], look: [[0, [0, .6]], [1.1, [.9, -.6]]], wide: [[1.6, 0], [2, .7]] } },
  });

  // ── 6) 다리 위 가까이: 차가 하나둘 멈추고, 걷던 사람 셋이 하늘을 가리킨다
  const a4b = S('l6') - .3, cm = wd('l6', '멈춰') - a4b, D1 = [1400, 190];
  const stops = [cm - .2, cm - 1.2, cm - 2.2], fin = [600, 1060, 1520], cols = [C.coral, C.mint, C.creamD];
  const walkers = [{ x0: 430, x1: 760, s: cm - 1.6, top: C.coral }, { x0: 700, x1: 1000, s: cm - .9, top: C.lilac, long: true }, { x0: 950, x1: 1250, s: cm - .2, top: C.mint }];
  add(a4b, {
    bg: 'night', cam: { at: [[0, [900, 560]], [6.1, [1120, 540]]], zoom: [[0, 1], [6.1, 1.04]] }, fov: [[0, 22], [6.1, 21.2]],
    draw(D, u, t) {
      D.stars(6, 170, .08);
      D.screen((g) => skyEarth(g, D1[0], D1[1], 30.5, t));
      D.layer(.3, () => farSeoul(D.g, 560, .5));
      D.layer(.5, () => fillP(D.g, rrectP(-1600, 560, 5000, 900, 0), '#20275E'));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-900, 556, 3800, 8, 3), C.mist); for (let x = -900; x < 2900; x += 60) fillP(g, rrectP(x, 562, 7, 60, 2), C.n3);
        fillP(g, rrectP(-900, 620, 3800, 190, 0), '#2A3274'); for (let x = -900; x < 2900; x += 160) fillP(g, rrectP(x, 712, 80, 6, 3), C.creamD);
        stops.forEach((s, i) => { const k = eo(clamp(u / s)), x = fin[i] - 240 * s * (1 - k); car(g, x, 770, 380, cols[i], { brake: u > s - 1 }); });
        fillP(g, rrectP(-900, 808, 3800, 400, 0), C.n3); fillP(g, rrectP(-900, 808, 3800, 8, 0), C.creamD);
        walkers.forEach((w, i) => { const walking = u < w.s, x = lerp(w.x0, w.x1, clamp(u / w.s)); G.person(g, x, 900, 190, walking ? 'walk' : 'point', { top: w.top, low: C.ink, long: w.long, phase: t * 1.6 + i * .3, mood: walking ? 'calm' : 'wow' }); });
      });
    },
    lupe: { at: [[0, [300, 310]]], size: 190, keys: { look: [[0, [.9, -.7]]], wide: [[cm - 1.4, .3], [cm - 1, 1]], blink: [1.1] } },
  });

  // ── 7) 원판 속으로(같은 모양): 우주에서 본 새 지구, 우리 지구와 같은 크기
  const a5 = S('l7') - .3, z5 = [[0, 40], [1.3, 10], [4.8, 4.2]];
  add(a5, {
    bg: 'deep', cam: { at: [[0, [NX, EY]], [4.8, [NX - 20, EY]]], zoom: z5 }, fov: z5.map(([u, z]) => [u, FOV2 / z]),
    draw(D, u, t) {
      D.stars(9, 170);
      D.screen((g) => { const [x, y] = D.at([NX, EY]), r = D.size(ER); B.earth(g, x, y, r, { lon: 127, lat: 30, sun: [-1, -.15], phase: 0, clouds: 3, cloudT: t * .4 }); });
      D.label([NX - ER * .62, EY - ER * .62], 1, 'EARTH TWIN', '반지름 6,371 km', { t0: .85, dx: -90, dy: -100 });
    },
  }, { type: 'ring', at: D1, d: 1.2, r0: 30.5 });

  // ── 8) 달의 자리: 우리 지구–새 지구 사이를 줄자로(38만 4,400 km), 달 궤도 점선이 새 지구를 지난다
  const a5b = S('l8') - .3, MY = 120, MX = OX + Math.sqrt(1476 ** 2 - (EY - MY) ** 2);
  ev(a5b + .5, 'tick');
  big(S('l8') + 1.05, S('l9') - .35, '384,400', 'km', { x: 900, y: 380, tag: '달과 같은 거리' });
  add(a5b, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [4.7, [960, 540]]], zoom: [[0, 1.12], [4.7, 1]] }, fov: [[0, FOV2 / 1.12], [4.7, FOV2]],
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => {
        const g = D.g; g.save(); g.lineDashOffset = -u * 8; g.strokeStyle = C.mist; g.lineWidth = 2.5; g.setLineDash([6, 12]); g.beginPath(); g.arc(OX, EY, 1476, -.6, .6); g.stroke(); g.restore();
        B.earth(g, OX, EY, ER, { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 });
        B.earth(g, NX, EY, ER, { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 });
        B.moon(g, MX, MY, ER * .273, { sun: [-1, -.15], phase: .45, craters: false });
      });
      D.screen((g) => { SC.tape(g, D.at([OX + 30, 610]), D.at([NX - 30, 610]), seg(u, .5, 2.6), { ticks: 38 }); });
      D.label([MX, MY], 1, 'MOON', '달', { t0: .1, t1: 2.6, dx: -70, dy: 70 });
    },
  });

  // ── 9) 같은 하늘에서 크기 비교: 달 원판과 새 지구 원판(같은 배율), 막대 1 : 3.7. 루페가 렌즈를 당긴다
  const a5c = S('l9') - .3;
  ev(a5c + .4, 'servo');
  add(a5c, {
    bg: 'night', cam: { at: [[0, [900, 520]], [4.2, [920, 510]]], zoom: [[0, 1], [4.2, 1.03]] }, fov: [[0, 1.36e8], [4.2, 1.32e8]],
    draw(D, u, t) {
      D.stars(12, 190);
      D.layer(.4, () => G.hills(D.g, 1040, C.n3, '#283070', 4));
      D.layer(1, () => { const g = D.g; halo(g, 520, 300, 25.5 * 1.5, 25.5 * 2, C.n3, C.n2); B.moon(g, 520, 300, 25.5, { phase: 0 }); skyEarth(g, 790, 300, 91.5, t); });
      D.screen((g) => {
        const bs = SC.bars(g, 440, 580, 760, [{ name: '달  1', v: 1, col: C.moon }, { name: '새 지구  3.7', v: 3.67, col: C.blue }], seg(u, .7, 2.2));
        if (u > .7) bs.forEach((b, i) => K.note('bars', ['달 1', '새 지구 3.7'][i], b));
      });
    },
    lupe: { at: [[0, [1500, 500]]], size: 230, keys: { look: [[0, [-.5, -.2]], [.4, [-.9, -.5]]], zoom: [[.4, 0], [.9, 1]] } },
  }, { type: 'cloud', d: 1.0 });

  // ── 10) 팔을 뻗은 엄지손톱이 원판을 딱 가린다
  const a6 = S('l10') - .3, cov = wd('l10', '엄지손톱') - a6, TX = 1100, TY = 330;
  ev(a6 + cov, 'click');
  big(a6 + cov - .1, E('l10') + .35, '2°', '쯤', { x: 560, y: 380, tag: '하늘에서 크기' });
  add(a6, {
    bg: 'night', cam: { at: [[0, [1000, 500]], [4.4, [1070, 430]]], zoom: [[0, 1], [4.4, 1.18]] }, fov: [[0, .8], [4.4, .68]],
    draw(D, u, t) {
      D.stars(4, 190);
      D.layer(.35, () => { G.hills(D.g, 1050, C.n3, '#283070', 7); });
      D.layer(1, () => {
        const g = D.g; skyEarth(g, TX, TY, 30.5, t);
        const ty = track([[0, 820], [cov, TY]])(u), sx = TX + 40, sy = ty + 150;
        line(g, [[sx + 120, sy + 140], [1900, 1250]], '#2A3A78', 190); line(g, [[sx + 110, sy + 130], [1900, 1240]], '#34488F', 160);
        shade(g, rrectP(sx - 80, sy - 70, 170, 150, 50), C.skin, C.skinD, -10, -8);
        for (let i = 0; i < 3; i++) fillP(g, rrectP(sx - 86, sy - 54 + i * 36, 30, 30, 14), C.skinD);
        shade(g, rrectP(TX - 32, ty - 48, 64, 150, 30), C.skin, C.skinD, -8, -6);
        fillP(g, rrectP(TX - 22, ty - 40, 44, 52, 18), '#FBE3D0');
      });
    },
  });

  // ── 11) 처음 몇 시간: 강둑에 앉아 새 지구를 보는 사람들, 강물에 비친 빛
  const a7 = S('l11') - .3, D7 = [1160, 220];
  add(a7, {
    bg: 'night', cam: { at: [[0, [900, 540]], [4.6, [1000, 530]]], zoom: [[0, 1], [4.6, 1.03]] }, fov: [[0, 25], [4.6, 24.3]],
    draw(D, u, t) {
      D.stars(14, 200, .1);
      D.screen((g) => skyEarth(g, D7[0], D7[1], 30.5, t));
      D.layer(.45, () => {
        const g = D.g; G.seoul(g, { night: true, y: 720, x0: -900, x1: 2900 });
        for (let i = 0; i < 9; i++) { const w = 120 - i * 9 + 18 * Math.sin(t * 1.3 + i); fillP(g, rrectP(D7[0] - w / 2 + 20 * Math.sin(i * 2.1), 770 + i * 26, w, 6, 3), i % 2 ? C.cream : C.sunD); }
      });
      D.layer(1, () => {
        const g = D.g; fillP(g, polyP([[-600, 930], [700, 900], [1500, 960], [2600, 990], [2600, 1400], [-600, 1400]]), '#283070');
        for (let x = -500; x < 2500; x += 46) fillP(g, rrectP(x, 920 + ((x * 13) % 17), 6, 16, 3), C.n3);
        G.person(g, 700, 916, 230, 'sit', { top: C.coral, low: C.ink, mood: 'smile', lookUp: true });
        G.person(g, 850, 912, 230, 'sit', { top: C.lilac, low: C.ink, mood: u > 1.5 ? 'smile' : 'wow', lookUp: true, long: true, arms: [.5, u > 1.2 ? 2.5 : .5] });
      });
    },
  });

  // ── 12) 밤인데도 그림자: 새 지구 빛에 사람·가로등·나무·루페 그림자가 오른쪽 아래로
  const a7b = S('l12') - .3, sh = wd('l12', '그림자') - a7b, br = wd('l12', '밝아서') - a7b;
  ev(a7b + br, 'sparkle'); ev(a7b + 5.0, 'servo');
  big(wd('l12', '서른') - .1, wd('l12', '그림자') + .9, '30', '배 넘게', { x: 820, y: 340, tag: '보름달보다 밝기' });
  const L7 = { at: [[0, [1500, 470]]], size: 220, keys: { look: [[0, [-.6, -.3]], [1, [-.9, -.6]]], wide: [[br - .2, 0], [br + .2, 1], [4.6, .4]], zoom: [[4.9, 0], [5.4, 1]] } };
  add(a7b, {
    bg: 'night', cam: { at: [[0, [960, 540]], [6, [975, 540]]], zoom: [[0, 1], [6, 1.025]] }, fov: [[0, 22], [6, 21.5]],
    draw(D, u, t) {
      D.stars(2, 150, .08);
      D.screen((g) => { const k = 1 + .25 * eo(seg(u, br - .2, br + .6)); halo(g, 330, 170, 30.5 * 1.5 * k, 30.5 * 2.05 * k, C.n3, C.n2); B.earth(g, 330, 170, 30.5, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); });
      D.layer(.5, () => { const g = D.g; for (let i = 0; i < 9; i++) { const x = -300 + i * 300, h = 260 + (i * 71) % 160; fillP(g, rrectP(x, 780 - h, 230, h + 4, 4), i % 2 ? '#2A3274' : '#313A80'); for (let wy = 800 - h; wy < 760; wy += 34) for (let wx = x + 20; wx < x + 210; wx += 36) fillP(g, rrectP(wx, wy, 16, 18, 3), ((wx * 7 + wy * 3) % 5) < 2 ? C.sun : '#232A66'); } });
      D.layer(1, () => {
        const g = D.g, k = eo(seg(u, sh - .9, sh + .4)), SD = '#232966';
        fillP(g, rrectP(-600, 780, 3200, 700, 0), C.n3);
        for (let x = -600; x < 2600; x += 240) fillP(g, rrectP(x, 780, 4, 700, 0), '#2C3373');
        const px = track([[0, 250], [6, 640]])(u);
        groundShadow(g, 896, 920, 884, 320 * k, SD); fillP(g, ellipseP(896 + 320 * k + 10, 884 + 90 * k, 52 * k, 14 * k, .27), SD);
        groundShadow(g, 1204, 1236, 884, 90 * k, SD); fillP(g, ellipseP(1220 + 150 * k, 884 + 42 * k, 110 * k, 34 * k, .27), SD);
        groundShadow(g, px - 30, px + 30, 884, 200 * k, SD); fillP(g, ellipseP(px + 200 * k + 8, 884 + 56 * k, 34 * k, 22 * k, .27), SD);
        fillP(g, rrectP(900, 520, 16, 362, 6), C.mist); fillP(g, rrectP(880, 508, 70, 22, 10), C.creamD);
        G.tree(g, 1220, 882, 260);
        G.person(g, px, 882, 210, 'walk', { top: C.coral, low: C.ink, phase: t * 1.6, mood: u > br ? 'wow' : 'calm', lookUp: true });
      });
    },
    lupe: L7,
  });

  // ── 13) 루페 렌즈 속으로 → 빛나는 새 지구, 낯익은 모양(한반도)으로 민다
  const a8 = S('l13') - .3, FOV8 = 1920 / 470 * 6.371e6, R8 = 470;
  const kp = B.earthAt(960, 540, R8, { lon: 127, lat: 30 }, 127.6, 37), sp = B.earthAt(960, 540, R8, { lon: 127, lat: 30 }, 126.98, 37.57);
  const z8 = [[0, 1], [3.6, 1.12], [7.62, 3.0]], kor = S('l14') - .1 - a8;
  ev(a8 + kor + .1, 'chime');
  add(a8, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [3.6, [960, 520]], [7.62, [kp[0], kp[1]]]], zoom: z8 }, fov: z8.map(([u, z]) => [u, FOV8 / z]),
    draw(D, u, t) {
      D.stars(7, 170);
      D.layer(1, () => { halo(D.g, 960, 540, R8 * 1.06, R8 * 1.12, C.n3, C.n2); B.earth(D.g, 960, 540, R8, { lon: 127, lat: 30, phase: 0, clouds: 5, cloudT: t * .3 }); });
      D.label([kp[0], kp[1]], 1, 'KOREA', '저쪽 한반도', { t0: kor, dx: 120, dy: -120, light: true });
    },
  }, { type: 'lens', at: lensAt(L7, a8 - a7b, a8), d: 1.2 });

  // ── 14) 저쪽 서울: 마커 하나, 돋보기 속 저쪽 다리 위에서도 누군가 이쪽을 찍는다(유머). 루페가 갸웃
  const a8c = S('l15') - .2, z9 = [[0, 3.0], [4.2, 3.5]], tl = wd('l15', '찍고') - a8c;
  ev(a8c + .4, 'pop');
  add(a8c, {
    bg: 'deep', cam: { at: [[0, [kp[0], kp[1]]], [4.2, [lerp(kp[0], sp[0], .6), lerp(kp[1], sp[1], .6)]]], zoom: z9 }, fov: z9.map(([u, z]) => [u, FOV8 / z]),
    draw(D, u, t) {
      D.stars(7, 170);
      D.layer(1, () => { B.earth(D.g, 960, 540, R8, { lon: 127, lat: 30, phase: 0, clouds: 5, cloudT: t * .3 }); });
      D.label([kp[0], kp[1]], 1, 'KOREA', '저쪽 한반도', { t0: -1, t1: 1.7, dx: 120, dy: -120, light: true });
      const [sx, sy] = D.at([sp[0], sp[1]]);
      D.screen((g) => {
        B.marker(g, sx, sy, 9, C.sun);
        SC.inset(g, sx, sy, 560, 320, 190, seg(u, .3, 1.2), (g2, s) => {
          for (let i = 0; i < 14; i++) fillP(g2, circleP(-170 + ((i * 97) % 340), -170 + ((i * 61) % 200), 2), C.mist);
          skyEarth(g2, 82, -96, 15, t);
          fillP(g2, rrectP(-200, 40, 400, 5, 2), C.mist); for (let x = -200; x < 200; x += 26) fillP(g2, rrectP(x, 44, 4, 40, 2), C.n3);
          fillP(g2, rrectP(-200, 84, 400, 200, 0), C.n3);
          const ph = G.person(g2, -40, 160, 150, 'up', { top: '#34488F', topD: '#2A3A78', low: C.ink, mood: 'smile', arms: [.25, 2.55] });
          phone(g2, ph.hand[0] + 2, ph.hand[1] - 8, 20, .35, C.coral);
        });
      });
    },
    lupe: { at: [[0, [1580, 540]]], size: 210, keys: { look: [[0, [-.3, -.1]], [.8, [-.9, -.5]]], wide: [[0, .4], [.7, 1], [tl, .6]], tilt: [[tl - .2, 0], [tl + .3, -14]], blush: [[tl, 0], [tl + .4, 1]] } },
  });
}
