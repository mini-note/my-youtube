// 5막 「쾅보다 먼저 오는 것」 (l68–l85, 3일 5시간 뒤). 반전: 끝을 내는 건 충돌이 아니라 그 전의 늘이는 힘.
// 새벽 2시 서울 하늘(새 지구 지름 250px) → 옥상의 나(주먹 하나) → 영화 필름(두 지구가 칸마다 가까워짐) → 영화식 '쾅' → 실제 두 지구(fov 2e8)
// → 늘어나 흔들리는 지구 → 서울 밑 땅의 단면(늘어나 금이 벌어진다, 4,600배) → 금 끝과 변형 계기(달 10⁻⁸ → 지금 약 10⁻⁴·⁴, 바위 한계 10⁻⁴)
// → 지구의 단층들이 한꺼번에 → 지구 단면에서 바다가 한쪽으로 → 태양계로 물러나 목성 → 슈메이커-레비 9(1992 찢김, 1994 충돌)
// → 목성의 점 자국 줄 → 같은 모양 잇기로 늘어난 두 지구 → 루페 렌즈 속으로 → 밤의 한반도, 서울.
// 사람 크기 시야 60° = 1920px: 10만 km 때 새 지구 지름 250px(반지름 125), 달 17px. 두 지구 10만 km 는 fov 2e8 에서 960px, fov 3.69e8 에서 520px.
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, halo, sparkle, line, ring, oval, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { lupeLens, lupePose } from '../kit/lupe.js';
import { LAND } from '../kit/geo-world.js';
import { KOREA } from '../kit/geo-korea.js';

