// 시간과 화면 글자 기록. 막(act) 파일은 여기 함수로 "언제 무엇이 보이는지"를 적고, film.js 가 그린다.
// 시각은 초를 숫자로 박지 말고 S·E·wd 로 문장·낱말 시각에서 읽는다.
import * as UI from '../kit/ui.js';
export { UI };
export const W = 1920, H = 1080;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-9));
export const ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const eio = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const ei = (t) => Math.pow(clamp(t), 3);
export const env = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
// 스프링(넘침 한 번 뒤 1 로), 흔들림 잦아듦
export const spr = (t, t0, w = 16, d = 8) => { const x = t - t0; return x <= 0 ? 0 : 1 - Math.exp(-d * x) * (Math.cos(w * x) + (d / w) * Math.sin(w * x)); };
export const wob = (t, t0, w = 12, d = 5) => { const x = t - t0; return x <= 0 ? 0 : Math.exp(-d * x) * Math.sin(w * x); };
// 단조 곡선 열쇠: keys = [[t, 값], …] (값은 수 또는 배열). 넘침 없이 지나간다.
export function track(keys) {
  const K = keys.slice().sort((a, b) => a[0] - b[0]), n = K.length, arr = Array.isArray(K[0][1]), dim = arr ? K[0][1].length : 1, V = K.map((k) => (arr ? k[1] : [k[1]]));
  if (n === 1) return () => (arr ? V[0].slice() : V[0][0]);
  const slopes = [...Array(dim)].map((_, d) => { const m = []; for (let i = 0; i < n; i++) { if (i === 0 || i === n - 1) { const j = i === 0 ? 1 : n - 1, h = K[j][0] - K[j - 1][0] || 1e-9; m.push((V[j][d] - V[j - 1][d]) / h * .5); continue; } const d0 = (V[i][d] - V[i - 1][d]) / (K[i][0] - K[i - 1][0] || 1e-9), d1 = (V[i + 1][d] - V[i][d]) / (K[i + 1][0] - K[i][0] || 1e-9); m.push(d0 * d1 <= 0 ? 0 : 2 / (1 / d0 + 1 / d1)); } return m; });
  return (t) => {
    if (t <= K[0][0]) return arr ? V[0].slice() : V[0][0];
    if (t >= K[n - 1][0]) return arr ? V[n - 1].slice() : V[n - 1][0];
    let i = 0; while (t > K[i + 1][0]) i++;
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    const out = V[i].map((v, d) => h00 * v + h10 * h * slopes[d][i] + h01 * V[i + 1][d] + h11 * h * slopes[d][i + 1]);
    return arr ? out : out[0];
  };
}
export const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
// 수를 굴려 보여 주기: roll(u, t0, d, from, to) → 지금 보일 수(끝에서 천천히 멈춤)
export const roll = (u, t0, d, a, b) => lerp(a, b, eo(seg(u, t0, t0 + d)));

// ── 시간표(timing.json + narration.json)
export const T = { L: {}, order: [], cues: [], ev: [], DUR: 0 };
export function loadTiming(tm, nr) {
  T.L = {}; T.cues = []; T.order = tm.lines.map((l) => l.id); T.DUR = tm.duration;
  for (const l of tm.lines) T.L[l.id] = { ...l, words: (tm.words || []).filter((w) => w.line === l.id) };
  for (const l of nr.lines) {
    const L = T.L[l.id]; if (!L) continue; L.sub = l.sub || l.text; L.nosub = !!l.nosub;
    const parts = String(L.sub).split('|'), at = [L.start]; (l.cut || []).forEach((w) => at.push(wd(l.id, w)));
    parts.forEach((x, i) => T.cues.push({ id: l.id, text: x.trim(), t0: at[i] ?? L.start, t1: i + 1 < parts.length ? at[i + 1] : L.end, hide: L.nosub }));
  }
}
export const S = (id) => { const L = T.L[id]; if (!L) throw new Error(`문장 ${id} 가 timing.json 에 없습니다`); return L.start; };
export const E = (id) => { const L = T.L[id]; if (!L) throw new Error(`문장 ${id} 가 timing.json 에 없습니다`); return L.end; };
// 낱말 시각: wd('l12', '달이') → 그 낱말을 말하기 시작하는 초 (end=true 면 끝나는 초)
export const wd = (id, s, end) => { const L = T.L[id]; if (!L) throw new Error(`문장 ${id} 가 없습니다`); const w = L.words.find((x) => x.w.includes(s)); if (!w) { const i = L.text.indexOf(s); return lerp(L.start, L.end, i < 0 ? .5 : (i + (end ? s.length : 0)) / L.text.length); } return end ? w.e : w.s; };
export const ev = (t, type, o = {}) => T.ev.push({ t: +(+t).toFixed(3), type, ...o });

