// 썸네일 시안 셋(?thumb=1..3). 규칙: studio/auto/thumbnail-guide.md, 글자 도구: kit/thumbkit.js (TK).
// thumb(n, F): F.renderSpec(숏, u, draw) 로 장면을 그리고 draw(g) 에서 글자를 올린다. 편마다 새로 쓴다(아래는 본보기 '달이 사라진다면?').
// 큰 얼굴 자리는 루페(놀란 렌즈 눈)가 맡는다: lupe(g, x, y, 크기, { wide: 1, look: [...] }).
import { TK } from '../kit/thumbkit.js';
import { C } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import { lupe } from '../kit/lupe.js';
const empty = (g, x, y, r) => { g.save(); g.setLineDash([16, 18]); g.strokeStyle = C.cream; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); };
export const THUMBS = [
  (F) => F.renderSpec({ bg: 'night', draw(D) { D.stars(7, 220); D.layer(1, () => B.earth(D.g, 1240, 600, 470, { lon: 127, lat: 28, sun: [-1, -.3], phase: .5 })); } }, 0, (g) => {   // A 큰 지구 + 빈 달 자리 + 화살표
    empty(g, 360, 300, 120); TK.arrow(g, 520, 330, 980, 470); TK.tag(g, '관측루페 #0000'); TK.title(g, ['달이 사라지면', '바다는?'], { hot: { 1: '바다' }, y: 1010, size: 180 });
  }),
  (F) => F.renderSpec({ bg: 'night', draw(D) { D.stars(3, 200); D.layer(.6, () => G.seoul(D.g, { night: true, y: 820 })); } }, 0, (g) => {   // B 반반 비교: 달 있는 밤 / 달 없는 밤
    TK.split(g, (h) => { B.moon(h, 480, 260, 150, { phase: .1 }); }, (h) => { empty(h, 1440, 260, 150); });
    TK.badge(g, '지금', 300, 520, { bg: '#2F6FD0' }); TK.badge(g, '달 없는 밤', 1500, 520); TK.title(g, ['하룻밤 사이', '달이 사라졌다'], { hot: { 1: '사라졌다' }, x: 960, align: 'center', y: 1020, size: 160 });
  }),
  (F) => F.renderSpec({ bg: 'night', draw(D) { D.stars(9, 200); D.layer(1, () => B.earth(D.g, 600, 560, 380, { lon: 127, lat: 30, sun: [-1, -.3], phase: .5 })); } }, 0, (g) => {   // C 놀란 루페(큰 얼굴) + 숫자 딱지
    TK.punch(g, 1400, 520, 420, .5); lupe(g, 1420, 560, 760, { wide: 1, look: [-.6, -.2], armL: 2.6, armR: 2.6 }); TK.badge(g, '1/3', 520, 300, { size: 150 }); TK.tag(g, '관측루페 #0000'); TK.title(g, ['밀물이 사라진다?'], { hot: { 0: '사라진다' }, y: 1010, size: 170 });
  }),
];
export function thumb(n, F) { (THUMBS[n - 1] || THUMBS[0])(F); }
