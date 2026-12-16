// 썸네일 시안 셋(?thumb=1..3). 규칙: studio/auto/thumbnail-guide.md, 글자 도구: kit/thumbkit.js (TK).
// 관측루페 #0002 '1859년 태양폭풍이 다시 온다면?' — 그림은 영상의 실제 숏(F.SHOTS)을 그 시각으로 다시 그려 쓴다(루페·이름표는 빼고).
//  1 B 반반 비교: 불 켜진 서울(4막 l58) | 불 꺼진 단지 위 붉은 오로라(4막 l61)
//  2 C 큰 사물: 해 클로즈업, 플레어와 태양 구름(1막 l2) → 작은 지구
//  3 D 군중 반응: 베란다 여러 층에서 붉은 하늘을 올려다보는 가족·이웃(4막 l63) + 놀란 루페
import { TK } from '../kit/thumbkit.js';
import * as B from '../kit/bodies.js';
import * as K from './core.js';
import { lupe } from '../kit/lupe.js';

const TAG = '관측루페 #0002';
// 문장 id 의 시각(+du)에 걸린 숏을 루페·이름표·링 없이, 영상 전체 시각 t 그대로 그리는 spec 으로
function shotSpec(F, id, du = 0, o = {}) {
  const t = K.S(id) + du; let s = F.SHOTS[0]; for (const x of F.SHOTS) if (x.t0 <= t) s = x;
  const quiet = (D) => Object.assign(Object.create(D), { label() {}, ring(p, f) { return D.at(p, f); }, sight() {} });
  const spec = { ...s, lupe: undefined, after: undefined, draw: (D, u) => s.draw?.(quiet(D), u, u + s.t0), ...o };
  return [spec, t - s.t0];
}
const draw = (F, [spec, u], fn) => F.renderSpec(spec, u, fn);

// 주의: 이 편의 Black Han Sans 는 영상에 쓴 글자만 들어 있다(불·꺼·붉·새·벽·모·두·급·정·전 등 없음 → glyphs 명령).
// 썸네일 글자는 narration.json 에 나오고 glyphs 의 '없는 글자'에 없는 글자로만 짠다.
export const THUMBS = [
  // 1 B 반반 비교: 평소 서울 밤 | 불 꺼진 단지 위 붉은 오로라(하늘을 더 보이게 카메라를 올린다)
  (F) => draw(F, shotSpec(F, 'l62', -.35, { cam: { at: [[0, [1000, 250]]], zoom: [[0, .95]] } }), (g) => {
    TK.split(g, () => draw(F, shotSpec(F, 'l58', 1.5)), () => {});
    TK.badge(g, '평소', 250, 240, { bg: '#2F6FD0', size: 90 }); TK.badge(g, 'T+18시간', 1640, 560, { size: 90 });
    TK.tag(g, TAG);
    TK.title(g, ['한국에서도', '오로라가?'], { hot: { 1: '오로라' }, x: 960, align: 'center', y: 1030, size: 185 });
  }),
  // 2 C 큰 사물: 해 + 플레어 + 태양 구름(1막 l2 끝) → 오른쪽 작은 지구
  (F) => draw(F, shotSpec(F, 'l2', 4.6), (g) => {
    TK.punch(g, 560, 520, 600, .5);
    B.earth(g, 1720, 300, 80, { lon: 127, lat: 30, sun: [-1, 0], phase: .5 });
    TK.arrow(g, 1180, 360, 1600, 310);
    TK.badge(g, '1859년', 1690, 500, { size: 100 });
    TK.tag(g, TAG);
    TK.title(g, ['17시간 뒤', '지구에 닿는다'], { hot: { 0: '17시간' }, x: 1870, align: 'right', y: 1030, size: 180 });
  }),
  // 3 D 군중 반응: 베란다 가족·이웃이 북쪽 붉은 하늘을 본다(4막 l63) + 오른쪽 아래 놀란 루페
  (F) => draw(F, shotSpec(F, 'l64', -.4, { cam: { at: [[0, [1200, 1010]]], zoom: [[0, .9]] } }), (g) => {
    lupe(g, 1740, 910, 350, { wide: 1, look: [-.3, -.9], armL: 2.6, armR: 2.6 });
    TK.tag(g, TAG);
    TK.title(g, ['밤 2시, 서울', '하늘을 보니'], { hot: { 1: '하늘' }, y: 1030, size: 170 });
  }),
];
export function thumb(n, F) { (THUMBS[n - 1] || THUMBS[0])(F); }
