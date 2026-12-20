// 썸네일 시안 셋(?thumb=1..3). 규칙: studio/auto/thumbnail-guide.md, 글자 도구: kit/thumbkit.js (TK).
// #0006 「만약 둠스데이처럼 지구가 하나 더 다가온다면?」: 세 시안 모두 서울 밤하늘에 크게 뜬 새 지구(핵심 그림)를 보여 준다.
// 1 C 큰 사물(6막 숏1: 서울 위를 채운 새 지구) · 2 B 반반(0초 엄지손톱 지구 / 3일 10시간 뒤 하늘을 덮은 지구와 금 간 땅) · 3 D 군중(1막 숏6: 다리 위 멈춘 차, 하늘을 가리키는 사람들, 놀란 루페)
// 주의: fonts/BlackHanSans-Regular.ttf 는 일부 글자만 든 축소판이다. 없는 글자(또·떴·두·부딪·전·충돌·땅·먼저·깨·버틸·며칠 등)는 다른 글꼴로 섞여 나오므로
//       썸네일 글자·딱지는 들어 있는 글자로만 쓴다(2026-12-20 시험 판으로 확인).
import { TK } from '../kit/thumbkit.js';
import { C, rrectP, circleP, fillP, halo, line } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import { lupe } from '../kit/lupe.js';

// 하늘의 새 지구(두 겹 링 + 보름처럼 밝은 지구), 영상의 skyEarth 와 같은 꼴
const skyEarth = (g, x, y, r) => { halo(g, x, y, r * 1.14, r * 1.3, C.n3, '#2A3170'); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: 0 }); };
// 서울 스카이라인을 s 배로 줄여 base 높이에
const city = (g, base, s, o = {}) => { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); };
// 옆에서 본 자동차(1막과 같은 꼴, 브레이크 등 켜짐)
function car(g, x, y, w, col) {
  const h = w * .3;
  fillP(g, rrectP(x - w / 2, y - h * .98, w, h * .62, h * .2), col);
  fillP(g, rrectP(x - w * .3, y - h * 1.38, w * .52, h * .5, h * .2), col);
  fillP(g, rrectP(x - w * .25, y - h * 1.3, w * .2, h * .36, h * .08), C.n2);
  fillP(g, rrectP(x - w * .01, y - h * 1.3, w * .19, h * .36, h * .08), C.n2);
  for (const k of [-.3, .3]) { fillP(g, circleP(x + k * w, y - h * .3, h * .3), C.ink); fillP(g, circleP(x + k * w, y - h * .3, h * .12), C.rock); }
  fillP(g, rrectP(x - w / 2, y - h * .86, w * .045, h * .16, 3), C.red);
}
// 금 간 땅(6막 흔들리는 거리의 금처럼, 단색 선)
const cracks = (g, pts, w = 10) => pts.forEach((p) => line(g, p, C.night, w));

export const THUMBS = [
  // 1) C 큰 사물: 서울 위를 채운 새 지구 + 빨간 화살표 + 숫자 딱지
  (F) => F.renderSpec({ bg: C.n2, draw(D) { D.stars(87, 160); D.layer(1, () => { skyEarth(D.g, 1300, 420, 400); city(D.g, 1080, .9, { lights: .6 }); }); } }, 0, (g) => {
    TK.punch(g, 1300, 420, 470, .5);
    TK.badge(g, '3일 10시간', 470, 380, { size: 100 });
    TK.arrow(g, 700, 430, 880, 450);
    TK.tag(g, '관측루페 #0006');
    TK.title(g, ['서울 하늘에', '지구가 둘?'], { hot: { 1: '둘?' }, y: 1010, size: 180 });
  }),
  // 2) B 반반 비교: 0초(엄지손톱만 한 새 지구) / 3일 10시간 뒤(하늘을 덮은 지구, 금 간 땅)
  (F) => F.renderSpec({ bg: C.n2, draw(D) { D.stars(3, 200); } }, 0, (g) => {
    TK.split(g, (h) => { skyEarth(h, 560, 330, 34); city(h, 720, .62); fillP(h, rrectP(0, 740, 960, 340, 0), C.n3); },
      (h) => { skyEarth(h, 1450, 300, 400); city(h, 720, .62, { lights: .3 });
        fillP(h, rrectP(960, 740, 960, 340, 0), C.n3); fillP(h, rrectP(960, 740, 960, 8, 0), C.creamD);
        cracks(h, [[[1000, 748], [1060, 790], [1040, 840], [1120, 900]], [[1640, 748], [1700, 820], [1670, 900], [1760, 980], [1730, 1080]], [[1810, 748], [1780, 810], [1850, 870], [1920, 900]], [[1700, 820], [1780, 850]]], 12); });
    TK.tag(g, '관측루페 #0006');
    TK.badge(g, '0초', 560, 190, { size: 90, bg: '#2F6FD0' });
    TK.badge(g, '3일 10시간 뒤', 1450, 640, { size: 90 });
    TK.title(g, ['지구가 다가와', '서울에 금이 간다'], { hot: { 1: '금이' }, x: 900, align: 'center', y: 1035, size: 150 });
  }),
  // 3) D 군중 반응: 다리 위 멈춘 차, 하늘을 가리키는 사람 셋, 놀란 루페, 그 위로 크게 뜬 새 지구
  (F) => F.renderSpec({ bg: 'night', draw(D) { D.stars(6, 180); D.layer(1, () => {
    const g = D.g;
    skyEarth(g, 1060, 290, 250);
    city(g, 560, .5);
    fillP(g, rrectP(0, 560, 1920, 120, 0), '#20275E');
    fillP(g, rrectP(0, 600, 1920, 10, 3), C.mist); for (let x = 0; x < 1920; x += 60) fillP(g, rrectP(x, 608, 8, 70, 2), C.n3);
    fillP(g, rrectP(0, 676, 1920, 200, 0), '#2A3274');
    car(g, 300, 830, 460, C.coral); car(g, 860, 830, 460, C.mint); car(g, 1420, 830, 460, C.creamD);
    fillP(g, rrectP(0, 868, 1920, 220, 0), C.n3); fillP(g, rrectP(0, 868, 1920, 8, 0), C.creamD);
    [[1130, C.coral], [1330, C.lilac], [1530, C.mint]].forEach(([x, top], i) => G.person(g, x, 1060, 300, 'point', { top, low: C.ink, long: i === 1, mood: 'wow', flip: true }));
  }); } }, 0, (g) => {
    lupe(g, 1700, 540, 300, { wide: 1, look: [-.9, -.6], armL: 2.6, armR: 2.6 });
    TK.badge(g, '남은 시간 3일', 1560, 120, { size: 80 });
    TK.tag(g, '관측루페 #0006');
    TK.title(g, ['한강 위에', '다른 지구가?'], { hot: { 1: '다른' }, y: 1010, size: 165 });
  }),
];
export function thumb(n, F) { (THUMBS[n - 1] || THUMBS[0])(F); }
