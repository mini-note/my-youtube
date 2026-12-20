// 6막 「로슈 한계, 그리고 충돌」 (l86–l101, 3일 8시간 뒤 → 3일 10시간 4분 뒤 → 3일 10시간 9분 뒤).
// 새벽 5시 반 서울 하늘(새 지구 지름 538px) → 옥상의 나(주먹 두 개) → 흔들리는 거리(60m) → 한강으로 몰려왔다 빠지는 바닷물(서울 12km)
// → 흔들리는 높은 탑(900m) → 물러나 두 지구(1만 5,500km, 로슈 한계) → 하늘의 절반을 덮은 지구(시야 120°) → 옥상 체중계(−1/3)
// → 마주 보는 두 지구의 가장자리(바다·땅이 서로를 향해) → 맞닿는 두 지구(초속 11km) → 두 겹 링 → 녹는 두 지구 → 불덩이 하나 → 식은 행성 하나.
// 사람 크기 시야 60° = 1920px: 5만 km 때 새 지구 지름 538px(반지름 269), 로슈 한계 때 88° = 2,816px(시야 120° 로는 1,408px).
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, blobP, polar, lumpP, fillP, shade, halo, sparkle, line, ring, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';

const EO = { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 };
const EN = EO;   // 새 지구: 같은 대륙, 같은 해(왼쪽)에서 빛을 받는다
// 마주 보는 쪽에서 부푼 바다(평면 한 색): 왼쪽 지구의 오른쪽 끝은 그늘, 오른쪽 지구의 왼쪽 끝은 낮
const bulgeCol = (dd) => (dd > 0 ? C.blueD : C.blue);
// 부푼 바다 모양: 원 둘레에서 마주 보는 쪽(dd=1 오른쪽, -1 왼쪽)으로 b 만큼 솟는다(가장자리와 매끄럽게 이어짐)
const bulgeP = (cx, cy, R, dd, b) => { const a0 = dd > 0 ? 0 : Math.PI, pts = []; for (let i = 0; i <= 64; i++) { const a = a0 + (i / 64 - .5) * Math.PI, r = R + b * Math.pow(Math.max(0, Math.cos(a - a0)), 3); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return polyP(pts); };
function skyEarth(g, x, y, r, t) { halo(g, x, y, r * 1.18, r * 1.38, C.n3, '#2A3170'); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); }
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
const startScreen = (cam, p) => { const c = cam.at[0][1], z = cam.zoom[0][1]; return [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540]; };
// 주먹(손등 쪽에서 본 것, 가운데 (x,y), 폭 w): 단색 면 + 그림자 한 단계 (5막과 같은 꼴)
function fist(g, x, y, w) {
  const h = w * .72, k = w / 180;
  fillP(g, rrectP(x - w * .22, y + h * .3, w * .5, h * 1.6, 30 * k), C.lilac); fillP(g, rrectP(x - w * .22, y + h * .3, w * .5, 26 * k, 10 * k), C.lilacD);
  shade(g, rrectP(x - w / 2, y - h / 2, w, h, 40 * k), C.skin, C.skinD, -6 * k, -6 * k);
  for (let i = 0; i < 4; i++) { const cx = x - w * .36 + i * w * .24; shade(g, circleP(cx, y - h * .42, w * .13), C.skin, C.skinD, -3 * k, -3 * k); if (i) line(g, [[cx - w * .12, y - h * .3], [cx - w * .12, y + h * .05]], C.skinD, 4 * k); }
  shade(g, rrectP(x - w * .55, y - h * .05, w * .62, h * .34, 18 * k), C.skin, C.skinD, -3 * k, -4 * k);
}
// 옥상(난간·바닥·물탱크)
function roof(g) {
  fillP(g, rrectP(-800, 900, 3600, 800, 0), C.n3); fillP(g, rrectP(-800, 900, 3600, 10, 0), C.mist);
  for (let x = -760; x < 2700; x += 120) fillP(g, rrectP(x, 780, 10, 122, 4), '#3A4290');
  fillP(g, rrectP(-800, 774, 3600, 14, 7), C.mist);
}
// 녹아 가는 지구의 색
const lava = (k) => ({ ocean: mixCol(C.blue, C.coral, k), oceanD: mixCol(C.blueD, C.coralD, k), land: mixCol(C.mint, C.sun, k), landD: mixCol(C.mintD, C.sunD, k) });
const BROWN = mixCol(C.sandD, C.ink, .45), BROWND = mixCol(C.sandD, C.ink, .62);

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, seg, eo, eio, spr, track } = K;

  // ── 막 카드(3일 8시간 뒤). 첫 숏은 카드 뒤에서 시작한다
  chapter(S('l86') - .3, S('l86') + 5.65, '6막', '3일 8시간 뒤', '로슈 한계, 그리고 충돌');
  clock(S('l86') - .3, '3일 8시간 뒤');

  // ── 1) 새벽 5시 반 서울: 서쪽 하늘 위쪽을 새 지구(지름 538px)가 채운다. 땅이 잘게 떨린다. 도시에서 하늘로 올려 본다
  const a1 = S('l86') - .4, a2 = wd('l87', '주먹') - .3, d1 = a2 - a1, E1 = [650, 250], M1 = [1150, 120];
  const tUp = S('l86') + 4.6 - a1;
  big(S('l87') - .1, a2 - .05, '28', '배', { x: 1440, y: 380, tag: '달보다 크게' });
  ev(a1 + .5, 'wind', { d: 4 }); ev(a1 + tUp + .6, 'rumble', { d: 3 }); ev(a1 + tUp + 2.2, 'wind', { d: 4 });
  const z1 = [[0, 1.25], [tUp, 1.22], [d1, 1]];
  add(a1, {
    bg: C.n2, cam: { at: [[0, [960, 760]], [tUp, [960, 740]], [d1, [930, 480]]], zoom: z1 }, fov: z1.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) {
      D.stars(87, 150, .15);
      D.layer(1, () => {
        const g = D.g, jx = 1.6 * Math.sin(t * 33), jy = 1.2 * Math.sin(t * 27 + 1);
        skyEarth(g, E1[0], E1[1], 269, t);
        halo(g, M1[0], M1[1], 8.5 * 1.6, 8.5 * 2.2, C.n3, '#2A3170'); B.moon(g, M1[0], M1[1], 8.5, { phase: .7, sun: [1, 0], craters: false });
        g.save(); g.translate(jx, jy);
        G.seoul(g, { night: true, y: 860, lights: .55, tower: 1180, spire: 1700, x0: -700, x1: 2700 });
        for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1, x = -600 + ((i * 211 + dir * t * 14) % 3200 + 3200) % 3200; fillP(g, rrectP(x, 906, 20, 9, 4), [C.coral, C.mint, C.lilac, C.creamD][i % 4]); }
        g.restore();
      });
    },
  });

  // ── 2) 옥상의 나(사람 크기 fov 20m): 난간으로 걸어가 두 주먹을 하늘에 댄다(돋보기: 주먹 두 개 크기) → 팔을 내리고 걱정, 한 걸음 물러선다
  const a3 = S('l89') - .3, d2 = a3 - a2;
  const tF = .5, tL = S('l88') - a2 - .1, tBack = tL + .9;
  const E2 = [1330, 300];
  big(S('l88') - .1, a3 - .05, '90', '분', { x: 520, y: 300, tag: '충돌까지' });
  ev(a2 + .2, 'wind', { d: 3 }); ev(a2 + tF + .3, 'whoosh', { d: .5 }); ev(a2 + tF + 1.0, 'click'); ev(S('l88') + .3, 'heartbeat');
  const px2 = track([[0, 560], [tF + .2, 640], [tBack, 640], [tBack + 1.1, 590]]), armUp = track([[0, .15], [tF, .15], [tF + .5, 2.15], [tL, 2.15], [tL + .5, .2]]);
  let hand2 = [700, 650];
  add(a2, {
    bg: C.n2, cam: { at: [[0, [940, 580]], [d2, [960, 540]]], zoom: [[0, 1], [d2, 1.05]] }, fov: [[0, 20], [d2, 20 / 1.05]],
    draw(D, u, t) {
      D.stars(89, 150, .1);
      D.layer(.1, () => skyEarth(D.g, E2[0], E2[1], 269, t));
      D.layer(.4, () => farSeoul(D.g, 930, .42, { lights: .4 }));
      D.layer(1, () => {
        const g = D.g;
        roof(g);
        shade(g, rrectP(1460, 660, 200, 242, 16), C.n3, '#283070', 10, 0); fillP(g, rrectP(1450, 646, 220, 22, 10), '#3A4290');
        const x = px2(u), walking = u < tF + .2 || (u > tBack && u < tBack + 1.1);
        const mood = u < tF + .4 ? 'calm' : u < tL ? 'wow' : 'worry', a = armUp(u);
        const r = G.person(g, x, 985, 330, walking ? 'walk' : 'stand', { top: C.lilac, low: C.ink, hair: C.hair, phase: t * 1.5, mood, lookUp: u < tBack + .4, flip: u > tBack && u < tBack + 1.1, ...(walking ? {} : { arms: [a * .95, a] }) });
        hand2 = D.at(r.hand, 1);
      });
      D.screen((g) => {
        const k = Math.min(seg(u, tF + .5, tF + 1.0), 1 - seg(u, tL - .5, tL - .1));
        SC.inset(g, hand2[0], hand2[1], 560, 330, 175, k, (g2) => {
          fillP(g2, rrectP(-200, -200, 400, 400, 0), C.n2);
          halo(g2, 0, -30, 86 * 1.18, 86 * 1.38, C.n3, '#2A3170'); B.earth(g2, 0, -30, 86, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 });
          const kf = eio(seg(u, tF + .7, tF + 1.5)), fy = lerp(280, -28, kf);
          fist(g2, -52, fy, 104); fist(g2, 52, fy + 6, 104);
        });
      });
    },
  });

  // ── 3) 흔들리는 새벽 거리(fov 60m, 1m = 32px): 가로등이 흔들리고, 길에 금이 번지고, 웅덩이에 물결. 사람 없음
  const a4 = S('l90') - .3, d3 = a4 - a3;
  const CRK = (() => { const R = rng(61), o = []; for (let i = 0; i < 5; i++) { let x = 200 + i * 360 + R() * 120, y = 800 + R() * 40; const pts = [[x, y]]; for (let j = 0; j < 7; j++) { x += 30 + R() * 50; y += 25 + R() * 40; pts.push([x + (R() - .5) * 40, y]); } o.push(pts); } return o; })();
  const LAMPS = [260, 980, 1700];
  ev(a3 + .2, 'rumble', { d: 5 }); ev(a3 + 1.6, 'thunder'); ev(a3 + 2.4, 'splash');
  const shake3 = (t) => [5 * Math.sin(t * 31) + 3 * Math.sin(t * 53), 3 * Math.sin(t * 41 + 2)];
  add(a3, {
    bg: C.n2, cam: (u) => { const t = a3 + u, [sx, sy] = shake3(t), z = Math.exp(lerp(0, Math.log(1.06), u / d3)); return { at: [960 + sx + 30 * u / d3, 560 + sy], zoom: z }; }, fov: 60,
    draw(D, u, t) {
      D.stars(91, 120, .1);
      D.layer(.1, () => skyEarth(D.g, 420, 40, 269, t));
      D.layer(.5, () => {
        const g = D.g, R = rng(7);
        for (let x = -500; x < 2600; x += 250) {
          const h = 420 + R() * 260, w = 200 + R() * 30, sw = 6 * Math.sin(t * 5 + x * .01);
          g.save(); g.translate(x + w / 2, 760); g.transform(1, 0, sw / h, 1, 0, 0); g.translate(-(x + w / 2), -760);
          shade(g, rrectP(x, 760 - h, w, h + 4, 4), R() < .5 ? '#2A3274' : '#313A80', '#252C6A', 8, 0);
          for (let wy = 760 - h + 24; wy < 740; wy += 34) for (let wx = x + 18; wx < x + w - 20; wx += 28) { const on = K.hash(wx * 3 + wy) < .4 && K.hash(wx + wy * 7 + Math.floor(t * 3)) > .15; fillP(g, rrectP(wx, wy, 14, 18, 2), on ? C.sun : '#232A66'); }
          g.restore();
        }
      });
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-600, 760, 3200, 40, 0), C.rockD); fillP(g, rrectP(-600, 760, 3200, 8, 0), C.rock);
        fillP(g, rrectP(-600, 800, 3200, 600, 0), C.n3);
        for (let x = -560; x < 2600; x += 220) fillP(g, rrectP(x, 948, 120, 12, 6), C.creamD);
        // 웅덩이와 물결
        for (const [px, py, pr] of [[620, 1010, 120], [1480, 880, 90]]) { fillP(g, ellipseP(px, py, pr, pr * .22, 0), '#3A4290'); for (let j = 0; j < 3; j++) { const p = ((t * 1.8 + j / 3) % 1); g.save(); g.clip(ellipseP(px, py, pr, pr * .22, 0)); ring(g, px, py, pr * p * 1.2, C.mist, 3 * (1 - p) + .5); g.restore(); } }
        // 금
        CRK.forEach((pts, i) => { const k = eo(seg(u, .4 + i * .35, 1.6 + i * .35)); if (k <= 0) return; const n = Math.max(2, Math.ceil(pts.length * k)); line(g, pts.slice(0, n), C.night, 7); });
        // 세워 둔 차(위아래로 튄다)
        const cy = 905 - Math.abs(6 * Math.sin(t * 17));
        shade(g, rrectP(1150, cy - 52, 210, 56, 18), C.coral, C.coralD, 0, -8); shade(g, rrectP(1195, cy - 92, 120, 46, 16), C.coral, C.coralD, 0, -6);
        fillP(g, rrectP(1207, cy - 84, 44, 30, 8), C.n2); fillP(g, rrectP(1259, cy - 84, 44, 30, 8), C.n2);
        for (const wx of [1195, 1315]) { fillP(g, circleP(wx, 908, 22), C.ink); fillP(g, circleP(wx, 908, 9), C.rock); }
        // 가로등(밑동을 축으로 흔들린다, 불이 깜박인다)
        LAMPS.forEach((lx, i) => {
          const a = .045 * Math.sin(t * 6.5 + i * 1.7), on = K.hash(i * 13 + Math.floor(t * 6)) > .25;
          g.save(); g.translate(lx, 780); g.rotate(a);
          fillP(g, rrectP(-7, -300, 14, 300, 5), '#3A4290'); fillP(g, rrectP(-7, -300, 70, 12, 5), '#3A4290');
          if (on) halo(g, 60, -280, 26, 42, '#3D4594', C.n3);
          shade(g, rrectP(40, -296, 44, 18, 8), on ? C.sun : C.rockD, on ? C.sunD : '#7F7AAE', 0, -4);
          g.restore();
        });
      });
    },
  });

  // ── 4) 한강(서울 단계 fov 약 1만 m): 바닷물이 몰려왔다(강물이 둑을 넘는다) 빠져나간다(바닥이 드러난다). 두 번 되풀이. 강을 따라 옆으로
  const a5 = S('l91') - .3, d4 = a5 - a4, RY = 720;
  const tH1 = 1.1, tL1 = 2.3, tH2 = 3.5;
  const yW = track([[0, 752], [tH1, 676], [tL1, 778], [tH2, 672], [d4, 735]]);
  ev(a4 + .3, 'wave'); ev(a4 + tH1 - .2, 'splash'); ev(a4 + tH2 - .2, 'wave'); ev(a4 + tH2, 'splash'); ev(a4 + .2, 'rumble', { d: 4 });
  const z4 = [[0, 1.22], [d4, 1.28]];
  add(a4, {
    bg: C.n2, cam: { at: [[0, [640, 640]], [d4, [1180, 630]]], zoom: z4 }, fov: z4.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) {
      D.stars(93, 140, .15);
      D.layer(.15, () => skyEarth(D.g, 1500, 160, 269, t));
      D.layer(1, () => {
        const g = D.g, jx = 2.5 * Math.sin(t * 29), w = yW(u), dw = yW(u + .05) - w, dir = dw < 0 ? 1 : -1;
        g.save(); g.translate(jx, 0);
        G.seoul(g, { night: true, y: RY, lights: .45, tower: 900, spire: 1500, x0: -700, x1: 2700, bridge: false });
        if (w > RY) fillP(g, rrectP(-700, RY, 3400, w - RY + 2, 0), BROWN);
        fillP(g, rrectP(-700, w, 3400, 700, 0), C.blueD);
        fillP(g, rrectP(-700, w, 3400, 7, 0), C.blue);
        for (let i = 0; i < 26; i++) { const x = -700 + ((i * 167 + dir * u * 260 + (i % 3) * 40) % 3400 + 3400) % 3400, y = w + 22 + (i * 37) % 160; fillP(g, rrectP(x, y, 60 + (i * 23) % 70, 6, 3), i % 4 ? C.blue : C.day3); }
        // 둑을 넘는 물마루: 오를 때만 크림색 거품
        if (dw < -.5) for (let x = -700; x < 2700; x += 90) fillP(g, rrectP(x + ((u * 300) % 90), w - 8, 54, 10, 5), C.cream);
        // 다리 교각(물 위로)
        for (let x = -640; x < 2700; x += 360) fillP(g, rrectP(x, RY + 20, 22, 300, 4), '#2A3274');
        fillP(g, rrectP(-700, RY + 14, 3400, 14, 4), C.n3);
        g.restore();
      });
    },
  }, { type: 'cut' });

  // ── 5) 높은 탑(fov 900m, 1m ≈ 2.1px): 탑과 아파트가 흔들리고 창이 튄다. 밑동에서 꼭대기로 올려 보며 물러난다
  const a6 = S('l92') - .3, d5 = a6 - a5, TX = 1060, TB = 1000, TH = 1180;
  const POPS = (() => { const R = rng(71), o = []; for (let i = 0; i < 24; i++) o.push([R(), R(), R() * d5]); return o; })();
  ev(a5 + .2, 'rumble', { d: 5 }); ev(a5 + 2.0, 'thunder'); [.9, 1.7, 2.6, 3.4].forEach((s) => ev(a5 + s, 'click'));
  const sway = (t, h, amp) => amp * Math.pow(h, 2) * Math.sin(t * 3.4) + amp * .25 * h * Math.sin(t * 9.1);
  const cam5 = { at: [[0, [960, 830]], [d5, [960, 420]]], zoom: [[0, 1.05], [d5, .84]] };
  add(a5, {
    bg: C.n2, cam: cam5, fov: cam5.zoom.map(([u, z]) => [u, 900 / z]),
    draw(D, u, t) {
      D.stars(95, 160, .12);
      D.layer(.1, () => skyEarth(D.g, 540, 300, 269, t));
      D.layer(1, () => {
        const g = D.g, R = rng(17);
        // 아파트(높이 60~120m)
        for (let x = -500; x < 2500; x += 150) {
          if (Math.abs(x + 60 - TX) < 150) continue;
          const h = 130 + R() * 140, w = 110 + R() * 30, s = sway(t + x * .003, 1, 5);
          g.save(); g.translate(x + w / 2, TB); g.transform(1, 0, -s / h, 1, 0, 0); g.translate(-(x + w / 2), -TB);
          shade(g, rrectP(x, TB - h, w, h + 4, 3), R() < .5 ? '#2A3274' : '#313A80', '#252C6A', 6, 0);
          for (let wy = TB - h + 14; wy < TB - 10; wy += 18) for (let wx = x + 10; wx < x + w - 10; wx += 16) fillP(g, rrectP(wx, wy, 8, 10, 2), K.hash(wx * 7 + wy) < .35 && K.hash(wx + wy + Math.floor(t * 4)) > .2 ? C.sun : '#232A66');
          g.restore();
        }
        // 탑(위로 갈수록 가늘어지고, 꼭대기일수록 크게 흔들린다)
        const N = 24, L = [], Rr = [];
        for (let i = 0; i <= N; i++) { const h = i / N, y = TB - h * TH, hw = lerp(64, 6, Math.pow(h, 1.15)), sx = sway(t, h, 26); L.push([TX - hw + sx, y]); Rr.push([TX + hw + sx, y]); }
        fillP(g, polyP([...L, ...Rr.slice().reverse()]), '#3A4590');
        fillP(g, polyP([...L.map(([x, y], i) => [lerp(x, Rr[i][0], .5), y]), ...Rr.slice().reverse()]), '#323C84');
        for (let i = 2; i < N - 3; i += 2) { const [x0, y] = L[i], x1 = Rr[i][0]; for (let x = x0 + 8; x < x1 - 8; x += 14) fillP(g, rrectP(x, y - 6, 7, 9, 2), K.hash(x + i * 31 + Math.floor(t * 5)) > .6 ? C.sun : '#2A3274'); }
        const top = L[N]; if (Math.floor(t * 2.5) % 2) fillP(g, circleP(top[0] + 6, top[1] - 6, 7), C.coral);
        // 튀는 창(번쩍)
        POPS.forEach(([hx, hy, ti]) => { const p = (u - ti) / .45; if (p < 0 || p > 1) return; const h = .1 + hy * .75, y = TB - h * TH, x = TX + (hx - .5) * lerp(110, 20, h) + sway(t, h, 26); sparkle(g, x, y, 22 * (1 - p) + 4, C.cream); });
        fillP(g, rrectP(-600, TB, 3200, 600, 0), C.n3); fillP(g, rrectP(-600, TB, 3200, 8, 0), C.mist);
      });
    },
  });

  // ── 6) 물러나 두 지구(fov 4,400만 m, 반지름 278px, 중심 사이 1만 5,500 km = 678px). 서울에서 우리 지구로 줄어든다. 중심 사이 줄자
  const a7 = S('l93') - .3, d6 = a7 - a6, R6 = 278, O6 = [621, 600], N6 = [1299, 600], FOV6 = 4.4e7;
  const SEO6 = (() => { const [x, y] = B.earthAt(0, 0, R6, EO, 126.98, 37.57); return [O6[0] + x * 1.06, O6[1] + y]; })();
  const cam6 = { at: [[0, [960, 560]], [d6, [960, 570]]], zoom: [[0, 1], [d6, 1.04]] };
  clock(a6, '3일 10시간 4분 뒤');
  const tBig6 = wd('l92', '두') - .1;
  big(tBig6, a7 - .05, '1만 5,500', 'km', { x: 960, y: 205, size: 120, tag: '두 지구 중심 사이' });
  ev(a6 + 1.3, 'tick'); ev(tBig6 + .3, 'heartbeat'); ev(tBig6 + 1.3, 'heartbeat');
  add(a6, {
    bg: 'deep', cam: cam6, fov: cam6.zoom.map(([u, z]) => [u, FOV6 / z]),
    draw(D, u, t) {
      D.stars(97, 170);
      D.layer(1, () => {
        const g = D.g;
        for (const [c, o, sd] of [[O6, EO, 3], [N6, EN, 4]]) { g.save(); g.translate(c[0], c[1]); g.scale(1.06, .98); B.earth(g, 0, 0, R6, { ...o, clouds: sd, cloudT: t * .4 }); g.restore(); }
      });
      D.screen((g) => {
        const A = D.at(O6), Bp = D.at(N6), k = seg(u, 1.0, 2.2);
        if (k > 0) { fillP(g, circleP(A[0], A[1], 9), C.coral); SC.tape(g, [A[0] + 26, A[1]], Bp, k, { ticks: 10 }); fillP(g, circleP(Bp[0], Bp[1], 9 * seg(u, 1.9, 2.2)), C.coral); }
      });
    },
  }, { type: 'out', at: startScreen(cam6, SEO6), d: 1.2 });

  // ── 7) 로슈 한계: 새 지구를 가운데로 한 점선 원(반지름 = 중심 사이)이 그려진다. 두 지구가 서로를 향해 늘어나기 시작한다. 틈으로 민다
  const a8 = S('l94') - .3, d7 = a8 - a7, tRo = wd('l93', '로슈') - a7;
  const st7 = (u) => 1.06 + .08 * eio(seg(u, tRo + .8, d7));
  ev(a7 + tRo + .1, 'lock'); ev(a7 + tRo + .6, 'hit', { kind: 'harp' }); ev(a7 + 3.2, 'rumble', { d: 2.5 });
  add(a7, {
    bg: 'deep', cam: { at: [[0, [900, 520]], [d7, [930, 540]]], zoom: [[0, 1.08], [d7, 1.2]] }, fov: [[0, FOV6 / 1.08], [d7, FOV6 / 1.2]],
    draw(D, u, t) {
      D.stars(99, 170);
      D.layer(1, () => {
        const g = D.g, s = st7(u), RL = N6[0] - O6[0], k = eio(seg(u, tRo - .1, tRo + 1.0));
        // 로슈 한계 원(새 지구 둘레): 점선이 돌며 그려진다
        if (k > 0) { g.save(); g.strokeStyle = C.sun; g.lineWidth = 5; g.setLineDash([4, 16]); g.lineCap = 'round'; g.lineDashOffset = -u * 20; g.beginPath(); g.arc(N6[0], N6[1], RL, Math.PI - k * Math.PI, Math.PI + k * Math.PI); g.stroke(); g.restore(); }
        for (const [c, o, sd, dd] of [[O6, EO, 3, 1], [N6, EN, 4, -1]]) {
          g.save(); g.translate(c[0], c[1]);
          // 마주 보는 쪽 바다가 먼저 부푼다
          const bk = seg(u, tRo + .8, d7);
          g.scale(s, 2 - s); if (bk > 0) fillP(g, bulgeP(0, 0, R6, dd, R6 * .16 * eo(bk)), bulgeCol(dd)); B.earth(g, 0, 0, R6, { ...o, clouds: sd, cloudT: t * .4 }); g.restore();
        }
        fillP(g, circleP(O6[0], O6[1], 9 * k), C.coral);
      });
      const RL = N6[0] - O6[0], pA = [N6[0] - RL * Math.cos(.62), N6[1] - RL * Math.sin(.62)];
      D.label(pA, 1, 'ROCHE LIMIT', '로슈 한계', { t0: tRo + .5, dx: 150, dy: -70 });
    },
  }, { type: 'cut' });

  // ── 8) 하늘의 절반(시야 120°, 지름 1,400px): 지평선의 서울 능선 위로 거대한 지구의 아래쪽이 걸린다. 아래에서 위로 올려 본다
  const a9 = S('l95') + .3, d8 = a9 - a8, E8 = [960, 190], R8 = 700;
  ev(a8 + .4, 'wind', { d: 4 }); ev(a8 + 1.6, 'rumble', { d: 3 });
  const z8 = [[0, 1.32], [d8, 1.0]];
  add(a8, {
    bg: C.n2, cam: { at: [[0, [960, 830]], [d8, [960, 540]]], zoom: z8 }, fov: z8.map(([u, z]) => [u, 2.4e4 / z]),
    draw(D, u, t) {
      D.stars(101, 160, .2);
      D.layer(.7, () => { const g = D.g; halo(g, E8[0], E8[1], R8 + 26, R8 + 52, C.n3, '#2A3170'); B.earth(g, E8[0], E8[1], R8, { lon: 127, lat: 30, phase: 0, clouds: 5, cloudT: t * .5 }); });
      D.layer(1, () => { const g = D.g, jx = 2 * Math.sin(t * 31); g.save(); g.translate(jx, 0); farSeoul(g, 905, .55, { lights: .3 }); fillP(g, rrectP(-1200, 1000, 4400, 900, 0), '#20275E'); g.restore(); });
    },
  }, { type: 'cloud', d: 1.1 });

  // ── 9) 옥상 체중계(사람 크기 fov 20m): 머리 위 하늘을 거대한 지구가 덮는다. 체중계 바늘이 1/3 가까이 떨어지고, 사람이 가볍게 뜬다
  const a10 = S('l96') - .3, d9 = a10 - a9, tDrop = wd('l95', '삼분의') - a9 - .2;
  const needle = track([[0, 0], [tDrop - .1, 0], [tDrop + .9, -.31], [d9, -.3]]);
  big(a9 + tDrop - .3, a10 - .05, '−1/3', '', { x: 1440, y: 640, tag: '몸무게' });
  ev(a9 + .4, 'servo'); ev(a9 + tDrop + .2, 'hit', { kind: 'glock' }); ev(a9 + tDrop + 1.2, 'pop');
  const SX = 760, hopU = tDrop + 1.1;
  add(a9, {
    bg: C.n2, cam: { at: [[0, [960, 560]], [d9, [900, 580]]], zoom: [[0, 1], [d9, 1.05]] }, fov: [[0, 20], [d9, 20 / 1.05]],
    draw(D, u, t) {
      D.stars(103, 80, .1);
      D.layer(.1, () => { const g = D.g; halo(g, 960, -1000, 1408 + 28, 1408 + 56, C.n3, '#2A3170'); B.earth(g, 960, -1000, 1408, { lon: 127, lat: 22, phase: 0, clouds: 6, cloudT: t * .5 }); });
      D.layer(1, () => {
        const g = D.g;
        roof(g);
        // 체중계
        shade(g, rrectP(SX - 80, 870, 160, 30, 10), C.cream, C.creamD, 0, -6); fillP(g, circleP(SX + 52, 885, 10), C.n3);
        const hp = seg(u, hopU, hopU + 1.4), lift = 70 * Math.sin(Math.PI * hp), mood = u < tDrop + .3 ? 'calm' : u < hopU + 1.6 ? 'wow' : 'smile';
        const arms = u < hopU ? [.2, .2] : [lerp(.2, 1.2, Math.sin(Math.PI * hp)), lerp(.2, 1.3, Math.sin(Math.PI * hp))];
        G.person(g, SX, 872 - lift, 320, 'stand', { top: C.lilac, low: C.ink, hair: C.hair, mood, lookUp: u > tDrop + .2, arms });
      });
      D.screen((g) => {
        const sp = D.at([SX + 52, 885]), k = seg(u, .4, .9);
        SC.inset(g, sp[0], sp[1], 400, 560, 160, k, (g2) => {
          fillP(g2, rrectP(-200, -200, 400, 400, 0), C.cream);
          const A = (v) => -Math.PI / 2 + v * Math.PI * 1.5;   // v: 0 = 지금 몸무게, -1/3 = 떨어진 자리
          for (let i = -6; i <= 3; i++) { const a = A(i / 18); line(g2, [[Math.cos(a) * 112, Math.sin(a) * 112 + 20], [Math.cos(a) * (i % 3 ? 128 : 138), Math.sin(a) * (i % 3 ? 128 : 138) + 20]], C.n3, i % 3 ? 4 : 7); }
          g2.save(); g2.strokeStyle = C.coral; g2.lineWidth = 14; g2.beginPath(); g2.arc(0, 20, 96, A(-.333), A(0)); g2.stroke(); g2.restore();
          const a = A(needle(u)); line(g2, [[0, 20], [Math.cos(a) * 118, Math.sin(a) * 118 + 20]], C.coralD, 9);
          shade(g2, circleP(0, 20, 16), C.n3, C.night, -3, -3);
        });
      });
    },
  }, { type: 'cut' });

  // ── 10) 마주 보는 두 지구의 가장자리(fov 1,600만 m, 반지름 764px): 마주 보는 쪽 바다가 서로를 향해 부풀고, 땅에 금이 번진다. 틈으로 민다
  const a11 = wd('l97', '두') - .3, d10 = a11 - a10, R10 = 764, O10 = [132, 540], N10 = [1788, 540], FOV10 = 1.6e7;
  const CR10 = (() => { const R = rng(33), o = []; for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, y0 = -380 + R() * 760; o.push([side, y0, 40 + R() * 120]); } return o; })();
  ev(a10 + .3, 'rumble', { d: 4 }); ev(a10 + 1.8, 'wave'); ev(a10 + 3.4, 'splash');
  add(a10, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d10, [960, 545]]], zoom: [[0, 1], [d10, 1.1]] }, fov: [[0, FOV10], [d10, FOV10 / 1.1]],
    draw(D, u, t) {
      D.stars(105, 120);
      D.layer(1, () => {
        const g = D.g, k = eio(seg(u, .2, d10));
        for (const [c, o, dd, sd] of [[O10, EO, 1, 3], [N10, EN, -1, 4]]) {
          const fx = c[0] + dd * R10;   // 마주 보는 가장자리
          fillP(g, bulgeP(c[0], c[1], R10, dd, 14 + 50 * k), bulgeCol(dd));
          B.earth(g, c[0], c[1], R10, { ...o, lon: dd > 0 ? 160 : 100, lat: 10, clouds: sd, cloudT: t * .4 });
          // 땅과 바다의 금: 마주 보는 쪽에서 안쪽으로
          g.save(); g.clip(circleP(c[0], c[1], R10));
          CR10.forEach(([side, y0, len], i) => { if (side !== dd) return; const kk = seg(u, .6 + i * .25, 2.2 + i * .25); if (kk <= 0) return; const L = len * eo(kk); line(g, [[fx, c[1] + y0], [fx - dd * L * .5, c[1] + y0 + 14], [fx - dd * L, c[1] + y0 - 6]], C.coralD, 6); });
          g.restore();
        }
      });
    },
  }, { type: 'cut' });

  // ── 11) 두 지구가 맞닿는다(fov 3,400만 m, 반지름 360px): 중심 사이가 줄고 부푼 바다가 먼저 닿는다. 초속 11km. 맞닿기 직전 소리가 멎는다
  const a12 = S('l98') - .4, d11 = a12 - a11, R11 = 360, FOV11 = 3.4e7, Y11 = 600;
  const sep11 = track([[0, 840], [d11, 762]]), bump11 = (u) => lerp(10, 21, eio(seg(u, 0, d11)));
  clock(a11, '3일 10시간 9분 뒤');
  const tB11 = wd('l97', '초속') - .2;
  big(tB11, a12 - .1, '초속 11', 'km', { x: 960, y: 170, size: 120, tag: '맞닿는 속도' });
  ev(E('l97') + .05, 'silence', { d: 1.5 }); ev(a11 + .3, 'whoosh', { d: 2 });
  add(a11, {
    bg: 'deep', cam: { at: [[0, [960, 545]], [d11, [960, 550]]], zoom: [[0, 1], [d11, 1.05]] }, fov: [[0, FOV11], [d11, FOV11 / 1.05]],
    draw(D, u, t) {
      D.stars(107, 170);
      D.layer(1, () => {
        const g = D.g, s = sep11(u) / 2, b = bump11(u);
        for (const [x, o, dd, sd] of [[960 - s, EO, 1, 3], [960 + s, EN, -1, 4]]) {
          g.save(); g.translate(x, Y11); g.scale(1.03, .99); fillP(g, bulgeP(0, 0, R11, dd, b), bulgeCol(dd)); B.earth(g, 0, 0, R11, { ...o, clouds: sd, cloudT: t * .4 }); g.restore();
        }
      });
    },
  }, { type: 'cut' });

  // ── 12) 맞닿음: 닿은 자리에서 해 노랑 두 겹 링이 퍼지고, 두 원판이 서로 파고든다. 닿은 자리부터 녹는다. 물러난다
  const a13 = S('l99') - .3, d12 = a13 - a12;
  const sep12 = track([[0, 758], [d12, 560]]);
  ev(a12 + .05, 'boom'); ev(a12 + .2, 'rumble', { d: 4 }); ev(a12 + .1, 'hit', { kind: 'timp' });
  big(S('l98') + .1, a13 - .05, '30', '초', { x: 960, y: 170, size: 120, tag: '서울에서 부산까지' });
  const z12 = [[0, 1.5], [1.4, 1.1], [d12, .92]];
  add(a12, {
    bg: 'deep', cam: { at: [[0, [960, 590]], [d12, [960, 560]]], zoom: z12 }, fov: z12.map(([u, z]) => [u, FOV11 / z]),
    draw(D, u, t) {
      D.stars(109, 170);
      D.layer(1, () => {
        const g = D.g, s = sep12(u) / 2;
        // 퍼지는 두 겹 링(닿은 자리, 위아래로 튀는 조각)
        for (let j = 0; j < 3; j++) { const p = seg(u, j * .5, j * .5 + 2.2); if (p <= 0 || p >= 1) continue; const r = 40 + 620 * eo(p); ring(g, 960, Y11, r, C.sun, 10 * (1 - p) + 2); ring(g, 960, Y11, r + 22, C.sunD, 4 * (1 - p) + 1, [8, 14]); }
        for (let i = 0; i < 14; i++) { const p = seg(u, .1 + (i % 5) * .08, 2.4 + (i % 5) * .08), dirY = i % 2 ? 1 : -1, ang = (i - 7) * .045; if (p <= 0) continue; const r = 60 + 520 * eo(p); B.asteroid(g, 960 + Math.sin(ang) * r, Y11 + dirY * Math.cos(ang) * r, 9 - (i % 3) * 2, i + 3, { col: C.sunD, colD: C.coralD }); }
        for (const [x, o, dd, sd] of [[960 - s, EO, 1, 3], [960 + s, EN, -1, 4]]) { fillP(g, bulgeP(x, Y11, R11, dd, 22), bulgeCol(dd)); B.earth(g, x, Y11, R11, { ...o, clouds: sd, cloudT: t * .4 }); }
        // 서로 파고든 자리: 녹은 띠(겹친 렌즈 모양). 닿는 순간은 부푼 바다끼리
        const ov = Math.max(0, R11 - s) + 14 * seg(u, 0, .3), hh = Math.max(Math.sqrt(Math.max(0, R11 * R11 - s * s)), 150 * seg(u, 0, .4));
        if (ov > 0) { fillP(g, ellipseP(960, Y11, ov + 26, hh + 10, 0), C.coralD); fillP(g, ellipseP(960, Y11, ov + 8, hh * .92, 0), C.sunD); fillP(g, ellipseP(960, Y11, ov * .5 + 4, hh * .7, 0), C.sun); }
        const p = seg(u, 0, .6); if (p < 1) sparkle(g, 960, Y11, 110 * (1 - p) + 20, C.cream);
      });
    },
  }, { type: 'cut' });

  // ── 13) 녹는 두 지구(fov 7,000만 m, 반지름 175px): 둘이 땅콩 모양으로 합쳐지며 바다와 땅이 붉은 주황으로 바뀐다. 튄 조각들. 물러난다
  const a14 = S('l100') - .3, d13 = a14 - a13, R13 = 175, FOV13 = 7e7;
  const sep13 = track([[0, 272], [d13, 150]]);
  ev(a13 + .2, 'rumble', { d: 4 }); ev(a13 + 2.2, 'boom');
  const DEB = (() => { const R = rng(41), o = []; for (let i = 0; i < 26; i++) o.push([R() * TAU, 260 + R() * 340, 3 + R() * 6, i + 1]); return o; })();
  add(a13, {
    bg: 'deep', cam: { at: [[0, [960, 560]], [d13, [960, 545]]], zoom: [[0, 1.15], [d13, .96]] }, fov: [[0, FOV13 / 1.15], [d13, FOV13 / .96]],
    draw(D, u, t) {
      D.stars(111, 170);
      D.layer(1, () => {
        const g = D.g, s = sep13(u) / 2, k = eo(seg(u, 0, d13 * .8)), cx = 960, cy = 560;
        DEB.forEach(([a, r, sz, sd]) => { const rr = r * (.6 + .5 * eo(seg(u, 0, d13))); B.asteroid(g, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .8, sz, sd, { col: C.rock, colD: C.rockD }); });
        halo(g, cx, cy, R13 * 1.22 + s, R13 * 1.45 + s, '#3A2E78', '#2C2868');
        const col = lava(.2 + .8 * k);
        fillP(g, ellipseP(cx, cy, s + R13 * .6, R13 * .9, 0), col.oceanD);
        for (const [x, o, sd] of [[cx - s, EO, 3], [cx + s, EN, 4]]) B.earth(g, x, cy, R13, { ...o, clouds: k < .3 ? sd : false, ice: k < .3, cloudT: t * .4, ...col });
        shade(g, ellipseP(cx, cy, R13 * .42 + 40 * (1 - k), R13 * .86, 0), C.sun, C.sunD, -14, -12);
      });
    },
  }, { type: 'cut' });

  // ── 14) 불덩이 하나(fov 6,000만 m, 반지름 257px = 지구 1.26배): 울퉁불퉁 일렁이는 주황 덩어리, 뜨거운 무늬가 흐른다. 루페가 멀리서 본다
  const a15 = S('l101') - .3, d14 = a15 - a14, R14 = 257, FOV14 = 6e7;
  const HOT = (() => { const R = rng(51), o = []; for (let i = 0; i < 9; i++) o.push([R() * TAU, R() * .75, .12 + R() * .14, i + 2]); return o; })();
  ev(a14 + .3, 'rumble', { d: 3 });
  const blob14 = (x, y, r, t, amp) => blobP(polar(x, y, 14, (a, i) => r * (1 + amp * Math.sin(i * 2.3 + t * 2.1) + amp * .6 * Math.sin(i * 1.3 - t * 1.4))));
  add(a14, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d14, [990, 540]]], zoom: [[0, 1.18], [d14, 1.0]] }, fov: [[0, FOV14 / 1.18], [d14, FOV14]],
    draw(D, u, t) {
      D.stars(113, 170);
      D.layer(1, () => {
        const g = D.g, cx = 1020, cy = 560, amp = lerp(.07, .045, seg(u, 0, d14));
        halo(g, cx, cy, R14 * 1.25, R14 * 1.5, '#3A2E78', '#2C2868');
        g.save(); const P = blob14(cx, cy, R14, t, amp); shade(g, P, C.sunD, C.coralD, -R14 * .16, -R14 * .12); g.clip(P);
        HOT.forEach(([a, rr, sz, sd]) => { const aa = a + t * .25, x = cx + Math.cos(aa) * rr * R14, y = cy + Math.sin(aa) * rr * R14 * .9; fillP(g, lumpP(x, y, sz * R14, sd, .25), C.sun); fillP(g, lumpP(x - 6, y - 6, sz * R14 * .45, sd + 5, .25), C.cream); });
        g.restore();
        for (let i = 0; i < 8; i++) { const a = i * .8 + t * .3, p = ((t * .5 + i * .37) % 1), r = R14 * (1.05 + .5 * p); B.asteroid(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6 * (1 - p) + 2, i + 30, { col: C.coral, colD: C.coralD }); }
      });
    },
    lupe: { at: [[0, [330, 300]]], size: 170, keys: { look: [[0, [.8, .4]], [d14, [.9, .3]]], wide: [[0, .6], [d14, .3]], blink: [2.0] } },
  }, { type: 'cut' });

  // ── 15) 아주 오래 식은 뒤: 불덩이가 갈색·남색 행성 하나가 된다(지구 크기 점선 원보다 크다). 아주 천천히 물러나 별밭. 루페가 조용히 바라본다
  const d15 = E('l101') + .5 - a15, R15 = 257;
  const cool = (u) => eio(seg(u, .2, 3.0));
  const PATCH = (() => { const R = rng(57), o = []; for (let i = 0; i < 12; i++) o.push([R() * TAU, R() * .72, .07 + R() * .09, i + 4]); return o; })();
  ev(a15 + .3, 'hit', { kind: 'harp' });
  add(a15, {
    bg: 'deep', cam: { at: [[0, [1010, 560]], [d15, [1000, 560]]], zoom: [[0, 1.0], [d15, .78]] }, fov: [[0, FOV14], [d15, FOV14 / .78]],
    draw(D, u, t) {
      D.stars(115, 200);
      D.layer(1, () => {
        const g = D.g, cx = 1020, cy = 560, k = cool(u), amp = .045 * (1 - k);
        if (k < .7) halo(g, cx, cy, R15 * lerp(1.25, 1.06, k), R15 * lerp(1.5, 1.12, k), '#3A2E78', '#2C2868');
        const P = blob14(cx, cy, R15, a14 + d14 + u * .3, amp);
        g.save(); shade(g, P, mixCol(C.sunD, BROWN, k), mixCol(C.coralD, BROWND, k), -R15 * .16, -R15 * .12); g.clip(P);
        PATCH.forEach(([a, rr, sz, sd]) => { const x = cx + Math.cos(a) * rr * R15, y = cy + Math.sin(a) * rr * R15 * .9; fillP(g, lumpP(x, y, sz * R15, sd, .25), mixCol(C.sun, C.n3, k)); });
        if (k < 1) for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4; line(g, [[cx + Math.cos(a) * 40, cy + Math.sin(a) * 30], [cx + Math.cos(a + .2) * 150, cy + Math.sin(a + .2) * 120], [cx + Math.cos(a - .1) * 230, cy + Math.sin(a - .1) * 200]], mixCol(C.cream, C.coralD, k), 6 * (1 - k * .6)); }
        g.restore();
        // 지구 크기(점선): 새 행성이 더 크다
        const ke = seg(u, 2.6, 3.4); if (ke > 0) ring(g, cx, cy, R15 / 1.26, C.mist, 3, [3, 12]);
      });
      D.label([1020 + R15 * .62, 560 - R15 * .62], 1, 'ONE PLANET', '행성 하나', { t0: .5, dx: 120, dy: -110 });
    },
    lupe: { at: [[0, [330, 300]]], size: 170, keys: { look: [[0, [.9, .3]], [d15, [.8, .35]]], smile: [[2.5, 0], [3.5, .25]], blink: [1.6, 4.0] } },
  }, { type: 'cut' });
}
