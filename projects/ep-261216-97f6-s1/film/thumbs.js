// #0005 「떠오르는 서울」 썸네일 시안 셋(?thumb=1..3). 규칙: studio/auto/thumbnail-guide.md, 글자 도구: kit/thumbkit.js (TK).
// 1 = A 얼굴+물건(창밖 여객기와 놀란 루페, 1막) · 2 = C 큰 사물(에베레스트 높이를 넘는 서울, 1·5막의 높이 비교) · 3 = B 반반 비교(땅의 냄비 / 5km 의 설익은 면, 4막)
// 주의: fonts/BlackHanSans-Regular.ttf 는 일부 글자만 든 부분집합이다. 글자를 바꾸면 tools.mjs glyphs 로 빠진 글자가 없는지 본다(빠지면 다른 글꼴로 섞여 나온다).
import { TK } from '../kit/thumbkit.js';
import { C, rrectP, ellipseP, circleP, fillP, shade } from '../kit/flat.js';
import * as X from '../kit/sky-seoul.js';
import * as N from '../kit/ramen.js';
import { lupe } from '../kit/lupe.js';
const TAG = '관측루페 #0005';
const rect = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
// 거실 창을 가까이에서: 유리 [x, y, w, h] 와 크림색 창틀, 창턱
function bigWindow(g, [x, y, w, h], inside) {
  rect(g, 0, 0, 1920, 1080, '#5F69B2');
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); inside(); g.restore();
  rect(g, x - 26, y - 26, w + 52, 26, C.creamD); rect(g, x - 26, y, 26, h, C.creamD); rect(g, x + w, y, 26, h, C.creamD);
  shade(g, rrectP(x - 60, y + h, w + 120, 40, 8), C.creamD, '#BFAE9E', 0, 14);
}
// 놀란 큰 눈(지우 얼굴 위에 덧그린다)
const eye = (g, x, y) => { fillP(g, ellipseP(x, y, 37, 47), C.cream); fillP(g, circleP(x - 8, y + 2, 19), C.ink); fillP(g, circleP(x - 15, y - 6, 6), C.cream); };
export const THUMBS = [
  // A 얼굴+물건: 우리 집 창을 꽉 채운 여객기, 놀란 루페
  (F) => F.renderSpec({ bg: 'night', draw(D) {
    const g = D.g, W = [40, 30, 1840, 800]; bigWindow(g, W, () => { X.out9(g, W, 2, 0); X.frost(g, ...W, .42, 2); X.plane(g, 560, 400, 1010, { rot: -.03 }); });
  } }, 0, (g) => {
    TK.punch(g, 960, 460, 820, .36);
    lupe(g, 1545, 570, 840, { wide: 1, look: [-.9, -.25], armL: 1.1, armR: 2.5, tilt: 4 });
    TK.tag(g, TAG); TK.badge(g, '9일 뒤', 900, 130, { size: 120 });
    TK.title(g, ['우리 집이', '하늘 위라고?'], { hot: { 1: '하늘 위' }, y: 1010, size: 215 });
  }),
  // C 큰 사물: 통째로 뜬 서울이 에베레스트 높이 위로
  (F) => F.renderSpec({ bg: 'night', draw(D) {
    const g = D.g; rect(g, 0, 0, 1920, 1080, C.n3); rect(g, 0, 430, 1920, 650, '#3C4897'); rect(g, 0, 640, 1920, 440, '#5466BC');
    X.mountain(g, 1400, 1180, 560, 1250, { kind: 'everest' }); X.cloudSea(g, -100, 2020, 880, { r: 70, t: 2, seed: 5 });
    X.slab(g, 1070, 330, 1220);
  } }, 0, (g) => {
    TK.punch(g, 1090, 400, 820, .42);
    TK.arrow(g, 1815, 700, 1815, 200, { w: 60 });
    TK.tag(g, TAG); TK.badge(g, '-43도', 270, 500, { size: 120 });
    TK.title(g, ['서울 높이가', '9,000m?'], { hot: { 1: '9,000m' }, y: 1010, size: 220 });
  }),
  // B 반반 비교: 땅의 잘 끓은 라면 / 5일째 서울의 꼿꼿한 면과 놀란 지우
  (F) => F.renderSpec({ bg: 'night', draw() {} }, 0, (g) => {
    const hand = [1500, 640];
    TK.split(g, (h) => {
      rect(h, 0, 0, 960, 1080, '#F2C9A2'); rect(h, 0, 590, 960, 490, C.sandD); rect(h, 0, 590, 960, 26, C.sand);
      X.pot(h, 450, 650, 620, { state: 'boil', t: 2.3 });
    }, (h) => {
      rect(h, 960, 0, 960, 1080, '#37499F'); X.cloudSea(h, 900, 2000, 600, { r: 60, t: 1, seed: 3 });
      N.fam(h, 'jiwoo', 1650, 1640, 1640, 'stand', { flip: true, mood: 'wow', arms: [.1, hand], noHand: true });
      eye(h, 1595, 378); eye(h, 1506, 378);
      X.chop(h, 1345, 535, 480, .6, C.mint, C.mintD); N.brick(h, 1190, 430, 370, -.06);
      shade(h, ellipseP(hand[0] + 6, hand[1] + 2, 58, 48, .6), C.skin, C.skinD, 6, 8);
    });
    TK.tag(g, TAG); TK.badge(g, '100도', 770, 170, { size: 110, bg: '#2F6FD0' }); TK.badge(g, '83도', 1170, 190, { size: 135 });
    TK.title(g, ['5일째 서울', '라면이 그대로?'], { hot: { 1: '그대로' }, x: 960, align: 'center', y: 1010, size: 195 });
  }),
];
export function thumb(n, F) { (THUMBS[n - 1] || THUMBS[0])(F); }
