// 숏 엔진(캔버스 2D). 막 파일이 add(t0, 숏, 넘김) 으로 숏을 더하면 render(t) 가 그 시각의 숏을 그린다.
//
// 숏 = {
//   bg: 'night' | 'deep' | 'day' | '#색',          // 바탕(밤하늘이 기본). 밝은 바탕이면 light: true (자막·계기판 밑에 판을 깐다)
//   cam: { at: [[u,[x,y]], …], zoom: [[u, z], …] } // 화면 가운데에 올 세계 점과 확대 배율(로그로 잇는다). u = 숏 시작부터 센 초
//        또는 (u) => ({ at:[x,y], zoom })
//   draw(D, u, t) { … },                           // 그리기. D 는 아래 '그리기 판'
//   lupe: { at: [[u,[x,y]]], size: 240, keys: {…} } // 루페(화면 좌표, 시차 없음). keys 는 kit/lupe.js lupePose 의 열쇠
//   fov: 12742e3 | [[u, m], …],                     // 화면 폭이 실제로 몇 m 인지(계기판). 없으면 계기판의 시야 줄을 숨긴다
//   stops: [m, …],                                  // 계기판 띠에 찍을 크기 단계(편 전체에서 같게)
// }
// 넘김 tr = { type: 'cut' } (기본)
//   | { type: 'ring', at: [x, y], d: 1.2, r0: 40 }  // 앞 숏의 링(화면 좌표 at)으로 뛰어든다: 앞 세계는 커지며 밀려나고, 새 세계가 링 안에서 자란다
//   | { type: 'lens', at: [x, y], d: 1.2 }          // 같은 꼴, 테가 렌즈(루페의 눈 속으로)
//   | { type: 'out', at: [x, y], d: 1.2, r0: 40 }   // 반대로 물러난다: 앞 세계가 새 숏 안의 점(at)으로 줄어든다
//   | { type: 'cloud', d: 1.0 }                     // 구름 띠가 화면을 덮었다 걷힌다(하늘을 지나 땅으로)
//
// 그리기 판 D = { g, u, t, cam,
//   layer(f, fn)       f = 시차(0 고정 ~ 1 카메라 그대로). 그 층의 세계 좌표로 fn(L) 을 부른다 (L.z = 그 층 배율)
//   at([x,y], f)       세계 점 → 화면 점,   size(r, f) 세계 길이 → 화면 길이
//   screen(fn)         화면 좌표로 그리기,  stars(seed, n, f=.18)  별밭
//   label([x,y], f, '꼬리표', '이름', { t0, dx, dy })   이름표(t0 부터 닦여 들어온다)
//   ring([x,y], f, r, { t0, tag, text })                다음 목적지 링,  sight(A, B, t0)  시선 점선(화면 좌표)
//   lupeLens()          루페 렌즈의 화면 좌표(시선 점선 시작) }
import { C, W, H, TAU, clamp, lerp, stars as starField, ring as ringLine, fillP, circleP, shade } from '../kit/flat.js';
import { drawLupe, lupeLens, lupePose } from '../kit/lupe.js';
import * as SC from '../kit/scale.js';
import * as UI from '../kit/ui.js';
import * as K from './core.js';

const S0 = [W / 2, H / 2];
export const SHOTS = [];
export const add = (t0, shot, tr) => SHOTS.push({ t0, ...shot, tr: tr || { type: 'cut' } });
let canvas, g;
export function init() {
  canvas = document.getElementById('c'); g = canvas.getContext('2d');
  SHOTS.sort((a, b) => a.t0 - b.t0);
  // 넘김 효과음은 저절로: 링·렌즈·물러나기 → dive, 구름 → cloud
  SHOTS.forEach((s, i) => { if (!i) return; const tr = s.tr || {}; if (['ring', 'lens', 'out'].includes(tr.type)) K.ev(s.t0, 'dive', { d: tr.d ?? 1.2 }); else if (tr.type === 'cloud') K.ev(s.t0, 'cloud'); });
  K.T.ev.sort((a, b) => a.t - b.t);
  for (const s of SHOTS) {
    if (typeof s.cam === 'function') { s.camAt = s.cam; continue; }
    const c = s.cam || {}, at = K.track(c.at || [[0, S0]]), lz = K.track((c.zoom || [[0, 1]]).map(([u, z]) => [u, Math.log(z)]));
    s.camAt = (u) => ({ at: at(u), zoom: Math.exp(lz(u)) });
    s.fovAt = Array.isArray(s.fov) ? K.track(s.fov.map(([u, m]) => [u, Math.log(m)])) : null;
  }
}
const fovOf = (s, u) => (s.fovAt ? Math.exp(s.fovAt(u)) : s.fov);
// 층 카메라: z_f = z^f, 가운데 C_f = S0 + (C − S0)·f
function layerCam(cam, f) { const z = Math.pow(cam.zoom, f), Cx = S0[0] + (cam.at[0] - S0[0]) * f, Cy = S0[1] + (cam.at[1] - S0[1]) * f; return { z, C: [Cx, Cy], m: new DOMMatrix().translate(S0[0], S0[1]).scale(z).translate(-Cx, -Cy), at: (p) => [(p[0] - Cx) * z + S0[0], (p[1] - Cy) * z + S0[1]] }; }
const BG = { night: C.night, deep: C.deep, day: C.day, dusk: C.dusk1 };