const EO = { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 };
const ei = (x) => Math.pow(clamp(x), 3);
const arrowHead = (g, x, y, d, s, col) => { if (s > .5) fillP(g, polyP([[x + d * s, y], [x - d * s * .3, y - s * .75], [x - d * s * .3, y + s * .75]]), col); };
function skyEarth(g, x, y, r, t) { halo(g, x, y, r * 1.35, r * 1.75, C.n3, '#2A3170'); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); }
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
const endScreen = (cam, p) => { const c = cam.at[cam.at.length - 1][1], z = cam.zoom[cam.zoom.length - 1][1]; return [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540]; };
const startScreen = (cam, p) => { const c = cam.at[0][1], z = cam.zoom[0][1]; return [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540]; };
// 별 모양(영화식 '쾅')
const starP = (x, y, r1, r2, n = 12, rot = 0) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, r = i % 2 ? r2 : r1; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return polyP(pts); };
// 필름 띠(가로): 위아래 띠와 구멍
function filmBand(g, x0, x1, y, h) { fillP(g, rrectP(x0, y, x1 - x0, h, 0), C.n3); for (let x = x0 + 14; x < x1 - 20; x += 46) fillP(g, rrectP(x, y + h * .28, 24, h * .44, 5), C.deep); }
// 주먹(손등 쪽에서 본 것, 가운데 (0,0), 폭 w): 단색 면 + 그림자 한 단계
function fist(g, x, y, w) {
  const h = w * .72, k = w / 180;
  fillP(g, rrectP(x - w * .22, y + h * .3, w * .5, h * 1.6, 30 * k), C.blue); fillP(g, rrectP(x - w * .22, y + h * .3, w * .5, 26 * k, 10 * k), C.blueD);
  shade(g, rrectP(x - w / 2, y - h / 2, w, h, 40 * k), C.skin, C.skinD, -6 * k, -6 * k);
  for (let i = 0; i < 4; i++) { const cx = x - w * .36 + i * w * .24; shade(g, circleP(cx, y - h * .42, w * .13), C.skin, C.skinD, -3 * k, -3 * k); if (i) line(g, [[cx - w * .12, y - h * .3], [cx - w * .12, y + h * .05]], C.skinD, 4 * k); }
  shade(g, rrectP(x - w * .55, y - h * .05, w * .62, h * .34, 18 * k), C.skin, C.skinD, -3 * k, -4 * k);
}
// 한반도 둘레 지도(밤)
const KX = Math.cos(37 * Math.PI / 180);
const mapP = (sc, ox, oy, lon0, lat0) => (lon, lat) => [ox + (lon - lon0) * KX * sc, oy - (lat - lat0) * sc];
const nearKorea = (R) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.length; i += 2) { a = Math.min(a, R[i]); b = Math.max(b, R[i]); c = Math.min(c, R[i + 1]); d = Math.max(d, R[i + 1]); } return b > 105 && a < 150 && d > 20 && c < 55; };
const LAND_NEAR = LAND.filter(nearKorea);
// 단층(경위도 꺾은 선): 일본·류큐·쿠릴, 필리핀, 순다, 히말라야, 쓰촨, 한반도 동남부, 뉴기니, 화북
const FAULTS = [
  [[122, 24], [125, 29], [129, 32], [132, 33.5], [137, 34.3], [141, 36], [143, 39], [144, 43], [148, 46], [153, 49], [158, 52]],
  [[118, 4], [121, 10], [122.5, 15], [121, 19], [122, 24]],
  [[94, 4], [100, -2], [105, -7], [112, -9], [120, -10], [127, -8], [132, -5]],
  [[72, 35], [78, 33], [85, 29], [92, 28], [97, 25]],
  [[100, 33], [103, 30.5], [103.5, 26]],
  [[126.4, 36.3], [127.6, 35.8], [129.3, 35.4]],
  [[138, -3], [146, -5.5], [153, -9]],
  [[110, 39.5], [114.5, 40.3], [119, 41]],
];

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, myth, fact, seg, eo, eio, spr, wob, track } = K;
  const lensAt = (L, u, t) => { const at = track(L.at)(u), P = lupePose(u, L.keys || {}, t), s = L.size || 240; return lupeLens(at[0], at[1] + P.dy * s, s, P); };

  // ── 막 카드(3일 5시간 뒤). 첫 숏은 카드 뒤에서 시작한다
  chapter(S('l68') - .3, S('l68') + 5.2, '5막', '3일 5시간 뒤', '쾅보다 먼저 오는 것');
  clock(S('l68') - .3, '3일 5시간 뒤');

  // ── 1) 새벽 2시 서울 하늘: 새 지구(지름 250px)의 낮 쪽 빛에 하늘이 한 단계 밝다. 하늘의 지구에서 서울로 내려온다
  const a1 = S('l68') - .4, a2 = S('l69') + 1.6, d1 = a2 - a1, E1 = [800, 210];
  big(S('l68') + 5.05, a2 - .05, '10만', 'km', { x: 1440, y: 300, tag: '남은 거리' });
  ev(a1 + .3, 'wind', { d: 3 }); ev(a1 + 4.9, 'wind', { d: 3 });
  const z1 = [[0, 2.3], [4.7, 2.1], [d1, 1]];
  add(a1, {
    bg: C.n2, cam: { at: [[0, [E1[0], E1[1] + 30]], [4.7, [E1[0], E1[1] + 40]], [d1, [960, 560]]], zoom: z1 }, fov: z1.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) {
      D.stars(53, 150, .15);
      D.layer(1, () => {
        const g = D.g;
        skyEarth(g, E1[0], E1[1], 125, t);
        G.seoul(g, { night: true, y: 820, lights: .7, tower: 1180, spire: 1760 });
        for (let i = 0; i < 14; i++) { const dir = i % 2 ? 1 : -1, x = -600 + ((i * 197 + dir * t * 22) % 3100 + 3100) % 3100; fillP(g, rrectP(x, 866, 20, 9, 4), [C.coral, C.mint, C.lilac, C.creamD][i % 4]); }
      });
    },
  });

  // ── 2) 옥상의 나(사람 크기 fov 20m): 난간으로 걸어가 올려다본다 → 팔을 뻗어 주먹을 댄다(돋보기: 주먹 하나에 가려질 크기) → 팔을 내리고 걱정, 돌아선다
  const a3 = S('l71') - .3, d2 = a3 - a2;
  const tF = wd('l69', '주먹') - a2 - .35, tL = S('l70') - a2 + .1, t5 = wd('l70', '다섯') - a2, tBack = t5 + 1.2;
  const E2 = [1330, 280], M2 = [1020, 150];
  big(a2 + t5 - .4, a3 - .05, '5', '시간', { x: 520, y: 270, tag: '충돌까지' });
  ev(a2 + .2, 'wind', { d: 3 }); ev(a2 + tF + .2, 'whoosh', { d: .5 }); ev(a2 + tF + .7, 'click'); ev(a2 + t5 - .3, 'heartbeat');
  const tW = clamp(tF - .15, .4, 1.1);
  const px2 = track([[0, 560], [tW, 640], [tBack, 640], [d2, 560]]), arm2 = track([[0, .15], [tF, .15], [tF + .5, 2.1], [tL, 2.1], [tL + .5, .15]]);
  let hand2 = [700, 650];
  add(a2, {
    bg: C.n2, cam: { at: [[0, [930, 560]], [d2, [970, 545]]], zoom: [[0, 1], [d2, 1.05]] }, fov: [[0, 20], [d2, 20 / 1.05]],
    draw(D, u, t) {
      D.stars(55, 150, .1);
      D.layer(.1, () => { const g = D.g; skyEarth(g, E2[0], E2[1], 125, t); halo(g, M2[0], M2[1], 8.5 * 1.6, 8.5 * 2.2, C.n3, '#2A3170'); B.moon(g, M2[0], M2[1], 8.5, { phase: 0, craters: false }); });
      D.layer(.4, () => farSeoul(D.g, 930, .42, { lights: .6 }));
      D.layer(1, (L) => {
        const g = D.g;
        fillP(g, rrectP(-800, 900, 3600, 800, 0), C.n3); fillP(g, rrectP(-800, 900, 3600, 10, 0), C.mist);
        for (let x = -760; x < 2700; x += 120) fillP(g, rrectP(x, 780, 10, 122, 4), '#3A4290');
        fillP(g, rrectP(-800, 774, 3600, 14, 7), C.mist);
        shade(g, rrectP(1440, 640, 220, 262, 16), C.n3, '#283070', 10, 0); fillP(g, rrectP(1430, 626, 240, 22, 10), '#3A4290');
        const x = px2(u), walking = u < tW || u > tBack + .1, flip = u > tBack;
        const mood = u < tW ? 'calm' : u < tL ? 'wow' : 'worry';
        const r = G.person(g, x, 985, 330, walking ? 'walk' : 'stand', { top: C.lilac, low: C.ink, hair: C.hair, phase: t * 1.5, mood, lookUp: !walking, flip, ...(walking ? {} : { arms: [.15, arm2(u)] }) });
        hand2 = D.at(r.hand, 1);
      });
      D.screen((g) => {
        const k = Math.min(seg(u, tF + .4, tF + 1.0), 1 - seg(u, t5 - .9, t5 - .45));
        SC.inset(g, hand2[0], hand2[1], 560, 330, 175, k, (g2) => {
          fillP(g2, rrectP(-200, -200, 400, 400, 0), C.n2);
          halo(g2, 20, -30, 48 * 1.35, 48 * 1.75, C.n3, '#2A3170'); B.earth(g2, 20, -30, 48, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 });
          const kf = eio(seg(u, tF + .7, tF + 1.6)); fist(g2, 30, lerp(260, -6, kf), 128);
        });
      });
    },
  });

  // ── 3) 영화라면: 필름 띠의 네 칸에서 두 지구가 칸마다 가까워진다(마지막 칸은 맞닿기 직전). 카메라가 띠를 따라간다
  myth(S('l71'), E('l73') + 1.5, '부딪히는 순간 모든 게 끝난다?', S('l73') + .6);
  const a4 = S('l72') - .3, d3 = a4 - a3, FY = 480, FH = 300, FW = 520, FX = [80, 680, 1280, 1880], SEPS = [400, 270, 150, 74];
  ev(a3 + .2, 'whoosh', { d: 1 }); FX.forEach((_, i) => ev(a3 + .5 + i * .95, 'click'));
  add(a3, {
    bg: 'deep', cam: { at: [[0, [620, 600]], [d3, [1880, 590]]], zoom: [[0, 1.12], [d3, 1.2]] },
    draw(D, u, t) {
      D.stars(57, 120, .2);
      D.layer(1, () => {
        const g = D.g;
        filmBand(g, -400, 2800, FY - 70, 70); filmBand(g, -400, 2800, FY + FH, 70);
        fillP(g, rrectP(-400, FY, 3200, FH, 0), C.n3);
        FX.forEach((x0, i) => {
          fillP(g, rrectP(x0, FY + 10, FW, FH - 20, 8), C.night);
          g.save(); g.beginPath(); g.rect(x0, FY + 10, FW, FH - 20); g.clip();
          for (let j = 0; j < 14; j++) fillP(g, circleP(x0 + (j * 97) % FW, FY + 20 + (j * 53) % (FH - 40), 1.8), C.mist);
          const cx = x0 + FW / 2, cy = FY + FH / 2, s = SEPS[i] / 2;
          B.earth(g, cx - s, cy, 36, { ...EO, clouds: false }); B.earth(g, cx + s, cy, 36, { ...EO, clouds: false });
          if (i === 3) sparkle(g, cx, cy, 22 + 4 * Math.sin(t * 9), C.sun);
          g.restore();
        });
      });
    },
    lupe: { at: [[0, [1730, 205]]], size: 150, keys: { look: [[0, [-.9, .5]], [d3, [-.6, .6]]], smile: [[.5, 0], [1.2, .6]], blink: [2.6] } },
  });

  // ── 4) 영화식 '쾅': 한 칸을 크게. 두 지구가 달려들어 해 노랑 별이 터진다. 루페는 두 팔로 렌즈를 가린다
  const a5 = S('l73') - .3, d4 = a5 - a4, tBoom = S('l72') - a4 + .05, FC = [900, 595];
  ev(a4 + tBoom, 'boom'); ev(a4 + tBoom + .1, 'rumble', { d: 2 });
  add(a4, {
    bg: 'deep', cam: (u) => { const z = Math.exp(lerp(Math.log(1), Math.log(1.05), u / d4)), sh = 10 * wob(u, tBoom, 30, 4); return { at: [960 + sh, 540 + sh * .6], zoom: z }; },
    draw(D, u, t) {
      D.stars(59, 120, .2);
      D.layer(1, () => {
        const g = D.g, x0 = FC[0] - 540, y0 = FC[1] - 255;
        filmBand(g, x0 - 40, x0 + 1120, y0 - 58, 58); filmBand(g, x0 - 40, x0 + 1120, y0 + 510, 58);
        fillP(g, rrectP(x0 - 40, y0, 1160, 510, 0), C.n3); fillP(g, rrectP(x0, y0 + 14, 1080, 482, 10), C.night);
        g.save(); g.beginPath(); g.rect(x0, y0 + 14, 1080, 482); g.clip();
        for (let j = 0; j < 30; j++) fillP(g, circleP(x0 + (j * 137) % 1080, y0 + 30 + (j * 71) % 450, 2), j % 5 ? C.mist : C.cream);
        const kA = ei(seg(u, 0, tBoom)), s = lerp(300, 118, kA);
        B.earth(g, FC[0] - s, FC[1], 120, { ...EO, clouds: 5, cloudT: t * .4 }); B.earth(g, FC[0] + s, FC[1], 120, { ...EO, clouds: 6, cloudT: t * .4 });
        if (u > tBoom) {
          const kb = spr(u, tBoom, 9, 5), pul = 1 + .04 * Math.sin(t * 11);
          fillP(g, starP(FC[0], FC[1], 560 * kb * pul, 340 * kb, 14, .1), C.sunD);
          fillP(g, starP(FC[0], FC[1], 400 * kb * pul, 230 * kb, 12, .3), C.sun);
          fillP(g, starP(FC[0], FC[1], 190 * kb, 110 * kb, 10, .5), C.cream);
          for (let j = 0; j < 6; j++) { const a = j * 1.05 + .3, rr = 300 + 160 * eo(seg(u, tBoom, tBoom + 1.5)); sparkle(g, FC[0] + Math.cos(a) * rr, FC[1] + Math.sin(a) * rr * .8, 24, C.cream); }
        }
        g.restore();
      });
    },
    lupe: { at: [[0, [1690, 560]]], size: 190, keys: { look: [[0, [-.9, .1]]], wide: [[tBoom - .3, 0], [tBoom, 1]], armL: [[0, .3], [tBoom - .1, .3], [tBoom + .25, 2.5]], armR: [[0, .3], [tBoom - .1, .3], [tBoom + .25, 2.5]], hop: [tBoom + .05] } },
  });

  // ── 5) 실제 물리: 영화 칸이 작아지며 진짜 우주로. 두 지구(fov 2e8, 반지름 61px, 중심 사이 10만 km = 960px)는 아직 조용하다. 루페가 렌즈로 들여다보고, 우리 지구에 링이 잠긴다
  const a6 = S('l74') - .3, d5 = a6 - a5, O5 = [480, 590], N5 = [1440, 590], R5 = 61;
  const cam5 = { at: [[0, [960, 560]], [d5, [900, 575]]], zoom: [[0, 1], [d5, 1.1]] }, ring5 = endScreen(cam5, O5);
  ev(E('l73') + .05, 'silence', { d: 1.0 }); ev(a5 + 1.0, 'servo'); ev(a5 + d5 - 1.0, 'lock');
  add(a5, {
    bg: 'deep', cam: cam5, fov: cam5.zoom.map(([u, z]) => [u, 2e8 / z]),
    draw(D, u, t) {
      D.stars(61, 170);
      D.layer(1, () => {
        const g = D.g;
        line(g, [[O5[0] + R5 + 14, O5[1]], [N5[0] - R5 - 14, O5[1]]], C.mist, 3, [3, 14]);
        B.earth(g, O5[0], O5[1], R5, { ...EO, clouds: 3, cloudT: t * .4 }); B.earth(g, N5[0], N5[1], R5, { ...EO, clouds: 4, cloudT: t * .4 });
      });
      D.ring(O5, 1, 82, { t0: d5 - 1.0 });
    },
    lupe: { at: [[0, [960, 330]]], size: 170, keys: { look: [[0, [0, .3]], [1.0, [-.6, .5]], [d5 - 1.2, [-.8, .6]]], zoom: [[.8, 0], [1.2, 1], [d5, 1]], blink: [2.2] } },
  }, { type: 'out', at: [960, 590], d: 1.1 });

  // ── 6) 지구 단계(fov 약 4,100만 m): 우리 지구가 새 지구 쪽(오른쪽 밖)으로 늘어나고 흔들린다. 땅 곳곳에서 떨림 고리. 서울에 링
  const a7 = S('l75') - .3, d6 = a7 - a6, E6 = [820, 570], R6 = 300, F6 = 1920 / R6 * 6.371e6, O6 = { lon: 127, lat: 24, sun: [-1, -.2], phase: .4 };
  const k6 = (u) => eo(seg(u, .2, 3.4)), sx6 = (k) => 1 + .14 * k, sy6 = (k) => 1 - .04 * k;
  const SEO6 = (() => { const [px, py] = B.earthAt(0, 0, R6, O6, 126.98, 37.57); return [E6[0] + px * sx6(1), E6[1] + py * sy6(1)]; })();
  const cam6 = { at: [[0, [880, 560]], [d6, [930, 545]]], zoom: [[0, 1], [d6, 1.08]] }, ring6 = endScreen(cam6, SEO6);
  const Q6 = [[138, 36], [104, 30], [110, -7], [122, 13], [128.6, 35.8], [90, 28], [143, 42]];
  ev(a6 + .4, 'rumble', { d: 3 }); ev(a6 + 2.4, 'rumble', { d: 2.5 }); ev(a6 + d6 - 1.0, 'lock');
  add(a6, {
    bg: 'deep', cam: cam6, fov: cam6.zoom.map(([u, z]) => [u, F6 / z]),
    draw(D, u, t) {
      D.stars(63, 160);
      D.layer(1, () => {
        const g = D.g, k = k6(u), sx = sx6(k), sy = sy6(k), sh = seg(u, .8, 1.6) * (1 - seg(u, d6 - 1.3, d6 - .9)), jx = 4 * sh * Math.sin(t * 37), jy = 3 * sh * Math.sin(t * 29 + 1);
        g.save(); g.lineDashOffset = -u * 30; line(g, [[E6[0] + R6 * 1.6, E6[1]], [2300, E6[1]]], C.mist, 4, [3, 16]); g.restore();
        shade(g, ellipseP(E6[0], E6[1], R6 * (1.03 + .24 * k), R6 * (.99 - .03 * k), 0), C.day, C.blue, 0, -6);
        g.save(); g.translate(E6[0] + jx, E6[1] + jy); g.scale(sx, sy);
        B.earth(g, 0, 0, R6, { ...O6, clouds: 7, cloudT: t * .3 });
        Q6.forEach(([lo, la], i) => { const [px, py, c] = B.earthAt(0, 0, R6, O6, lo, la); if (c <= 0) return; const p = ((u - .9 - i * .23) % 1.3) / 1.0; if (u < .9 + i * .23 || p > 1 || p < 0) return; ring(g, px, py, 6 + 34 * eo(p), C.coral, 6 * (1 - p) + 1.5); fillP(g, circleP(px, py, 5), C.coralD); });
        g.restore();
        for (const d of [1, -1]) { const x0 = E6[0] + d * (R6 * (1.03 + .24 * k) + 18), Lr = 40 + 70 * k; if (k > .05) { line(g, [[x0, E6[1]], [x0 + d * Lr, E6[1]]], C.cream, 7); arrowHead(g, x0 + d * (Lr + 8), E6[1], d, 22, C.cream); } }
      });
      D.ring(SEO6, 1, 30, { t0: d6 - 1.0 });
    },
  }, { type: 'ring', at: ring5, d: 1.2, r0: 82 });

  // ── 7·8) 서울 밑 땅의 단면(fov 200km, 1km = 9.6px): 지각(약 35km)이 양쪽으로 늘어나며 표면에서 금이 벌어진다. 4,600배
  //        8) 금 하나의 끝으로 다가가고, 변형 계기의 바늘이 달(10⁻⁸)에서 바위 한계(10⁻⁴, 산호 띠) 바로 앞(4,600배 ≈ 10⁻⁴·⁴)까지 오른다
  const a8 = S('l76') - .3, a9 = S('l77') - .3, d7 = a8 - a7, d8 = a9 - a8, SY = 380, PXK = 9.6;
  const CR = [260, 520, 760, 1130, 1390, 1650], CRD = [150, 210, 170, 290, 190, 230];
  const kCr = (t, i) => eo(seg(t, a7 + .5 + i * .3, a9 + .2));
  const stretch = (t) => 1 + .025 * eo(seg(t, a7 + .3, a9));
  const BANDS7 = [[SY, C.sand], [SY + 3 * PXK, C.sandD], [SY + 9 * PXK, C.rock], [SY + 18 * PXK, C.rockD], [SY + 27 * PXK, C.lilacD], [SY + 35 * PXK, C.coralD]];
  const HILL7 = (() => { const R = rng(81), o = []; for (let x = -800; x <= 2800; x += 40) o.push([x, SY - 2 - R() * 12]); return o; })();
  const crackP = (x, w, dep, i) => { const j = (i * 37) % 7 - 3; return polyP([[x - w / 2, SY - 1], [x + w / 2, SY - 1], [x + w * .28 + j, SY + dep * .32], [x + w * .12 - j, SY + dep * .62], [x + j * .5, SY + dep], [x - w * .12 - j, SY + dep * .6], [x - w * .3 + j, SY + dep * .3]]); };
  function crust(g, t) {
    const s = stretch(t);
    g.save(); g.translate(960, 0); g.scale(s, 1); g.translate(-960, 0);
    BANDS7.forEach(([y, col], i) => fillP(g, rrectP(-900, y, 3800, (BANDS7[i + 1] ? BANDS7[i + 1][0] : 2000) - y + 2, 0), col));
    fillP(g, rrectP(-900, SY + 35 * PXK + 60, 3800, 900, 0), C.coral);
    fillP(g, polyP([[-900, SY + 2], ...HILL7, [2900, SY + 2]]), C.mintD);
    fillP(g, rrectP(-900, SY - 1, 3800, 6, 0), C.mint);
    for (let i = 0; i < 40; i++) fillP(g, rrectP(-800 + i * 95, SY - 6 - (i * 13) % 9, 10, 8 + (i * 13) % 9, 2), C.n3);
    CR.forEach((x, i) => { const k = kCr(t, i); if (k <= 0) return; fillP(g, crackP(x, 8 + 46 * k, 40 + CRD[i] * 1.15 * k, i), C.night); });
    g.restore();
    return s;
  }
  const big46 = Math.min(wd('l75', '사천') - .15, S('l75') + .5);
  big(big46, a8 - .1, '4,600', '배', { x: 1420, y: 260, tag: '늘이는 힘' });
  ev(a7 + .3, 'rumble', { d: 3 }); ev(big46 + .5, 'hit', { kind: 'timp' }); CR.forEach((_, i) => ev(a7 + .6 + i * .3, i % 2 ? 'tick' : 'click'));
  const z7 = [[0, 1], [d7, 1.05]];
  add(a7, {
    bg: C.night, cam: { at: [[0, [960, 540]], [d7, [960, 560]]], zoom: z7 }, fov: z7.map(([u, z]) => [u, 2e5 / z]),
    draw(D, u, t) {
      D.stars(65, 110, .2);
      D.layer(1, () => {
        const g = D.g, s = crust(g, t), k = eo(seg(u, .3, 2.5));
        for (const d of [1, -1]) { const x0 = 960 + d * 700 * s, Lr = 40 + 60 * k; line(g, [[x0, 560], [x0 + d * Lr, 560]], C.cream, 9); arrowHead(g, x0 + d * (Lr + 10), 560, d, 26, C.cream); }
      });
    },
  }, { type: 'ring', at: ring6, d: 1.2, r0: 30 });

  const CI = 3, tipW = (t) => [960 + (CR[CI] - 960) * stretch(t), SY + 30 + CRD[CI] * kCr(t, CI)];
  const tLim = wd('l76', '한계') - a8;
  const gv = track([[0, -7.4], [.4, -7.2], [tLim - .2, -4.34], [d8, -4.34]]);
  ev(a8 + .3, 'servo'); ev(a8 + tLim, 'hit', { kind: 'glock' }); ev(a8 + tLim + .2, 'rumble', { d: 1.5 });
  const tip0 = tipW(a8), tip1 = tipW(a9);
  add(a8, {
    bg: C.night, cam: { at: [[0, [tip0[0] + 60, tip0[1] - 40]], [d8, [tip1[0] + 40, tip1[1] - 20]]], zoom: [[0, 2.5], [d8, 2.8]] }, fov: [[0, 2e5 / 2.5], [d8, 2e5 / 2.8]],
    draw(D, u, t) {
      D.stars(67, 110, .2);
      D.layer(1, () => { const g = D.g; crust(g, t); const tp = tipW(t), p = (t * 1.6) % 1; ring(g, tp[0], tp[1], 6 + 22 * p, C.sun, 4 * (1 - p) + 1); });
      D.screen((g) => {
        const cx = 400, cy = 470, R = 200, A = (v) => Math.PI + ((v + 8) / 5) * Math.PI;
        fillP(g, rrectP(cx - R - 60, cy - R - 60, 2 * R + 120, R + 130, 40), C.deep);
        const arcSeg = (v0, v1, col) => { g.save(); g.strokeStyle = col; g.lineWidth = 34; g.beginPath(); g.arc(cx, cy, R - 20, A(v0), A(v1)); g.stroke(); g.restore(); };
        arcSeg(-8, -5, C.mint); arcSeg(-5, -4, C.sun); arcSeg(-4, -3, C.coral);
        for (let v = -8; v <= -3; v++) { const a = A(v); line(g, [[cx + Math.cos(a) * (R + 4), cy + Math.sin(a) * (R + 4)], [cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22)]], C.mist, 4); }
        halo(g, cx - R + 20, cy + 40, 13, 17, C.n3, C.n2); B.moon(g, cx - R + 20, cy + 40, 11, { phase: 0, craters: false });
        line(g, [[cx + R - 34, cy + 28], [cx + R - 24, cy + 40], [cx + R - 32, cy + 50], [cx + R - 20, cy + 64]], C.coral, 5);
        const a = A(gv(u)); line(g, [[cx, cy], [cx + Math.cos(a) * (R - 46), cy + Math.sin(a) * (R - 46)]], C.cream, 10);
        shade(g, circleP(cx, cy, 20), C.cream, C.creamD, -3, -3);
      });
    },
  });

  // ── 9) 지구(fov 약 3,700만 m): 단층들이 한꺼번에 해 노랑으로 켜지며 떨림 고리가 퍼진다. 지구는 여전히 새 지구 쪽으로 늘어나 있다. 천천히 돌며 물러난다
  const a10 = S('l78') - .3, d9 = a10 - a9, E9 = [900, 560], R9 = 330, F9 = 1920 / R9 * 6.371e6, tAll = wd('l77', '한꺼번에') - a9;
  const lon9 = track([[0, 125], [d9, 131]]);
  const cam9 = { at: [[0, [930, 560]], [d9, [950, 560]]], zoom: [[0, 1.12], [d9, 1.0]] };
  const K9 = (() => { const [px, py] = B.earthAt(0, 0, R9, { lon: 125, lat: 24 }, 126.98, 37.57); return [E9[0] + px * 1.12, E9[1] + py * .97]; })();
  ev(a9 + .3, 'rumble', { d: 2 }); ev(a9 + tAll, 'thunder'); ev(a9 + tAll + .1, 'rumble', { d: 2.5 });
  add(a9, {
    bg: 'deep', cam: cam9, fov: cam9.zoom.map(([u, z]) => [u, F9 / z]),
    draw(D, u, t) {
      D.stars(69, 160);
      D.layer(1, () => {
        const g = D.g, O9 = { lon: lon9(u), lat: 24, sun: [-1, -.2], phase: .4 }, jx = 3 * Math.sin(t * 41) * seg(u, tAll, tAll + .3);
        g.save(); g.lineDashOffset = -u * 30; line(g, [[E9[0] + R9 * 1.4, E9[1]], [2400, E9[1]]], C.mist, 4, [3, 16]); g.restore();
        g.save(); g.translate(E9[0] + jx, E9[1]); g.scale(1.12, .97);
        B.earth(g, 0, 0, R9, { ...O9, clouds: 9, cloudT: t * .3 });
        FAULTS.forEach((Fl, i) => {
          const ti = tAll - .5 + i * .12, k = seg(u, ti, ti + .35); if (k <= 0) return;
          const pts = []; for (const [lo, la] of Fl) { const [px, py, c] = B.earthAt(0, 0, R9, O9, lo, la); if (c > .02) pts.push([px, py]); }
          if (pts.length < 2) return;
          const n = Math.max(2, Math.ceil(pts.length * k)); line(g, pts.slice(0, n), C.night, 9); line(g, pts.slice(0, n), C.sun, 4.5);
          const m = pts[Math.floor(pts.length / 2)], p = ((u - ti) % 1.1) / 1.1; if (u > ti) ring(g, m[0], m[1], 8 + 40 * eo(p), C.sun, 5 * (1 - p) + 1);
        });
        g.restore();
      });
    },
  }, { type: 'out', at: startScreen(cam9, K9), d: 1.1 });

  // ── 10) 지구 단면(같은 크기 단계): 맨틀·핵 위의 얇은 바다 층이 새 지구 쪽(오른쪽)으로 몰려 두꺼워지고, 반대쪽은 얇아져 땅이 드러난다
  const a11 = S('l79') - .3, d10 = a11 - a10, E10 = [800, 560], R10 = 290, F10 = 1920 / R10 * 6.371e6;
  const k10 = (u) => eio(seg(u, .3, d10 - .6));
  const LANDS10 = [[-2.5, -1.95], [1.95, 2.55], [.35, .85], [-.9, -.45], [2.9, 3.4]];
  ev(a10 + .6, 'wave'); ev(a10 + 2.6, 'splash'); ev(a10 + 3.8, 'wave');
  const rot10 = track([[0, -.12], [d10, .06]]);
  add(a10, {
    bg: 'deep', cam: { at: [[0, [840, 560]], [d10, [900, 560]]], zoom: [[0, 1.1], [d10, .98]] }, fov: [[0, F10 / 1.1], [d10, F10 / .98]],
    draw(D, u, t) {
      D.stars(71, 160);
      D.layer(1, () => {
        const g = D.g, k = k10(u);
        g.save(); g.lineDashOffset = -u * 30; line(g, [[E10[0] + R10 + 120, E10[1]], [2400, E10[1]]], C.mist, 4, [3, 16]); g.restore();
        g.save(); g.translate(E10[0], E10[1]); g.rotate(rot10(u));
        const oceanR = (a) => { const c = Math.cos(a - (-rot10(u))); return R10 + 14 + k * (78 * Math.pow(Math.max(0, c), 3) - 12 * Math.max(0, -c)) + 2 * Math.sin(a * 7 + t * 2); };
        for (const [a0, a1] of LANDS10) { const pts = []; for (let a = a0; a <= a1 + 1e-6; a += .05) pts.push([Math.cos(a) * (R10 + 30), Math.sin(a) * (R10 + 30)]); for (let a = a1; a >= a0 - 1e-6; a -= .05) pts.push([Math.cos(a) * (R10 - 5), Math.sin(a) * (R10 - 5)]); shade(g, blobP(pts), C.mint, C.mintD, 0, -4); }
        // 땅 덩어리 위로 바다(가운데부터 채운 면)를 덮는다: 바다보다 높은 땅만 보인다
        const op = []; for (let i = 0; i < 180; i++) { const a = i / 180 * TAU; op.push([Math.cos(a) * oceanR(a), Math.sin(a) * oceanR(a)]); }
        fillP(g, polyP(op), C.blue);
        for (let i = 0; i < 10; i++) { const a = -2.6 + i * .58, r = oceanR(a) - 9; if (r > R10 + 4) fillP(g, circleP(Math.cos(a) * r, Math.sin(a) * r, 3), C.day); }
        fillP(g, circleP(0, 0, R10), C.rock); fillP(g, circleP(0, 0, R10 - 12), C.coralD); fillP(g, circleP(0, 0, R10 * .78), C.coral); shade(g, circleP(0, 0, R10 * .42), C.sand, C.sandD, -8, -8);
        g.restore();
      });
      D.label([E10[0] + R10 + 70, E10[1] - 40], 1, 'OCEAN', '바다가 한쪽으로', { t0: 1.0, dx: 70, dy: -150 });
    },
  }, { type: 'cut' });

  // ── 11) 태양계로 물러나기(fov 약 1.4조 m, 1AU = 208px): 지구는 점, 목성은 5.2AU. 루페가 지구에서 목성으로 눈을 옮기고 시선 점선 → 목성에 링
  const a12 = S('l80') + .1, d11 = a12 - a11, SUN = [560, 600];
  const EA = [SUN[0] + 208 * Math.cos(.2), SUN[1] + 208 * Math.sin(.2)], JU = [SUN[0] + 1081 * Math.cos(-.12), SUN[1] + 1081 * Math.sin(-.12)];
  const cam11 = { at: [[0, EA], [d11, [1120, 560]]], zoom: [[0, 1.7], [d11, 1.0]] }, ring11 = endScreen(cam11, JU);
  const L11 = { at: [[0, [330, 340]]], size: 170, keys: {} }, tS11 = d11 - 1.75, tR11 = d11 - 1.0;
  L11.keys = { look: [[0, [.5, .7]], [1.2, [.6, .6]], [tS11 - .6, [.95, .3]]], zoom: [[tS11 - .7, 0], [tS11 - .3, 1], [d11, 1]] };
  clock(a11, null);
  ev(a11 + .4, 'whoosh', { d: 1.2 }); ev(a11 + tS11 - .6, 'servo'); ev(a11 + tS11, 'sight', { n: 12, dur: .7 }); ev(a11 + tR11, 'lock');
  add(a11, {
    bg: 'deep', cam: cam11, fov: cam11.zoom.map(([u, z]) => [u, 1.38e12 / z]),
    draw(D, u, t) {
      D.stars(73, 190, .12);
      D.layer(1, () => {
        const g = D.g, z = D.size(1, 1);
        B.orbit(g, SUN[0], SUN[1], 208, 208, 0, C.mist, { w: 2.5 / z }); B.orbit(g, SUN[0], SUN[1], 1081, 1081, 0, C.mist, { w: 2.5 / z });
        B.sun(g, SUN[0], SUN[1], 16 / Math.sqrt(z));
        B.earth(g, EA[0], EA[1], 7 / Math.sqrt(z), { clouds: false }); B.planet(g, JU[0], JU[1], 11 / Math.sqrt(z), 'jupiter', { sun: [-1, .1], phase: .3 });
      });
      D.label(JU, 1, 'JUPITER', '목성', { t0: .6, dx: -70, dy: -120 });
      if (u > tS11 - .05 && u < tR11 + .4) D.sight(D.lupeLens(), D.at(JU), tS11, { dur: .7 });
      D.ring(JU, 1, 28, { t0: tR11 });
    },
    lupe: L11,
  }, { type: 'out', at: [960, 540], d: 1.2 });

  // ── 12) 목성(fov 4e8, 반지름 335px): 슈메이커-레비 9 혜성이 목성 쪽으로 다가온다. 실제 과학(NASA)
  const a13 = S('l81') - .3, d12 = a13 - a12, J12 = [620, 610], RJ = 1920 / 4e8 * 6.99e7;
  const cpos12 = track([[0, [1640, 170]], [d12, [1200, 390]]]);
  fact(S('l80') - .1, E('l82') + .3, 'NASA');
  ev(a12 + .5, 'servo'); ev(a12 + .3, 'whoosh', { d: 1.5 });
  add(a12, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d12, [1010, 520]]], zoom: [[0, 1], [d12, 1.06]] }, fov: [[0, 4e8], [d12, 4e8 / 1.06]],
    draw(D, u, t) {
      D.stars(75, 170);
      D.layer(1, () => {
        const g = D.g, p = cpos12(u);
        B.planet(g, J12[0], J12[1], RJ, 'jupiter', { sun: [-1, -.1], phase: .3 });
        line(g, [[p[0], p[1]], [lerp(p[0], J12[0] + RJ * .9, .5), lerp(p[1], J12[1] - RJ * .1, .5)]], C.mist, 3, [2, 14]);
        B.comet(g, p[0], p[1], 9, [1, -.25]);
      });
      D.label(cpos12(u), 1, 'COMET', '슈메이커-레비 9 혜성', { t0: .3, dx: 70, dy: 110 });
    },
    lupe: { at: [[0, [1730, 660]]], size: 160, keys: { look: [[0, [-.7, -.7]], [d12, [-.9, -.5]]], zoom: [[.4, 0], [.8, 1], [d12, 1]] } },
  }, { type: 'ring', at: ring11, d: 1.2, r0: 28 });

  // ── 13) 목성 곁을 스치며 찢긴다: 혜성이 가장 가까이 지날 때 조각 21개로 나뉘어 한 줄로 늘어선다(같은 fov 4e8). 카메라가 조각을 따라 물러난다
  const a14 = S('l82') - .3, d13 = a14 - a13, J13 = [400, 560];
  const P0 = [1300, -80], PC = [470, 560], P2 = [1320, 1200];
  const bez = (s) => [(1 - s) * (1 - s) * P0[0] + 2 * (1 - s) * s * PC[0] + s * s * P2[0], (1 - s) * (1 - s) * P0[1] + 2 * (1 - s) * s * PC[1] + s * s * P2[1]];
  const tB = wd('l81', '혜성을') - a13, sOf = track([[0, .2], [tB, .5], [d13, .74]]);
  big(a13 + tB - .35, a14 - .1, '20+', '조각', { x: 1440, y: 250, tag: '찢긴 혜성' });
  ev(a13 + tB, 'vanish'); ev(a13 + .4, 'servo');
  add(a13, {
    bg: 'deep', cam: { at: [[0, [820, 470]], [d13, [900, 640]]], zoom: [[0, 1.08], [d13, .96]] }, fov: [[0, 4e8 / 1.08], [d13, 4e8 / .96]],
    draw(D, u, t) {
      D.stars(77, 170);
      D.layer(1, () => {
        const g = D.g, s = sOf(u), kk = eo(seg(u, tB, tB + 2.4));
        B.planet(g, J13[0], J13[1], RJ, 'jupiter', { sun: [-1, -.1], phase: .3 });
        const ahead = []; for (let q = s; q < Math.min(1, s + .2); q += .01) ahead.push(bez(q)); if (ahead.length > 1) line(g, ahead, C.mist, 3, [2, 14]);
        if (kk <= 0) { const p = bez(s); B.comet(g, p[0], p[1], 9, [1, -.2]); }
        else {
          for (let i = 20; i >= 0; i--) { const p = bez(s - i * .011 * kk), r = 4.6 - (i % 3) * .7; B.comet(g, p[0], p[1], r, [1, -.2]); }
          const pb = bez(.5), pk = seg(u, tB, tB + .6); if (pk < 1) { ring(g, pb[0], pb[1], 10 + 60 * eo(pk), C.sun, 6 * (1 - pk) + 1); sparkle(g, pb[0], pb[1], 30 * (1 - pk) + 6, C.sun); }
        }
      });
    },
    lupe: { at: [[0, [1720, 540]]], size: 160, keys: { look: [[0, [-.8, .1]], [tB, [-.9, .3]], [d13, [-.7, .6]]], zoom: [[0, .6], [.4, 1], [d13, 1]], wide: [[tB, 0], [tB + .3, .8], [tB + 2, .3]] } },
  }, { type: 'cut' });

  // ── 14) 2년 뒤(1994년 7월): 줄지은 조각들이 차례로 목성 남반구에 떨어져, 번쩍임 뒤 어두운 자국이 줄로 남는다(fov 3.2e8, 반지름 420px)
  const a15 = S('l83') - .3, d14 = a15 - a14, J14 = [1100, 520], RJ14 = 420, tI0 = wd('l82', '줄지어') - a14 - .2;
  const IMP = [...Array(21)].map((_, i) => [J14[0] - RJ14 * .52 + i * RJ14 * .05, J14[1] + RJ14 * .6 + Math.sin(i * 1.7) * 4]);
  const DIR14 = [-.84, -.54], SPD = 520, ti14 = (i) => tI0 + i * .17;
  const SPOT = mixCol(C.sandD, C.ink, .55);
  [0, 2, 5].forEach((i) => ev(a14 + ti14(i), 'boom')); ev(a14 + ti14(9), 'rumble', { d: 2 });
  add(a14, {
    bg: 'deep', cam: { at: [[0, [1000, 540]], [d14, [1060, 620]]], zoom: [[0, 1], [d14, 1.1]] }, fov: [[0, 1920 / RJ14 * 6.99e7], [d14, 1920 / RJ14 * 6.99e7 / 1.1]],
    draw(D, u, t) {
      D.stars(79, 170);
      D.layer(1, () => {
        const g = D.g;
        B.planet(g, J14[0], J14[1], RJ14, 'jupiter', { sun: [-1, -.1], phase: .3 });
        g.save(); g.clip(circleP(J14[0], J14[1], RJ14));
        IMP.forEach(([x, y], i) => { const dt = u - ti14(i); if (dt < 0) return; const sx = x + dt * 6, k = eo(seg(dt, .1, .7)), rx = (14 + (i % 4) * 3) * k; if (rx > .5) { fillP(g, ellipseP(sx, y, rx * 1.5, rx * .62, 0), mixCol(C.sandD, SPOT, .45)); fillP(g, ellipseP(sx, y, rx, rx * .45, 0), SPOT); } });
        g.restore();
        IMP.forEach(([x, y], i) => {
          const dt = u - ti14(i);
          if (dt < 0) { const dd = -dt * SPD; if (dd < 2600) B.comet(g, x + DIR14[0] * dd, y + DIR14[1] * dd, 5, DIR14); return; }
          if (dt < .55) { const p = dt / .55; halo(g, x, y, 10 + 26 * (1 - p), 18 + 40 * (1 - p), C.sun, C.sunD); sparkle(g, x, y - 12, 26 * (1 - p) + 6, C.cream); }
        });
      });
      D.label(IMP[0], 1, 'JULY 1994', '1994년 7월', { t0: Math.min(tI0 - .6, wd('l82', '뒤') - a14), dx: -330, dy: -70 });
    },
  }, { type: 'cut' });

  // ── 15) 목성 구름 가까이(fov 약 9,600만 m): 줄지은 점 자국. '부딪히기 전에 먼저 찢어진 거죠'. 끝에서 큰 두 자국이 다음 숏의 두 지구 자리(700·1220, 560)에 온다
  const a16 = wd('l84', '두') - .15, d15 = a16 - a15, RJ15 = 1400, J15 = [960, -300];
  const SP15 = [[180, 20], [420, 28], [700, 40], [960, 24], [1220, 40], [1480, 30], [1730, 20]];
  ev(a15 + .3, 'hit', { kind: 'harp' });
  add(a15, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d15, [960, 540]]], zoom: [[0, .84], [d15, 1]] }, fov: [[0, 1920 / RJ15 * 6.99e7 / .84], [d15, 1920 / RJ15 * 6.99e7]],
    draw(D, u, t) {
      D.stars(81, 120);
      D.layer(1, () => {
        const g = D.g;
        B.planet(g, J15[0], J15[1], RJ15, 'jupiter', { sun: [-1, -.1], phase: .15 });
        g.save(); g.clip(circleP(J15[0], J15[1], RJ15));
        SP15.forEach(([x0, r]) => { const x = x0 - (d15 - u) * 6; fillP(g, ellipseP(x, 560, r * 1.5, r * 1.05, 0), mixCol(C.sandD, SPOT, .45)); fillP(g, ellipseP(x, 560, r, r * .76, 0), SPOT); });
        g.restore();
      });
    },
    lupe: { at: [[0, [1765, 390]]], size: 160, keys: { look: [[0, [-.7, .6]], [2.0, [-.3, .7]]], tilt: [[1.2, 0], [1.7, -12]], blink: [2.6] } },
  }, { type: 'cut' });

  // ── 16) 같은 모양 잇기: 두 자국 → 늘어난 두 지구(10만 km = 520px, fov 3.69e8, 반지름 33px). 늘이는 힘의 화살표가 자란다. 루페가 들어와 렌즈를 당긴다
  const a17 = wd('l85', '서울을') - .3, d16 = a17 - a16, FOV16 = 3.69e8, R16 = 33, O16 = [700, 560], N16 = [1220, 560];
  const tPull = wd('l84', '늘이는') - a16, tZ = wd('l85', '당겨') - a16 - .3;
  const L16 = { at: [[0, [380, 300]]], size: 200, keys: { look: [[0, [.7, .6]], [tZ - .5, [.8, .5]]], hop: [.5], zoom: [[tZ, 0], [tZ + .4, 1], [d16, 1]], wide: [[tPull, 0], [tPull + .3, .5], [tPull + 1.5, .2]] } };
  clock(a16, '3일 5시간 뒤');
  ev(a16 + .1, 'whoosh', { d: .8 }); ev(a16 + .5, 'pop'); ev(a16 + tZ, 'servo'); ev(a16 + tPull + .2, 'hit', { kind: 'harp' });
  add(a16, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d16, [960, 555]]], zoom: [[0, 1], [d16, 1.07]] }, fov: [[0, FOV16], [d16, FOV16 / 1.07]],
    draw(D, u, t) {
      D.stars(83, 170);
      D.layer(1, () => {
        const g = D.g, k = eo(seg(u, tPull, tPull + 1.5));
        line(g, [[O16[0] + 52, 560], [N16[0] - 52, 560]], C.mist, 3, [3, 12]);
        for (const [c, i] of [[O16, 0], [N16, 1]]) {
          g.save(); g.translate(c[0], c[1]); g.scale(1.22, .95); B.earth(g, 0, 0, R16, { ...EO, clouds: false }); g.restore();
          for (const d of [1, -1]) { const x0 = c[0] + d * (R16 * 1.22 + 10), Lr = 14 + 34 * k; if (k > .05) { line(g, [[x0, 560], [x0 + d * Lr, 560]], C.cream, 5); arrowHead(g, x0 + d * (Lr + 5), 560, d, 13, C.cream); } }
        }
      });
    },
    lupe: L16,
  }, { type: 'cut' });

  // ── 17) 루페 렌즈 속으로 → 밤의 한반도(도시 불빛). 서울로 밀어 들어가 링이 잠긴다(다음 막 카드가 덮는다)
  const SC17 = 260, P17 = mapP(SC17, 960, 540, 126.98, 37.57), F17 = 1920 / SC17 * 1.11e5, SEO17 = P17(126.98, 37.57);
  const LIGHTS17 = (() => { const R = rng(91), o = []; const add2 = (lo, la, n, sp) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * sp; o.push([...P17(lo + Math.cos(a) * r / KX, la + Math.sin(a) * r), R() < .5]); } }; add2(126.98, 37.55, 160, .3); add2(126.63, 37.46, 40, .12); Object.values(B.CITY).forEach(([lo, la]) => { if (la < 38.4) add2(lo, la, 34, .14); }); return o; })();
  ev(a17 + 1.2, 'lock');
  add(a17, {
    bg: C.night, cam: { at: [[0, P17(127.3, 36.6)], [3.2, SEO17]], zoom: [[0, .75], [3.2, 1.9]] }, fov: [[0, F17 / .75], [3.2, F17 / 1.9]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g, z = D.size(1, 1), px = (v) => Math.max(v, v * .5 / z);
        fillP(g, rrectP(-6000, -6000, 14000, 14000, 0), C.night);
        for (const R of [...LAND_NEAR, ...KOREA]) { const pts = []; for (let i = 0; i < R.length; i += 2) pts.push(P17(R[i], R[i + 1])); shade(g, polyP(pts), C.n3, '#283070', 0, -3); }
        for (const [x, y, w] of LIGHTS17) fillP(g, circleP(x, y, px(2.4)), w ? C.sun : C.cream);
      });
      D.ring(SEO17, 1, 34, { t0: 1.2 });
    },
  }, { type: 'lens', at: lensAt(L16, d16, a17), d: 1.2 });
}
