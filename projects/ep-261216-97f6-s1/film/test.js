// 부품 시험(?test=frames): 스타일 프레임 넷. render(t) 의 t 를 프레임 번호로 쓴다(0, 1, 2, 3).
import { C, W, H, stars, fillP, circleP, rrectP } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import { drawLupe } from '../kit/lupe.js';
const g = document.getElementById('c').getContext('2d');
const cam = { C: [W / 2, H / 2], z: 1 };
function f0(t) {   // 지구와 달, 루페
  g.fillStyle = C.night; g.fillRect(0, 0, W, H); stars(g, cam, 7, 220, { t });
  B.sun(g, -120, 200, 260, { glow: 1 });
  B.earth(g, 1150, 560, 330, { lon: 127, lat: 22, sun: [-1, -.35], phase: .55, mark: [{ lon: 126.98, lat: 37.57 }] });
  B.moon(g, 1640, 230, 90, { sun: [-1, -.35], phase: .55 });
  drawLupe(g, 420, 760, 260, t, { look: [[0, [.7, -.5]]], point: [[0, [1640, 230]]], smile: [[0, .0]] }, t);
}
function f1(t) {   // 태양계 일부: 해, 궤도, 행성
  g.fillStyle = C.night; g.fillRect(0, 0, W, H); stars(g, { C: [300, 200], z: 1 }, 9, 200, { t });
  B.sun(g, 260, 540, 150);
  for (const [r, k, a, pr] of [[330, 'mercury', .4, 10], [470, 'venus', 1.9, 20], [640, null, 5.6, 22], [820, 'mars', .9, 15], [1180, 'jupiter', 2.6, 70]]) { B.orbit(g, 260, 540, r, r); const x = 260 + Math.cos(a) * r, y = 540 + Math.sin(a) * r; if (x > W + 100 || y < -100 || y > H + 100) continue; if (k) B.planet(g, x, y, pr, k, { sun: [x - 260, y - 540].map((v) => -v) }); else { B.earth(g, x, y, pr, { sun: [260 - x, 540 - y], clouds: false }); B.moon(g, x + 40, y - 18, 6, { craters: false }); } }
  B.planet(g, 1700, 220, 60, 'saturn'); B.galaxy(g, 1640, 860, 170, { seed: 3 });
}
function f2(t) {   // 한반도
  g.fillStyle = C.night; g.fillRect(0, 0, W, H);
  const m = B.koreaMap(g, [560, 80, 800, 920]); const [x, y] = m.at(...B.CITY.서울); B.marker(g, x, y, 9); const [ix, iy] = m.at(...B.CITY.인천); B.marker(g, ix, iy, 6, C.coral);
  drawLupe(g, 1500, 760, 220, t + 2, { look: [[0, [-.8, -.3]]], smile: [[0, 1]] }, t);
}
function f3(t) {   // 블랙홀, 혜성, 위성, 소행성, 표정
  g.fillStyle = C.night; g.fillRect(0, 0, W, H); stars(g, cam, 4, 180);
  B.blackHole(g, 560, 420, 120, t); B.comet(g, 1250, 240, 22, [1, -.35]); B.satellite(g, 1500, 520, 30, .3); B.asteroid(g, 1100, 640, 70, 5);
  const ex = [{}, { smile: 1 }, { wide: 1 }, { zoom: 1, look: [.8, 0] }, { lid: .6 }]; ex.forEach((k, i) => drawLupe(g, 300 + i * 330, 900, 190, 0, Object.fromEntries(Object.entries(k).map(([a, v]) => [a, [[0, v]]])), 0));
}
const F = [f0, f1, f2, f3];
window.DUR = 4; window.render = (t) => F[Math.min(3, Math.floor(t))](t); window.render(0);
// 5번째 프레임(?test=frames, t=4): 태양폭풍 부품
function f4(t) {
  g.fillStyle = C.night; g.fillRect(0, 0, W, H); stars(g, cam, 2, 160);
  B.sun(g, 260, 540, 230); B.flare(g, 260, 540, 230, t, 1, -.3); B.cme(g, 760, 470, 170, -.1);
  B.magnetosphere(g, 1560, 560, 70, Math.PI, .7, { t }); B.earth(g, 1560, 560, 70, { lon: 127, lat: 30, sun: [-1, 0], phase: .5, clouds: false });
}
function f5(t) {
  g.fillStyle = C.night; g.fillRect(0, 0, W, H); stars(g, cam, 6, 160);
  B.aurora(g, -50, W + 50, 470, 380, t, 'red'); G.seoul(g, { night: true, lights: .08 });
}
import * as G from '../kit/ground.js';
F.push(f4, f5); window.DUR = 6; window.render = (t) => F[Math.min(F.length - 1, Math.floor(t))](t);