function drawShot(s, u, t, base) {
  const cam = s.camAt(u);
  g.save(); g.setTransform(base); g.fillStyle = BG[s.bg] || s.bg || C.night; g.fillRect(-W, -H, W * 3, H * 3); g.restore();   // 링 넘김 때 원을 다 채우도록 넓게
  let lens = null;
  const D = {
    g, u, t, cam, shot: s,
    layer(f, fn) { const L = layerCam(cam, f); g.save(); g.setTransform(base.multiply(L.m)); fn(L); g.restore(); },
    at(p, f = 1) { return layerCam(cam, f).at(p); },
    size(r, f = 1) { return r * Math.pow(cam.zoom, f); },
    screen(fn) { g.save(); g.setTransform(base); fn(g); g.restore(); },
    stars(seed = 7, n = 180, f = .18, o = {}) { const L = layerCam(cam, f); g.save(); g.setTransform(base); starField(g, { C: L.C, z: L.z }, seed, n, { ...o, t }); g.restore(); },
    label(p, f, tag, text, o = {}) { const [x, y] = D.at(p, f), k = clamp((u - (o.t0 ?? 0)) / .45) * (o.t1 != null ? 1 - clamp((u - o.t1) / .3) : 1); g.save(); g.setTransform(base); const b = UI.label(g, x, y, tag, text, k, { ...o, light: s.light || o.light }); g.restore(); if (b) K.note('label', `${tag || ''} ${text}`, b, k < 1); return b; },
    ring(p, f, r, o = {}) { const [x, y] = D.at(p, f); g.save(); g.setTransform(base); const b = SC.nextRing(g, x, y, r, u, o.t0 ?? 0, o); g.restore(); if (b) K.note('ring', `${o.tag || ''} ${o.text || ''}`, b, true); return [x, y]; },
    sight(A, B, t0, o = {}) { g.save(); g.setTransform(base); const r = SC.sight(g, A, B, u, t0, o); g.restore(); return r; },
    lupeLens() { return lens; },
  };
  // 루페의 렌즈 자리를 그리기 전에 알 수 있게(시선 점선용)
  if (s.lupe) { const L = s.lupe, at = K.track(L.at || [[0, [380, 760]]])(u), P = lupePose(u, L.keys || {}, t); lens = lupeLens(at[0], at[1] + P.dy * (L.size || 240), L.size || 240, P); }
  s.draw?.(D, u, t);
  if (s.lupe && s.lupe.show !== false) { const L = s.lupe, at = K.track(L.at || [[0, [380, 760]]])(u); g.save(); g.setTransform(base); drawLupe(g, at[0], at[1], L.size || 240, u, L.keys || {}, t); g.restore(); }
  s.after?.(D, u, t);
}

