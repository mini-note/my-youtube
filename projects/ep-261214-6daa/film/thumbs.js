// 썸네일 시안 셋(?thumb=1..3). 규칙: studio/auto/thumbnail-guide.md, 글자 도구: kit/thumbkit.js (TK).
// 이 편: 「달이 절반 거리로 다가온다면」 — 두 배 달 아래 인천 아파트 1층까지 바닷물(1막), 한강이 거꾸로(4막), 놀란 루페(1-5 큰 질문).
import { TK } from '../kit/thumbkit.js';
import { C, rng, rrectP, fillP, shade } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import { lupe } from '../kit/lupe.js';

// 1막의 아파트·물 부품(같은 모양, 썸네일용 사본)
const WIN = (() => { const R = rng(4004), a = []; for (let i = 0; i < 4096; i++) a.push(R()); return a; })();
function apt(g, x, base, w, n, fh, o = {}) {
  const h = n * fh, top = base - h;
  shade(g, rrectP(x, top, w, h + 60, 3), o.col || '#333C84', o.colD || '#283070', 12, 0);
  fillP(g, rrectP(x - 6, top - 12, w + 12, 14, 4), o.cap || '#3D4894');
  const cols = Math.max(2, Math.floor((w - 16) / 30)), gap = (w - 16) / cols, s = (o.seed || 0) * 131, ww = Math.min(16, gap - 8);
  for (let f = 0; f < n; f++) for (let c = 0; c < cols; c++) { const on = WIN[(s + f * 17 + c * 5) % WIN.length] < (o.lit ?? .5); fillP(g, rrectP(x + 8 + c * gap + (gap - ww) / 2, top + f * fh + fh * .26, ww, fh * .48, 2), on ? C.sun : '#232A66'); }
}
function water(g, x0, x1, y, yb, seed = 1) {
  fillP(g, rrectP(x0, y, x1 - x0, yb - y, 0), C.blueD);
  const R = rng(seed), L = x1 - x0, n = Math.ceil(L / 60);
  for (let i = 0; i < n; i++) fillP(g, rrectP(x0 + R() * L, y + 14 + R() * (yb - y - 20), 40 + R() * 70, 6, 3), C.blue);
  fillP(g, rrectP(x0, y - 5, x1 - x0, 10, 5), C.cream);
}
const night = (D, seed) => { D.layer(1, () => G.sky(D.g, 'night', { horizon: 1100 })); D.stars(seed, 200); };

export const THUMBS = [
  // 1 · C 큰 사물: 두 배 달 + 1층까지 잠긴 인천 아파트(1-4 장면)
  (F) => F.renderSpec({ bg: 'night', draw(D) {
    night(D, 41); const g = D.g;
    D.layer(1, () => {
      B.moon(g, 700, 330, 300, { sun: [1, -.15], phase: .12 });
      [[1080, 250, 17, 3], [1380, 230, 19, 7], [1650, 260, 16, 11]].forEach(([x, w, n, s]) => apt(g, x, 860, w, n, 30, { seed: s, lit: .55 }));
      water(g, -50, 1970, 815, 1100, 3);
    });
  } }, 0, (g) => {
    TK.punch(g, 760, 420, 560, .5);
    TK.arrow(g, 1010, 600, 1180, 790);
    TK.badge(g, '밀물 힘 8배', 1500, 210, { size: 96 });
    TK.tag(g, '관측루페 #0004');
    TK.title(g, ['달이 2배로', '1층이 잠긴다'], { hot: { 1: '잠긴다' }, y: 1035, size: 160 });
  }),
  // 2 · B 반반 비교: 오늘의 한강(작은 달) / 이 우주의 한강(큰 달, 강변까지 찬 물, 거꾸로 흐름)
  (F) => F.renderSpec({ bg: 'night', draw(D) { night(D, 9); } }, 0, (g) => {
    TK.split(g, (h) => { B.moon(h, 250, 170, 60, { sun: [1, -.15], phase: .12 }); G.seoul(h, { night: true, y: 560, seed: 41, tower: 620, spire: 820, x0: -200, x1: 1000 }); },
      (h) => { B.moon(h, 1520, 230, 190, { sun: [1, -.15], phase: .12 }); G.seoul(h, { night: true, y: 560, seed: 41, tower: 1580, spire: 1780, x0: 760, x1: 2120 }); water(h, 960, 1920, 480, 1080, 7); });
    TK.arrow(g, 1080, 650, 1780, 650, { w: 46 });
    TK.badge(g, '지금', 300, 680, { bg: '#2F6FD0', size: 90 });
    TK.badge(g, '13시간마다', 1430, 400, { size: 80 });
    TK.tag(g, '관측루페 #0004');
    TK.title(g, ['한강이', '거꾸로 흐른다'], { hot: { 1: '거꾸로' }, x: 960, align: 'center', y: 1035, size: 160 });
  }),
  // 3 · A 얼굴+물건: 놀란 루페 + 빨간 동그라미 친 거대한 달 + 아래로 차오르는 바다(1-5 큰 질문)
  (F) => F.renderSpec({ bg: 'night', draw(D) {
    night(D, 23); const g = D.g;
    D.layer(1, () => { B.moon(g, 540, 330, 210, { sun: [1, -.15], phase: .12 }); G.seoul(g, { night: true, y: 960, seed: 12, bridge: false }); water(g, -50, 1970, 900, 1100, 6); });
  } }, 0, (g) => {
    TK.punch(g, 900, 420, 720, .4);
    lupe(g, 1360, 600, 780, { wide: 1, look: [-.8, -.5], armL: 2.6, armR: 2.6 });
    TK.ring(g, 540, 330, 240);
    TK.badge(g, '절반 거리', 760, 610, { size: 90 });
    TK.tag(g, '관측루페 #0004');
    TK.title(g, ['서울은', '버틸까?'], { hot: { 0: '서울' }, y: 1035, size: 190 });
  }),
];
export function thumb(n, F) { (THUMBS[n - 1] || THUMBS[0])(F); }
