// 5막 · 일주일 뒤 · 두 배 큰 달의 하늘 (l62–l73)
// 서울 밤하늘의 큰 보름달(어제 달 점선 원과 비교, 넓이 4배) → 링으로 골목: 달빛이 계단처럼 밝아진다 → 걷는 나와 또렷한 그림자, 별이 사라진다
// → 링으로 달 → 위에서 본 궤도(27일 → 10일 안) → 보름달 달력(한 달에 3번) → 구름 → 몇 달 뒤 낮: 개기일식, 도시 불이 켜진다
// → 하늘 창 둘: 지금 달은 해와 거의 같은 크기 / 두 배 큰 달 → 구름 → 우주의 지구: 1,700 km 그림자가 한반도를 덮는다
// → 물러나기: 지구 그림자 원뿔 속 달(월식, 돋보기) → 구름 → 큰 달 아래 넋 잃은 루페, 고개를 숙이면 쉬지 않는 바다
import { C, TAU, rng, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
// 화살표: (x0,y0) → (x1,y1), 굵기 w
function arrow(g, x0, y0, x1, y1, w, col = C.cream, colD = C.creamD) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
  const hl = Math.min(L * .55, w * 2.1);
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.2], [L, 0], [L - hl, w * 1.2], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, -w * .28);
  g.restore();
}
// 호(원의 일부) 선
function arcLine(g, cx, cy, r, a0, a1, col, w) { const n = 24, pts = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } line(g, pts, col, w); }
// 달빛 단계(0 어제 보름달 → 2 네 배): 하늘·땅·벽의 빛 받는 면이 한 단계씩 밝아진다(그라데이션 없음)
const SKY = ['#1B1F4B', '#1E2352', '#22285B'], GR = ['#262C66', '#30387C', '#3D4692'], LIT = ['#2C3476', '#38418C', '#4650A2'], SHD = ['#20265C', '#191D4A', C.deep];
const WALL_D = '#1E2459';
// 다세대 주택(밤): 빛 받는 면 + 그늘진 옆면 + 지붕 + 창문(몇 개는 불빛) + 문
const VILLA_WIN = (() => { const R = rng(5505), a = []; for (let i = 0; i < 400; i++) a.push(R()); return a; })();
function villa(g, x, y, w, h, lev, seed = 0) {
  fillP(g, rrectP(x, y - h, w, h, 4), LIT[lev]); fillP(g, rrectP(x + w * .82, y - h, w * .18, h, 0), WALL_D);
  fillP(g, rrectP(x - 10, y - h - 16, w + 20, 18, 5), '#2A3070');
  let i = seed * 37;
  for (let wy = y - h + 34; wy < y - 110; wy += 70) for (let wx = x + 26; wx < x + w * .82 - 46; wx += 74) { const on = VILLA_WIN[(i++) % 400] < .3; fillP(g, rrectP(wx, wy, 42, 36, 5), on ? C.sun : WALL_D); }
  fillP(g, rrectP(x + w * .3, y - 92, 56, 92, 5), WALL_D);
}
// 사람의 달 그림자(달이 왼쪽 위 → 오른쪽 앞으로 길게): 발끝 (x, y), 키 h
function moonShadow(g, x, y, h, col) {
  const s = h / 200, L = 300 * s;
  fillP(g, polyP([[x - 14 * s, y], [x + 14 * s, y], [x + L + 20 * s, y + 52 * s], [x + L - 16 * s, y + 60 * s]]), col);
  fillP(g, ellipseP(x + L + 14 * s, y + 60 * s, 26 * s, 11 * s, .17), col);
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, seg, eo, spr, track } = K;
  // 카메라 도우미(4막과 같은 식). scrF 는 시차 층 f 의 세계 점 → 화면 점
  const cm = (atK, zK) => {
    const at = track(atK), lz = track(zK.map(([u, z]) => [u, Math.log(z)])); const z = (u) => Math.exp(lz(u));
    const scrF = (p, f, u) => { const c = at(u), zz = Math.pow(z(u), f), Cx = 960 + (c[0] - 960) * f, Cy = 540 + (c[1] - 540) * f; return [(p[0] - Cx) * zz + 960, (p[1] - Cy) * zz + 540]; };
    return { cam: { at: atK, zoom: zK }, at, z, scr: (p, u) => scrF(p, 1, u), scrF };
  };
  const fovK = (F0, zK) => zK.map(([u, z]) => [u, F0 / z]);

  // ── 시각(숏 경계는 문장·낱말 시각에서)
  const a1 = S('l62') - .4, ch0 = S('l62') - .3, ch1 = ch0 + 5.3;
  const aB1 = S('l64') - .3, aB2 = S('l65') - .3, aC1 = S('l66') - .3, aC2 = S('l67') - .4, aD = S('l68') - .3, aE = S('l69') - .1;
  const aF1 = S('l70') - .3, aF2 = wd('l70', '됩니다') - .2, aG = S('l72') - .3, aH = S('l73') - .4, endH = S('l74') - .4;

  chapter(ch0, ch1, '5막', '일주일 뒤', '두 배 큰 달의 하늘');
  clock(ch0, '일주일 뒤');

  // ── 5-1 (l62–l63) 서울 밤하늘의 큰 보름달: 하늘로 올려다보기 → 어제 달(점선 원)과 지름 비교 → 넓이: 어제 달 넷이 들어간다 → 골목에 링
  const durA = aB1 - a1, uCard = ch1 - a1 - .3, uDia = wd('l63', '지름이') - a1 - .1, uArea = wd('l63', '넓이는') - a1, lockA = durA - 1.0;
  const zA = [[0, 1.06], [uCard, 1.04], [durA, 1.0]], camA = cm([[0, [960, 780]], [uCard, [960, 720]], [durA, [1000, 430]]], zA);
  const MA = [1330, 250], MR = 160, MO = [930, 300], MOR = 80, RA = [700, 690];
  add(a1, {
    bg: 'night', cam: camA.cam, fov: fovK(20000, zA),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'night', { horizon: 900 }));
      D.stars(62, 70, .18);
      D.layer(.3, () => {
        B.moon(g, MA[0], MA[1], MR, { phase: 0, seed: 7 });
        const k0 = eo(seg(u, uDia - .2, uDia + .3)); if (k0 > 0) ringL(g, MO[0], MO[1], MOR * k0, C.cream, 4, [10, 9]);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j], n) => { const k = spr(u, uArea + n * .18); if (k > 0) ringL(g, MA[0] + i * MOR, MA[1] + j * MOR, MOR * k, C.cream, 4, [10, 9]); });
      });
      D.layer(.5, () => G.seoul(g, { y: 880, night: true, seed: 31, bridge: false }));
      // 지름 줄자 둘(글 없이): 어제 달 → 오늘 달
      if (u < uArea - .1) D.screen((gg) => {
        const o0 = D.at([MO[0] - MOR, MO[1]], .3), o1 = D.at([MO[0] + MOR, MO[1]], .3), n0 = D.at([MA[0] - MR, MA[1]], .3), n1 = D.at([MA[0] + MR, MA[1]], .3);
        SC.tape(gg, o0, o1, seg(u, uDia + .1, uDia + .6), { ticks: 4 }); SC.tape(gg, n0, n1, seg(u, uDia + .5, uDia + 1.2), { ticks: 8 });
      });
      D.sight(D.lupeLens(), D.at(RA, .5), lockA - .9, { dur: .7 });
      D.ring(RA, .5, 40, { t0: lockA });
    },
    lupe: { at: [[0, [330, 620]]], size: 210, keys: { look: [[0, [.8, -.7]], [lockA - 1.2, [.8, -.6]], [lockA - .9, [.7, .6]]], wide: [[0, .2], [uArea, .2], [uArea + .3, .8], [lockA - 1, .4]], blink: [uDia + .2], zoom: [[0, 0], [lockA - 1.2, 0], [lockA - .9, 1]] } },
  });
  ev(a1 + uDia, 'appear'); [0, 1, 2, 3].forEach((n) => ev(a1 + uArea + n * .18, 'tick'));
  big(wd('l63', '하늘에서') - .1, E('l63') + .45, '4', '배', { x: 540, y: 380, tag: '하늘에서 차지하는 넓이' });
  ev(wd('l63', '하늘에서'), 'hit', { kind: 'harp' });
  ev(a1 + lockA - 1.2, 'servo'); ev(a1 + lockA - .9, 'sight', { n: 12, dur: .7 }); ev(a1 + lockA, 'lock');
  const ringA = camA.scrF(RA, .5, durA);

  // ── 5-2 (l64) 달빛 골목: 보름달 빛이 두 단계로 밝아진다(하늘·땅·벽). 사람은 달을 올려다본다. 세계 1px ≈ 8.5mm
  const durB1 = aB2 - aB1, uL1 = wd('l64', '보름달') - aB1 - .2, uS1 = wd('l64', '네') - aB1, uS2 = wd('l64', '밝아집니다') - aB1;
  const levB1 = (u) => (u < uS1 ? 0 : u < uS2 ? 1 : 2);
  const zB1 = [[0, 1.0], [durB1, 1.05]], camB1 = cm([[0, [960, 560]], [durB1, [1000, 590]]], zB1);
  const MB1 = [400, 190];
  add(aB1, {
    bg: 'night', cam: camB1.cam, fov: fovK(16.4, zB1),
    draw(D, u, t) {
      const g = D.g, lv = levB1(u);
      D.layer(.2, () => { g.fillStyle = SKY[lv]; g.fillRect(-3000, -3000, 9000, 9000); });
      D.stars(64, 110, .18, { dens: [.7, .45, .25][lv] });
      D.layer(.3, () => B.moon(g, MB1[0], MB1[1], 105, { phase: 0, seed: 9 }));
      D.layer(.55, () => { for (let x = -500; x < 2600; x += 230) fillP(g, rrectP(x, 560 + (x % 3) * 30, 190, 600, 4), '#232A66'); });
      D.layer(1, () => {
        fillP(g, rrectP(-1000, 930, 4000, 800, 0), GR[lv]); fillP(g, rrectP(-1000, 926, 4000, 10, 0), SHD[0]);
        villa(g, 60, 930, 520, 560, lv, 1); villa(g, 1360, 930, 560, 600, lv, 2);
        moonShadow(g, 1000, 932, 210, SHD[lv]);
        G.person(g, 1000, 930, 210, 'up', { top: '#9BD35A', low: C.ink, flip: true, mood: lv > 0 ? 'wow' : 'calm' });
      });
      D.label([MB1[0] + 60, MB1[1] + 50], .3, null, '달빛 4배', { t0: Math.min(uL1, .7), dx: 150, dy: 40 });
    },
    lupe: { at: [[0, [1640, 330]]], size: 170, keys: { look: [[0, [-.9, -.4]], [uS2, [-.6, .6]]], wide: [[0, .2], [uS1, .5], [uS2, .8]], hop: [uS2 + .1] } },
  }, { type: 'ring', at: ringA, d: 1.2 });
  ev(aB1 + uS1, 'sparkle'); ev(aB1 + uS2, 'sparkle'); ev(aB1 + uS2 + .1, 'pop');

  // ── 5-3 (l65) 달밤 길을 걷는 나: 발밑의 또렷한 그림자, 별은 하나둘 사라진다 → 달에 링
  const durB2 = aC1 - aB2, lockB2 = durB2 - 1.0, uStop = lockB2 - 1.0, uShd = wd('l65', '그림자가') - aB2 - .7, uStar = wd('l65', '별은') - aB2;
  const xB2 = track([[0, 460], [uStop, 1180]]), densB2 = track([[0, .9], [uStar - .1, .9], [uStar + .9, .18]]);
  const zB2 = [[0, 1.12], [uStop, 1.05], [durB2, 1.0]], camB2 = cm([[0, [760, 600]], [uStop, [1160, 600]], [durB2, [1250, 560]]], zB2);
  const MB2 = [567, 236];
  add(aB2, {
    bg: 'night', cam: camB2.cam, fov: fovK(16.4, zB2),
    draw(D, u, t) {
      const g = D.g, x = xB2(u), walking = u < uStop;
      D.layer(.2, () => { g.fillStyle = SKY[2]; g.fillRect(-3000, -3000, 9000, 9000); });
      D.stars(81, 150, .18, { dens: densB2(u) });
      D.layer(.3, () => B.moon(g, MB2[0], MB2[1], 110, { phase: 0, seed: 9 }));
      D.layer(.55, () => { for (let x0 = -600; x0 < 3200; x0 += 260) fillP(g, rrectP(x0, 540 + (x0 % 4) * 20, 210, 600, 4), '#232A66'); });
      D.layer(1, () => {
        fillP(g, rrectP(-1000, 930, 5000, 800, 0), GR[2]); fillP(g, rrectP(-1000, 926, 5000, 10, 0), SHD[0]);
        for (let i = 0; i < 4; i++) villa(g, -300 + i * 640, 930, 520, 520 + (i % 2) * 70, 2, i + 3);
        for (let x0 = -200; x0 < 2800; x0 += 90) fillP(g, rrectP(x0, 1000, 46, 8, 4), '#4D58A8');   // 길 줄
        moonShadow(g, x, 932, 200, SHD[2]);
        G.person(g, x, 930, 200, walking ? 'walk' : 'up', { top: '#9BD35A', low: C.ink, phase: t * 1.6, mood: walking ? 'calm' : 'smile' });
      });
      D.label([x + 200, 975], 1, 'SHADOW', '내 그림자', { t0: uShd, dx: 90, dy: -170 });
      D.sight(D.lupeLens(), D.at(MB2, .3), lockB2 - .9, { dur: .7 });
      D.ring(MB2, .3, 132, { t0: lockB2 });
    },
    lupe: { at: [[0, [1650, 280]]], size: 160, keys: { look: [[0, [-.6, .7]], [lockB2 - 1.2, [-.6, .6]], [lockB2 - .9, [-.9, -.1]]], zoom: [[0, 0], [lockB2 - 1.2, 0], [lockB2 - .9, 1]], blink: [uStar + .3] } },
  });
  ev(aB2 + uShd + .3, 'click'); ev(aB2 + uStar + .2, 'sparkle');
  ev(aB2 + lockB2 - 1.2, 'servo'); ev(aB2 + lockB2 - .9, 'sight', { n: 12, dur: .7 }); ev(aB2 + lockB2, 'lock');
  const ringB2 = camB2.scrF(MB2, .3, durB2);

  // ── 5-4 (l66) 위에서 본 궤도(실제 비율): 지금 궤도(점선, 384,400 km) 위 달은 천천히, 새 궤도(실선, 192,000 km) 위 달은 2.8배 빨리
  const EC = [960, 480], RN = 230, RO = 460, PN = 2.3;
  const durC1 = aC2 - aC1, uL2 = wd('l66', '이제') - aC1 - .9;
  const thN = (u) => -.9 - TAU * u / PN, thO = (u) => -.9 - TAU * u / (PN * 2.83);
  const zC1 = [[0, 1.0], [durC1, 1.07]], camC1 = cm([[0, [960, 500]], [durC1, [990, 470]]], zC1);
  add(aC1, {
    bg: 'night', cam: camC1.cam, fov: fovK(1920 * 1.922e8 / RN, zC1),
    draw(D, u, t) {
      const g = D.g;
      D.stars(91, 170);
      D.layer(1, () => {
        B.orbit(g, EC[0], EC[1], RO, RO, 0, C.mist, { dash: [3, 12], w: 3 });
        B.orbit(g, EC[0], EC[1], RN, RN, 0, C.creamD, { dash: [], w: 3 });
        const tn = thN(u), to = thO(u);
        arcLine(g, EC[0], EC[1], RO, to, to + .5, C.mist, 7); arcLine(g, EC[0], EC[1], RN, tn, tn + 1.1, C.cream, 7);
        ringL(g, EC[0], EC[1], 18, C.mist, 2.5); B.earth(g, EC[0], EC[1], 8, { sun: [-1, 0], phase: 1, clouds: false });
        B.marker(g, EC[0] + Math.cos(to) * RO, EC[1] + Math.sin(to) * RO, 4, C.mist);
        B.marker(g, EC[0] + Math.cos(tn) * RN, EC[1] + Math.sin(tn) * RN, 4.5, C.cream);
      });
      D.label([EC[0] + Math.cos(-.95) * RO, EC[1] + Math.sin(-.95) * RO], 1, 'NOW', '27일', { t0: .5, t1: uL2 + .2, dx: 80, dy: 40 });
      D.label([EC[0] + Math.cos(.6) * RN, EC[1] + Math.sin(.6) * RN], 1, 'NEW', '10일 안', { t0: uL2, dx: 110, dy: 90 });
    },
    lupe: { at: [[0, [330, 640]]], size: 190, keys: { look: [[0, [.8, -.3]], [uL2, [.9, .2]]], wide: [[0, .1], [uL2, .6]] } },
  }, { type: 'ring', at: ringB2, d: 1.2 });
  fact(S('l66'), wd('l66', '이제') + .2, 'NASA');
  ev(aC1 + 1.4, 'whoosh', { d: .8 }); ev(aC1 + uL2, 'click');

  // ── 5-5 (l67) 한 달 달력: 날마다 달 모양(새 삭망월 약 9.9일) → 보름 칸 셋에 해 노랑 링
  const durC2 = aD - aC2, uDay = (d) => .08 + (d - 1) * .03, FULL = [3, 13, 23];
  const X0 = 620, Y0 = 220, CS = 104, PIT = 114;
  const cellAt = (d) => [X0 + ((d - 1) % 7) * PIT + CS / 2, Y0 + Math.floor((d - 1) / 7) * PIT + CS / 2];
  const zC2 = [[0, 1.0], [durC2, 1.04]], camC2 = cm([[0, [960, 520]], [durC2, [940, 530]]], zC2);
  const c23 = cellAt(23);
  add(aC2, {
    bg: 'night', cam: camC2.cam,
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => {
        for (let d = 1; d <= 30; d++) {
          const k = eo(seg(u, uDay(d), uDay(d) + .25)); if (k <= 0) continue;
          const [cx, cy] = cellAt(d), full = FULL.includes(d), s = CS * (.6 + .4 * k);
          fillP(g, rrectP(cx - s / 2, cy - s / 2, s, s, 14), full ? C.n3 : C.n2);
          const th = TAU * (d - 3) / 9.9, ph = 1 - Math.cos(th);
          B.moon(g, cx, cy, 30 * k, { sun: [Math.sin(th) > 0 ? -1 : 1, 0], phase: ph, craters: false });
          if (full) { const kr = spr(u, uDay(d) + .1); if (kr > 0) { ringL(g, cx, cy, 44 * kr, C.sun, 5); fillP(g, circleP(cx + 36, cy - 36, 7 * kr), C.sun); } }
        }
      });
      D.label([c23[0] - CS / 2 - 5, c23[1] - CS / 2 - 5], 1, null, '보름달 3번', { t0: uDay(23) + .05, dx: -150, dy: -14, dot: false });
    },
    lupe: { at: [[0, [1640, 480]]], size: 200, keys: { look: [[0, [-.9, -.3]], [uDay(23), [-.9, .3]]], point: [[0, null], [uDay(23) + .2, camC2.scr(c23, uDay(23) + .6)]], smile: [[0, 0], [uDay(23) + .3, .4]] } },
  });
  FULL.forEach((d) => ev(aC2 + uDay(d) + .1, 'tick'));

  // ── 5-6 (l68) 몇 달 뒤 어느 낮: 두 배 큰 달이 해를 덮는다 → 하늘이 노을빛 → 밤처럼 어두워지고 도시 불이 켜진다
  clock(aD + .55, '몇 달 뒤');
  const durD = aE - aD, uTot = wd('l68', '사라집니다') - aD + .25, uLD = uTot;
  const SD = [1150, 330], RSD = 55, RMD = 110;
  const mD = track([[0, [1720, 80]], [1.0, [1580, 150]], [uTot, SD]]);
  const zD = [[0, 1.0], [durD, 1.12]], camD = cm([[0, [960, 560]], [durD, [1060, 470]]], zD);
  add(aD, {
    bg: 'day', light: true, cam: camD.cam, fov: fovK(20000, zD),
    draw(D, u, t) {
      const g = D.g, m = mD(u), dist = Math.hypot(m[0] - SD[0], m[1] - SD[1]), st = dist <= RMD - RSD + 1 ? 2 : dist < RMD ? 1 : 0;
      D.layer(.2, () => {
        if (st === 0) G.sky(g, 'day', { horizon: 900 });
        else if (st === 1) G.sky(g, 'dusk', { horizon: 900 });
        else { G.sky(g, 'night', { horizon: 900 }); g.fillStyle = C.dusk3; g.fillRect(-4000, 790, 12000, 600); g.fillStyle = C.dusk4; g.fillRect(-4000, 850, 12000, 600); }
      });
      if (st === 2) D.stars(68, 70, .18);
      D.layer(.3, () => {
        if (st === 2) { fillP(g, circleP(SD[0], SD[1], RMD + 40), C.mist); fillP(g, circleP(SD[0], SD[1], RMD + 20), C.cream); }
        else B.sun(g, SD[0], SD[1], RSD, st === 0 ? { g1: '#B9D3FB', g2: C.day3 } : { g1: C.dusk4, g2: C.dusk3 });
        shade(g, circleP(m[0], m[1], RMD), st === 2 ? C.n2 : '#3A4790', st === 2 ? C.night : '#323E82', -8, -8);
      });
      D.layer(.5, () => G.seoul(g, { y: 900, night: st === 2, seed: 45, bridge: false, tower: 760, spire: 250 }));
      D.label([SD[0] - 80, SD[1] + 80], .3, null, '개기일식', { t0: uLD, dx: -130, dy: 120 });
    },
    lupe: { at: [[0, [430, 640]]], size: 220, keys: { look: [[0, [.8, -.6]]], wide: [[0, .2], [uTot - .3, .35], [uTot, 1]], hop: [uTot + .05], blink: [uLD + 1.2] } },
  }, { type: 'cloud', d: 1.1 });
  ev(aD + uTot, 'vanish'); ev(aD + uTot + .05, 'pop');

  // ── 5-7 (l69) 하늘 창 둘: 지금 달은 해와 거의 같은 크기(가는 빛 고리) → 옆 창: 두 배 큰 달은 해를 넉넉히 가린다
  const durE = aF1 - aE, uSame = wd('l69', '거의') - aE - .2, uPan = Math.min(durE - 2.4, wd('l69', '일식') - aE - .6);
  const WL = [560, 480], WR = [1460, 480], WRAD = 245, RS = 90;
  const offL = track([[0, 74], [uSame, 4]]), offR = track([[uPan + .3, 300], [uPan + 1.5, 14]]);
  const zE = [[0, 1.15], [uPan, 1.18], [uPan + 1.6, 1.0], [durE, .98]], camE = cm([[0, [600, 480]], [uPan, [640, 480]], [uPan + 1.6, [1010, 480]], [durE, [1030, 480]]], zE);
  function skyWindow(g, c, rm, off, u, showSun) {
    g.save(); g.beginPath(); g.arc(c[0], c[1], WRAD, 0, TAU); g.clip();
    fillP(g, circleP(c[0], c[1], WRAD), C.deep);
    const mx = c[0] + off, my = c[1] - off * .12, cover = Math.hypot(mx - c[0], my - c[1]) <= rm - RS + 1;
    if (cover) { fillP(g, circleP(c[0], c[1], RS + 26), C.mist); fillP(g, circleP(c[0], c[1], RS + 13), C.cream); }
    B.sun(g, c[0], c[1], RS, { glow: 0 });
    shade(g, circleP(mx, my, rm), C.n2, C.night, -6, -6);
    if (showSun > 0) ringL(g, c[0], c[1], RS * showSun, C.sun, 4, [10, 10]);
    g.restore();
    ringL(g, c[0], c[1], WRAD + 6, C.cream, 10); ringL(g, c[0], c[1], WRAD + 18, C.creamD, 5);
  }
  add(aE, {
    bg: 'night', cam: camE.cam,
    draw(D, u, t) {
      const g = D.g;
      D.stars(77, 120);
      D.layer(1, () => {
        skyWindow(g, WL, RS + 4, offL(u), u, 0);
        if (u > uPan - .2) skyWindow(g, WR, RS * 2.05, offR(u), u, eo(seg(u, uPan + 1.6, uPan + 2.0)));
      });
      D.label([WL[0], WL[1] + 96], 1, 'TODAY', '거의 같은 크기', { t0: uSame, dx: 60, dy: 256 });
    },
    lupe: { at: [[0, [1650, 400]], [uPan + .2, [1650, 400]], [uPan + 1.6, [1010, 500]]], size: 160, keys: { look: [[0, [-.9, .2]], [uPan + 1.6, [.9, 0]]], tilt: [[0, 0], [uSame + .5, -7], [uPan, 0]] } },
  });
  ev(aE + uSame, 'click'); ev(aE + uPan + .4, 'whoosh', { d: 1.4 });

  // ── 5-8 (l70) 우주의 지구(실제 비율): 달 그림자(본그림자 지름 1,700 km + 반그림자)가 서쪽에서 와 한반도를 덮는다
  const EX = 960, EY = 560, ER = 612, EO = { lon: 127.5, lat: 36, sun: [-.4, -.3], phase: .25, clouds: false };
  const KOR = B.earthAt(EX, EY, ER, EO, 127.8, 37.2);
  const RU = 850 / 6371 * ER, RP = 330;
  const EO_P = { ...EO, ocean: '#3A5FC8', oceanD: '#3150B2', land: '#2FAE8E', landD: '#24927A' };
  const EO_U = { ...EO, ocean: '#1E2560', oceanD: '#1B2158', land: '#2E4280', landD: '#283A74' };
  function eclipseEarth(D, sc) {
    const g = D.g;
    D.layer(1, () => {
      B.earth(g, EX, EY, ER, EO);
      g.save(); g.clip(circleP(sc[0], sc[1], RP)); B.earth(g, EX, EY, ER, EO_P); g.restore();
      g.save(); g.clip(circleP(sc[0], sc[1], RU)); B.earth(g, EX, EY, ER, EO_U); g.restore();
    });
  }
  const durF1 = aF2 - aF1, uArr = Math.min(durF1 - 2.6, wd('l70', '그림자') - aF1 - .2), uTp = Math.min(durF1 - 3.0, wd('l70', '폭이') - aF1 - .3);
  const shF = track([[0, [KOR[0] - 430, KOR[1] + 70]], [uArr, [KOR[0], KOR[1]]], [durF1 + 4.5, [KOR[0] + 34, KOR[1] - 6]]]);
  const zF1 = [[0, 1.0], [durF1, 1.1]], camF1 = cm([[0, [860, 580]], [durF1, [KOR[0] + 20, KOR[1] + 10]]], zF1);
  add(aF1, {
    bg: 'night', cam: camF1.cam, fov: fovK(1920 / ER * 6.371e6, zF1),
    draw(D, u, t) {
      const sc = shF(u);
      D.stars(12, 150);
      eclipseEarth(D, sc);
      D.screen((g) => {
        const A = D.at([sc[0] - RU, sc[1]]), Bp = D.at([sc[0] + RU, sc[1]]);
        const b = SC.tape(g, A, Bp, seg(u, uTp, uTp + .6), { text: '1,700 km', ticks: 10 }); if (b) K.note('tape', '1,700 km', b);
      });
    },
    lupe: { at: [[0, [1660, 250]]], size: 180, keys: { look: [[0, [-.9, .5]], [uArr, [-.7, .6]]], point: [[0, null], [uArr + .2, camF1.scr(shF(uArr + .8), uArr + .8)]], wide: [[0, .2], [uArr, .7]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(aF1 + uArr, 'hit', { kind: 'timp' }); ev(aF1 + uArr - 1.2, 'whoosh', { d: 1.4 });

  // ── 5-9 (l71) 한반도 가까이: 그림자 속 한반도(어두운 땅) — 통째로 덮인다
  const durF2 = aG - aF2;
  const zF2 = [[0, 2.0], [durF2, 2.12]], camF2 = cm([[0, [KOR[0] + 40, KOR[1] + 20]], [durF2, [KOR[0] + 60, KOR[1] + 10]]], zF2);
  add(aF2, {
    bg: 'night', cam: camF2.cam, fov: fovK(1920 / ER * 6.371e6, zF2),
    draw(D, u, t) {
      D.stars(12, 150);
      eclipseEarth(D, shF(durF1 + u));
      D.label([KOR[0] - 4, KOR[1] + 10], 1, 'KOREA', '한반도', { t0: .4, dx: 230, dy: -230, light: true });
    },
    lupe: { at: [[0, [1660, 250]]], size: 170, keys: { look: [[0, [-.9, .5]]], wide: [[0, .7], [2, .5]], blink: [1.6] } },
  });
  ev(aF2 + .4, 'click');

  // ── 5-10 (l72) 물러나기 → 위에서 본 해–지구–달(실제 비율, 지구 r 40 · 달 r 11 · 1,206px): 지구 그림자 원뿔 속을 달이 지난다(월식, 돋보기)
  const EGX = 520, EGY = 540, ERG = 40, DM = 1206, CONE = 8690, RMG = 11;
  const coneHalf = (x) => ERG * (1 - (x - EGX) / CONE);
  const durG = aH - aG, uIn = Math.max(1.4, wd('l72', '월식은') - aG - .1), uOut = Math.min(durG - 1.4, uIn + 2.8);
  const phG = track([[0, -.1], [uIn, -.012], [uOut, .012], [durG + 1.5, .07]]);
  const moonG = (u) => { const p = phG(u); return [EGX + DM * Math.cos(p), EGY + DM * Math.sin(p)]; };
  const coneP = polyP([[EGX, EGY - ERG], [EGX + CONE, EGY], [EGX, EGY + ERG]]);
  const zG = [[0, 1.0], [durG, 1.03]], camG = cm([[0, [960, 540]], [durG, [1010, 540]]], zG);
  const LBG = [1130, 390];
  add(aG, {
    bg: 'night', cam: camG.cam, fov: fovK(1920 / ERG * 6.371e6, zG),
    draw(D, u, t) {
      const g = D.g, [mx, my] = moonG(u);
      D.stars(72, 150);
      D.layer(1, () => {
        fillP(g, coneP, C.deep);
        B.orbit(g, EGX, EGY, DM, DM, 0, C.mist, { dash: [2, 12] });
        for (const y of [EGY - 110, EGY, EGY + 110]) arrow(g, 60, y, 250, y, 14);
        B.earth(g, EGX, EGY, ERG, { lon: 127, lat: 60, sun: [-1, 0], phase: 1, clouds: false });
        B.moon(g, mx, my, RMG, { sun: [-1, 0], phase: 1, craters: false });
        g.save(); g.clip(coneP); B.moon(g, mx, my, RMG, { sun: [-1, 0], phase: 0, craters: false, col: C.coral, colD: C.coralD }); g.restore();
      });
      // 돋보기: 달 둘레를 4배로(원뿔 띠와 달)
      const ms = D.at([mx, my]), z = D.size(1);
      D.screen((gg) => SC.inset(gg, ms[0], ms[1], 1250, 270, 170, seg(u, uIn - .9, uIn - .1), (q, s) => {
        const M = 4 * z * s, bandY = (EGY - my) * M, half = coneHalf(mx) * M;
        fillP(q, rrectP(-200, -200, 400, 400, 0), C.night);
        fillP(q, rrectP(-200, bandY - half, 400, half * 2, 0), C.deep);
        B.moon(q, 0, 0, RMG * M, { sun: [-1, 0], phase: 1, seed: 11 });
        q.save(); q.beginPath(); q.rect(-200, bandY - half, 400, half * 2); q.clip(); B.moon(q, 0, 0, RMG * M, { sun: [-1, 0], phase: 0, seed: 11, col: C.coral, colD: C.coralD }); q.restore();
      }));
      D.label(LBG, 1, 'LUNAR ECLIPSE', '월식', { t0: uIn + .1, dx: -110, dy: 50, dot: false });
    },
    lupe: { at: [[0, [300, 250]]], size: 170, keys: { look: [[0, [.9, .3]], [uIn, [.9, .1]]], wide: [[0, .2], [uIn + .2, .7]], zoom: [[0, 0], [uIn - 1, 0], [uIn - .6, 1]] } },
  }, { type: 'out', at: [EGX, EGY], d: 1.1 });
  ev(aG + uIn - .9, 'appear'); ev(aG + uIn - 1, 'servo'); ev(aG + uIn + .1, 'click');

  // ── 5-11 (l73) 큰 달 아래 넋 잃은 루페 → "하지만" 고개를 숙이면, 그 아래 바다는 쉬지 않고 오르내린다(위 → 아래로 따라가기). 새 글자 없음(막 끝)
  const durH = Math.max(4, endH - aH), uDown = wd('l73', '하지만') - aH;
  const MH = [1250, 0];
  const zH = [[0, 1.05], [durH, 1.0]], camH = cm([[0, [960, 240]], [uDown - .3, [960, 270]], [uDown + 1.7, [960, 560]], [durH, [960, 590]]], zH);
  add(aH, {
    bg: 'night', cam: camH.cam, fov: fovK(3000, zH),
    draw(D, u, t) {
      const g = D.g, lvl = .55 + .38 * Math.sin(TAU * (u - uDown) / 3.0);
      D.layer(.2, () => G.sky(g, 'night', { horizon: 620 }));
      D.stars(33, 90, .18);
      D.layer(.6, () => B.moon(g, MH[0], MH[1], 180, { phase: 0, seed: 7 }));
      D.layer(.7, () => { for (let x = -400, i = 0; x < 2400; x += 150, i++) { const h = 90 + (i % 3) * 34; fillP(g, rrectP(x, 640 - h, 96, h + 40, 3), i % 2 ? '#2A3274' : '#262D6C'); for (let r = 0; r < 3; r++) if ((i + r) % 2) fillP(g, rrectP(x + 18 + (r % 2) * 40, 640 - h + 18 + r * 26, 14, 12, 2), C.sun); } });
      D.layer(1, () => G.coast(g, lvl, { horizon: 620, seed: 8 }));
    },
    lupe: { at: [[0, [640, 560]], [uDown + 1.7, [600, 430]]], size: 260, keys: { look: [[0, [.7, -.6]], [uDown, [.7, -.6]], [uDown + .5, [.4, .9]]], wide: [[0, .2], [1.0, .6], [uDown, .6], [uDown + .4, .3]], smile: [[0, 0], [1.2, .55], [uDown, .55], [uDown + .4, 0]], blush: [[0, 0], [1.4, .4], [uDown, .4], [uDown + .5, 0]], tilt: [[0, 0], [uDown + .4, 0], [uDown + 1.0, -6]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(aH + uDown + 1.2, 'wave'); ev(aH + uDown + 3.2, 'wave');
}
