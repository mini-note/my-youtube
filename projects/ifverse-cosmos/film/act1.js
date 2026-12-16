// 본보기 막(기반 확인용, 44초). 자동 제작은 이 파일을 새 이야기로 바꾼다. 숏 꼴은 film/film.js 맨 위, 글자는 film/core.js, 설명은 KIT.md.
// 쓰는 법을 한 번씩 다 보여 준다: 시차 층, 이름표, 다음 목적지 링, 시선 점선, 줄자, 구름·링 넘김, 막 카드, 계기판, 오해 깨기, 실제 과학 딱지.
import { C, circleP, fillP, sparkle } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
export function build(add, K, F) {
  const { S, E, wd, ev, chapter, ident, clock, fact, myth, big, title, seg, eo, spr, roll } = K;
  F.setStops([1.8, 4e2, 1.274e7, 7.7e8, 3e12]);
  // 1) 밤의 서울: 달이 사라진다 (훅). 카메라는 천천히 민다
  const a = S('l1') - .6, gone = wd('l1', '사라집니다');
  add(a, {
    bg: 'night', cam: { at: [[0, [960, 520]], [7, [960, 500]]], zoom: [[0, 1], [7, 1.06]] }, fov: 2.2e4,
    draw(D, u, t) {
      D.stars(7, 170);
      D.layer(.3, () => { const k = 1 - spr(t, gone, 14, 7) * 1.0, r = 70 * Math.max(0, k); if (r > .5) B.moon(D.g, 1350, 230, r, { phase: .2 }); if (t > gone && t < gone + .6) { sparkle(D.g, 1350, 230, 40 * (1 - seg(t, gone, gone + .6)), C.cream); } });
      D.layer(.6, () => G.seoul(D.g, { night: true }));
      if (t > gone - .2) D.ring(D.at([1350, 230], .3), 0, 80, { t0: gone - a + .25, tag: 'MOON', text: '달이 있던 자리' });
    },
  });
  ev(gone, 'vanish');
  // 2) 올려다보는 사람과 루페
  const b = S('l2') - .3;
  add(b, {
    bg: 'night', cam: { at: [[0, [820, 640]], [3.6, [860, 620]]], zoom: [[0, 1.5], [3.6, 1.6]] }, fov: 9e3,
    draw(D, u, t) { D.stars(7, 170); D.layer(.6, () => G.seoul(D.g, { night: true })); D.layer(1, () => { G.person(D.g, 760, 800, 190, 'up', { top: C.coral, mood: 'wow' }); G.person(D.g, 860, 800, 140, 'point', { body: 'child', top: C.mint, mood: 'wow', long: true }); }); },
    lupe: { at: [[0, [2100, 600]], [1.2, [1460, 610]]], size: 230, keys: { look: [[0, [-.8, -.6]]], wide: [[1, 0], [1.4, 1]] } },
  });
  // 관측루페 인트로(훅 바로 뒤)
  const c = E('l2') + .3; ident(c, { no: '#0000', verse: '지구와 우주' });
  // 3) 구름을 뚫고 우주로: 지구와 달을 실제 비율로(지구 반지름 26px → 달까지 60배)
  const d = c + 1.7, er = 26, ex = 190, mx = ex + er * 60.3;
  add(d, {
    bg: 'night', cam: { at: [[0, [960, 560]], [6, [960, 540]]], zoom: [[0, 1.08], [6, 1]] }, fov: 1920 / er * 6.371e6,
    draw(D, u, t) {
      D.stars(3, 160);
      D.layer(1, () => { B.earth(D.g, ex, 540, er, { lon: 127, lat: 25, sun: [1, -.2], phase: .5, clouds: false }); B.moon(D.g, mx, 540, er * .273, { sun: [1, -.2], phase: .5, craters: false }); });
      const A = D.at([ex + er + 6, 600]), Bp = D.at([mx - 8, 600]); D.screen((g) => { const b = SC.tape(g, A, Bp, seg(u, 2.2, 4.2), { text: '384,400 km', ticks: 30 }); if (b) K.note('tape', '384,400 km', b); });
      D.label([ex, 540], 1, 'EARTH', '지구', { t0: .5, dx: 40, dy: -110 }); D.label([mx, 540], 1, 'MOON', '달', { t0: 1.1, dx: -60, dy: -110 });
    },
  }, { type: 'cloud', d: 1.1 });
  fact(wd('l3', '달은') - .6, E('l3') + .6, 'NASA');
  // 막 카드(아래 장면 바꿈은 카드 뒤에 숨는다)
  const ch = E('l3') + .7; chapter(ch, ch + 4.5, '2막', '1초 뒤', '달이 없는 첫 밤'); clock(ch + 4.5, '1.3초 뒤');
  // 4) 마지막 달빛: 달이 있던 자리에서 지구로 빛 점선이 걸어온다(1.3초)
  const e = ch + .8;
  add(e, {
    bg: 'night', cam: { at: [[0, [980, 540]], [8, [940, 540]]], zoom: [[0, 1], [8, 1.04]] }, fov: 4.7e8 * .55,
    draw(D, u, t) {
      D.stars(5, 160);
      D.layer(1, () => { B.earth(D.g, 520, 560, 300, { lon: 127, lat: 25, sun: [1, -.2], phase: .55, lights: .7 }); D.g.save(); D.g.setLineDash([10, 14]); D.g.strokeStyle = C.mist; D.g.lineWidth = 3; D.g.beginPath(); D.g.arc(1620, 380, 60, 0, 7); D.g.stroke(); D.g.restore(); });
      D.sight(D.at([1560, 400]), D.at([820, 520]), wd('l4', '마지막') - e, { dur: 1.3, col: C.cream });
    },
    lupe: { at: [[0, [1560, 700]]], size: 200, keys: { look: [[0, [.3, -.6]], [3.5, [-.9, -.2]]], zoom: [[3.2, 0], [3.6, 1]] } },
  });
  // 5) 흔한 오해 → 실제: 밀물 볼록이 작아진다
  const f = S('l5') - .3, real = wd('l5', '실제로는');
  myth(S('l5') - .4, real + 3.0, '달이 없으면 바다가 쏟아진다?', real);
  fact(real - .4, E('l5') + 1.8, 'NOAA · 미국 해양대기청');
  add(f, {
    bg: 'night', cam: { at: [[0, [960, 540]]], zoom: [[0, 1]] }, fov: 4e7,
    draw(D, u, t) {
      D.stars(9, 150);
      const shrink = .35 + .65 * (1 - seg(t, real, real + 2.2)), r = 270;
      D.layer(1, () => { D.g.fillStyle = C.n3; D.g.beginPath(); D.g.ellipse(960, 610, r * (1 + .16 * shrink), r * (1 - .05 * shrink), 0, 0, 7); D.g.fill(); B.earth(D.g, 960, 610, r, { lon: 127, lat: 30, sun: [-1, -.3], phase: .45 }); });
      const kor = B.earthAt(...D.at([960, 610]), D.size(270), { lon: 127, lat: 30 }, 126.6, 37.4);
      if (t > E('l5') - .8) D.ring([kor[0], kor[1]], 0, 26, { t0: E('l5') - .8 - f, tag: 'INCHEON', text: '인천 앞바다' });
    },
  });
  // 6) 링으로 뛰어들어 인천 앞바다: 물 높이가 오르내리는 폭이 줄어든다
  // 링 자리(화면 좌표)는 앞 숏이 그린 자리와 같아야 한다(앞 숏 카메라가 세계=화면이라 earthAt 그대로)
  const pr = B.earthAt(960, 610, 270, { lon: 127, lat: 30 }, 126.6, 37.4);
  const h = S('l6') - .9;
  add(h, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [6, [960, 540]]], zoom: [[0, 1], [6, 1.05]] }, fov: 600,
    draw(D, u, t) {
      D.layer(.2, () => { G.sky(D.g, 'day', { horizon: 620 }); G.skyClouds(D.g, 3, 5, { drift: t * 14 }); });
      const amp = 1 - .68 * seg(t, wd('l6', '삼분의'), wd('l6', '삼분의') + 1.6), lv = .5 + .5 * amp * Math.sin(t * 1.6);
      D.layer(1, () => G.coast(D.g, lv));
    },
  }, { type: 'ring', at: [pr[0], pr[1]], d: 1.2 });
  big(wd('l6', '삼분의'), E('l6') + .8, '1/3', '남짓', { x: 700, y: 330, tag: '물 높이 차이' });
  clock(h + 1, '12시간 뒤');
  title(E('l6') + .8, E('l6') + 8.4 + .2, '달이 사라진다면?', '관측루페 #0000');
}
