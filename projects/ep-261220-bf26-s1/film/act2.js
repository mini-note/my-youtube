// 2막 「땅이 숨을 쉰다」 (l16–l36, 하루 뒤). 하늘을 건너는 새 지구 → 우리 지구가 돈다(북극 위) → 뜨는 시각 → 보이지 않는 끌림 → 조석력(늘이는 힘)
// → 달의 밀물 → 저울(81배) → 처음부터 81배 → 서울로 → 땅이 16m 솟는다 → 아무도 모르는 거실 → 엘리베이터 → 체중계(루페 몸개그) → 서해 → 인천 수위 → 한강 하구 → 잠기는 둔치.
// 사람 크기 하늘의 새 지구는 하루 뒤 지름 64px(반지름 32). 두 지구 숏(fov 5e8)은 중심 거리 36만 4천 km → 1,398px.
import { C, W, H, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, halo, sparkle, line, ring, oval, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { LAND } from '../kit/geo-world.js';
import { KOREA } from '../kit/geo-korea.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const NR = 32;   // 하루 뒤 하늘의 새 지구 반지름(px)
function skyEarth(g, x, y, r, t) { halo(g, x, y, r * 1.5, r * 2.05, C.n3, C.n2); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); }
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
function arrowHead(g, x, y, d, s, col) { if (s <= .5) return; fillP(g, polyP([[x + d * s, y], [x - d * s * .25, y - s * .8], [x - d * s * .25, y + s * .8]]), col); }
// 늘어난 모양(점선 타원) + 양 끝 바깥 화살표
function stretchMark(g, x, y, rx, ry, k, col = C.cream) {
  if (k <= 0) return; oval(g, x, y, rx, ry, 0, col, 4, [4, 14]);
  for (const d of [1, -1]) { const x0 = x + d * (rx + 16); line(g, [[x0, y], [x0 + d * 80 * k, y]], col, 6); arrowHead(g, x0 + d * (80 * k + 6), y, d, 22 * k, col); }
}
// 평면 지도(위경도 → 세계 좌표): 경도 lon0·위도 lat0 이 (ox, oy) 에, 1° = sc px
const KX = Math.cos(37 * Math.PI / 180);
const mapP = (sc, ox, oy, lon0, lat0) => (lon, lat) => [ox + (lon - lon0) * KX * sc, oy - (lat - lat0) * sc];
const nearKorea = (R) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.length; i += 2) { a = Math.min(a, R[i]); b = Math.max(b, R[i]); c = Math.min(c, R[i + 1]); d = Math.max(d, R[i + 1]); } return b > 105 && a < 150 && d > 20 && c < 55; };
const LAND_NEAR = LAND.filter(nearKorea);
function drawRings(g, P, rings) { for (const R of rings) { const pts = []; for (let i = 0; i < R.length; i += 2) pts.push(P(R[i], R[i + 1])); shade(g, polyP(pts), C.mint, C.mintD, 0, -3); } }
// 아파트 한 동(옆에서): 왼쪽 x, 바닥 y, 폭 w, 층 수 fl, 층 높이 fh
function apartment(g, x, y, w, fl, fh, seed = 3) {
  const R = rng(seed); shade(g, rrectP(x, y - fl * fh, w, fl * fh + 4, 4), '#313A80', '#2A3274', 8, 0); fillP(g, rrectP(x - 8, y - fl * fh - 14, w + 16, 16, 4), C.n3);
  for (let f = 0; f < fl; f++) for (let c = 0; c < 4; c++) { const on = R() < .55, wx = x + 26 + c * 62, wy = y - (f + 1) * fh + 12; fillP(g, rrectP(wx, wy, 36, fh - 24, 3), on ? C.sun : '#232A66'); if (on && R() < .35) fillP(g, rrectP(wx + 8, wy + fh - 40, 20, 10, 2), C.blue); }
}
// 화장실(체중계 장면): 타일 벽, 창(밖에 새 지구), 세면대, 수건, 체중계
const SCL = [820, 862];
function bathroom(g, t, ey) {
  fillP(g, rrectP(-700, -500, 3400, 1400, 0), '#2A3274');
  for (let x = -672; x < 2700; x += 96) fillP(g, rrectP(x, -500, 4, 1380, 0), '#30377A');
  for (let y = -480; y < 880; y += 96) fillP(g, rrectP(-700, y, 3400, 4, 0), '#30377A');
  fillP(g, rrectP(-700, 880, 3400, 700, 0), '#3A4590'); for (let x = -660; x < 2700; x += 140) fillP(g, rrectP(x, 880, 5, 700, 0), '#434FA0'); fillP(g, rrectP(-700, 876, 3400, 8, 0), C.mist);
  G.windowFrame(g, 1180, 110, 500, 380, (g2) => { fillP(g2, rrectP(1180, 110, 500, 380, 0), C.night); for (let i = 0; i < 22; i++) fillP(g2, circleP(1190 + ((i * 137) % 480), 120 + ((i * 71) % 360), 2), i % 4 ? C.mist : C.cream); skyEarth(g2, 1430, ey, NR, t); });
  shade(g, rrectP(220, 240, 210, 270, 22), C.mist, C.rockD, -6, -6); fillP(g, rrectP(238, 258, 174, 234, 14), C.moon); fillP(g, rrectP(262, 290, 16, 120, 8), C.cream);
  shade(g, rrectP(262, 650, 126, 232, 14), C.cream, C.creamD, -6, 0); shade(g, rrectP(196, 596, 258, 74, 34), C.cream, C.creamD, 0, -8); fillP(g, rrectP(318, 556, 14, 46, 6), C.mist);
  ring(g, 580, 410, 34, C.mist, 6); shade(g, rrectP(550, 420, 60, 160, 14), C.coral, C.coralD, -6, 0);
  shade(g, rrectP(SCL[0] - 150, SCL[1] - 14, 300, 36, 14), C.cream, C.creamD, 0, -6); fillP(g, rrectP(SCL[0] - 28, SCL[1] - 6, 56, 18, 5), C.ink); fillP(g, rrectP(SCL[0] - 2, SCL[1] - 4, 4, 14, 2), C.coral);
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, seg, eo, eio, spr, track } = K;

  // ── 막 카드(하루 뒤). 첫 숏은 카드 뒤에서 시작한다
  chapter(S('l16') - .3, S('l16') + 4.5, '2막', '하루 뒤', '땅이 숨을 쉰다');
  clock(S('l16') - .3, '하루 뒤');

  // ── 1) 서울 밤하늘을 건너는 새 지구(빠르게 돌린 하룻밤): 동쪽(왼쪽)에서 떠서 서쪽(오른쪽)으로
  const a1 = S('l16') - .4, a2 = wd('l17', '우리') - .2, d1 = a2 - a1;
  const arcAt = (p) => [120 + 1680 * p, 800 - 640 * Math.sin(Math.PI * p)];
  ev(S('l16') + 4.6, 'whoosh', { d: 1.2 });
  add(a1, {
    bg: 'night', cam: { at: [[0, [960, 540]], [d1, [1030, 520]]], zoom: [[0, 1], [d1, 1.05]] }, fov: [[0, 1.2e4], [d1, 1.14e4]],
    draw(D, u, t) {
      D.stars(21, 200);
      D.layer(.35, () => {
        const g = D.g, p = .06 + .9 * seg(u, 3.2, d1 + .3);
        g.save(); g.setLineDash([4, 14]); g.strokeStyle = C.mist; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
        for (let i = 0; i <= 60; i++) { const [x, y] = arcAt(p * i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
        const [x, y] = arcAt(p); skyEarth(g, x, y, NR, t);
      });
      D.layer(1, () => G.seoul(D.g, { night: true, y: 800 }));
    },
  });

  // ── 2) 북극 위에서 본 우리 지구가 돈다. 새 지구는 오른쪽(해 반대쪽)에 그대로, 서울 마커가 돌아 새 지구를 마주했다 멀어진다
  const a3 = wd('l18', '늦게') - .3, d2 = a3 - a2, R2 = 290, EC2 = [960, 560], F2 = 1920 / R2 * 6.371e6;
  const lon2 = (u) => 126.98 + 30 - 75 * u;
  const seoul2 = (u) => B.earthAt(EC2[0], EC2[1], R2, { lon: lon2(u), lat: 90 }, 126.98, 37.57);
  const s2at = seoul2(0), L2 = [300, 270];
  const look2 = []; for (let u = 0; u <= d2 + .01; u += .3) { const z = lerp(1, .9, u / d2), m = seoul2(u), sx = (m[0] - 960) * z + 960, sy = (m[1] - 540) * z + 540, dx = sx - L2[0], dy = sy - L2[1], l = Math.hypot(dx, dy) || 1; look2.push([u, [dx / l, (dy / l) * .8]]); }
  ev(a2 + 120 / 75, 'tick');
  add(a2, {
    bg: 'deep', cam: { at: [[0, [960, 540]]], zoom: [[0, 1], [d2, .9]] }, fov: [[0, F2], [d2, F2 / .9]],
    draw(D, u, t) {
      D.stars(4, 180);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EC2[0], EC2[1], R2, { lon: lon2(u), lat: 90, sun: [-1, 0], phase: .95, clouds: 4, cloudT: t * .3, lights: .8, mark: [{ lon: 126.98, lat: 37.57, col: C.sun, r: 10 }] });
        g.save(); g.lineDashOffset = -u * 30; line(g, [[1290, 560], [1800, 560]], C.cream, 5, [3, 16]); g.restore(); arrowHead(g, 1822, 560, 1, 24, C.cream);
      });
      D.label([1790, 560], 1, 'OTHER EARTH', '새 지구 쪽', { t0: .5, dx: -70, dy: -110 });
    },
    lupe: { at: [[0, L2]], size: 200, keys: { look: look2, wide: [[1.3, 0], [1.6, .6], [2.6, 0]] } },
  }, { type: 'out', at: [s2at[0], s2at[1]], d: 1.2 });

  // ── 3) 동쪽 지평선: 새 지구와 달이 뜬다. 달은 날마다 50분 늦게, 새 지구는 4분 일찍(막대)
  const d3 = S('l19') - .3 - a3;
  ev(a3 + .7, 'tick');
  add(a3, {
    bg: 'night', cam: { at: [[0, [960, 540]], [d3, [985, 530]]], zoom: [[0, 1], [d3, 1.035]] }, fov: [[0, 2e4], [d3, 1.93e4]],
    draw(D, u, t) {
      D.stars(17, 190, .15);
      D.layer(.5, () => {
        const g = D.g, ey = track([[0, 930], [d3, 560]])(u), my = track([[0, 1010], [1.8, 1010], [d3, 800]])(u);
        skyEarth(g, 1180, ey, NR, t); halo(g, 1440, my, 8.5 * 1.6, 8.5 * 2.2, C.n3, C.n2); B.moon(g, 1440, my, 8.5, { phase: .3, craters: false });
      });
      D.layer(.8, () => G.hills(D.g, 880, C.n3, '#283070', 9));
      D.screen((g) => {
        const bs = SC.bars(g, 250, 330, 640, [{ name: '달  50분 늦게', v: 50, col: C.moon }, { name: '새 지구  4분 일찍', v: 4, col: C.blue }], seg(u, .5, 2.0));
        if (u > .5) bs.forEach((b, i) => K.note('bars', ['달 50분 늦게', '새 지구 4분 일찍'][i], b));
      });
    },
    lupe: { at: [[0, [1650, 430]]], size: 200, keys: { look: [[0, [-.9, -.3]], [2.6, [-.9, -.3]], [3.2, [-.7, .4]]], blink: [2.9] } },
  }, { type: 'cloud', d: 1.0 });

  // ── 4) 두 지구(fov 5e8): 보이지 않는 끌림이 서로를 향해 흐른다. 우리 지구로 민다
  const a4 = S('l19') - .3, d4 = S('l20') - .3 - a4, OX = 260, NX = OX + 1398, EY = 540, ER = 24.5, FOV2 = 5e8;
  const EO = { lon: 127, lat: 20, sun: [-1, -.15], phase: .45, clouds: false };
  add(a4, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [1.2, [920, 540]], [d4, [OX + 60, 540]]], zoom: [[0, 1], [1.2, 1.08], [d4, 3.2]] }, fov: [[0, FOV2], [1.2, FOV2 / 1.08], [d4, FOV2 / 3.2]],
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => {
        const g = D.g, k = seg(u, .3, 1.1), half = (NX - OX - 100) / 2;
        B.earth(g, OX, EY, ER, EO); B.earth(g, NX, EY, ER, EO);
        for (let i = 0; i < 9; i++) { const f = (i / 9 + u * .16) % 1; for (const d of [1, -1]) { const x = (d > 0 ? OX + 50 : NX - 50) + d * f * half, s = 12 * k * Math.min(1, f * 5, (1 - f) * 5); if (s > .5) line(g, [[x - d * s, EY - s], [x, EY], [x - d * s, EY + s]], C.cream, 3.5); } }
      });
    },
  }, { type: 'out', at: [OX, EY], d: 1.2 });

  // ── 5) 같은 모양 잇기 → 지구 단계: 조석력 = 지구를 양쪽으로 늘이는 힘. 루페가 두 팔을 벌린다
  const a5 = S('l20') - .3, d5 = S('l21') - .3 - a5, R5 = 300, z50 = (ER * 3.2) / R5, C5x = 960 + (960 - 768) / z50, F5 = 1920 / R5 * 6.371e6;
  ev(a5 + 1.2, 'hit', { kind: 'harp' });
  add(a5, {
    bg: 'deep', cam: { at: [[0, [C5x, 540]], [1.3, [1000, 540]], [d5, [1012, 536]]], zoom: [[0, z50], [1.3, .93], [d5, .965]] }, fov: [[0, F5 / z50], [1.3, F5 / .93], [d5, F5 / .965]],
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => {
        const g = D.g, k = eo(seg(u, 1.0, 2.4)) * (1 + .025 * Math.sin(t * 2.2));
        g.save(); g.translate(960, 540); g.scale(1 + .06 * k, 1 - .02 * k); B.earth(g, 0, 0, R5, EO); g.restore();
        stretchMark(g, 960, 540, R5 * (1 + .22 * k), R5 * (1 - .05 * k), k);
      });
      D.label([960 + R5 * 1.22, 480], 1, 'TIDAL FORCE', '조석력 = 늘이는 힘', { t0: 1.1, dx: 30, dy: -150 });
    },
    lupe: { at: [[0, [330, 330]]], size: 220, keys: { look: [[0, [.9, .3]]], armL: [[0, .35], [1.1, .35], [1.6, 1.75]], armR: [[0, .35], [1.1, .35], [1.6, 1.75]], wide: [[1.1, 0], [1.5, .5]] } },
  });

  // ── 6) 달이 하루 두 번 밀물을 만드는 힘(실제): 바다가 달 쪽과 반대쪽으로 볼록, 한반도가 볼록을 지난다
  const a6 = S('l21') - .3, d6 = S('l22') - .3 - a6, R6 = 230, E6 = [600, 560], M6 = [1560, 560], F6 = 1920 / R6 * 6.371e6;
  ev(a6 + 3.0, 'wave');
  add(a6, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d6, [990, 548]]], zoom: [[0, 1], [d6, 1.03]] }, fov: [[0, F6], [d6, F6 / 1.03]],
    draw(D, u, t) {
      D.stars(8, 170);
      D.layer(1, () => {
        const g = D.g, lon = 127 + 70 - 50 * u, bk = 1 + .012 * Math.sin(t * 2);
        shade(g, ellipseP(E6[0], E6[1], R6 * 1.14 * bk, R6 * .95, 0), C.day, C.blue, 0, -6);
        B.earth(g, E6[0], E6[1], R6, { lon, lat: 15, sun: [-1, -.2], phase: .4, clouds: false, mark: [{ lon: 126.98, lat: 37.57, col: C.sun, r: 8 }] });
        line(g, [[E6[0] + R6 * 1.22, 560], [1085, 560]], C.mist, 3, [5, 12]); line(g, [[1160, 560], [M6[0] - 90, 560]], C.mist, 3, [5, 12]);
        line(g, [[1100, 588], [1116, 532]], C.mist, 3); line(g, [[1128, 588], [1144, 532]], C.mist, 3);
        halo(g, M6[0], M6[1], R6 * .273 * 1.5, R6 * .273 * 2, C.n3, C.n2); B.moon(g, M6[0], M6[1], R6 * .273, { sun: [-1, -.2], phase: .4 });
      });
      D.label(M6, 1, 'MOON', '달', { t0: .6, dx: -40, dy: -130 });
    },
  });

  // ── 7) 저울: 달 하나 vs 새 지구 → 오른쪽이 푹 내려간다 → 달 81개를 올리자 겨우 맞는다
  const a7 = S('l22') - .3, d7 = S('l23') - .3 - a7, mm = wd('l22', '여든한') - a7, PV = [960, 360], BL = 520;
  ev(a7 + .5, 'pop'); ev(a7 + mm, 'sparkle'); ev(a7 + mm + .9, 'click');
  add(a7, {
    bg: 'deep', cam: { at: [[0, [960, 570]], [d7, [960, 545]]], zoom: [[0, 1.04], [d7, 1]] },
    draw(D, u, t) {
      D.stars(5, 160);
      D.layer(1, () => {
        const g = D.g, th = .26 * spr(u, .45, 10, 5) * (1 - eio(seg(u, mm + .6, mm + 1.7)));
        shade(g, ellipseP(PV[0], 935, 210, 34, 0), C.rock, C.rockD, 0, -7); shade(g, rrectP(PV[0] - 16, PV[1], 32, 575, 10), C.rock, C.rockD, -6, 0);
        const ends = [-1, 1].map((d) => [PV[0] + d * BL * Math.cos(th), PV[1] + d * BL * Math.sin(th)]);
        ends.forEach(([ex, ey], i) => {
          const py = ey + 260; line(g, [[ex, ey], [ex - 150, py]], C.mist, 3); line(g, [[ex, ey], [ex + 150, py]], C.mist, 3);
          if (i === 1) B.earth(g, ex, py - 112, 110, { lon: 127, lat: 30, sun: [-1, -.15], phase: .4, clouds: false });
          else {
            const n = Math.floor(81 * seg(u, mm, mm + .9));
            for (let j = 0; j < n; j++) B.moon(g, ex - 84 + (j % 9) * 21, py - 12 - Math.floor(j / 9) * 21, 9.5, { phase: .3, craters: false });
            B.moon(g, ex, py - 32, 30, { sun: [-1, -.15], phase: .4 });
          }
          shade(g, rrectP(ex - 170, py, 340, 22, 11), C.rock, C.rockD, 0, -5); fillP(g, circleP(ex, ey, 9), C.mist);
        });
        g.save(); g.translate(PV[0], PV[1]); g.rotate(th); shade(g, rrectP(-BL - 20, -12, 2 * BL + 40, 24, 12), C.creamD, '#D9C3A2', 0, -4); g.restore();
        shade(g, circleP(PV[0], PV[1], 22), C.coral, C.coralD, -3, -3);
      });
    },
  });

  // ── 8) 거리가 같으니 늘이는 힘도 처음부터 81배: 달이 늘이는 모양(거의 원) → 새 지구가 늘이는 모양
  const a8 = S('l23') - .3, d8 = S('l24') - .3 - a8, R8 = 250, E8 = [700, 580], F8 = 1920 / R8 * 6.371e6, b8 = wd('l23', '늘이는') - .1;
  big(b8, E('l23') + .2, '81', '배', { x: 1430, y: 300, tag: '늘이는 힘, 처음부터' });
  ev(b8 + .1, 'hit', { kind: 'timp' });
  add(a8, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d8, [930, 552]]], zoom: [[0, 1], [d8, 1.045]] }, fov: [[0, F8], [d8, F8 / 1.045]],
    draw(D, u, t) {
      D.stars(12, 170);
      D.layer(1, () => {
        const g = D.g, k1 = eo(seg(u, .3, 1.0)), k2 = eo(seg(u, b8 - a8 - .2, b8 - a8 + 1.2));
        g.save(); g.translate(E8[0], E8[1]); g.scale(1 + .1 * k2, 1 - .03 * k2); B.earth(g, 0, 0, R8, { lon: 127, lat: 25, sun: [-1, -.2], phase: .4, clouds: 3, cloudT: t * .3 }); g.restore();
        if (k1 > 0) oval(g, E8[0], E8[1], R8 * (1 + .035 * k1), R8 * .99, 0, C.mist, 3, [3, 10]);
        stretchMark(g, E8[0], E8[1], R8 * (1 + .25 * k2), R8 * (1 - .06 * k2), k2);
      });
    },
    lupe: { at: [[0, [1480, 650]]], size: 200, keys: { look: [[0, [-.9, .1]]], wide: [[b8 - a8, 0], [b8 - a8 + .3, 1], [d8, .6]], hop: [b8 - a8 + .1] } },
  });

  // ── 9) 바다만이 아니라 땅도: 지구 전체가 늘어나고, 서울에 링이 잠긴다
  const a9 = S('l24') - .3, d9 = S('l25') - .3 - a9, R9 = 380, E9 = [960, 640], sx9 = 1.09, sy9 = .97, F9 = 1920 / R9 * 6.371e6;
  const p9 = B.earthAt(E9[0], E9[1], R9, { lon: 127, lat: 30 }, 126.98, 37.57), K9 = [E9[0] + (p9[0] - E9[0]) * sx9, E9[1] + (p9[1] - E9[1]) * sy9];
  ev(a9 + .5, 'rumble', { d: 1.5 }); ev(a9 + 2.0, 'lock');
  add(a9, {
    bg: 'deep', cam: { at: [[0, [960, 600]], [1.0, [960, 600]], [d9, K9]], zoom: [[0, 1], [1.0, 1.05], [d9, 1.9]] }, fov: [[0, F9], [1.0, F9 / 1.05], [d9, F9 / 1.9]],
    draw(D, u, t) {
      D.stars(13, 170);
      D.layer(1, () => { const g = D.g, k = eo(seg(u, .2, 1.6)); g.save(); g.translate(E9[0], E9[1]); g.scale(1 + (sx9 - 1) * k, 1 + (sy9 - 1) * k); B.earth(g, 0, 0, R9, { lon: 127, lat: 30, sun: [-1, -.2], phase: .35, clouds: 6, cloudT: t * .3 }); g.restore(); });
      D.ring(K9, 1, 36, { t0: 2.0, tag: 'SEOUL', text: '서울' });
    },
  });

  // ── 10) 서울 땅이 통째로 16m 솟는다(실제 비율, fov 110m): 고정된 원래 높이 점선과 줄자, 아파트·나무·걷는 사람이 함께 오른다
  const a10 = S('l25') - .3, d10 = S('l26') - .3 - a10, PXM = 1920 / 110, Y0 = 900, RISE = 16 * PXM, FH = 3 * PXM, AX = 620;
  const rk10 = (u) => eio(seg(u, .9, 4.4)), rise10 = (u) => RISE * rk10(u);
  const Z10 = .93, cam10 = { at: [[0, [960, 600]], [d10, [1000, 530]]], zoom: [[0, 1], [d10, Z10]] };
  const win10 = [AX + 26 + 62 + 18, Y0 - RISE - 6 * FH + 12 + (FH - 24) / 2], ring10 = [(win10[0] - 1000) * Z10 + 960, (win10[1] - 530) * Z10 + 540];
  big(wd('l25', '십육') - .1, S('l26') - .1, '16', 'm', { x: 380, y: 260, tag: '하루 2번 오르내림' });
  ev(a10 + .9, 'rumble', { d: 2 }); ev(a10 + d10 - 1.1, 'lock');
  add(a10, {
    bg: 'night', cam: cam10, fov: [[0, 110], [d10, 110 / Z10]],
    draw(D, u, t) {
      const r = rise10(u);
      D.stars(14, 190, .1);
      D.screen((g) => skyEarth(g, 1690, 160, NR, t));
      D.layer(.3, () => farSeoul(D.g, 870 - r * .45, .42));
      D.layer(1, () => {
        const g = D.g, top = Y0 - r;
        fillP(g, rrectP(-900, top, 3800, 1500, 0), '#262D6C'); for (let i = 1; i < 7; i++) fillP(g, rrectP(-900, top + 30 + i * 74, 3800, 24, 0), '#222862');
        fillP(g, rrectP(-900, top, 3800, 16, 0), mixCol(C.mintD, C.n3, .55));
        apartment(g, AX, top, 280, 11, FH, 7);
        G.tree(g, 1030, top, 170); fillP(g, rrectP(1116, top - 150, 8, 150, 3), C.mist); fillP(g, circleP(1120, top - 156, 14), C.cream);
        G.person(g, 1170 + 22 * u, top, 32, 'walk', { top: C.coral, low: C.ink, phase: t * 1.6, mood: 'calm' });
        line(g, [[-900, Y0], [2900, Y0]], C.mist, 3, [8, 12]);
      });
      D.screen((g) => { const k = 1 - Math.cbrt(1 - rk10(u)); SC.tape(g, D.at([1250, Y0]), D.at([1250, Y0 - RISE]), k, { ticks: 16 }); });
      D.ring(win10, 1, 34, { t0: d10 - 1.1 });
    },
    lupe: { at: [[0, [1480, 300]]], size: 190, keys: { look: [[0, [-.6, .7]], [3, [-.7, .6]]], point: [[0, null], [.9, null], [1.3, [1205, 730]]], blink: [3.4] } },
  }, { type: 'ring', at: [960, 540], d: 1.2, r0: 36 });

  // ── 11) 그 창문 안: 거실의 두 사람은 그대로 TV 를 본다. 탁자 위 물컵 수면도 잔잔
  const a11 = S('l26') - .3, d11 = S('l27') - .3 - a11;
  add(a11, {
    bg: '#262C66', cam: { at: [[0, [960, 540]], [d11, [1060, 585]]], zoom: [[0, 1], [d11, 1.07]] }, fov: [[0, 6], [d11, 6 / 1.07]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-500, -400, 2900, 1300, 0), '#262C66'); fillP(g, rrectP(-500, 560, 2900, 16, 0), '#2E3576');
        fillP(g, rrectP(-500, 820, 2900, 700, 0), '#30377A'); fillP(g, rrectP(-500, 816, 2900, 10, 0), '#3A4590');
        G.windowFrame(g, 140, 150, 540, 440, (g2) => {
          fillP(g2, rrectP(140, 150, 540, 440, 0), C.night); for (let i = 0; i < 18; i++) fillP(g2, circleP(150 + ((i * 131) % 520), 160 + ((i * 59) % 200), 2), C.mist);
          skyEarth(g2, 540, 270, NR, t);
          fillP(g2, rrectP(170, 400, 220, 260, 4), '#2A3274'); for (let y = 420; y < 590; y += 34) for (let x = 186; x < 380; x += 40) fillP(g2, rrectP(x, y, 20, 18, 3), ((x * 3 + y * 7) % 5) < 2 ? C.sun : '#232A66');
        });
        const tv = [C.blue, C.mint, C.lilac, C.coral][Math.floor(t * .8) % 4];
        fillP(g, rrectP(1540, 410, 380, 270, 24), C.n3); shade(g, rrectP(1570, 700, 320, 120, 8), '#3A3F8F', '#30347A', 0, -6);
        fillP(g, rrectP(1570, 440, 320, 210, 10), C.ink); fillP(g, rrectP(1584, 454, 292, 182, 6), tv); fillP(g, rrectP(1720, 650, 20, 50, 4), C.ink);
        shade(g, rrectP(800, 560, 640, 180, 44), C.lilacD, mixCol(C.lilacD, C.ink, .25), 0, -8);
        shade(g, rrectP(780, 700, 680, 110, 30), C.lilac, C.lilacD, 0, -8);
        const laugh = u > 2.4;
        G.person(g, 1000, 837, 300, 'sit', { top: C.coral, low: C.ink, mood: laugh ? 'smile' : 'calm', arms: [.4, laugh ? 1.9 + .15 * Math.sin(t * 9) : .5] });
        G.person(g, 1250, 837, 285, 'sit', { top: C.mint, low: '#2B2A52', long: true, mood: u > 1.2 ? 'smile' : 'calm', arms: [.45, .55] });
        shade(g, rrectP(1000, 800, 380, 24, 10), C.creamD, '#D9C3A2', 0, -5); fillP(g, rrectP(1040, 824, 14, 60, 4), '#B79F84'); fillP(g, rrectP(1326, 824, 14, 60, 4), '#B79F84');
        fillP(g, rrectP(1196, 730, 38, 70, 6), C.moon); fillP(g, rrectP(1200, 752, 30, 44, 4), C.day3); fillP(g, rrectP(1200, 752, 30, 4, 2), C.cream);
      });
    },
  }, { type: 'ring', at: ring10, d: 1.2, r0: 34 });

  // ── 12) 엘리베이터(초속 1.5m, 실제 속도)는 쭉 오르고, 땅은 그대로(초속 0.7mm). 계단 옆 사람이 엘리베이터를 가리킨다
  const a12 = S('l27') - .3, d12 = S('l29') - .3 - a12, PM = 48, GY = 860;
  add(a12, {
    bg: 'night', cam: { at: [[0, [960, 600]], [d12, [900, 470]]], zoom: [[0, 1], [d12, .95]] }, fov: [[0, 40], [d12, 40 / .95]],
    draw(D, u, t) {
      const cy = GY - 8 - 1.5 * PM * u;
      D.stars(15, 170, .1);
      D.screen((g) => skyEarth(g, 1560, 150, NR, t));
      D.layer(.35, () => farSeoul(D.g, 800, .4));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-900, GY, 3800, 900, 0), '#262D6C'); fillP(g, rrectP(-900, GY, 3800, 14, 0), mixCol(C.mintD, C.n3, .55));
        shade(g, rrectP(250, GY - 890, 360, 890, 8), '#313A80', '#2A3274', 8, 0); fillP(g, rrectP(320, GY - 870, 220, 870, 6), '#1F2560');
        for (let f = 1; f < 6; f++) fillP(g, rrectP(320, GY - f * 3 * PM, 220, 5, 2), '#30377A');
        line(g, [[430, GY - 870], [430, cy - 128]], C.mist, 3);
        shade(g, rrectP(342, cy - 128, 176, 128, 12), C.coral, C.coralD, -6, 0); fillP(g, rrectP(356, cy - 116, 148, 70, 8), '#FF9A8F');
        G.person(g, 430, cy - 4, 82, 'stand', { top: C.mint, low: C.ink, mood: 'calm' });
        G.tree(g, 1480, GY, 260); fillP(g, rrectP(1620, GY - 210, 8, 210, 3), C.mist); fillP(g, circleP(1624, GY - 216, 14), C.cream);
        const pt = u > 2.2; G.person(g, 1180, GY, 84, pt ? 'point' : 'stand', { flip: true, top: C.lilac, low: C.ink, mood: pt ? 'wow' : 'calm', arms: pt ? [.2, 2.35] : undefined });
      });
      D.label([1020, GY], 1, 'VS ELEVATOR', '2,000배 느림', { t0: S('l28') - .5 - a12, dx: 40, dy: -260 });
    },
  });

  // ── 13) 화장실: 창밖 새 지구가 머리 위로 오른다. 루페가 깡충깡충 체중계에 올라선다
  const a13 = S('l29') - .3, d13 = S('l30') - .3 - a13;
  ev(a13 + 1.0, 'pop'); ev(a13 + 2.4, 'pop');
  add(a13, {
    bg: '#2A3274', cam: { at: [[0, [820, 560]], [d13, [820, 580]]], zoom: [[0, 1], [d13, 1.04]] }, fov: [[0, 4], [d13, 4 / 1.04]],
    draw(D, u, t) { D.layer(1, () => bathroom(D.g, t, track([[0, 470], [d13, 250]])(u))); },
    lupe: { at: [[0, [-160, 640]], [1.4, [420, 650]], [2.2, [640, 640]], [2.9, [960, 706]]], size: 220, keys: { hop: [1.0, 2.4], look: [[0, [.8, 0]], [2.9, [.8, 0]], [3.4, [.5, -.8]]], smile: [[2.9, 0], [3.3, .7]] } },
  });

  // ── 14) 체중계 바늘(가까이): 루페가 렌즈 통을 쭉 빼 들여다본다 → 바늘은 머리카락만큼만
  const a14 = S('l30') - .3, d14 = S('l31') - .3 - a14, DC = [940, 600], DR = 290;
  big(S('l30') + .2, E('l30') + .35, '−0.8', 'g', { x: 1560, y: 280, tag: '70kg인 사람' });
  ev(a14 + .4, 'servo'); ev(a14 + 1.9, 'tick');
  add(a14, {
    bg: '#3A4590', light: true, cam: { at: [[0, [960, 560]], [d14, [990, 545]]], zoom: [[0, 1], [d14, 1.06]] }, fov: [[0, .9], [d14, .9 / 1.06]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g;
        shade(g, rrectP(240, 110, 1440, 1100, 90), C.mist, C.rockD, 0, -16);
        shade(g, circleP(DC[0], DC[1], DR + 26), C.rock, C.rockD, -6, -6); fillP(g, circleP(DC[0], DC[1], DR), C.cream);
        for (let i = 0; i <= 50; i++) { const a = -Math.PI * .8 + (i / 50) * Math.PI * 1.6, L = i % 5 ? 22 : 46; line(g, [[DC[0] + Math.sin(a) * (DR - 18), DC[1] - Math.cos(a) * (DR - 18)], [DC[0] + Math.sin(a) * (DR - 18 - L), DC[1] - Math.cos(a) * (DR - 18 - L)]], C.ink, i % 5 ? 4 : 7); }
        const na = .62 - .006 * eo(seg(u, 1.8, 2.3)) + .0025 * Math.sin(t * 11) * seg(u, 1.6, 1.8) * (1 - seg(u, 2.3, 2.6));
        line(g, [[DC[0], DC[1]], [DC[0] + Math.sin(na) * DR * .84, DC[1] - Math.cos(na) * DR * .84]], C.coral, 9);
        shade(g, circleP(DC[0], DC[1], 26), C.ink, C.night, -3, -3);
      });
    },
    lupe: { at: [[0, [290, 480]]], size: 380, keys: { zoom: [[0, 0], [.5, 1], [d14 - .6, 1], [d14, .4]], look: [[0, [.9, .4]]], wide: [[1.6, .2], [2.0, .9], [2.8, .3]] } },
  });

  // ── 15) 실망한 루페: 두 번 깜박이고, 고개를 떨구고, 깡충 내려온다(몸개그)
  const a15 = S('l31') - .3, d15 = S('l32') - .3 - a15;
  ev(a15 + 2.3, 'pop');
  add(a15, {
    bg: '#2A3274', cam: { at: [[0, [820, 700]], [d15, [800, 690]]], zoom: [[0, 1.55], [d15, 1.45]] }, fov: [[0, 4 / 1.55], [d15, 4 / 1.45]],
    draw(D, u, t) { D.layer(1, () => bathroom(D.g, t, 250)); },
    lupe: { at: [[0, [960, 612]], [2.3, [975, 612]], [2.9, [640, 668]]], size: 300, keys: { look: [[0, [.1, .8]], [1.3, [.1, .8]], [1.9, [-.7, .2]]], blink: [.5, .95], tilt: [[1.0, 0], [1.4, -10], [2.1, -10], [2.6, 0]], hop: [2.3] } },
  }, { type: 'cut' });

  // ── 16) 구름 띠 → 서해(평면 지도): 밀물·썰물에 갯벌이 드러났다 잠긴다. 인천에 링이 잠긴다
  const a16 = S('l32') - .3, d16 = S('l34') - .3 - a16, SC16 = 110, P16 = mapP(SC16, 1000, 480, 126.98, 37.57), INC = P16(126.6, 37.45), F16 = 1920 / SC16 * 1.11e5;
  const FLATS = [[126.45, 37.68, .14], [126.5, 37.4, .16], [126.78, 36.95, .1], [126.5, 36.5, .1], [126.6, 35.9, .13], [126.35, 35.1, .1], [126.25, 34.7, .1]];
  ev(a16 + 1.2, 'wave'); ev(a16 + d16 - .85, 'lock');
  add(a16, {
    bg: C.blue, cam: { at: [[0, [900, 560]], [2.2, [880, 545]], [d16, INC]], zoom: [[0, .82], [2.2, .9], [d16, 2.6]] }, fov: [[0, F16 / .82], [2.2, F16 / .9], [d16, F16 / 2.6]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g, tide = .5 + .5 * Math.sin(t * 1.7);
        fillP(g, rrectP(-3000, -3000, 8000, 8000, 0), C.blue);
        for (let i = 0; i < 40; i++) fillP(g, rrectP(-400 + ((i * 397) % 1500), -200 + ((i * 211) % 1500), 40 + (i % 3) * 20, 4, 2), C.day);
        for (const [lo, la, s] of FLATS) { const [x, y] = P16(lo, la), k = .35 + .65 * tide; shade(g, ellipseP(x - 8, y, s * SC16 * 2 * k, s * SC16 * 1.1 * k, 0), C.sand, C.sandD, 0, -3); }
        drawRings(g, P16, LAND_NEAR); drawRings(g, P16, KOREA);
      });
      D.label(P16(124.6, 37.0), 1, 'YELLOW SEA', '서해, 조차 큰 바다', { t0: S('l33') - a16 - .3, t1: d16 - .85, dx: -50, dy: 110 });
      D.ring(INC, 1, 30, { t0: d16 - .85, tag: 'INCHEON', text: '인천', dx: -1 });
    },
  }, { type: 'cloud', d: 1.0 });

  // ── 17) 인천 바닷가 방파제의 수위 눈금(fov 120m): 오늘의 큰 밀물(9m, 노랑 표시)을 넘어 수십 m 로 차오른다
  const a17 = S('l34') - .3, d17 = S('l35') - .3 - a17, P17 = 16, SY = 900, WL = [1100, 1260];
  const lvl17 = track([[0, 0], [1.4, 9], [2.0, 9], [d17 - .5, 32]]);
  big(S('l34') + .9, S('l35') + .4, '수십', 'm', { x: 520, y: 240, tag: '밀물이 될 수 있다' });
  ev(a17 + .3, 'wave'); ev(a17 + 2.6, 'splash');
  add(a17, {
    bg: 'night', cam: { at: [[0, [1040, 790]], [1.6, [1020, 740]], [d17, [960, 560]]], zoom: [[0, 1.7], [1.6, 1.5], [d17, 1]] }, fov: [[0, 120 / 1.7], [1.6, 120 / 1.5], [d17, 120]],
    draw(D, u, t) {
      const h = lvl17(u), wy = SY - h * P17;
      D.stars(16, 170, .1);
      D.layer(.35, () => farSeoul(D.g, 800, .35));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-1200, SY + 10, 2400, 900, 0), C.sandD); fillP(g, rrectP(WL[1], 820, 2200, 900, 0), '#262D6C');
        for (let i = 0; i < 6; i++) apartment(g, 1380 + i * 330, 820, 280, 9 + (i * 5) % 6, 48, 11 + i);
        fillP(g, rrectP(-1200, wy, WL[0] + 1200, 2000, 0), C.blue);
        for (let i = 0; i < 16; i++) { const x = -900 + ((i * 263 + t * 40) % 1950); fillP(g, rrectP(x, wy + 18 + (i * 37) % 300, 60 + (i % 3) * 30, 5, 3), C.day3); }
        if (wy < SY - 160) { fillP(g, rrectP(WL[1], wy, 2400, 2000, 0), C.blue); for (let i = 0; i < 10; i++) fillP(g, rrectP(WL[1] + 40 + ((i * 331 + t * 30) % 2000), wy + 16 + (i * 41) % 260, 60, 5, 3), C.day3); }
        shade(g, rrectP(WL[0], SY - 160, WL[1] - WL[0], 1000, 6), C.rock, C.rockD, -8, 0);
        fillP(g, rrectP(1036, SY - 40 * P17, 26, 40 * P17 + 200, 4), C.cream);
        for (let m = 0; m <= 40; m++) fillP(g, rrectP(1036, SY - m * P17 - 2, m % 5 ? 10 : 22, 4, 2), C.ink);
        fillP(g, rrectP(996, SY - 9 * P17 - 5, 110, 10, 5), C.sun);
        fillP(g, rrectP(-1200, wy - 4, WL[0] + 1200, 8, 4), C.cream);
      });
    },
  }, { type: 'ring', at: [960, 540], d: 1.2, r0: 30 });

  // ── 18) 물러나 한강 하구(평면 지도, fov 약 97km): 바닷물이 한강을 거슬러 서울 쪽으로. 여의도에 링
  const a18 = S('l35') - .3, d18 = S('l36') - .3 - a18, SC18 = 2200, P18 = mapP(SC18, 1200, 480, 126.98, 37.57), F18 = 1920 / SC18 * 1.11e5;
  const HAN = [[126.47, 37.765], [126.54, 37.74], [126.6, 37.725], [126.66, 37.7], [126.71, 37.67], [126.76, 37.64], [126.8, 37.615], [126.84, 37.595], [126.88, 37.57], [126.91, 37.548], [126.94, 37.532], [126.98, 37.52], [127.02, 37.518], [127.06, 37.525], [127.1, 37.538], [127.15, 37.55]].map(([lo, la]) => P18(lo, la));
  const HL = [0]; for (let i = 1; i < HAN.length; i++) HL.push(HL[i - 1] + Math.hypot(HAN[i][0] - HAN[i - 1][0], HAN[i][1] - HAN[i - 1][1]));
  const hanPart = (f) => { const L = HL[HL.length - 1] * f, pts = [HAN[0]]; for (let i = 1; i < HAN.length; i++) { if (HL[i] <= L) pts.push(HAN[i]); else { const k = (L - HL[i - 1]) / (HL[i] - HL[i - 1]); pts.push([lerp(HAN[i - 1][0], HAN[i][0], k), lerp(HAN[i - 1][1], HAN[i][1], k)]); break; } } return pts; };
  const INC18 = P18(126.63, 37.46), YEO = P18(126.925, 37.527), ring18 = [(YEO[0] - 1060) * 1.12 + 960, (YEO[1] - 520) * 1.12 + 540];
  const CITY18 = (() => { const R = rng(23), out = []; for (let i = 0; i < 160; i++) { const a = R() * TAU, r = 60 + R() * 330; out.push([1200 + Math.cos(a) * r * 1.2, 500 + Math.sin(a) * r * .8, 10 + R() * 16]); } return out; })();
  ev(a18 + .6, 'wave', {}); ev(a18 + d18 - 1.0, 'lock');
  add(a18, {
    bg: C.blue, cam: { at: [[0, [960, 540]], [d18, [1060, 520]]], zoom: [[0, 1], [d18, 1.12]] }, fov: [[0, F18], [d18, F18 / 1.12]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-2000, -2000, 6000, 6000, 0), C.blue);
        drawRings(g, P18, KOREA);
        for (const [x, y, s] of CITY18) fillP(g, rrectP(x, y, s, s, 3), C.mintD);
        line(g, HAN, C.blueD, 22);
        const f = .05 + .8 * eio(seg(u, .5, 4.0)), P = hanPart(f), tip = P[P.length - 1];
        line(g, P, C.blue, 30); line(g, P, C.day, 12); fillP(g, circleP(tip[0], tip[1], 13 + 3 * Math.sin(t * 8)), C.cream);
        fillP(g, circleP(P18(126.98, 37.57)[0], P18(126.98, 37.57)[1], 9), C.cream);
      });
      D.label(P18(126.6, 37.725), 1, 'HAN RIVER', '한강 하구', { t0: .45, t1: 4.05, dx: -40, dy: 170 });
      D.ring(YEO, 1, 28, { t0: d18 - 1.0 });
    },
  }, { type: 'out', at: INC18, d: 1.2 });

  // ── 19) 한강 둔치(옆에서 본 단면, fov 30m): 물이 차올라 산책로·벤치·자전거가 반쯤 잠긴다. 루페가 렌즈로 수위를 잰다(사람 없음)
  const a19 = S('l36') - .3, d19 = E('l36') + .4 - a19;
  const lvl19 = (u) => 790 - 98 * eio(seg(u, .5, 4.4));
  ev(a19 + .6, 'wave'); ev(a19 + 2.4, 'splash'); ev(a19 + 1.1, 'servo');
  add(a19, {
    bg: 'night', cam: { at: [[0, [900, 560]], [d19, [1120, 560]]], zoom: [[0, 1], [d19, 1.035]] }, fov: [[0, 30], [d19, 29]],
    draw(D, u, t) {
      const wl = lvl19(u);
      D.stars(18, 190, .1);
      D.screen((g) => skyEarth(g, 1560, 150, NR, t));
      D.layer(.3, () => farSeoul(D.g, 520, .5));
      D.layer(.55, () => { const g = D.g; fillP(g, rrectP(-1800, 520, 5600, 500, 0), '#20275E'); for (let i = 0; i < 30; i++) fillP(g, rrectP(-1500 + ((i * 331) % 5000), 540 + ((i * 53) % 140), 60 + (i % 4) * 30, 5, 3), i % 3 ? '#2B3373' : C.sunD); });
      D.layer(1, () => {
        const g = D.g, wave = (y0, y1) => { for (let i = 0; i < 22; i++) { const x = -800 + ((i * 197 + t * 36) % 3300), y = y0 + 10 + (i * 29) % Math.max(8, y1 - y0 - 16); if (y < y1 - 6) fillP(g, rrectP(x, y, 50 + (i % 3) * 30, 5, 3), i % 4 ? C.mist : C.sunD); } };
        fillP(g, rrectP(-900, wl, 3400, 1000, 0), '#2A3A8C'); wave(wl, 900); fillP(g, rrectP(-900, wl - 3, 1600, 6, 3), C.cream);
        fillP(g, polyP([[-900, 900], [380, 900], [620, 720], [2500, 720], [2500, 560], [3400, 560], [3400, 1500], [-900, 1500]]), '#283070');
        fillP(g, rrectP(620, 720, 1880, 14, 0), C.rockD); for (let x = 660; x < 2500; x += 90) fillP(g, rrectP(x, 724, 44, 5, 2), C.creamD);
        for (const x of [760, 1500, 2240]) G.tree(g, x, 720, 230);
        for (const x of [1060, 1860]) { fillP(g, rrectP(x - 5, 460, 10, 262, 3), C.mist); halo(g, x, 456, 16, 24, C.n3, C.n2); fillP(g, circleP(x, 456, 11), C.cream); }
        for (const x of [1220, 2020]) { fillP(g, rrectP(x, 686, 116, 9, 3), C.coral); fillP(g, rrectP(x, 650, 116, 9, 3), C.coral); fillP(g, rrectP(x + 10, 650, 7, 70, 2), C.coralD); fillP(g, rrectP(x + 100, 650, 7, 70, 2), C.coralD); }
        const bx = 1640; for (const k of [-1, 1]) ring(g, bx + k * 34, 698, 22, C.cream, 5); line(g, [[bx - 34, 698], [bx - 6, 662], [bx + 26, 662], [bx + 34, 698]], C.mint, 5); line(g, [[bx - 6, 662], [bx, 698], [bx + 26, 662]], C.mint, 5); fillP(g, rrectP(bx - 14, 652, 20, 7, 3), C.ink);
        if (wl < 734) { fillP(g, polyP([[380 + (900 - wl) * 240 / 180, wl], [2500, wl], [2500, 734], [380 + (900 - 734) * 240 / 180, 734]]), '#2A3A8C'); fillP(g, rrectP(-900, wl - 3, 3400, 6, 3), C.cream); for (let x = 700; x < 2500; x += 230) fillP(g, rrectP(x + ((t * 30) % 230), wl + 12, 60, 4, 2), C.mist); }
      });
    },
    lupe: { at: [[0, [1380, 330]], [d19, [1400, 320]]], size: 200, keys: { zoom: [[.8, 0], [1.3, 1]], look: [[0, [.2, .6]], [2, [-.3, .9]], [4, [.3, .9]]], wide: [[2.4, 0], [2.8, .7]] } },
  }, { type: 'ring', at: ring18, d: 1.2, r0: 28 });
}