// ── 화면 글자 등록(막 파일이 부른다). 모두 화면 좌표·전체 시각(초)
export const OV = { bigs: [], chapters: [], idents: [], titles: [], facts: [], myths: [], clocks: [], customs: [] };
// 큰 숫자: value 는 글 또는 (t)=>글 (굴리기). o = { x, y, size, tag, unit, align }
export const big = (t0, t1, value, unit = '', o = {}) => { OV.bigs.push({ t0, t1, value, unit, o }); ev(t0 + .05, 'pop'); };
// 막 카드: chapter(t0, t1, '2막', 'T+1시간', '바다가 조용해진다') — 화면 전체를 원이 열며 덮는다. 아래 장면 컷은 이 카드 뒤에 숨긴다
export const chapter = (t0, t1, no, stamp, title) => { OV.chapters.push({ t0, t1, no, stamp, title }); ev(t0 + .02, 'whoosh', { d: .5 }); ev(t0 + .35, 'lock'); };
export const ident = (t0, o = {}) => { OV.idents.push({ t0, t1: t0 + UI.IDENT_SEC, ...o }); ev(t0 + .02, 'whoosh', { d: .45 }); ev(t0 + .55, 'ident'); };
export const title = (t0, t1, text, sub = '') => OV.titles.push({ t0, t1, text, sub });
// 「실제 과학」 딱지: 실제 사실을 말하는 동안. src = '출처 기관'
export const fact = (t0, t1, src) => OV.facts.push({ t0, t1, src });
// 흔한 오해: t0 에 문장이 서고, strikeAt 에 줄이 그어진다
export const myth = (t0, t1, text, strikeAt) => { OV.myths.push({ t0, t1, text, strikeAt }); if (strikeAt) ev(strikeAt, 'strike'); };
// 흐른 시간(계기판 위 줄): clock(t, 'T+1시간') 부터 다음 clock 까지. clock(t, null) 로 감춘다
export const clock = (t, text) => { OV.clocks.push({ t, text }); OV.clocks.sort((a, b) => a.t - b.t); if (text) ev(t, 'tick'); };
// 그 밖의 2D 덧그림(화면 좌표): fn(g, t). 글자를 그리면 note() 로 알린다
export const overlay = (fn) => OV.customs.push(fn);
export function resetOverlays() { for (const k of Object.keys(OV)) OV[k].length = 0; }

// ── 읽기 확인용(window.TEXTS)
export const onscreen = [];
export const note = (id, text, b, pass) => { if (b) onscreen.push({ id, text: String(text).replace(/\n/g, ' '), x0: b[0], y0: b[1], x1: b[0] + b[2], y1: b[1] + b[3], ...(pass ? { pass: true } : {}) }); };
export function clockAt(t) { let c = null; for (const x of OV.clocks) if (t >= x.t) c = x.text; return c; }

// 화면 글자 그리기(film.js 가 매 프레임 부른다). o = { light, fov, stops, nosub }
export function drawOverlay(g, t, o = {}) {
  for (const c of OV.customs) { g.save(); c(g, t); g.restore(); }
  if (!o.nofact) for (const f of OV.facts) { const a = env(t, f.t0, f.t1, .45, .3); if (a > 0) note('fact', '실제 과학 ' + (f.src || ''), UI.factTag(g, f.src, a), a < 1); }
  if (!o.nomyth) for (const m of OV.myths) { const a = env(t, m.t0, m.t1, .4, .3); if (a > 0) note('myth', '흔한 오해 ' + m.text, UI.myth(g, m.text, a, m.strikeAt ? seg(t, m.strikeAt, m.strikeAt + .4) : 0), a < 1); }
  if (!o.nobig) for (const b of OV.bigs) { const a = env(t, b.t0, b.t1, .5, .3); if (a <= 0) continue; const v = typeof b.value === 'function' ? b.value(t) : b.value; note('big', `${v} ${b.unit}`, UI.bigNumber(g, b.o.x ?? W / 2, b.o.y ?? 300, String(v), b.unit, a, o.light ? { col: UI.C.night, unitCol: UI.C.n3, tagCol: UI.C.coralD, ...b.o } : b.o), a < 1); }
  const chOn = !o.nochap && OV.chapters.some((c) => t >= c.t0 && t <= c.t1) || OV.idents.some((i) => t >= i.t0 && t < i.t1);
  if (!chOn && !o.covered && !o.noinst) UI.instrument(g, { fov: o.fov, stops: o.stops, clock: clockAt(t), light: o.light, min: o.min, max: o.max });
  if (!o.nosub && !chOn) { const q = T.cues.find((c) => t >= c.t0 - .12 && t <= c.t1 + .3); if (q && !q.hide) UI.subtitle(g, q.text, seg(t, q.t0 - .12, q.t0 + .1), { light: o.light, out: seg(t, q.t1 + .12, q.t1 + .3) }); /* 자막은 TEXTS 에 알리지 않는다 */ }
  if (!o.nochap) for (const c of OV.chapters) { const a = env(t, c.t0, c.t1, .45, .4); if (a > 0) note('chapter', `${c.no} ${c.stamp} ${c.title}`, UI.chapter(g, c.no, c.stamp, c.title, a, t - c.t0), a < 1); }
  for (const i of OV.idents) if (t >= i.t0 && t < i.t1) UI.ident(g, t - i.t0, i);
  for (const x of OV.titles) { const a = env(t, x.t0, x.t1, .7, .5); if (a > 0) note('title', x.text + ' ' + x.sub, UI.endTitle(g, x.text, x.sub, a, { light: o.light }), a < 1); }
}
