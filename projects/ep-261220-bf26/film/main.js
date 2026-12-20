// 시작: timing.json·narration.json 을 읽고 막(acts.js)을 쌓은 뒤 render(t)·DUR·EV·TEXTS 를 건다.
// ?test=frames (부품 시험), ?brand=profile|banner (채널 프로필·배너), short.json 이 있으면 쇼츠(세로, film/short.js), ?thumb=n (썸네일 시안), ?from=&to= (일부만), ?nosub=1
const q = new URLSearchParams(location.search);
if (q.get('test')) { const UI = await import('../kit/ui.js'); await UI.uiReady(); await import('./test.js'); }
else if (q.get('brand')) {   // 채널 브랜딩 그림(?brand=profile|banner): 캔버스를 창 크기로
  const UI = await import('../kit/ui.js'); await UI.uiReady(); const X = await import('./brand.js'); const c = document.getElementById('c');
  c.width = innerWidth; c.height = innerHeight; window.DUR = 1; window.render = () => X.draw(q.get('brand'), c.getContext('2d')); window.render(0);
}
else {
  const UI = await import('../kit/ui.js'); await UI.uiReady();
  const get = async (f) => (await fetch(f, { cache: 'no-store' })).json(), [tm, nr] = await Promise.all([get('timing.json'), get('narration.json')]);
  const K = await import('./core.js'), F = await import('./film.js'); K.loadTiming(tm, nr);
  const { ACTS } = await import('./acts.js');
  for (const a of ACTS) (await import(`./${a}.js`)).build(F.add, K, F);
  F.init();
  const SHORT = q.get('thumb') ? null : await fetch('short.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (SHORT) { const X = await import('./short.js'); await X.setup(F, K, SHORT); }   // 쇼츠(세로): short.json 이 있으면
  else if (q.get('thumb')) { const X = await import('./thumbs.js'); window.DUR = 1; window.render = () => X.thumb(+q.get('thumb'), F); }
  else {
    const from = +(q.get('from') || 0), to = +(q.get('to') || tm.duration);
    window.DUR = to - from; window.EV = K.T.ev;
    F.SHOTS.forEach((s, i) => K.T.ev.push({ t: s.t0, type: 'shot', i }));
    window.render = (t) => F.render(t + from);
    window.TEXTS = (t) => { F.overlayAt(t + from); return K.onscreen.slice(); };
  }
  window.render(0);
}
window.READY = true;
