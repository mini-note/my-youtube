// 3막 · 하루 뒤 · 밀물 30m, 갯벌의 하루 (l29–l45)
// 경기만 지도의 인천에 링 → 오늘의 인천 바닷가(조차) → 방파제 단면: 물이 9m 차오른다 → 같은 줄자가 아파트 3층 옆으로
// → 줄자가 8배(70m 넘게?)로 하늘까지 → 흔들리며 멈춤(단순하지 않다) → 물러나 경기만 깔때기 → 루페 렌즈 속 그네(공명)
// → 박자 띠: 경기만이 키우는 9~14시간, 지금·새 밀물 박자가 그 안에 → 바닥 단면(마찰이 물결을 깎는다)
// → 물기둥 셋(지금 9m · 이 영상 30m · 단순 곱셈 70m) → 30m 링으로 지민이네 언덕길 → 썰물의 넓은 갯벌 → 멈춘 항구
import { C, TAU, rng, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { lupeLens, lupePose } from '../kit/lupe.js';
import { FONT } from '../kit/ui.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const SEA = C.n3;                                    // 지도 바다(밤 지도)
const KX = Math.cos(37 * Math.PI / 180);
// 지도 세계: 경위도 → 세계 좌표(B.koreaMap 과 같은 식). mpp = 세계 1px 이 몇 m
function mapDef(lon0, lon1, lat0, lat1, sc) {
  return { box: [0, 0, (lon1 - lon0) * KX * sc, (lat1 - lat0) * sc], o: { lon0, lon1, lat0, lat1 }, at: (lon, lat) => [(lon - lon0) * KX * sc, (lat1 - lat) * sc], mpp: 111320 / sc };
}
const drawMap = (g, M) => B.koreaMap(g, M.box, { ...M.o, sea: SEA, land: C.mint, landD: C.mintD });
// 화살표: (x0,y0) → (x1,y1), 굵기 w
function arrow(g, x0, y0, x1, y1, w, col = C.cream, colD = C.creamD) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
  const hl = Math.min(L * .55, w * 2.1);
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.2], [L, 0], [L - hl, w * 1.2], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, -w * .28);
  g.restore();
}
// 세로 괄호(조차): x 에서 y0~y1, k 로 자란다
function bracket(g, x, y0, y1, k, w = 8) {
  if (k <= 0) return; const ym = (y0 + y1) / 2, h = (y1 - y0) * k;
  fillP(g, rrectP(x - w / 2, ym - h / 2, w, h, w / 2), C.sun);
  for (const y of [ym - h / 2, ym + h / 2]) fillP(g, rrectP(x - 22, y - w / 2, 44, w, w / 2), C.sun);
}
// 글자 판(밤색 판 + 크림 글자): 화면 좌표, 가운데 정렬. 상자를 돌려준다
function plateText(g, txt, x, y, size = 48, font = FONT.num, col = C.cream) {
  g.save(); g.font = `700 ${size}px ${font}`; const w = g.measureText(txt).width + size * .8, h = size * 1.25;
  fillP(g, rrectP(x - w / 2, y - h / 2, w, h, h / 2), C.night); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + size * .04); g.restore();
  return [x - w / 2, y - h / 2, w, h];
}
// 크림 글자(밤 바탕 위): 가운데 정렬, 상자를 돌려준다
function text(g, txt, x, y, size = 40, font = FONT.ko, col = C.cream) {
  g.save(); g.font = `700 ${size}px ${font}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const w = g.measureText(txt).width; g.fillText(txt, x, y); g.restore();
  return [x - w / 2, y - size * .82, w, size];
}
// 아파트(가까이): 층마다 창 셋, 층 선. hi: 아래 세 층 선을 해 노랑으로(0..3)
function bigApt(g, x, base, w, n, fh, hi = 0) {
  const top = base - n * fh;
  shade(g, rrectP(x, top, w, n * fh, 4), '#8494D8', '#6E7FCB', -14, 0);
  fillP(g, rrectP(x - 10, top - 16, w + 20, 18, 4), '#9AA8E6');
  for (let f = 0; f < n; f++) {
    const yb = base - f * fh;
    const mg = w * .1, cw = (w - 2 * mg) / 3, ww = cw * .62;
    for (let c = 0; c < 3; c++) { const xx = x + mg + c * cw + (cw - ww) / 2; fillP(g, rrectP(xx, yb - fh * .78, ww, fh * .48, Math.min(6, ww / 4)), '#4A579E'); if (ww > 30) fillP(g, rrectP(xx + ww / 2 - 3, yb - fh * .78, 6, fh * .48, 0), '#5B6AB8'); }
    if (f > 0) fillP(g, rrectP(x, yb - 5, w, 10, 2), f <= 3 && hi >= f ? C.sun : '#6E7FCB');
  }
  if (hi >= 3) fillP(g, rrectP(x, base - 3 * fh - 5, w, 10, 2), C.sun);
  fillP(g, rrectP(x + w / 2 - w * .08, base - fh * .62, w * .16, fh * .62, Math.min(6, w * .04)), '#3D4894');
}
// 집(작게): 단색 벽 + 지붕
function house(g, x, y, w, h, col, roof) {
  shade(g, rrectP(x, y - h, w, h, 3), col, '#C9B79A', -6, 0);
  fillP(g, polyP([[x - 10, y - h + 2], [x + w / 2, y - h - h * .55], [x + w + 10, y - h + 2]]), roof);
  fillP(g, rrectP(x + w * .35, y - h * .55, w * .3, h * .55, 3), '#7A5A8C');
}
// 배(옆): 선체 + 선실 + 돛대. 기울기 rot
function ship(g, x, y, L, rot, col, colD) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const h = L * .22;
  shade(g, polyP([[-L / 2, -h], [L / 2 + L * .1, -h], [L / 2 - L * .05, 0], [-L / 2 + L * .06, 0]]), col, colD, 0, -h * .3);
  fillP(g, rrectP(-L / 2, -h - 6, L * 1.1, 8, 3), C.cream);
  shade(g, rrectP(-L * .32, -h - L * .17, L * .28, L * .17, 4), C.cream, C.creamD, -6, 0);
  fillP(g, rrectP(-L * .27, -h - L * .13, L * .07, L * .06, 2), '#4A579E'); fillP(g, rrectP(-L * .16, -h - L * .13, L * .07, L * .06, 2), '#4A579E');
  fillP(g, rrectP(L * .12, -h - L * .42, 5, L * .42, 2), C.ink);
  line(g, [[L * .14, -h - L * .4], [L * .48, -h]], C.ink, 2.5);
  g.restore();
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, seg, eo, wob, track } = K;
  // 카메라 도우미: 열쇠로 cam 을 만들고, 같은 식으로 화면 좌표를 계산한다(넘김 at, 가리키기)
  const cm = (atK, zK) => { const at = track(atK), lz = track(zK.map(([u, z]) => [u, Math.log(z)])); const z = (u) => Math.exp(lz(u)); return { cam: { at: atK, zoom: zK }, at, z, scr: (p, u) => { const c = at(u), zz = z(u); return [(p[0] - c[0]) * zz + 960, (p[1] - c[1]) * zz + 540]; } }; };
  const fovK = (F0, zK) => zK.map(([u, z]) => [u, F0 / z]);

  // ── 시각(숏 경계는 문장 시각에서)
  const a1 = S('l29') - .4, ch0 = S('l29') - .3, ch1 = S('l29') + 4.95;
  const aB = S('l30') + 2.8, aC1 = S('l32') - .3, aC2 = S('l33') - .3, aD1 = S('l34') - .3, aD2 = S('l35') - .3;
  const aE = wd('l36', '깔때기처럼') - .25, aF = S('l37') - .3, aG1 = S('l38') + .5, aG2 = S('l39') - .3, aH = S('l40') - .3;
  const aI1 = S('l41') - .3, aI2 = S('l42') - .3, aJ = S('l43') - .3, aK = S('l44') - .3, aL = S('l45') - .3, aEnd = S('l46') - .4;

  chapter(ch0, ch1, '3막', '하루 뒤', '밀물 30m, 갯벌의 하루');
  clock(ch0, '하루 뒤');

  // ── 3-1 (l29) 경기만 지도: 인천에 링이 잠긴다
  const MA = mapDef(125.2, 127.8, 36.9, 38.3, 1333), INA = MA.at(...B.CITY.인천);
  const durA = aB - a1, uC = ch1 - a1, lockA = uC + .75;
  const zA = [[0, .9], [uC, 1.0], [durA, 1.2]], camA = cm([[0, [INA[0] - 80, INA[1] - 90]], [durA, [INA[0] + 40, INA[1] + 30]]], zA);
  add(a1, {
    bg: SEA, cam: camA.cam, fov: fovK(MA.mpp * 1920, zA),
    draw(D, u, t) {
      D.layer(1, () => drawMap(D.g, MA));
      D.label([INA[0] - 26, INA[1] - 30], 1, 'INCHEON', '인천', { t0: uC - .3, dx: -90, dy: -130, dot: false });
      D.sight(D.lupeLens(), D.at(INA), lockA - .8, { dur: .7 });
      D.ring(INA, 1, 34, { t0: lockA });
    },
    lupe: { at: [[0, [380, 520]]], size: 190, keys: { look: [[0, [.9, .1]]], zoom: [[0, 0], [uC - .4, 0], [uC, .6]] } },
  });
  ev(lockA + a1 - .8, 'sight', { n: 12, dur: .7 }); ev(a1 + lockA, 'lock'); ev(a1 + uC, 'servo');
  const ringA = camA.scr(INA, durA);

  // ── 3-2 (l30–l31) 오늘의 인천 바닷가: 물이 천천히 오르내리고, 방파제 눈금 옆 괄호 = 조차
  const durB = aC1 - aB, FB = 1920 / 200 * 9, uBr = wd('l31', '조차는') - aB;
  const zB = [[0, 1.55], [durB, 1.25]], camB = cm([[0, [1480, 700]], [durB, [1380, 610]]], zB);
  const levB = track([[0, .3], [2.2, .95], [4.6, .08], [durB, .3]]);
  add(aB, {
    bg: 'day', light: true, cam: camB.cam, fov: fovK(FB, zB),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 620 }));
      D.layer(.35, () => G.skyClouds(g, 7, 8, { drift: t * 12, y0: 40, h: 300 }));
      D.layer(1, () => { G.coast(g, levB(u), { horizon: 620 }); bracket(g, 1722, 560, 760, eo(seg(u, uBr, uBr + .6))); });
      D.label([1722, 640], 1, 'TIDAL RANGE', '조차', { t0: uBr + .3, dx: 80, dy: -110 });
    },
    lupe: { at: [[0, [330, 520]]], size: 210, keys: { look: [[0, [.9, .1]]], point: [[0, null], [uBr + .5, camB.scr([1722, 640], uBr + 1)]], smile: [[0, .2]] } },
  }, { type: 'ring', at: ringA, d: 1.2 });
  fact(S('l30'), E('l32'), '한국해양학회지');
  ev(aB + .6, 'wave'); ev(aB + uBr, 'click');

  // ── 방파제 단면 세계(3-3 ~ 3-5): 1m = 60px. 썰물 물높이 LO, 밀물 HI(9m 위), 방파제 윗면 TOP, 아파트 AX
  const PM = 60, LO = 900, HI = LO - 9 * PM, WX = 780, TOP = 300, AX = 1150, AW = 420, FH = 3 * PM, TX = 1110;
  const WAV = (() => { const R = rng(318), a = []; for (let i = 0; i < 30; i++) a.push([R() * 9000 - 8200, 20 + R() * 420, 60 + R() * 90]); return a; })();
  function seawall(D, t, wl, o = {}) {
    const g = D.g;
    D.layer(.2, () => G.sky(g, 'day', { horizon: 700, y0: -9000 }));
    D.layer(.35, () => G.skyClouds(g, 21, 10, { drift: t * 10, x0: -1600, w: 4200, y0: -900, h: 1100 }));
    D.layer(1, () => {
      fillP(g, rrectP(-9000, LO + 30, 9000 + WX, 6000, 0), C.sand); fillP(g, rrectP(-9000, LO + 30, 9000 + WX, 16, 0), C.sandD);
      if (wl < LO + 30) {
        fillP(g, rrectP(-9000, wl, 9000 + WX, LO + 34 - wl, 0), C.blue);
        for (const [x, y, w] of WAV) if (wl + y < LO + 10) fillP(g, rrectP(x + ((t * 30) % 400), wl + y, w, 6, 3), C.day3);
        fillP(g, rrectP(-9000, wl - 4, 9000 + WX, 8, 4), C.cream);
      }
      shade(g, rrectP(WX, TOP, 12000, 7000, 0), C.rock, C.rockD, -16, 0);
      fillP(g, rrectP(WX, TOP - 14, 12000, 16, 4), C.mintD); fillP(g, rrectP(WX, TOP - 14, 12000, 8, 4), C.mint);
      for (let i = 0; i <= 10; i++) { const y = LO - i * PM; if (y > TOP + 10) fillP(g, rrectP(WX + 2, y - 2, i % 3 ? 18 : 34, 5, 2), C.ink); }
      bigApt(g, AX, TOP, AW, 5, FH, o.hi || 0);
      G.tree(g, 1720, TOP, 200); G.tree(g, 1880, TOP, 150);
      if (o.person) o.person(g);
    });
  }
  // 줄자(세로): 세계 x, 아래 y0 에서 위 y1 까지. 9m 마다 눈금
  function vtape(D, x, y0, y1, marks = 0) {
    D.screen((g) => {
      const A = D.at([x, y0]), Bp = D.at([x, y1]);
      if (Math.abs(A[1] - Bp[1]) < 2) return;
      SC.tape(g, A, Bp, 1, { ticks: 1 });
      for (let i = 1; i <= marks; i++) { const p = D.at([x, y0 - 9 * PM * i]); if (p[1] > Bp[1] + 4) fillP(g, rrectP(p[0] - 22, p[1] - 3, 44, 6, 3), C.sunD); }
    });
  }

  // 3-3 (l32) 물이 가장 크게 드는 날: 썰물 → 밀물, 물이 방파제 눈금을 타고 9m 차오른다(줄자가 물을 따라 풀린다)
  const durC1 = aC2 - aC1, uNine = wd('l32', '구') - aC1, uFull = Math.min(uNine - .1, durC1 - 2.4);
  const fC = track([[0, 0], [.5, .01], [uFull, 1], [durC1, 1]]);
  const zC1 = [[0, 1.02], [durC1, 1.1]], camC1 = cm([[0, [640, 640]], [durC1, [700, 600]]], zC1);
  add(aC1, {
    bg: 'day', light: true, cam: camC1.cam, fov: fovK(1920 / PM, zC1),
    draw(D, u, t) {
      const f = clamp(fC(u)), wl = lerp(LO, HI, f), wow = f > .8;
      seawall(D, t, wl, { person: (g) => G.person(g, 940, TOP, 102, wow ? 'point' : 'stand', { top: '#9BD35A', low: C.ink, flip: true, mood: wow ? 'wow' : 'calm' }) });
      if (f > .02) vtape(D, 720, LO, wl);
      if (f > .97) D.screen((g) => { const p = D.at([720, (LO + HI) / 2]); K.note('tape9', '9m', plateText(g, '9m', p[0] - 110, p[1], 52), false); });
    },
    lupe: { at: [[0, [380, 250]]], size: 180, keys: { look: [[0, [.5, .9]], [uFull, [.8, .3]]], wide: [[0, .1], [uFull - .3, .1], [uFull, .8]] } },
  });
  ev(aC1 + .6, 'wave'); ev(aC1 + uFull, 'splash');

  // 3-4 (l33) 같은 줄자가 아파트 옆으로: 9m = 3층(층 선 셋이 차례로 켜진다)
  const durC2 = aD1 - aC2, uMv0 = .2, uMv1 = Math.max(1.4, wd('l33', '삼') - aC2 + .2), uF = [uMv1 + .1, uMv1 + .45, uMv1 + .8];
  const tapeX = track([[uMv0, 720], [uMv1, TX]]), tapeY = track([[uMv0, LO], [uMv1, TOP]]);
  const zC2 = [[0, .95], [durC2, .88]], camC2 = cm([[0, [760, 260]], [durC2, [1240, 150]]], zC2);
  const walkX = track([[0, 900], [2.4, 1040]]);
  add(aC2, {
    bg: 'day', light: true, cam: camC2.cam, fov: fovK(1920 / PM, zC2),
    draw(D, u, t) {
      const hi = uF.reduce((s, x) => s + (u >= x ? 1 : 0), 0), x = walkX(u), walking = u < 2.4;
      seawall(D, t, HI, { hi, person: (g) => G.person(g, x, TOP, 102, walking ? 'walk' : 'up', { top: '#9BD35A', low: C.ink, phase: t * 1.6, mood: walking ? 'calm' : 'wow' }) });
      const tx = tapeX(u), ty = tapeY(u);
      vtape(D, tx, ty, ty - 9 * PM);
      D.screen((g) => { const p = D.at([tx, ty - 4.5 * PM]); K.note('tape9', '9m', plateText(g, '9m', p[0] - 100, p[1], 52), false); });
      D.label([AX + 6, TOP - 3 * FH], 1, null, '3층', { t0: uF[2] + .1, dx: -150, dy: 70 });
    },
    lupe: { at: [[0, [420, 300]]], size: 200, keys: { look: [[0, [.6, .8]], [uMv1, [.9, -.2]]], smile: [[0, 0], [uF[2], .5]] } },
  });
  uF.forEach((x) => ev(aC2 + x, 'tick'));

  // 3-5 (l34) 9m × 8? 줄자가 여덟 배로 하늘까지(물러나기 fov 30 → 160m)
  const durD1 = aD2 - aD1, uS0 = Math.max(.8, wd('l34', '여덟을') - aD1 - .2), uS1 = Math.min(durD1 - .9, wd('l34', '칠십') - aD1);
  const mD = track([[uS0, 1], [uS1, 8]]);
  const zD1 = [[0, .88], [uS0, .82], [uS1, .2], [durD1, .195]], camD1 = cm([[0, [1220, 150]], [uS0, [1200, 120]], [uS1, [1180, -1740]], [durD1, [1170, -1760]]], zD1);
  add(aD1, {
    bg: 'day', light: true, cam: camD1.cam, fov: fovK(1920 / PM, zD1),
    draw(D, u, t) {
      seawall(D, t, HI, { hi: 3, person: (g) => G.person(g, 1040, TOP, 102, 'up', { top: '#9BD35A', low: C.ink, mood: u > uS1 - 1 ? 'wow' : 'calm' }) });
      const m = mD(u); vtape(D, TX, TOP, TOP - 9 * PM * m, Math.floor(m + .01));
    },
    lupe: { at: [[0, [330, 330]]], size: 200, keys: { look: [[0, [.7, .2]], [uS0, [.5, -.8]]], wide: [[0, .2], [uS1 - .6, .3], [uS1, .8]] } },
  });
  big(wd('l34', '칠십') - .1, aE - .05, '70', 'm 넘게?', { x: 1420, y: 430, tag: '9m × 8 단순 곱셈' });
  ev(aD1 + uS0, 'whoosh', { d: uS1 - uS0 });

  // 3-6 (l35) 하지만 단순하지 않다: 줄자 끝이 흔들리며 멈추고, 큰 숫자에 사선이 그어진다
  const durD2 = aE - aD2, uW = wd('l35', '단순하지') - aD2, tStrike = wd('l35', '단순하지');
  const zD2 = [[0, .44], [durD2, .52]], camD2 = cm([[0, [1060, -3640]], [durD2, [1090, -3760]]], zD2);
  add(aD2, {
    bg: 'day', light: true, cam: camD2.cam, fov: fovK(1920 / PM, zD2),
    draw(D, u, t) {
      seawall(D, t, HI, { hi: 3 });
      const m = 8 + .22 * wob(u, uW, 11, 2.6) - .06 * eo(seg(u, uW, uW + .5)); vtape(D, TX, TOP, TOP - 9 * PM * m, 8);
    },
    lupe: { at: [[0, [360, 420]]], size: 220, keys: { look: [[0, [.8, -.3]], [uW, [.9, .1]]], wide: [[0, .7], [uW, .2]], tilt: [[0, 0], [uW + .2, -12]], blink: [uW + 1.2] } },
  });
  K.overlay((g, t) => {
    const k = seg(t, tStrike, tStrike + .35); if (k <= 0 || t > aE - .05) return;
    const x0 = 1420 - 215, y0 = 450, x1 = 1420 + 215, y1 = 300;
    line(g, [[x0, y0], [lerp(x0, x1, eo(k)), lerp(y0, y1, eo(k))]], C.coral, 14);
  });
  ev(tStrike, 'click'); ev(tStrike + .1, 'strike');

  // ── 3-7 (l36) 물러나 경기만: 바다 쪽에서 인천으로 좁아지는 깔때기, 물결 화살표가 점점 짧고 굵게
  const ME = mapDef(123.6, 128.0, 36.2, 39.0, 925), INE = ME.at(...B.CITY.인천);
  const durE = aF - aE, zE = [[0, 1.0], [durE, 1.1]], camE = cm([[0, [1660, 1400]], [durE, [1760, 1420]]], zE);
  const ARR = [[[125.0, 37.25], [125.55, 37.31], 22], [[125.7, 37.33], [126.1, 37.38], 34], [[126.2, 37.40], [126.48, 37.44], 48]];
  const FUN = [[[124.9, 36.75], [126.5, 37.40]], [[124.9, 37.85], [126.5, 37.50]]];
  const keysE = { look: [[0, [-.6, .7]], [1.6, [-.3, .8]]], zoom: [[0, 0], [durE - 1.1, 0], [durE - .6, 1]] };
  add(aE, {
    bg: SEA, cam: camE.cam, fov: fovK(ME.mpp * 1920, zE),
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => {
        drawMap(g, ME);
        const kf = eo(seg(u, .15, .7));
        for (const [p, q] of FUN) { const A = ME.at(...p), Bq = ME.at(...q); line(g, [A, [lerp(A[0], Bq[0], kf), lerp(A[1], Bq[1], kf)]], C.cream, 4, [10, 14]); }
        ARR.forEach(([p, q, w], i) => { const k = eo(seg(u, .5 + i * .45, 1.0 + i * .45)), A = ME.at(...p), Bq = ME.at(...q), pul = 1 + .06 * Math.sin(t * 5 - i); if (k > 0) arrow(g, A[0], A[1], lerp(A[0], Bq[0], k), lerp(A[1], Bq[1], k), w * pul, C.cream, C.creamD); });
        B.marker(g, INE[0], INE[1], 7, C.sun);
      });
      D.label(ME.at(125.95, 37.47), 1, 'GYEONGGI BAY', '경기만', { t0: .6, dx: -70, dy: -120 });
    },
    lupe: { at: [[0, [1660, 250]]], size: 180, keys: keysE },
  }, { type: 'out', at: camE.scr(INE, 0), d: 1.1 });
  [0, 1, 2].forEach((i) => ev(aE + .5 + i * .45, 'wave')); ev(aE + durE - 1.1, 'servo');
  const PE = lupePose(durE, keysE, aF), lensE = lupeLens(1660, 250 + PE.dy * 180, 180, PE);

  // ── 3-8 (l37) 루페 렌즈 속 그네: 박자에 맞춰 밀면 점점 높이(공명)
  const durF = aG1 - aF, PIV = [960, 250], LS = 430, GYF = 760, TS = 2.5;
  const ampF = (u) => .12 + .5 * eo(seg(u, .3, durF - .6));
  const thF = (u) => ampF(u) * Math.cos(TAU * u / TS);
  const pushes = []; for (let k = 1; k * TS < durF - .2; k++) pushes.push(k * TS);
  const pushK = (u) => { let p = 0; for (const x of pushes) p = Math.max(p, 1 - Math.abs(u - x) / .45); return clamp(p); };
  const zF = [[0, 1.0], [durF, 1.04]];
  add(aF, {
    bg: 'day', light: true, cam: { at: [[0, [960, 500]], [durF * .5, [990, 505]], [durF, [945, 512]]], zoom: zF }, fov: fovK(9.8, zF),
    draw(D, u, t) {
      const g = D.g, th = thF(u), A = ampF(u), pk = pushK(u);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 700 }));
      D.layer(.35, () => G.skyClouds(g, 31, 7, { drift: t * 14, y0: 30, h: 260 }));
      D.layer(.6, () => G.hills(g, 720, '#6BC79E', '#55B28A', 4));
      D.layer(1, () => {
        fillP(g, rrectP(-1200, GYF, 4400, 900, 0), C.mint); fillP(g, rrectP(-1200, GYF, 4400, 14, 0), C.mintD);
        G.tree(g, 160, GYF, 300); G.tree(g, 1760, GYF, 260);
        // 그네 틀(양쪽 A 꼴 다리 + 윗대)
        for (const x of [560, 1360]) { line(g, [[x, 240], [x + 90, GYF + 4]], '#7C62CF', 18); line(g, [[x, 240], [x - 90, GYF + 4]], '#957AE8', 18); }
        shade(g, rrectP(530, 228, 860, 22, 11), C.lilac, C.lilacD, 0, -6);
        // 흔들림 폭(점선 호)
        g.save(); g.strokeStyle = C.cream; g.lineWidth = 4; g.setLineDash([8, 14]); g.beginPath(); g.arc(PIV[0], PIV[1], LS + 6, Math.PI / 2 - A, Math.PI / 2 + A); g.stroke(); g.restore();
        // 그네 + 아이(등이 미는 어른 쪽)
        g.save(); g.translate(PIV[0], PIV[1]); g.rotate(-th);
        line(g, [[-40, 0], [-40, LS]], C.mist, 5); line(g, [[40, 0], [40, LS]], C.mist, 5);
        G.person(g, 6, LS - 7 + 52 * 1.22, 220, 'sit', { body: 'child', top: C.coral, low: C.lilacD, hair: '#3A2E5E', flip: true, mood: A > .45 ? 'smile' : 'calm', arms: [2.75, 2.75] });
        shade(g, rrectP(-52, LS - 8, 104, 16, 6), C.sun, C.sunD, 0, -4);
        g.restore();
        // 미는 어른(박자마다 팔을 뻗는다)
        G.person(g, 1420 - 20 * pk, GYF, 330, 'stand', { top: C.mint, low: C.ink, flip: true, mood: 'smile', arms: [lerp(.2, 1.3, pk), lerp(.25, 1.5, pk)] });
      });
      D.label([PIV[0] - (LS + 6) * Math.sin(.5), PIV[1] + (LS + 6) * Math.cos(.5)], 1, 'RESONANCE', '공명', { t0: wd('l37', '이걸') - aF - .2, dx: -90, dy: -150 });
    },
    lupe: { at: [[0, [1650, 280]]], size: 190, keys: { look: [[0, [-.8, .4]]], hop: pushes.map((x) => x + .05), smile: [[0, .2], [durF - 2, .6]] } },
  }, { type: 'lens', at: lensE, d: 1.2 });
  pushes.forEach((x) => { ev(aF + x, 'tick'); ev(aF + x + .05, 'pop'); });

  // ── 박자 띠(3-9·3-10): 6~16시간, 경기만이 키우는 9~14시간(민트 언덕)
  const bx = (h) => 200 + (h - 6) * 152, BY = 540, BH = 56, HUMP = 190;
  const resp = (h) => Math.exp(-Math.pow((h - 11.5) / 1.9, 2));
  function beatBand(D, u, hk, zone) {
    const g = D.g; D.stars(73, 140);
    D.layer(1, () => {
      if (hk > 0) { const pts = [[bx(6), BY - BH / 2]]; for (let h = 6; h <= 16.001; h += .1) pts.push([bx(h), BY - BH / 2 - HUMP * hk * resp(h)]); pts.push([bx(16), BY - BH / 2]); shade(g, polyP(pts), C.mint, C.mintD, 0, -8); }
      shade(g, rrectP(bx(6) - 20, BY - BH / 2, bx(16) - bx(6) + 40, BH, BH / 2), C.n3, '#283070', 0, -6);
      if (zone > 0) fillP(g, rrectP(bx(9), BY - BH / 2 + 8, (bx(14) - bx(9)) * zone, BH - 16, (BH - 16) / 2), C.mint);
      for (let h = 6; h <= 16; h++) fillP(g, rrectP(bx(h) - 2, BY + BH / 2 + 6, 4, h % 2 ? 10 : 18, 2), C.mist);
    });
    D.screen((gg) => {
      gg.save(); gg.font = `700 36px ${FONT.num}`; gg.fillStyle = C.cream; gg.textAlign = 'center'; gg.textBaseline = 'alphabetic';
      let x0 = 1e9, x1 = -1e9, y0 = 0; const s = D.size(1);
      for (let h = 6; h <= 16; h += 2) { const p = D.at([bx(h), BY + BH / 2 + 62]); gg.font = `700 ${36 * Math.min(1.3, s)}px ${FONT.num}`; gg.fillText(String(h), p[0], p[1]); x0 = Math.min(x0, p[0] - 30); x1 = Math.max(x1, p[0] + 30); y0 = p[1]; }
      const q = D.at([bx(16) + 36, BY + BH / 2 + 62]); gg.font = `700 ${30 * Math.min(1.3, s)}px ${FONT.ko}`; gg.textAlign = 'left'; gg.fillText('시간', q[0], q[1]); x1 = Math.max(x1, q[0] + 80);
      gg.restore();
      const vx0 = Math.max(0, x0), vx1 = Math.min(1920, x1); if (vx1 > vx0) K.note('beat-ticks', '6 8 10 12 14 16 시간', [vx0, y0 - 44, vx1 - vx0, 50], false);
    });
  }
  // 3-9 (l38) 경기만은 약 9~14시간 박자의 물결을 키운다
  const durG1 = aG2 - aG1, uNine2 = Math.max(.8, wd('l38', '아홉에서') - aG1), zG1 = [[0, 1.2], [durG1, 1.1]];
  add(aG1, {
    bg: 'night', cam: { at: [[0, [760, 470]], [durG1, [990, 450]]], zoom: zG1 },
    draw(D, u, t) {
      beatBand(D, u, eo(seg(u, uNine2 - .3, uNine2 + .7)), eo(seg(u, uNine2, uNine2 + 1.2)));
      D.label([bx(11.5), BY - BH / 2 - HUMP], 1, 'GYEONGGI BAY', '키우는 박자', { t0: uNine2 - .3, dx: 70, dy: -70 });
    },
    lupe: { at: [[0, [1690, 250]]], size: 180, keys: { look: [[0, [-.9, .5]], [uNine2, [-.7, .3]]], zoom: [[0, 0], [.4, 0], [.8, .5]], wide: [[0, 0], [uNine2 + .4, .6]] } },
  });
  fact(S('l38'), E('l38'), '해양학 연구 2015');
  ev(aG1 + .6, 'servo'); ev(aG1 + uNine2 + .1, 'appear');

  // 3-10 (l39) 지금 박자(12시간 25분)와 새 박자(13시간 20분)가 그 안에 떨어진다 → 새 점에 링
  const durG2 = aH - aG2, H1 = 12 + 25 / 60, H2 = 13 + 20 / 60, uR = Math.min(durG2 - 1.3, wd('l39', '안에') - aG2);
  const zG2 = [[0, 1.45], [durG2, 1.55]], camG2 = cm([[0, [1180, 430]], [durG2, [1230, 440]]], zG2);
  const dropY = (u, t0) => { const k = seg(u, t0, t0 + .45); return k <= 0 ? null : lerp(BY - 520, BY, k * k) - (k >= 1 ? 26 * wob(u, t0 + .45, 14, 6) : 0); };
  add(aG2, {
    bg: 'night', cam: camG2.cam,
    draw(D, u, t) {
      beatBand(D, u, 1, 1);
      D.layer(1, () => {
        const y1 = dropY(u, .15), y2 = dropY(u, .9);
        if (y1 != null) shade(D.g, circleP(bx(H1), y1, 17), C.cream, C.creamD, -3, -3);
        if (y2 != null) { shade(D.g, circleP(bx(H2), y2, 19), C.sun, C.sunD, -3, -3); ringL(D.g, bx(H2), y2, 30, C.sun, 3); }
      });
      D.label([bx(H1), BY], 1, 'NOW', '지금 12시간 25분', { t0: .6, dx: -40, dy: -330, dot: false });
      D.label([bx(H2), BY], 1, 'NEW', '새 13시간 20분', { t0: 1.35, dx: 40, dy: -330, dot: false });
      D.ring([bx(H2), BY], 1, 42, { t0: uR });
    },
    lupe: { at: [[0, [300, 260]]], size: 190, keys: { look: [[0, [.9, .6]]], point: [[0, null], [1.6, camG2.scr([bx(H2), BY], 2)]], wide: [[0, .2], [1.2, .7]] } },
  });
  ev(aG2 + .6, 'tick'); ev(aG2 + 1.35, 'tick'); ev(aG2 + uR, 'lock');
  const ringG = camG2.scr([bx(H2), BY], durG2);

  // ── 3-11 (l40) 바닥 단면: 물살이 빨라질수록 바닥에 쓸리는 자국이 늘고, 물결이 낮아진다
  const durH = aI1 - aH, uFr = wd('l40', '마찰이') - aH, SURF = 260, BED = 800;
  const spd = (u) => 1 + 2.4 * eo(seg(u, .6, uFr + .6));
  const posH = (u) => { let p = 0; const n = 60, h = Math.max(0, u) / n; for (let i = 0; i < n; i++) p += spd((i + .5) * h) * h; return p; };   // 물살이 간 거리(속도의 적분)
  const SCOUR = (() => { const R = rng(512), a = []; for (let i = 0; i < 60; i++) a.push([R() * 3600 - 800, R(), 24 + R() * 40]); return a; })();
  const zH = [[0, 1.05], [durH, 1.08]];
  add(aH, {
    bg: 'day', light: true, cam: { at: [[0, [860, 520]], [durH, [1080, 530]]], zoom: zH }, fov: fovK(3000, zH),
    draw(D, u, t) {
      const g = D.g, amp = lerp(30, 7, eo(seg(u, .8, uFr + 1.2))), p = posH(u), sc = eo(seg(u, 1.0, uFr + .8));
      D.layer(.2, () => { fillP(g, rrectP(-3000, -3000, 9000, 6000, 0), C.day3); fillP(g, rrectP(-3000, -3000, 9000, 3200, 0), C.day2); });
      D.layer(.3, () => G.skyClouds(g, 45, 5, { drift: t * 10, y0: -60, h: 90 }));
      D.layer(1, () => {
        const pts = [[-1000, 1400]]; for (let x = -1000; x <= 3200; x += 20) pts.push([x, SURF + amp * Math.sin(x / 110 - t * 2.2)]); pts.push([3200, 1400]);
        fillP(g, polyP(pts), C.blue); fillP(g, rrectP(-1000, 600, 4200, 900, 0), C.blueD);
        const surf = []; for (let x = -1000; x <= 3200; x += 20) surf.push([x, SURF + amp * Math.sin(x / 110 - t * 2.2)]); line(g, surf, C.cream, 6);
        for (const [x, y, w] of [[0, 420, 150], [500, 560, 120], [1000, 470, 170], [1500, 640, 130], [2000, 430, 160], [2500, 590, 140], [300, 700, 110], [1800, 720, 120]]) { const xx = ((x + p * 260) % 3600) - 800; arrow(g, xx, y, xx + w * (.7 + .25 * spd(u)), y, 16, C.cream, C.creamD); }
        const bed = [[-1000, 1400], [-1000, BED]]; for (let x = -1000; x <= 3200; x += 80) bed.push([x, BED + 10 * Math.sin(x / 170)]); bed.push([3200, 1400]);
        shade(g, polyP(bed), C.sand, C.sandD, 0, -12);
        SCOUR.forEach(([x, r, w], i) => { if (r < .12 + .88 * sc) { const xx = x + ((p * 40 * (1 + r)) % 200), yb = BED + 10 * Math.sin(xx / 170); fillP(g, rrectP(xx, yb + 14 + (i % 4) * 16, w * 1.6, 10, 5), C.sandD); if (i % 2 === 0 && sc > .25) { const lift = ((t * 1.3 + r) % 1); fillP(g, ellipseP(xx + w * 1.6 + 20 + lift * 60, yb - 14 - lift * 50, 16 * (1 - lift * .5), 10 * (1 - lift * .5), 0), C.sand); } } });
      });
      D.label([1080, BED + 4], 1, 'FRICTION', '마찰', { t0: uFr - .25, dx: 80, dy: -140 });
    },
  }, { type: 'ring', at: ringG, d: 1.2 });
  ev(aH + .8, 'wind', { d: 1 }); ev(aH + uFr, 'click');

  // ── 물기둥 셋(3-12·3-13): 1m = 9px. 지금 9m · 이 영상 30m · 단순 곱셈 70m
  const MPX = 9, GR = 760, CW = 170, CX = { now: 440, mid: 760, max: 1080 }, HM = { now: 9 * MPX, mid: 30 * MPX, max: 70 * MPX };
  function columns(D, u, t, o) {
    const g = D.g; D.stars(88, 120);
    D.layer(1, () => {
      fillP(g, rrectP(-2000, GR, 6000, 1200, 0), '#283070'); fillP(g, rrectP(-2000, GR - 6, 6000, 12, 4), C.n3);
      bigApt(g, 250, GR, 80, 5, 3 * MPX);
      // 단순 곱셈 70m: 점선 테두리만(상한)
      if (o.maxK > 0) { const h = HM.max * eo(o.maxK); line(g, [[CX.max, GR], [CX.max, GR - h], [CX.max + CW, GR - h], [CX.max + CW, GR]], C.mist, 4, [10, 12]); }
      // 지금 9m: 물색 기둥
      if (o.nowK > 0) { const h = HM.now * eo(o.nowK); shade(g, rrectP(CX.now, GR - h, CW, h, 6), C.blue, C.blueD, 0, -8); fillP(g, rrectP(CX.now, GR - h - 3, CW, 7, 3), C.cream); }
      // 이 영상 30m: 해 노랑 기둥(먼저 점선 '?')
      if (o.midQ > 0 && o.midK < 1) line(g, [[CX.mid, GR], [CX.mid, GR - HM.mid], [CX.mid + CW, GR - HM.mid], [CX.mid + CW, GR]], C.mist, 4, [6, 10]);
      if (o.midK > 0) { const h = HM.mid * eo(o.midK); shade(g, rrectP(CX.mid, GR - h, CW, h, 6), C.sun, C.sunD, 0, -8); }
    });
    D.screen((gg) => {
      const put = (id, s, wx, wy, size, font, k) => { if (k <= 0) return; const p = D.at([wx, wy]); if (p[1] < 30 || p[1] > 1060) return; K.note(id, s, text(gg, s, p[0], p[1], size, font), k < 1); };
      put('c-max', '70m', CX.max + CW / 2, GR - HM.max - 22, 50, FONT.num, o.maxT ?? 0);
      put('c-now', '9m', CX.now + CW / 2, GR - HM.now - 22, 50, FONT.num, o.nowT ?? 0);
      if (o.midK >= 1) put('c-mid', '30m', CX.mid + CW / 2, GR - HM.mid - 22, 56, FONT.num, 1); else put('c-q', '?', CX.mid + CW / 2, GR - HM.mid / 2 + 20, 64, FONT.num, o.midQ ?? 0);
      if (o.names) { put('n-now', '지금', CX.now + CW / 2, GR + 52, 34, FONT.ko, o.names); put('n-mid', '이 영상', CX.mid + CW / 2, GR + 52, 34, FONT.ko, o.names); if (o.names3) put('n-max', '단순 곱셈', CX.max + CW / 2, GR + 52, 34, FONT.ko, o.names); }
    });
  }
  // 3-12 (l41) 정확한 계산은 없다: 지금 9m 과 단순 곱셈 70m 사이, 가운데를 고른다
  const durI1 = aI2 - aI1, uMid = Math.min(durI1 - 1.2, wd('l41', '가운데를') - aI1), zI1 = [[0, .97], [durI1, 1.02]];
  const camI1 = cm([[0, [860, 470]], [durI1, [860, 455]]], zI1);
  add(aI1, {
    bg: 'night', cam: camI1.cam, fov: fovK(1920 / MPX, zI1),
    draw(D, u, t) { columns(D, u, t, { nowK: seg(u, .2, .8), nowT: seg(u, .6, .9), maxK: seg(u, .7, 1.6), maxT: seg(u, 1.4, 1.7), midQ: seg(u, 2.0, 2.3), midK: seg(u, uMid, uMid + .8), names: seg(u, .5, .8), names3: true }); },
    lupe: { at: [[0, [1650, 330]]], size: 200, keys: { look: [[0, [-.9, .4]], [1.0, [-.6, -.4]], [uMid, [-.9, .1]]], wide: [[0, .2], [1.4, .8], [2.4, .2]], tilt: [[0, 0], [2.2, 8], [uMid, 0]] } },
  }, { type: 'out', at: camI1.scr([CX.now + CW / 2, GR - HM.now], 0), d: 1.1 });
  ev(aI1 + .3, 'tick'); ev(aI1 + 1.0, 'tick'); ev(aI1 + uMid, 'whoosh', { d: .8 });

  // 3-13 (l42) 13시간마다 약 30m 오르내린다고 가정: 30m 기둥으로 밀고 링
  const durI2 = aJ - aI2, u30 = wd('l42', '삼십') - aI2, lockI = durI2 - 1.3, zI2 = [[0, 1.3], [durI2, 1.42]];
  const camI2 = cm([[0, [760, 560]], [durI2, [790, 575]]], zI2), TOP30 = [CX.mid + CW / 2, GR - HM.mid];
  add(aI2, {
    bg: 'night', cam: camI2.cam, fov: fovK(1920 / MPX, zI2),
    draw(D, u, t) {
      columns(D, u, t, { nowK: 1, nowT: 1, maxK: 1, maxT: 0, midQ: 0, midK: 1, names: 1, names3: false });
      D.layer(1, () => { if (u > u30) { const k = seg(u, u30, u30 + .5); fillP(D.g, rrectP(CX.mid - 10, GR - HM.mid - 6 - 10 * wob(u, u30, 10, 4), CW + 20, 10 * eo(k) + .1, 5), C.cream); } });
      D.ring(TOP30, 1, 44, { t0: lockI });
    },
    lupe: { at: [[0, [300, 330]]], size: 200, keys: { look: [[0, [.9, .3]]], point: [[0, null], [u30 - .2, camI2.scr(TOP30, u30)]], smile: [[0, 0], [u30, .3]] } },
  });
  ev(aI2 + u30, 'hit', { kind: 'glock' }); ev(aI2 + lockI, 'lock');
  K.overlay((g, t) => {
    const a = K.env(t, S('l42') - .1, aJ - .1, .35, .3); if (a <= 0) return;
    const txt = '이 우주의 가정'; g.save(); g.font = `800 32px ${FONT.ko}`; const w = g.measureText(txt).width + 64, x = 960 - w / 2, y = 52;
    g.beginPath(); g.rect(x - 4, y - 4, (w + 8) * eo(a * 1.3), 60); g.clip(); fillP(g, rrectP(x, y, w, 52, 26), C.lilac);
    g.fillStyle = C.night; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 960, y + 28); g.restore();
    K.note('assume', txt, [x, y, w, 52], a < 1);
  });
  const ringI = camI2.scr(TOP30, durI2);

  // ── 3-14 (l43) 갯벌 옆 마을: 물이 들 때마다 지민이네가 짐을 들고 언덕으로(노을)
  const durJ = aK - aJ, gyJ = (x) => 860 - .2 * x, wlJ = track([[0, 930], [durJ, 800]]);
  const famX = track([[0, 360], [durJ, 860]]), zJ = [[0, 1.08], [durJ, 1.0]];
  const camJ = cm([[0, [600, 560]], [durJ, [980, 470]]], zJ);
  const HOUSES = [[-560, 120, 92, C.cream, C.coral], [-380, 140, 100, C.creamD, C.lilacD], [-180, 110, 86, C.cream, C.coralD], [1240, 130, 96, C.cream, C.lilac], [1460, 120, 90, C.creamD, C.coral]];
  add(aJ, {
    bg: 'dusk', light: true, cam: camJ.cam, fov: fovK(20, zJ),
    draw(D, u, t) {
      const g = D.g, wl = wlJ(u) + 3 * Math.sin(t * 1.8), fx = famX(u);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 640 }));
      D.layer(.45, () => { fillP(g, rrectP(-3000, 640, 8000, 900, 0), C.blue); for (let i = 0; i < 9; i++) fillP(g, rrectP(-1200 + i * 420 + ((t * 18) % 420), 670 + (i % 3) * 40, 120, 6, 3), C.day3); });
      D.layer(1, () => {
        shade(g, polyP([[-3000, gyJ(-3000)], [3600, gyJ(3600)], [3600, 2600], [-3000, 2600]]), '#6BC79E', '#55B28A', 0, -12);
        for (const [x, w, h, c, r] of HOUSES) house(g, x, gyJ(x + w / 2) + 10, w, h, c, r);
        G.tree(g, 1050, gyJ(1050) + 6, 190); G.tree(g, 1700, gyJ(1700) + 6, 230);
        const sx = (860 - wl) / .2; fillP(g, rrectP(-3000, wl, sx + 3000, 2000, 0), C.blue); fillP(g, rrectP(-3000, wl - 4, sx + 3000, 8, 4), C.cream);
        for (let i = 0; i < 6; i++) { const xx = -2400 + i * 360 + ((t * 30) % 360); if (xx < sx - 80) fillP(g, rrectP(xx, wl + 30 + (i % 2) * 50, 90, 6, 3), C.day3); }
        // 가족: 아빠(민트, 상자) · 엄마(산호, 가방) · 지민(아이)
        const fam = [[fx + 130, 163, C.mint, C.ink, false, 0], [fx, 155, C.coral, C.lilacD, true, .35], [fx - 120, 110, C.mint, C.coralD, false, .7]];
        fam.forEach(([x, h, top, low, long, ph], i) => {
          const child = i === 2, r = G.person(g, x, gyJ(x) + 4, h, 'walk', { body: child ? 'child' : 'adult', top, low, long, hair: long ? '#3A2E5E' : undefined, phase: t * 1.6 + ph, mood: 'worry', arms: child ? undefined : [.5, .62] });
          if (!child) shade(g, rrectP(r.hand[0] - 22, r.hand[1] - 30, 48, 40, 6), i ? C.lilac : C.sand, i ? C.lilacD : C.sandD, -4, 0);
          if (child) D.label([x, gyJ(x) - h - 6], 1, 'JIMIN', '지민이네', { t0: wd('l43', '지민이네') - aJ - .2, dx: -60, dy: -110, light: true });
        });
      });
    },
    lupe: { at: [[0, [300, 250]]], size: 190, keys: { look: [[0, [.4, .9]], [2, [.9, .5]]], tilt: [[0, 0], [1.5, -8]], wide: [[0, .3]] } },
  }, { type: 'ring', at: ringI, d: 1.2 });
  ev(aJ + .4, 'wave'); [1.2, 2.0, 2.8, 3.6, 4.4].forEach((x) => ev(aJ + x, 'tick'));

  // ── 3-15 (l44) 썰물: 바다가 수평선 쪽으로 물러나고 넓은 갯벌이 드러난다
  const durK = aL - aK, HZ = 430, shoreK = track([[0, 760], [durK - .6, 444]]), lockK = durK - 1.4, HARB = [330, 452];
  const zK = [[0, 1.3], [durK, .85]], camK = cm([[0, [900, 560]], [durK, [1050, 470]]], zK);
  const RIP = (() => { const R = rng(733), a = []; for (let i = 0; i < 120; i++) a.push([R() * 5000 - 1600, HZ + 6 + Math.pow(R(), 1.6) * 900, R()]); return a; })();
  add(aK, {
    bg: 'day', light: true, cam: camK.cam, fov: fovK(3000 * 1.3, zK),
    draw(D, u, t) {
      const g = D.g, sh = shoreK(u);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 600 }));
      D.layer(.35, () => G.skyClouds(g, 52, 8, { drift: t * 10, y0: 60, h: 260 }));
      D.layer(1, () => {
        fillP(g, rrectP(-3000, HZ, 9000, 2400, 0), C.sand);
        // 먼 항구(왼쪽 수평선 위): 부두와 크레인 실루엣
        fillP(g, rrectP(160, HZ - 16, 360, 26, 3), C.rockD); line(g, [[260, HZ - 16], [260, HZ - 92], [370, HZ - 92]], C.coralD, 7); line(g, [[430, HZ - 16], [430, HZ - 74], [520, HZ - 74]], C.coralD, 6);
        for (const [x, y, r] of RIP) { const pz = (y - HZ) / 420; if (y > sh + 4) fillP(g, ellipseP(x, y, (16 + r * 30) * pz, (2.5 + r * 2) * pz, 0), C.sandD); }
        for (const [x0, w0] of [[-400, 28], [700, 22], [1900, 34]]) { const pts = []; for (let y = 1500; y >= sh; y -= 30) { const pz = (y - HZ) / 420; pts.push([x0 + (1300 - x0) * (1 - pz / 2.6) * .4 + 40 * Math.sin(y / 70), y, w0 * pz]); } for (let i = 1; i < pts.length; i++) line(g, [[pts[i - 1][0], pts[i - 1][1]], [pts[i][0], pts[i][1]]], C.blueD, Math.max(2, pts[i][2])); }
        fillP(g, rrectP(-3000, HZ, 9000, sh - HZ, 0), C.blue); fillP(g, rrectP(-3000, sh - 3, 9000, 6, 3), C.cream);
        for (let i = 0; i < 8; i++) { const yy = HZ + (sh - HZ) * (.2 + i * .1); if (yy < sh - 8) fillP(g, rrectP(-1200 + i * 610 + ((t * 20) % 300), yy, 90, 4, 2), C.day3); }
      });
      D.label([1500, sh], 1, null, '물러난 바다', { t0: 1.2, dx: 70, dy: -120 });
      D.sight(D.lupeLens(), D.at(HARB), lockK - .8, { dur: .7 });
      D.ring(HARB, 1, 40, { t0: lockK });
    },
    lupe: { at: [[0, [1000, 250]]], size: 170, keys: { look: [[0, [.6, .7]], [1.5, [.9, .4]], [lockK - 1, [-.9, .5]]], wide: [[0, .2], [1.4, .7]], zoom: [[0, 0], [lockK - 1.2, 0], [lockK - .8, .6]] } },
  }, { type: 'out', at: camK.scr([700, 600], 0), d: 1.1 });
  ev(aK + .5, 'wind', { d: 2 }); ev(aK + lockK - 1.2, 'servo'); ev(aK + lockK - .8, 'sight', { n: 12, dur: .7 }); ev(aK + lockK, 'lock');
  const ringK = camK.scr(HARB, durK);

  // ── 3-16 (l45) 멈춘 항구: 배 셋이 갯벌 위에 기울어 앉고, 부두 크레인이 멈췄다
  const durL = aEnd - aL, HZL = 520, zL = [[0, 1.0], [durL, 1.05]];
  const PUD = (() => { const R = rng(91), a = []; for (let i = 0; i < 16; i++) a.push([R() * 2600 - 300, 640 + R() * 440, 40 + R() * 90]); return a; })();
  add(aL, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [durL, [1000, 575]]], zoom: zL }, fov: fovK(300, zL),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 640 }));
      D.layer(.35, () => G.skyClouds(g, 61, 6, { drift: t * 8, y0: 50, h: 200 }));
      D.layer(1, () => {
        fillP(g, rrectP(-1000, HZL, 4000, 1600, 0), C.sand); fillP(g, rrectP(-1000, HZL, 4000, 16, 0), C.blue);
        for (const [x, y, w] of PUD) fillP(g, ellipseP(x, y, w, w * .12, 0), C.day3);
        // 부두(왼쪽) + 멈춘 크레인
        shade(g, rrectP(-600, 600, 1000, 1000, 0), C.rock, C.rockD, -14, 0); fillP(g, rrectP(-600, 592, 1000, 14, 4), C.rockD);
        for (const x of [-60, 120, 300]) fillP(g, rrectP(x, 576, 26, 20, 8), C.ink);
        line(g, [[60, 600], [100, 250]], C.coralD, 16); line(g, [[240, 600], [200, 250]], C.coralD, 16); shade(g, rrectP(40, 230, 260, 40, 8), C.coral, C.coralD, 0, -8);
        shade(g, rrectP(150, 238, 640, 22, 6), C.coral, C.coralD, 0, -6); line(g, [[690, 260], [690, 470]], C.ink, 3); fillP(g, rrectP(672, 470, 36, 26, 4), C.ink);
        ship(g, 780, 742, 360, -.13, C.coral, C.coralD);
        ship(g, 1230, 690, 290, .11, C.blue, C.blueD);
        ship(g, 1640, 820, 440, -.08, C.mint, C.mintD);
        for (const [x, y, w] of [[780, 745, 230], [1230, 692, 190], [1640, 823, 300]]) fillP(g, ellipseP(x, y + 4, w, 16, 0), C.sandD);
      });
      D.label([300, 248], 1, null, '멈춘 항구', { t0: .35, dx: 90, dy: -110 });
    },
    lupe: { at: [[0, [1660, 320]]], size: 180, keys: { look: [[0, [-.8, .5]]], tilt: [[0, 0], [1.4, 10]], wide: [[0, .1]] } },
  }, { type: 'ring', at: ringK, d: 1.2 });
  ev(aL + .3, 'rumble', { d: .8 });
}