function shotAt(t) { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (SHOTS[k].t0 <= t) i = k; return i; }
const I = new DOMMatrix();
export function render(t) {
  K.onscreen.length = 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.night; g.fillRect(0, 0, W, H);
  if (!SHOTS.length) return;
  const i = shotAt(t), s = SHOTS[i], u = t - s.t0, tr = s.tr || {}, d = tr.d ?? 1.2, k = clamp(u / d), P = SHOTS[i - 1];
  if (P && ['ring', 'lens', 'out'].includes(tr.type) && u < d) {
    const out = tr.type === 'out', outer = out ? s : P, inner = out ? P : s, kk = out ? 1 - k : k, at = tr.at || S0, r0 = tr.r0 ?? 46;
    const Rm = Math.hypot(W, H) / 2 + 40, e = K.eio(kk), rad = Math.exp(lerp(Math.log(r0), Math.log(Rm), K.ei(kk) * .35 + e * .65)), c = [lerp(at[0], S0[0], e), lerp(at[1], S0[1], e)];
    const zo = rad / r0, bo = new DOMMatrix().translate(c[0], c[1]).scale(zo).translate(-at[0], -at[1]);
    drawShot(outer, t - outer.t0, t, bo);
    g.save(); g.beginPath(); g.arc(c[0], c[1], rad, 0, TAU); g.clip();
    const si = rad / Rm, bi = new DOMMatrix().translate(c[0], c[1]).scale(si).translate(-S0[0], -S0[1]);
    drawShot(inner, t - inner.t0, t, bi); g.restore();
    if (tr.type === 'lens') { ringLine(g, c[0], c[1], rad + 10, C.cream, 22); ringLine(g, c[0], c[1], rad + 26, C.creamD, 10); }
    else { ringLine(g, c[0], c[1], rad + 3, C.sun, 6); ringLine(g, c[0], c[1], rad + 16, C.sun, 3, [8, 12]); }
  } else if (P && tr.type === 'cloud' && u < d) {
    if (k < .5) drawShot(P, t - P.t0, t, I); else drawShot(s, u, t, I);
    clouds(k);
  } else drawShot(s, u, t, I);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const covered = P && tr.type === 'cloud' && u < d && k > .15 && k < .8;
  K.drawOverlay(g, t, { light: !!s.light || covered, covered, fov: fovOf(s, u), stops: s.stops || STOPS, nosub: NOSUB || OPT.nosub, noinst: OPT.noinst, nofact: OPT.nofact, nomyth: OPT.nomyth, nobig: OPT.nobig, nochap: OPT.nochap });
}
// 구름 넘김: 띠 셋이 아래에서 올라와 k=.5 에 화면을 다 덮고 위로 빠진다
function clouds(k) {
  const cols = [[C.creamD, '#E2CBAA'], [C.cream, C.creamD], ['#FFF9EF', C.cream]];
  cols.forEach(([a, b], j) => { const top = H * 1.05 - k * H * 3.4 + j * 90, bot = top + H * 2.1; if (bot < 0 || top > H) return; const p = new Path2D(); p.moveTo(-60, bot); p.lineTo(-60, top + 60); for (let x = -60; x <= W + 160; x += 170) { const r = 90 + ((x * 7 + j * 31) % 60); p.arc(x + 85, top + 60, r, Math.PI, 0); } p.lineTo(W + 200, bot); p.closePath(); shade(g, p, a, b, 10, 14); });
}
const Q = new URLSearchParams(location.search), NOSUB = Q.get('nosub') === '1';
// 쇼츠(film/short.js)가 끄는 화면 글자: 자막·계기판·실제 과학 딱지·오해 깨기·큰 숫자는 세로 화면에서 새로 그리고, 막 카드는 그리지 않는다
export const OPT = { nosub: false, noinst: false, nofact: false, nomyth: false, nobig: false, nochap: false };
export let STOPS = [1.8, 4e2, 1.274e7, 7.7e8, 3e12, 9.46e20];   // 사람·도시·지구·지구-달·태양계·은하 (편마다 setStops 로 바꾼다)
export const setStops = (a) => { STOPS = a; };
// 글자만 그려 읽기 확인(TEXTS)을 빠르게: 그림은 건너뛰고 오버레이와 숏의 글자 표시만 다시 계산
export function overlayAt(t) { render(t); }
// 썸네일: 숏 하나를 u 시각으로 그리고(자막·계기판 없이) draw(g) 를 위에 올린다
export function renderSpec(spec, u, draw) {
  const s = { t0: 0, tr: { type: 'cut' }, ...spec }; if (typeof s.cam === 'function') s.camAt = s.cam; else { const c = s.cam || {}, at = K.track(c.at || [[0, S0]]), lz = K.track((c.zoom || [[0, 1]]).map(([uu, z]) => [uu, Math.log(z)])); s.camAt = (uu) => ({ at: at(uu), zoom: Math.exp(lz(uu)) }); }
  g.setTransform(1, 0, 0, 1, 0, 0); drawShot(s, u, u, I); g.setTransform(1, 0, 0, 1, 0, 0); draw?.(g);
}
export { g as ctx };
