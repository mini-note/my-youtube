// 썸네일 시안 셋(?thumb=1..3). 규칙: studio/auto/thumbnail-guide.md, 글자 도구: kit/thumbkit.js (TK).
// 이 편 「만약 지구 중력이 2배가 된다면?」: 영상의 숏(F.SHOTS)을 그 시각 그대로 다시 그리고(이름표·링·루페 없이) 글자를 올린다.
import { TK } from '../kit/thumbkit.js';
import * as K from './core.js';
import { lupe } from '../kit/lupe.js';

const TAG = '관측루페 #0003';
// 이 편 fonts/BlackHanSans-Regular.ttf 는 일부 글자만 담은 묶음(65 KB)이라 '중·력·배·꺾·℃' 같은 글자가 가는 기본 글꼴로 섞여 나온다.
// 그래서 썸네일 글자(TK.title·badge)만 이미 받아 둔 Pretendard ExtraBold 로 바꿔 그린다(TK 의 테두리·그림자·색은 그대로).
const WORDS = '중력 2배에 우리 집은? 금 간다 출근길 무릎이 꺾였다 70kg 140kg 먼저 무너진 건 하늘 +60℃';
await Promise.all([document.fonts.load('800 170px "Pretendard"', WORDS), document.fonts.load('800 44px "Pretendard"', TAG)]).catch(() => {});
const FONT_D = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
function heavy(g, fn) {
  Object.defineProperty(g, 'font', { configurable: true, get() { return FONT_D.get.call(g); }, set(v) { FONT_D.set.call(g, String(v).replace(/^(\d+(?:\.\d+)?px) "Black Han Sans"/, '800 $1 "Pretendard"')); } });
  try { fn(); } finally { delete g.font; }
}
const title = (g, ...a) => heavy(g, () => TK.title(g, ...a)), badge = (g, ...a) => heavy(g, () => TK.badge(g, ...a));
// 영상 시각 tPick 의 숏을 tWant 시각(그 숏 안으로 자른다)으로 그린다. o.cam: 카메라 덮어쓰기(fn(cam) → cam), o.screen: 화면 좌표 그림(계기 등)을 옮기는 변환
function scene(F, tPick, tWant, o = {}) {
  let i = 0; F.SHOTS.forEach((s, k) => { if (s.t0 <= tPick) i = k; });
  const s = F.SHOTS[i], nx = F.SHOTS[i + 1], T = Math.max(s.t0, Math.min(tWant, nx ? nx.t0 - .05 : tWant)), u = T - s.t0;
  const cam0 = s.camAt(u), cam = o.cam ? o.cam({ ...cam0 }) : cam0;
  F.renderSpec({ bg: s.bg, light: s.light, cam: () => cam, draw(D) {
    const D2 = Object.assign({}, D, { t: T, label() {}, ring(p, f = 1) { return D.at(p, f); }, sight() {} });
    if (o.screen) D2.screen = (fn) => D.screen((g) => { o.screen(g); fn(g); });
    s.draw?.(D2, u, T);
  } }, u, o.draw);
}

export const THUMBS = [
  // 1 C 큰 사물: 4막 링 속 바깥벽(창 귀퉁이에서 자란 금, 처진 바닥 선)을 크게 + 화살표 + 숫자 딱지
  (F) => scene(F, K.wd('l54', '금이'), K.wd('l54', '바닥이') + 1.9, { cam: (c) => ({ at: [c.at[0] + 120, c.at[1] - 70], zoom: c.zoom * 1.8 }), draw(g) {
    TK.punch(g, 1000, 400, 520, .55);
    TK.arrow(g, 1660, 720, 1150, 450, { w: 40 });
    TK.tag(g, TAG); badge(g, '금 간다', 1560, 190, { size: 110 });
    title(g, ['중력 2배에', '우리 집은?'], { hot: { 1: '우리 집은?' }, y: 1010, size: 175 });
  } }),
  // 2 B 반반 비교: 1막 지하철역 계단, 왼쪽 평소(걸어 오르는 출근길) | 오른쪽 같은 계단에서 무릎이 꺾인 사람들
  (F) => {
    const tb = K.wd('l2', '꺾입니다'), pick = K.S('l2') + .1, Z = 1.3, cx = 1000, cy = 390;
    TK.split(F.ctx,
      () => scene(F, pick, tb - .35, { cam: () => ({ at: [cx + 480 / Z - 170, cy + 20], zoom: Z }) }),
      () => scene(F, pick, tb + 2.2, { cam: () => ({ at: [cx - 480 / Z + 20, cy + 100], zoom: Z }) }));
    const g = F.ctx;
    TK.tag(g, TAG); badge(g, '70kg', 250, 250, { bg: '#2F6FD0', size: 96 }); badge(g, '140kg', 1190, 118, { size: 96 });
    title(g, ['출근길 무릎이', '꺾였다'], { hot: { 1: '꺾였다' }, x: 960, align: 'center', y: 1020, size: 165 });
  },
  // 3 A 얼굴+물건: 4막 데워진 하늘 단면 위, 놀란 루페 큰 얼굴(오른쪽) + 산호 온도계(왼쪽 위로 옮김)에 빨간 동그라미
  (F) => scene(F, K.wd('l62', '공기가') + .2, K.wd('l62', '공기가') + 2.6, {
    screen: (g) => { g.translate(330, 175); g.scale(.78, .78); g.translate(-1520, -250); },
    draw(g) {
      TK.punch(g, 1300, 520, 520, .45);
      lupe(g, 1330, 560, 820, { wide: 1, look: [-.75, -.35], armL: 2.6, armR: 2.6 });
      TK.ring(g, 345, 415, 170, { sq: 1.5 });
      TK.tag(g, TAG); badge(g, '+60℃', 690, 250, { size: 120 });
      title(g, ['먼저 무너진 건', '하늘'], { hot: { 1: '하늘' }, y: 1010, size: 170 });
    },
  }),
];
export function thumb(n, F) { (THUMBS[n - 1] || THUMBS[0])(F); }
