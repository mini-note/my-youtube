// my-youtube 스튜디오 화면. 바깥 라이브러리 없이 DOM만 쓴다.
// 제3자 문서(스타일 설명·프롬프트)는 글자 노드로만 넣는다(innerHTML 금지).

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}

async function api(url, { method = 'GET', body } = {}) {
  const init = { method, headers: {} };
  if (body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  const r = await fetch(url, init);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}

let toastTimer;
function toast(text, bad = false) {
  const t = $('#toast');
  t.textContent = text; t.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, bad ? 5000 : 2600);
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const fmt = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`; };
const mb = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB');
const ago = (ms) => {
  const s = (Date.now() - ms) / 1000;
  if (s < 45) return '방금';
  if (s < 3600) return Math.round(s / 60) + '분 전';
  if (s < 86400) return Math.round(s / 3600) + '시간 전';
  return new Date(ms).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};
const aspect = (m) => (m.height > m.width ? '9:16' : m.height === m.width ? '1:1' : '16:9');
const presetOf = (m) => (m.width === 1920 && m.height === 1080 ? 'landscape' : m.width === 1080 && m.height === 1920 ? 'shorts'
  : m.width === 1080 && m.height === 1080 ? 'square' : '');

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = h('textarea', { style: 'position:fixed;opacity:0' }, text);
    document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
}

const S = {
  config: null, projects: [], current: null, meta: null, watch: null,
  job: null, jobES: null, viewer: null, readerViewer: null,
  styles: null, styleSrc: 'lemo', styleSel: null,
  auto: null, yt: null, autoJob: null, autoES: null, autoDirty: false, ytAuthUrl: null,
};
const originOf = (port) => `${location.protocol}//${location.hostname}:${port}`;

// ───────────────────────────── 뷰어 (타임라인 미리보기) ─────────────────────────────
class Viewer {
  constructor(root, { compact = false } = {}) {
    this.root = root;
    root.classList.add('viewer');
    root.classList.toggle('compact', compact);
    this.frame = h('iframe', { title: '미리보기' });
    this.err = h('div', { class: 'stage-err', hidden: true });
    this.stage = h('div', { class: 'stage' }, this.frame, this.err);
    this.btnPlay = h('button', { class: 'btn icon', title: '재생·멈춤 (Space)', onclick: () => this.toggle() }, '▶');
    const prev = h('button', { class: 'btn icon', title: '한 프레임 뒤로 (←)', onclick: () => this.step(-1) }, '‹');
    const next = h('button', { class: 'btn icon', title: '한 프레임 앞으로 (→)', onclick: () => this.step(1) }, '›');
    this.range = h('input', { type: 'range', min: '0', max: '10', step: '0.001', value: '0', 'aria-label': '시간',
      oninput: () => { this.pause(); this.seek(+this.range.value); } });
    this.timeEl = h('span', { class: 'time' });
    this.perf = h('span', { class: 'perf', title: '한 프레임 그리는 데 걸린 시간' });
    this.audioChk = h('input', { type: 'checkbox', checked: true, onchange: () => { if (this.playing) { this.pause(); this.play(); } } });
    this.audioLbl = h('label', { class: 'toggle', title: 'out/audio.wav 를 같이 재생' }, this.audioChk, '소리');
    this.loopChk = h('input', { type: 'checkbox', checked: true });
    const loopLbl = h('label', { class: 'toggle' }, this.loopChk, '반복');
    root.replaceChildren(this.stage, h('div', { class: 'transport' }, prev, this.btnPlay, next, this.range, this.timeEl, this.perf, this.audioLbl, loopLbl));
    if (!compact) root.append(h('div', { class: 'kbd-hint' }, 'Space 재생·멈춤 · ←/→ 한 프레임 · Shift+←/→ 1초 · Home/End 처음·끝'));
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.t = 0; this.dur = 10; this.fps = 30; this.playing = false; this.ready = false; this.errors = [];
    this.onMsg = (e) => this.message(e);
    addEventListener('message', this.onMsg);
    this.setAudio(null);
    this.updateTime();
  }

  load(opts) {
    this.last = opts;
    this.pause();
    this.origin = opts.origin; this.fps = opts.fps || 30; this.dur = opts.dur || 10; this.ready = false;
    if (!opts.keepTime) this.t = 0;
    this.t = clamp(this.t, 0, this.dur);
    this.errors = []; this.err.hidden = true;
    const q = new URLSearchParams({ src: opts.src, w: opts.w, h: opts.h, dur: this.dur, fps: this.fps, t: this.t, v: Date.now() });
    this.frame.src = `${opts.origin}/_player.html?${q}`;
    this.range.max = String(this.dur);
    this.setAudio(opts.audioUrl);
    this.updateTime();
  }
  reload() { if (this.last) this.load({ ...this.last, keepTime: true }); }

  setAudio(url) {
    this.audioUrl = url || null;
    this.audioLbl.hidden = !url;
    if (url) this.audio.src = url; else this.audio.removeAttribute('src');
  }

  message(e) {
    if (e.source !== this.frame.contentWindow || e.origin !== this.origin) return;
    const m = e.data || {};
    if (m.type === 'ready') {
      this.ready = true;
      this.dur = m.dur || this.dur;
      this.range.max = String(this.dur);
      this.seek(Math.min(this.t, this.dur));
    } else if (m.type === 'drawn') {
      this.perf.textContent = `${m.ms.toFixed(0)}ms`;
      this.perf.style.color = m.ms > 1000 / this.fps ? '#e8a59c' : '';
    } else if (m.type === 'error') {
      if (this.errors.includes(String(m.message))) return;
      this.errors = [...this.errors, String(m.message)].slice(-5);
      this.err.textContent = this.errors.join('\n');
      this.err.hidden = false;
    }
  }

  frameOf(t) { return Math.floor(t * this.fps + 1e-6); }
  seek(t) {
    this.t = clamp(t, 0, this.dur);
    this.range.value = String(this.t);
    this.updateTime();
    if (this.ready) this.frame.contentWindow.postMessage({ type: 'seek', t: this.frameOf(this.t) / this.fps }, this.origin);
  }
  updateTime() {
    this.timeEl.replaceChildren(fmt(this.t), h('small', {}, ` / ${fmt(this.dur)} · f${this.frameOf(this.t)}`));
  }
  useAudio() { return !!this.audioUrl && this.audioChk.checked; }
  play() {
    if (!this.ready || this.playing) return;
    if (this.t >= this.dur - 1 / this.fps) this.t = 0;
    this.playing = true;
    this.btnPlay.textContent = '❚❚';
    this.wall0 = performance.now(); this.t0 = this.t;
    if (this.useAudio()) { this.audio.currentTime = this.t; this.audio.play().catch(() => {}); }
    const tick = () => {
      if (!this.playing) return;
      let t = this.useAudio() && !this.audio.paused ? this.audio.currentTime : this.t0 + (performance.now() - this.wall0) / 1000;
      if (t >= this.dur) {
        if (!this.loopChk.checked) { this.seek(this.dur); this.pause(); return; }
        t = 0; this.t0 = 0; this.wall0 = performance.now();
        if (this.useAudio()) { this.audio.currentTime = 0; this.audio.play().catch(() => {}); }
      }
      this.seek(t);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  pause() {
    if (!this.playing) return;
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.audio.pause();
    this.btnPlay.textContent = '▶';
  }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  step(n) { this.pause(); this.seek((this.frameOf(this.t) + n) / this.fps); }
  key(e) {
    if (e.code === 'Space') this.toggle();
    else if (e.key === 'ArrowLeft') e.shiftKey ? (this.pause(), this.seek(this.t - 1)) : this.step(-1);
    else if (e.key === 'ArrowRight') e.shiftKey ? (this.pause(), this.seek(this.t + 1)) : this.step(1);
    else if (e.key === 'Home') { this.pause(); this.seek(0); }
    else if (e.key === 'End') { this.pause(); this.seek(this.dur); }
    else return false;
    return true;
  }
  destroy() {
    this.pause();
    removeEventListener('message', this.onMsg);
    this.frame.src = 'about:blank';
  }
}

// ───────────────────────────── 프로젝트 ─────────────────────────────
function renderProjectList() {
  const ul = $('#proj-list');
  if (!S.projects.length) {
    ul.replaceChildren(h('li', { class: 'dim', style: 'cursor:default;display:block' }, '아직 없습니다. 위의 ＋ 새로 만들기를 누르세요.'));
    return;
  }
  ul.replaceChildren(...S.projects.map((p) => {
    const portrait = p.height > p.width, sq = p.height === p.width;
    const [sw, sh] = portrait ? [11, 19] : sq ? [15, 15] : [22, 13];
    return h('li', { class: p.slug === S.current ? 'on' : '', title: `projects/${p.slug}`, onclick: () => openProject(p.slug) },
      h('span', { class: 'shape', style: `width:${sw}px;height:${sh}px` }),
      h('span', { class: 'name' }, p.title),
      h('span', { class: 'sub' }, p.hasProjectJson ? `${p.slug} · ${aspect(p)} · ${p.duration}초` : `${p.slug} · project.json 없음`));
  }));
}

async function loadProjects(select) {
  S.projects = await api('/api/projects');
  renderProjectList();
  const want = select || S.current || localStorage.getItem('studio.project') || S.projects[0]?.slug;
  if (want && S.projects.some((p) => p.slug === want)) await openProject(want, { force: !!select });
  else showEmpty();
}

function showEmpty() {
  S.current = null; S.meta = null;
  S.watch?.close(); S.watch = null;
  S.viewer?.pause();
  $('#empty').hidden = false; $('#proj').hidden = true;
}

async function openProject(slug, { force = false } = {}) {
  const changed = slug !== S.current;
  S.current = slug;
  localStorage.setItem('studio.project', slug);
  try { S.meta = await api(`/api/projects/${slug}`); }
  catch (e) { toast(e.message, true); return loadProjects(); }
  renderProjectList();
  $('#empty').hidden = true; $('#proj').hidden = false;
  renderHead(); renderOutputs(); renderSteps(); fillSettings();
  if (changed || force) { loadViewer(false); watchProject(slug); showLastJob(slug); }
}

// 이 프로젝트의 마지막 작업 로그를 다시 보여 준다 (실행 중인 작업이 있으면 그대로 둔다)
async function showLastJob(slug) {
  if (S.job?.status === 'running') return;
  const last = (await api('/api/jobs').catch(() => [])).find((j) => j.slug === slug);
  if (last) return attachJob(last, { quiet: true });
  S.jobES?.close(); S.job = null;
  $('#job-state').textContent = ''; $('#job-cancel').hidden = true;
  $('#log').replaceChildren(h('span', { class: 'dim' }, '작업을 실행하면 여기에 진행 상황이 나옵니다.'));
}

// 미리보기 소리: 효과음·음악까지 섞인 audio.wav, 없으면 내레이션 voice.wav
function previewAudio(m) {
  const films = originOf(S.config.ports.films);
  if (m.outputs.audio) return `${films}/${m.slug}/out/audio.wav?v=${Math.round(m.outputs.audio.mtime)}`;
  if (m.outputs.voice) return `${films}/${m.slug}/out/voice/voice.wav?v=${Math.round(m.outputs.voice.mtime)}`;
  return null;
}
function loadViewer(keepTime) {
  const m = S.meta, films = originOf(S.config.ports.films);
  S.viewer.load({
    origin: films, src: `/${m.slug}/index.html`, w: m.width, h: m.height, dur: m.duration, fps: m.fps, keepTime,
    audioUrl: previewAudio(m),
  });
}

async function refreshMeta({ reloadViewer = false } = {}) {
  if (!S.current) return;
  const prev = S.meta;
  try { S.meta = await api(`/api/projects/${S.current}`); } catch { return; }
  const m = S.meta;
  renderHead(); renderSteps();
  const outKey = (x) => JSON.stringify([x.outputs, x.stills]);
  if (!prev || outKey(prev) !== outKey(m)) renderOutputs();
  if (reloadViewer) loadViewer(true);
  else if (prev && previewAudio(prev) !== previewAudio(m)) S.viewer.setAudio(previewAudio(m));
}

function watchProject(slug) {
  S.watch?.close();
  S.watch = new EventSource(`/api/projects/${slug}/watch`);
  S.watch.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.type !== 'change') return;
    refreshMeta({ reloadViewer: true });
    toast(`${m.file} 바뀜 → 다시 불러옴`);
  };
}

function renderHead() {
  const m = S.meta;
  $('#p-title').textContent = m.title;
  const st = m.style;
  $('#p-badges').replaceChildren(...[
    h('span', { class: 'badge' }, `projects/${m.slug}`),
    ...(m.hasProjectJson ? [
      h('span', { class: 'badge' }, `${m.width}×${m.height} · ${aspect(m)}`),
      h('span', { class: 'badge' }, `${m.fps} fps`),
      h('span', { class: 'badge' }, `${m.duration}초`),
    ] : [h('span', { class: 'badge', title: '길이는 페이지의 DUR을 씁니다. 렌더 크기·fps는 기본값(1920×1080, 24fps). 설정을 저장하면 project.json이 생깁니다.' }, 'project.json 없음')]),
    st && h('span', { class: 'badge accent', title: st.source === 'lemo' ? 'Lemo-Opuscar 스타일' : 'mg-styles-15 기법' }, `스타일 · ${st.name}`),
    m.hasNarration && m.voiceName && h('span', { class: 'badge accent', title: 'project.json 의 voice' }, `목소리 · ${m.voiceName}`),
  ].filter(Boolean));
}

function renderOutputs() {
  const m = S.meta, films = originOf(S.config.ports.films), base = `${films}/${m.slug}/out`;
  const box = $('#stills');
  box.classList.toggle('portrait', m.height > m.width);
  if (!m.stills.length) box.replaceChildren(h('p', { class: 'dim' }, '아직 없습니다. 오른쪽 ① 스틸 뽑기로 만드세요.'));
  else box.replaceChildren(...m.stills.map((s) => h('button', { class: 'still', title: `${s.t}초로 이동`, onclick: () => { S.viewer.pause(); S.viewer.seek(s.t); } },
    h('img', { src: `${base}/stills/${encodeURIComponent(s.file)}?v=${Math.round(s.mtime)}`, alt: `${s.t}초`, loading: 'lazy' }),
    h('span', {}, fmt(s.t)))));
  $('#stills-meta').textContent = m.stills.length ? `${m.stills.length}장 · ${ago(Math.max(...m.stills.map((s) => s.mtime)))}` : '';

  const meta = (label, file, o) => h('div', { class: 'meta' }, h('b', {}, label), h('span', { class: 'dim' }, `out/${file} · ${mb(o.size)} · ${ago(o.mtime)}`));
  const video = (key, label, file) => {
    const o = m.outputs[key];
    if (!o) return h('div', { class: 'result missing' }, `${label}: 아직 없음 (out/${file})`);
    return h('div', { class: 'result' }, h('video', { src: `${base}/${file}?v=${Math.round(o.mtime)}`, controls: true, preload: 'metadata', playsInline: true }), meta(label, file, o));
  };
  const a = m.outputs.audio, v = m.outputs.voice, srt = m.outputs.srt;
  $('#results').replaceChildren(
    video('final', '최종본', 'final.mp4'),
    video('video', '렌더 (소리 없음)', 'video.mp4'),
    a ? h('div', { class: 'result' }, h('audio', { src: `${base}/audio.wav?v=${Math.round(a.mtime)}`, controls: true, preload: 'metadata' }), meta('소리', 'audio.wav', a))
      : h('div', { class: 'result missing' }, '소리: 아직 없음 (out/audio.wav)'),
    ...(m.hasNarration ? [v
      ? h('div', { class: 'result' }, h('audio', { src: `${base}/voice/voice.wav?v=${Math.round(v.mtime)}`, controls: true, preload: 'metadata' }),
        h('div', { class: 'meta' }, h('b', {}, '내레이션'), h('span', { class: 'dim' },
          srt ? h('a', { href: `${base}/subtitles.srt?v=${Math.round(srt.mtime)}`, download: 'subtitles.srt' }, '자막 파일(.srt)') : '',
          ` · out/voice/voice.wav · ${ago(v.mtime)}`)))
      : h('div', { class: 'result missing' }, '내레이션: 아직 없음 (out/voice/voice.wav)')] : []),
  );
}

const KIND_OF_LABEL = { '내레이션 (목소리)': 'voice', '내레이션 (단어 시각)': 'voice', '스틸': 'stills', '효과음·음악': 'audio', '영상 렌더': 'video', '합치기': 'mux', 'YouTube 업로드': 'upload' };
const PRIVACY = { private: '비공개', unlisted: '일부 공개', public: '공개' };
const when = (iso) => new Date(iso).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const privacyWord = (u) => (u.publishAt ? `예약 공개 ${when(u.publishAt)}` : PRIVACY[u.privacy] || u.privacy);
const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
function syncShow(form, value) { $$('[data-show]', form).forEach((el) => { el.hidden = el.dataset.show !== value; }); }
function renderSteps() {
  const m = S.meta;
  if (!m) return;
  const st = (sel, o, missing) => {
    const el = $(sel);
    el.className = 'step-state' + (o ? ' ok' : '');
    el.textContent = o ? `있음 · ${ago(o.mtime)}` : missing || '아직 없음';
  };
  st('#st-voice', m.outputs.voice);
  if (m.voiceName && m.outputs.voice) $('#st-voice').textContent += ` · ${m.voiceName}`;
  st('#st-audio', m.outputs.audio, m.hasAudioPy ? null : 'audio.py 없음');
  st('#st-video', m.outputs.video);
  st('#st-final', m.outputs.final);
  const busy = S.job?.status === 'running';
  $$('[data-run]').forEach((b) => { b.disabled = busy || (b.dataset.run === 'audio' && !m.hasAudioPy); });
  const up = m.upload, stU = $('#st-upload');
  stU.className = 'step-state' + (up ? ' ok' : '');
  if (up) stU.replaceChildren(`올림 · ${privacyWord(up)} · ${ago(up.uploadedAt)} · `, link(up.url, '보기'), ' · ', link(up.studio, 'Studio'));
  else stU.textContent = m.outputs.final ? '아직 안 올림' : '최종본(합치기)이 있어야 올릴 수 있습니다';
  $('#p-upload').disabled = busy || !m.outputs.final;
  const del = $('#p-delete'), mine = busy && S.job.slug === m.slug;
  del.disabled = mine;
  del.title = mine ? '이 프로젝트의 작업이 실행 중이라 지울 수 없습니다' : '프로젝트 폴더를 휴지통으로 옮기기';
  $('.step[data-kind="voice"]').hidden = !m.hasNarration;
  $$('.step:not([hidden]) .step-n').forEach((el, i) => { el.textContent = String(i + 1); });
  const chain = [m.hasNarration && '내레이션', m.hasAudioPy && '소리', '렌더', (m.hasAudioPy || m.hasNarration) && '합치기'].filter(Boolean);
  $('#run-all').textContent = chain.length > 1 ? `${chain.join(' → ')} 한 번에` : '영상 렌더';
  const activeKind = busy && S.job.slug === m.slug ? KIND_OF_LABEL[S.job.steps[S.job.step]] : null;
  $$('.step').forEach((el) => el.classList.toggle('active', el.dataset.kind === activeKind));
}

function fillSettings() {
  const m = S.meta, f = $('#settings-form').elements;
  f.namedItem('title').value = m.title;
  const sel = f.namedItem('preset'), p = presetOf(m);
  sel.querySelector('option[value=""]')?.remove();
  if (!p) sel.append(h('option', { value: '' }, `직접 지정 · ${m.width}×${m.height}`));
  sel.value = p;
  f.namedItem('fps').value = String(m.fps);
  f.namedItem('duration').value = m.duration;
  f.namedItem('grain').value = m.grain;
  f.namedItem('notes').value = m.notes;
}

$('#settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements, body = {
    title: f.namedItem('title').value, fps: +f.namedItem('fps').value, duration: +f.namedItem('duration').value,
    grain: +f.namedItem('grain').value, notes: f.namedItem('notes').value,
  };
  if (f.namedItem('preset').value) body.preset = f.namedItem('preset').value;
  try {
    S.meta = await api(`/api/projects/${S.current}`, { method: 'PUT', body });
    toast('저장했습니다');
    S.projects = await api('/api/projects'); renderProjectList(); renderHead();
  } catch (err) { toast(err.message, true); }
});

function requestText(m, style = m.style) {
  const spec = `${m.width}×${m.height}, ${m.fps}fps, ${m.duration}초`;
  const keep = '페이지 규약(READY·render(t)·DUR)과 project.json·cues.json·audio.py 구성은 유지해줘.';
  const lines = [];
  if (style?.source === 'lemo') {
    lines.push(`Lemo-Opuscar의 ${style.name} (${style.slug}) 스타일로 영상을 만들어줘.`);
    lines.push(`작업 폴더는 스튜디오 프로젝트 projects/${m.slug}/ (${spec}). 소리는 out/audio.wav 로 내줘.`);
  } else if (style?.source === 'mg') {
    lines.push(`refs/mg-styles-15/prompts/${style.slug}.md 의 기법을 참고해서 projects/${m.slug}/index.html 영상을 만들어줘 (${spec}).`);
    lines.push(keep);
  } else {
    lines.push(`스튜디오 프로젝트 projects/${m.slug}/index.html 영상을 고쳐줘 (${spec}).`);
    lines.push(keep);
  }
  if (m.notes) lines.push(`메모: ${m.notes}`);
  lines.push('주제·요청: ');
  return lines.join('\n');
}

$('#p-request').onclick = async () => { await copyText(requestText(S.meta)); toast('요청문을 복사했습니다. Claude Code에 붙여 넣고 끝에 내용을 채우세요.'); };
$('#p-folder').onclick = () => api(`/api/projects/${S.current}/reveal`, { method: 'POST', body: {} }).catch((e) => toast(e.message, true));

// ───────────────────────────── 삭제 (휴지통으로) ─────────────────────────────
function deleteSummary(m) {
  const o = m.outputs, items = [];
  const add = (label, file, x) => x && items.push(h('li', {}, `${label} `, h('span', { class: 'dim' }, `out/${file} · ${mb(x.size)}`)));
  add('최종본', 'final.mp4', o.final);
  add('렌더 영상', 'video.mp4', o.video);
  add('소리', 'audio.wav', o.audio);
  add('내레이션', 'voice/voice.wav', o.voice);
  add('자막', 'subtitles.srt', o.srt);
  if (m.stills.length) items.push(h('li', {}, `스틸 ${m.stills.length}장`));
  items.push(h('li', {}, '영상 페이지와 설정 ', h('span', { class: 'dim' }, items.length ? 'index.html, project.json …' : 'index.html, project.json … (결과물은 아직 없음)')));
  return items;
}

$('#p-delete').onclick = () => {
  const m = S.meta;
  if (!m) return;
  $('#del-title').textContent = m.title;
  $('#del-path').textContent = `projects/${m.slug}`;
  $('#del-list').replaceChildren(...deleteSummary(m));
  $('#del-error').textContent = '';
  $('#del-ok').disabled = false;
  $('#del-dlg').dataset.slug = m.slug;
  $('#del-dlg').showModal();
};

$('#del-form').addEventListener('submit', async (e) => {
  if (e.submitter?.value !== 'ok') return;   // 닫기: 그냥 닫힌다
  e.preventDefault();
  const slug = $('#del-dlg').dataset.slug, ok = $('#del-ok');
  ok.disabled = true;
  $('#del-error').textContent = '';
  const isCurrent = slug === S.current;
  if (isCurrent) { S.viewer.pause(); S.watch?.close(); S.watch = null; }
  try {
    await api(`/api/projects/${slug}`, { method: 'DELETE', body: { confirm: slug } });
  } catch (err) {
    $('#del-error').textContent = err.message;
    ok.disabled = false;
    if (isCurrent && S.current === slug) watchProject(slug);
    return;
  }
  $('#del-dlg').close();
  if (localStorage.getItem('studio.project') === slug) localStorage.removeItem('studio.project');
  if (S.current === slug) S.current = null;
  await loadProjects();
  toast(`projects/${slug} 를 휴지통으로 옮겼습니다`);
});

// ───────────────────────────── 작업 ─────────────────────────────
$$('[data-run]').forEach((b) => b.addEventListener('click', () => runJob(b.dataset.run)));

async function runJob(kind) {
  if (!S.current) return;
  const body = { kind };
  if (kind === 'stills') body.times = $('#still-times').value;
  try { attachJob(await api(`/api/projects/${S.current}/jobs`, { method: 'POST', body })); }
  catch (e) { toast(e.message, true); }
}

const JOB_NAME = { voice: '내레이션', stills: '스틸', audio: '효과음·음악', video: '영상 렌더', mux: '합치기', all: '한 번에', upload: 'YouTube 업로드', auto: '자동 제작' };
function setJobState(job) {
  const el = $('#job-state');
  const word = { running: '실행 중', done: '완료', failed: '실패', cancelled: '취소됨' }[job.status] || job.status;
  const step = job.status === 'running' && job.steps.length > 1 ? ` (${job.step + 1}/${job.steps.length} ${job.steps[job.step] || ''})` : '';
  el.className = 'job-state ' + job.status;
  el.textContent = `· ${job.slug} · ${JOB_NAME[job.kind] || job.kind} · ${word}${step}`;
  $('#job-cancel').hidden = job.status !== 'running';
}

function appendLog(ev) {
  const log = $('#log');
  const stick = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
  let cls = '';
  if (ev.stream === 'sys') cls = ev.line.startsWith('✔') ? 'ok' : ev.line.startsWith('✖') ? 'err' : 'sys';
  else if (/error|오류|fail|traceback|exception|✗/i.test(ev.line)) cls = 'err';
  log.append(h('span', { class: cls }, ev.line + '\n'));
  while (log.childNodes.length > 1500) log.firstChild.remove();
  if (stick) log.scrollTop = log.scrollHeight;
}

function attachJob(job, { quiet = false } = {}) {
  S.jobES?.close();
  S.job = job;
  $('#log').replaceChildren();
  setJobState(job); renderSteps();
  const es = new EventSource(`/api/jobs/${job.id}/events`);
  S.jobES = es;
  es.onmessage = (e) => {
    const ev = JSON.parse(e.data);
    if (ev.type === 'log') return appendLog(ev);
    if (ev.type !== 'status') return;
    Object.assign(S.job, { status: ev.status, step: ev.step, steps: ev.steps, error: ev.error });
    setJobState(S.job); renderSteps();
    if (ev.status !== 'running') {
      es.close(); S.jobES = null;
      if (S.job.slug === S.current) refreshMeta();
      if (quiet) return;
      if (ev.status === 'done') toast(`${JOB_NAME[S.job.kind]} 완료`);
      else toast(S.job.error || '작업이 멈췄습니다', true);
    }
  };
}

$('#job-cancel').onclick = () => S.job && api(`/api/jobs/${S.job.id}/cancel`, { method: 'POST', body: {} }).catch((e) => toast(e.message, true));

// ───────────────────────────── 새 프로젝트 ─────────────────────────────
$('#new-btn').onclick = () => { $('#new-form').reset(); $('#new-error').textContent = ''; $('#new-dlg').showModal(); };
$('#new-form').addEventListener('submit', async (e) => {
  if (e.submitter?.value !== 'ok') return;
  e.preventDefault();
  const f = e.target.elements;
  const body = { slug: f.namedItem('slug').value.trim(), title: f.namedItem('title').value.trim() || f.namedItem('slug').value.trim(),
    preset: f.namedItem('preset').value, fps: +f.namedItem('fps').value, duration: +f.namedItem('duration').value };
  try {
    const meta = await api('/api/projects', { method: 'POST', body });
    $('#new-dlg').close();
    showTab('projects');
    await loadProjects(meta.slug);
    toast(`projects/${meta.slug} 를 만들었습니다`);
  } catch (err) { $('#new-error').textContent = err.message; }
});

// ───────────────────────────── 스타일 ─────────────────────────────
// 제3자 마크다운을 안전하게: 글자 노드로만 만든다. 링크는 http(s)만.
function inline(text) {
  const s = String(text).replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-zA-Z][^>]*>/g, '');
  const out = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1]) out.push(h('code', {}, m[1].slice(1, -1)));
    else if (m[2]) out.push(h('strong', {}, m[2].slice(2, -2)));
    else if (/^https?:\/\//.test(m[5])) out.push(h('a', { href: m[5], target: '_blank', rel: 'noopener noreferrer' }, m[4]));
    else out.push(m[4]);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
function markdown(src) {
  const lines = String(src).replace(/\r/g, '').split('\n');
  const root = h('div', { class: 'md' });
  const isBlock = (l) => /^(```|#{1,6}\s|\s*[-*]\s|\s*\d+\.\s|>|\s*\|)/.test(l);
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      root.append(h('pre', {}, h('code', {}, buf.join('\n'))));
    } else if (/^#{1,6}\s/.test(l)) {
      const n = l.match(/^#+/)[0].length;
      root.append(h('h' + Math.min(6, n + 1), {}, inline(l.replace(/^#+\s+/, ''))));
      i++;
    } else if (/^\s*\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const body = rows.filter((r) => !/^\s*\|?\s*:?-{2,}/.test(r));
      root.append(h('table', {}, body.map((r, k) => h('tr', {}, cells(r).map((c) => h(k === 0 ? 'th' : 'td', {}, inline(c)))))));
    } else if (/^\s*([-*]|\d+\.)\s/.test(l)) {
      const ordered = /^\s*\d+\./.test(l), items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, '');
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s/.test(lines[i])) item += ' ' + lines[i++].trim();
        items.push(item);
      }
      root.append(h(ordered ? 'ol' : 'ul', {}, items.map((it) => h('li', {}, inline(it)))));
    } else if (/^>/.test(l)) {
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      root.append(h('blockquote', {}, inline(buf.join(' '))));
    } else if (!l.trim()) {
      i++;
    } else {
      const buf = [];
      while (i < lines.length && lines[i].trim() && !isBlock(lines[i])) buf.push(lines[i++].trim());
      const text = buf.join(' ');
      if (text.replace(/<[^>]*>|<!--[\s\S]*?-->/g, '').trim()) root.append(h('p', {}, inline(text)));
    }
  }
  return root;
}

async function loadStyles() {
  if (!S.styles) {
    S.styles = await api('/api/styles');
    $('#n-lemo').textContent = S.styles.lemo.length;
    $('#n-mg').textContent = S.styles.mg.length;
  }
  renderCats();
  renderStyleGrid();
}

function renderCats() {
  const cats = [...new Set(S.styles[S.styleSrc].map((s) => s.category).filter(Boolean))].sort();
  const sel = $('#style-cat');
  sel.replaceChildren(h('option', { value: '' }, '모든 분류'), ...cats.map((c) => h('option', { value: c }, c)));
  sel.hidden = cats.length < 2;
}

function renderStyleGrid() {
  const q = $('#style-q').value.trim().toLowerCase(), cat = $('#style-cat').value;
  const list = S.styles[S.styleSrc].filter((s) => (!cat || s.category === cat) &&
    (!q || [s.name, s.nameCn, s.slug, s.category, s.film, s.line, ...s.uses].join(' ').toLowerCase().includes(q)));
  $('#style-count').textContent = `${list.length}개`;
  const on = (s) => S.styleSel && S.styleSel.source === s.source && S.styleSel.slug === s.slug;
  $('#style-grid').replaceChildren(...list.map((s) => h('button', { class: 'style-card' + (on(s) ? ' on' : ''), onclick: () => openStyle(s) },
    h('span', { class: 'num' }, s.num ? `#${s.num} · ${s.slug}` : s.slug),
    h('span', { class: 'nm' }, s.name),
    s.nameCn && h('span', { class: 'cn' }, s.nameCn),
    s.line && h('span', { class: 'ln' }, s.line),
    h('span', { class: 'chips' },
      s.category && h('span', { class: 'chip cat' }, s.category),
      s.uses.slice(0, 3).map((u) => h('span', { class: 'chip' }, u)),
      s.portrait && h('span', { class: 'chip' }, '9:16'),
      s.dur ? h('span', { class: 'chip' }, `데모 ${Math.round(s.dur)}초`) : null))));
  if (!list.length) $('#style-grid').append(h('p', { class: 'dim' }, '맞는 스타일이 없습니다.'));
}

$$('#style-src button').forEach((b) => b.addEventListener('click', () => {
  S.styleSrc = b.dataset.src;
  $$('#style-src button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('#style-cat').value = '';
  renderCats(); renderStyleGrid();
}));
$('#style-q').addEventListener('input', () => renderStyleGrid());
$('#style-cat').addEventListener('change', () => renderStyleGrid());

function closeReader() {
  S.readerViewer?.destroy(); S.readerViewer = null;
  S.styleSel = null;
  $('#reader').hidden = true;
  renderStyleGrid();
}

async function loadDoc(s, which, box) {
  box.replaceChildren(h('p', { class: 'dim' }, '불러오는 중…'));
  try {
    const { text } = await api(`/api/styles/${s.source}/${s.slug}/doc?which=${which}`);
    box.replaceWith(Object.assign(markdown(text), { id: box.id }));
  } catch (e) { box.replaceChildren(h('p', { class: 'dim' }, e.message)); }
}

function openStyle(s) {
  S.readerViewer?.destroy(); S.readerViewer = null;
  S.styleSel = s;
  renderStyleGrid();
  const r = $('#reader');
  r.hidden = false;

  const style = { source: s.source, slug: s.slug, name: s.name };
  const projSel = h('select', { class: 'input', 'aria-label': '프로젝트' },
    S.projects.map((p) => h('option', { value: p.slug, selected: p.slug === S.current }, `${p.title} (${p.slug})`)));
  const pick = () => S.projects.find((p) => p.slug === projSel.value);
  const tools = h('div', { class: 'tools' },
    h('a', { class: 'btn', href: s.gallery, target: '_blank', rel: 'noopener noreferrer' }, '갤러리에서 보기 ↗'),
    S.projects.length ? [
      projSel,
      h('button', { class: 'btn', onclick: async () => {
        try { await api(`/api/projects/${projSel.value}`, { method: 'PUT', body: { style } }); toast(`${projSel.value} 에 ${s.name} 지정`); if (projSel.value === S.current) refreshMeta(); }
        catch (e) { toast(e.message, true); }
      } }, '프로젝트에 지정'),
      h('button', { class: 'btn primary', onclick: async () => {
        await copyText(requestText(pick(), style));
        toast('요청문을 복사했습니다. Claude Code에 붙여 넣고 주제를 채우세요.');
      } }, '요청문 복사'),
    ] : h('span', { class: 'dim' }, '프로젝트를 만들면 여기서 스타일을 지정할 수 있습니다.'));

  const demo = h('div');
  if (s.source === 'mg') {
    const mgO = originOf(S.config.ports.mg);
    if (s.hasVideo) demo.append(h('div', { class: 'demo' }, h('video', { src: `${mgO}/demos/${s.slug}/out/video.mp4`, controls: true, preload: 'metadata', playsInline: true })));
    else {
      demo.append(
        h('button', { class: 'btn', onclick: () => {
          const box = h('div', { class: 'demo' });
          demo.replaceChildren(box);
          S.readerViewer = new Viewer(box, { compact: true });
          S.readerViewer.load({ origin: mgO, src: `/demos/${s.slug}/index.html`, w: s.w, h: s.h, dur: s.dur, fps: s.fps });
        } }, '데모 실시간 미리보기'),
        h('p', { class: 'note' }, '원본 데모 코드를 그대로 돌립니다. 무거운 데모는 느릴 수 있습니다.'),
        s.fontsMissing?.length ? h('p', { class: 'note' }, `이 데모가 쓰는 글꼴 중 없는 것: ${s.fontsMissing.join(', ')}. `,
          '받지 않으면 미리보기가 멈추거나 다른 글꼴로 보입니다. 받는 곳: ', h('code', {}, 'refs/mg-styles-15/assets/fonts/README.md')) : '');
    }
  }

  const docBox = h('div', { id: 'doc' });
  const tabs = s.source === 'lemo'
    ? h('div', { class: 'doc-tabs', role: 'tablist' }, ['STYLE.md', 'DEMO.md'].map((name, k) => h('button', { role: 'tab', 'aria-selected': String(k === 0), onclick: (e) => {
      $$('.doc-tabs button', r).forEach((x) => x.setAttribute('aria-selected', String(x === e.currentTarget)));
      loadDoc(s, k ? 'demo' : 'style', $('#doc', r));
    } }, name)))
    : h('div', { class: 'doc-tabs' }, h('button', { 'aria-selected': 'true' }, `prompts/${s.slug}.md`));

  r.replaceChildren(
    h('div', { class: 'reader-head' },
      h('div', {},
        h('div', { class: 'dim' }, s.source === 'lemo' ? `Lemo-Opuscar #${s.num} · ${s.category}` : `mg-styles-15 · ${s.w}×${s.h} ${s.fps}fps`),
        h('h2', {}, s.name),
        s.nameCn && h('div', { class: 'dim' }, s.nameCn)),
      h('button', { class: 'btn small', onclick: closeReader }, '닫기')),
    s.film && h('p', {}, h('strong', {}, s.film), s.line ? ` — ${s.line}` : ''),
    tools, demo, tabs, docBox,
    h('p', { class: 'license-note' }, s.source === 'lemo'
      ? 'Lemo-Opuscar 문서는 CC BY-NC입니다. 내 영상을 만들려고 따르고 고쳐 쓰는 것은 되지만, 문서를 재배포하거나 팔 수는 없습니다.'
      : 'mg-styles-15: MIT.'));
  r.scrollTop = 0;
  loadDoc(s, 'style', docBox);
}

// ───────────────────────────── YouTube 업로드 (프로젝트) ─────────────────────────────
function defaultPublishLocal() {
  const d = new Date(Date.now() + 24 * 3600 * 1000); d.setHours(18, 0, 0, 0);
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`;
}

$('#p-upload').onclick = async () => {
  const m = S.meta;
  if (!m) return;
  const f = $('#up-form').elements;
  let info;
  try { info = await api(`/api/projects/${m.slug}/youtube`); } catch (e) { return toast(e.message, true); }
  const y = info.youtube || {};
  f.namedItem('title').value = y.title || m.title;
  f.namedItem('description').value = y.description || '';
  f.namedItem('tags').value = (y.tags || []).join(', ');
  f.namedItem('privacy').value = 'private';
  f.namedItem('publishAt').value = defaultPublishLocal();
  f.namedItem('syntheticMedia').checked = y.syntheticMedia ?? info.defaults.syntheticMedia;
  f.namedItem('madeForKids').checked = y.madeForKids ?? info.defaults.madeForKids;
  f.namedItem('force').checked = false;
  $('#up-force-row').hidden = !m.upload;
  $('#up-prev').replaceChildren(...(m.upload ? ['이미 올린 적 있음: ', link(m.upload.url, m.upload.url), ` (${privacyWord(m.upload)}, ${ago(m.upload.uploadedAt)})`] : []));
  $('#up-channel').textContent = info.connected ? `채널: ${info.channel?.title || '(이름 모름)'} · 올린 영상의 공개 전환은 YouTube Studio 에서 합니다.`
    : 'YouTube 에 연결돼 있지 않습니다. 자동화 탭에서 먼저 연결하세요. (지금은 "저장만" 할 수 있습니다)';
  $('#up-ok').disabled = !info.connected;
  $('#up-error').textContent = '';
  syncShow($('#up-form'), 'private');
  $('#up-dlg').showModal();
};
$('#up-form').elements.namedItem('privacy').addEventListener('change', (e) => syncShow($('#up-form'), e.target.value));
$('#up-form').addEventListener('submit', async (e) => {
  const v = e.submitter?.value;
  if (v !== 'ok' && v !== 'save') return;
  e.preventDefault();
  const f = e.target.elements, slug = S.current, err = $('#up-error');
  const body = { title: f.namedItem('title').value.trim(), description: f.namedItem('description').value, tags: f.namedItem('tags').value,
    syntheticMedia: f.namedItem('syntheticMedia').checked, madeForKids: f.namedItem('madeForKids').checked };
  if (!body.title) { err.textContent = '제목을 쓰세요.'; return; }
  try { await api(`/api/projects/${slug}/youtube`, { method: 'PUT', body }); } catch (x) { err.textContent = x.message; return; }
  if (v === 'save') { $('#up-dlg').close(); toast('youtube.json 에 저장했습니다'); return; }
  const pv = f.namedItem('privacy').value;
  const job = { kind: 'upload', privacy: pv === 'unlisted' ? 'unlisted' : 'private', force: f.namedItem('force').checked };
  if (pv === 'scheduled') {
    const d = new Date(f.namedItem('publishAt').value);
    if (!(d > new Date(Date.now() + 5 * 60 * 1000))) { err.textContent = '공개 시각은 지금보다 5분 이상 뒤로 정하세요.'; return; }
    job.publishAt = d.toISOString();
  }
  try {
    attachJob(await api(`/api/projects/${slug}/jobs`, { method: 'POST', body: job }));
    $('#up-dlg').close();
    toast('올리기 시작. 진행은 오른쪽 로그에 나옵니다.');
  } catch (x) { err.textContent = x.message; }
});

// ───────────────────────────── 자동화 ─────────────────────────────
const ST_WORD = { queued: '대기', running: '만드는 중', 'script-review': '대본 확인', held: '확인 필요', done: '완성', uploaded: '올림', failed: '실패' };
const phaseLabel = (p) => S.auto?.phases.find((x) => x.key === p)?.label || p;

async function loadAuto({ quiet = false } = {}) {
  try {
    const [a, y, jl] = await Promise.all([api('/api/auto'), api('/api/youtube'), api('/api/jobs')]);
    S.auto = a; S.yt = y;
    const last = jl.find((j) => j.kind === 'auto');
    if (last && S.autoJob?.id !== last.id) attachAutoJob(last);
  } catch (e) { if (!quiet) toast(e.message, true); return; }
  renderAuto();
  renderYT();
}

function baseOptions(sel, value, forAdd) {
  const opts = forAdd
    ? [['', `설정값 따름 (${S.auto.settings.base || '기본 템플릿'})`], ['__template', '스튜디오 기본 템플릿 (기본 모션 그래픽)']]
    : [['', '스튜디오 기본 템플릿 (기본 모션 그래픽)']];
  for (const p of S.projects) opts.push([p.slug, `${p.title} (${p.slug})`]);
  sel.replaceChildren(...opts.map(([v, t]) => h('option', { value: v }, t)));
  sel.value = opts.some(([v]) => v === value) ? value : '';
}

function renderAuto() {
  const A = S.auto;
  if (!A) return;
  const attention = A.items.filter((x) => ['script-review', 'held', 'failed'].includes(x.status)).length;
  $('#auto-dot').hidden = !attention;
  if ($('#tab-auto').hidden) return;
  const queued = A.items.filter((x) => x.status === 'queued').length;
  $('#auto-count').textContent = A.items.length ? `${A.items.length}개 · 대기 ${queued}` : '';
  const busy = S.autoJob?.status === 'running' || S.job?.status === 'running';
  $('#auto-run').disabled = busy || !queued;
  const addBase = $('#auto-add').elements.namedItem('base'), addVerse = $('#auto-add').elements.namedItem('verse');
  const keep = addBase.value, keepV = addVerse.value;
  baseOptions(addBase, keep, true);
  addVerse.replaceChildren(h('option', { value: '' }, '쇼츠 (바탕 고르기)'), ...Object.entries(A.verses || {}).map(([k, v]) =>
    h('option', { value: k, disabled: !v.ready, title: `${v.about} · 스타일 ${v.styles.join(', ')}` }, `관측루페 ${v.name} · 10분${v.ready ? '' : ' (준비 중)'}`)));
  addVerse.value = keepV && A.verses?.[keepV]?.ready ? keepV : '';
  addBase.disabled = !!addVerse.value;
  addVerse.onchange = () => { addBase.disabled = !!addVerse.value; };
  $('#auto-items').replaceChildren(...(A.items.length ? A.items.map((it) => renderItem(it, busy))
    : [h('li', { class: 'dim', style: 'list-style:none' }, '아직 주제가 없습니다. 위에 주제를 쓰고 추가하세요. 맨 위 주제부터 만듭니다.')]));
  fillAutoSettings();
  if (!A.claude) $('#auto-count').textContent += ' · claude 명령을 찾지 못함';
}

function renderItem(it, busy) {
  const cost = Object.values(it.cost || {}).reduce((a, b) => a + (+b || 0), 0);
  const word = it.status === 'queued' && it.phase && it.phase !== 'prepare' ? `대기 · ${phaseLabel(it.phase)}부터`
    : it.status === 'running' ? `만드는 중 · ${phaseLabel(it.phase)}`
      : it.status === 'uploaded' ? (it.video?.publishAt ? `예약 공개 ${when(it.video.publishAt)}` : `올림 · ${PRIVACY[it.video?.privacy] || '비공개'}`)
        : ST_WORD[it.status] || it.status;
  const B = (label, fn, o = {}) => h('button', { class: 'btn small' + (o.primary ? ' primary' : '') + (o.danger ? ' danger' : ''), disabled: o.disabled, title: o.title, onclick: fn }, label);
  const go = (action, extra = {}) => () => itemAct(it, action, extra);
  const del = () => B('삭제', () => itemDelete(it), { danger: true, title: '목록에서만 지웁니다. 프로젝트 폴더는 남습니다.' });
  let actions = [];
  switch (it.status) {
    case 'queued': actions = [B('지금 만들기', () => autoRun(it.id), { primary: true, disabled: busy }), B('↑', go('up', { start: false }), { title: '위로' }), B('↓', go('down', { start: false }), { title: '아래로' }), del()]; break;
    case 'script-review': actions = [B('승인하고 계속', go('approve'), { primary: true, disabled: busy }),
      B('다시 쓰기', () => { const n = prompt('대본을 다시 씁니다. 메모를 고치세요 (원하는 점·고칠 점):', it.notes || ''); if (n !== null) itemAct(it, 'rewrite', { notes: n }); }, { disabled: busy }), del()]; break;
    case 'held': actions = [B('그래도 계속', go('force'), { primary: true, disabled: busy, title: '이 문제를 받아들이고 다음 단계부터 계속' }),
      B('그림부터 다시', go('retry', { from: 'visual' }), { disabled: busy }), B('다시 시도', go('retry'), { disabled: busy, title: '멈춘 단계부터 다시' }), del()]; break;
    case 'failed': actions = [B('다시 시도', go('retry'), { primary: true, disabled: busy, title: '멈춘 단계부터 이어서' }),
      B('대본부터', go('retry', { from: 'script' }), { disabled: busy }), del()]; break;
    case 'done': actions = [B('올리기', go('upload'), { primary: true, disabled: busy || !S.yt?.connected, title: S.yt?.connected ? '비공개로 올리기' : 'YouTube 에 먼저 연결하세요' }), del()]; break;
    case 'uploaded': actions = [it.video?.url && link(it.video.url, 'YouTube'), it.video?.studio && link(it.video.studio, 'Studio'), del()].filter(Boolean); break;
  }
  const sub = [
    it.slug ? h('a', { href: '#', onclick: (e) => { e.preventDefault(); openFromAuto(it.slug); } }, `projects/${it.slug}`) : '프로젝트 아직 없음',
    it.verse ? ` · 관측루페 ${S.auto.verses?.[it.verse]?.name || it.verse}${it.epNo ? ` ${it.epNo}` : ''} · 10분` : ` · 바탕 ${it.base === null || it.base === undefined ? `${S.auto.settings.base || '기본 템플릿'} (설정)` : it.base || '기본 템플릿'}`,
    cost ? ` · Claude 약 ${cost.toFixed(2)}달러` : '', ` · ${ago(it.updatedAt)}`,
  ];
  const detail = [];
  if (it.notes) detail.push(h('div', { class: 'dim' }, `메모: ${it.notes}`));
  if (it.status === 'script-review' && it.script) {
    detail.push(h('div', { class: 'ttl' }, `제목: ${it.script.title}`),
      h('ol', {}, it.script.lines.map((l) => h('li', {}, l.text))),
      it.script.description && h('div', { class: 'dim', style: 'white-space:pre-wrap' }, it.script.description));
  }
  if (it.status === 'held') {
    detail.push(h('ul', { class: 'issues' }, (it.issues || []).map((x) => h('li', {}, x))));
    if (it.review?.summary) detail.push(h('div', { class: 'dim' }, `AI 검토 총평: ${it.review.summary}`));
  }
  if (it.status === 'failed' && it.error) detail.push(h('div', { class: 'err' }, it.error));
  if (it.note && ['done', 'uploaded'].includes(it.status)) detail.push(h('div', { class: 'dim' }, it.note));
  if (it.status === 'uploaded' && it.video) detail.push(h('div', {}, `${it.video.title || ''} · `, link(it.video.url, it.video.url)));
  if (it.warnings?.length) detail.push(h('div', { class: 'dim' }, '받아쓰기 경고 (들어 보고 판단):'), h('ul', { class: 'warn' }, it.warnings.map((x) => h('li', {}, x))));
  if (it.accepted?.length) detail.push(h('div', { class: 'dim' }, `받아들인 문제 ${it.accepted.length}개`));
  return h('li', { class: `auto-item ${it.status}` },
    h('div', { class: 'ai-head' }, h('span', { class: `chip st ${it.status}` }, word), h('span', { class: 'ai-topic' }, it.title && it.title !== it.topic ? `${it.topic} → ${it.title}` : it.topic),
      h('span', { class: 'ai-actions' }, actions)),
    h('div', { class: 'ai-sub' }, sub),
    detail.length ? h('div', { class: 'ai-detail' }, detail) : null);
}

async function openFromAuto(slug) {
  showTab('projects');
  await loadProjects(slug).catch(() => {});
}

async function itemAct(it, action, extra = {}) {
  try {
    const r = await api(`/api/auto/items/${it.id}/${action}`, { method: 'POST', body: { start: true, ...extra } });
    if (r.job) { attachAutoJob(r.job); toast('시작했습니다'); }
    else if (extra.start !== false && r.item?.status === 'queued') toast('대기열에 넣었습니다. 지금 다른 작업이 실행 중이면, 끝난 뒤 "지금 만들기"를 누르세요.');
  } catch (e) { toast(e.message, true); }
  loadAuto();
}

async function itemDelete(it) {
  if (!confirm(`"${it.topic}" 을 대기열에서 지울까요?${it.slug ? `\n프로젝트 폴더(projects/${it.slug})는 그대로 남습니다.` : ''}`)) return;
  try { await api(`/api/auto/items/${it.id}`, { method: 'DELETE', body: {} }); } catch (e) { toast(e.message, true); }
  loadAuto();
}

async function autoRun(itemId = null) {
  try {
    const r = await api('/api/auto/run', { method: 'POST', body: itemId ? { itemId } : {} });
    if (r.started) { attachAutoJob(r.job); toast(`자동 제작 시작: ${r.item.topic}`); } else toast(r.reason || '시작하지 않았습니다', true);
  } catch (e) { toast(e.message, true); }
  loadAuto();
}
$('#auto-run').onclick = () => autoRun();

$('#auto-add').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  try {
    const verse = f.namedItem('verse').value || undefined;
    await api('/api/auto/items', { method: 'POST', body: { topic: f.namedItem('topic').value, notes: f.namedItem('notes').value, verse, base: verse ? undefined : f.namedItem('base').value || undefined } });
    f.namedItem('topic').value = ''; f.namedItem('notes').value = '';
    toast('대기열에 추가했습니다');
  } catch (x) { toast(x.message, true); }
  loadAuto();
});

function setAutoJobState(job) {
  const word = { running: '실행 중', done: '완료', failed: '실패', cancelled: '취소됨' }[job.status] || job.status;
  const el = $('#auto-job-state');
  el.className = 'job-state ' + job.status;
  el.textContent = `· ${job.title || job.slug} · ${word}`;
  $('#auto-cancel').hidden = job.status !== 'running';
  $('#auto-steps').replaceChildren(...job.steps.map((label, i) => h('span', {
    class: job.status === 'done' ? (i <= job.step ? 'done' : '') : i < job.step ? 'done' : i === job.step ? (job.status === 'running' ? 'now' : 'bad') : '',
  }, label)));
}

function attachAutoJob(job) {
  S.autoES?.close();
  S.autoJob = { ...job };
  const log = $('#auto-log');
  log.replaceChildren();
  setAutoJobState(S.autoJob);
  const es = new EventSource(`/api/jobs/${job.id}/events`);
  S.autoES = es;
  es.onmessage = (e) => {
    const ev = JSON.parse(e.data);
    if (ev.type === 'log') {
      const stick = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
      let cls = '';
      if (ev.stream === 'sys') cls = ev.line.startsWith('✔') ? 'ok' : ev.line.startsWith('✖') ? 'err' : 'sys';
      else if (/^⚠|error|오류|traceback|✗/i.test(ev.line)) cls = 'err';
      log.append(h('span', { class: cls }, ev.line + '\n'));
      while (log.childNodes.length > 2000) log.firstChild.remove();
      if (stick) log.scrollTop = log.scrollHeight;
      return;
    }
    if (ev.type !== 'status') return;
    const was = S.autoJob.step;
    Object.assign(S.autoJob, { status: ev.status, step: ev.step, steps: ev.steps, error: ev.error, slug: ev.slug || S.autoJob.slug });
    setAutoJobState(S.autoJob);
    if (ev.step !== was) loadAuto({ quiet: true });
    if (ev.status !== 'running') { es.close(); S.autoES = null; loadAuto({ quiet: true }); }
  };
}
$('#auto-cancel').onclick = () => S.autoJob && api(`/api/jobs/${S.autoJob.id}/cancel`, { method: 'POST', body: {} }).catch((e) => toast(e.message, true));

// YouTube 연결 카드
function renderYT() {
  const y = S.yt;
  if (!y || $('#tab-auto').hidden) return;
  const box = { replaceChildren: (...kids) => $('#yt-body').replaceChildren(...kids.flat().filter((k) => k != null && k !== false && k !== '')) };
  const err = y.lastError && h('p', { class: 'yt-err' }, y.lastError);
  const pick = h('input', { type: 'file', accept: '.json,application/json', onchange: async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { S.yt = await api('/api/youtube/client', { method: 'POST', body: { json: JSON.parse(await file.text()) } }); toast('OAuth 클라이언트를 저장했습니다'); }
    catch (x) { toast(x.message, true); }
    renderYT();
  } });
  const pendingNote = y.pending && h('p', { class: 'dim' }, '브라우저에서 로그인을 기다리는 중… "Google에서 확인하지 않은 앱" 화면이 나오면 [고급] → [(앱 이름)(으)로 이동]을 누르고, 권한을 모두 허용하세요.',
    S.ytAuthUrl ? [' 창이 안 열렸으면 ', link(S.ytAuthUrl, '여기를 누르세요'), '.'] : '');
  if (!y.configured) {
    box.replaceChildren(
      h('p', {}, '처음 한 번만: Google Cloud 에서 "데스크톱 앱" OAuth 클라이언트를 만들어 넣습니다 (10~15분).'),
      h('ol', {},
        h('li', {}, link('https://console.cloud.google.com/projectcreate', 'Google Cloud 콘솔'), '에서 새 프로젝트를 만듭니다 (이름 예: my-youtube).'),
        h('li', {}, link('https://console.cloud.google.com/apis/library/youtube.googleapis.com', 'YouTube Data API v3'), ' 를 "사용"으로 켭니다. 성과 읽기(조회·유지율·노출)를 쓰려면 ', link('https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com', 'YouTube Analytics API'), '와 ', link('https://console.cloud.google.com/apis/library/youtubereporting.googleapis.com', 'YouTube Reporting API'), '도 켭니다.'),
        h('li', {}, link('https://console.cloud.google.com/auth/overview', 'Google 인증 플랫폼'), '에서 시작하기: 앱 이름(YouTube·YT 같은 말은 넣지 않는다)·지원 이메일, 대상은 "외부". ', link('https://console.cloud.google.com/auth/branding', '브랜딩'), '에 홈페이지·개인정보처리방침·약관 주소와 승인된 도메인을 넣고 "대상 → 앱 게시". (게시하지 않고 "테스트"로 두려면 "테스트 사용자"에 내 계정을 넣어야 하고, 7일마다 다시 연결해야 합니다)'),
        h('li', {}, link('https://console.cloud.google.com/auth/clients', '클라이언트'), ' → 클라이언트 만들기 → 애플리케이션 유형 "데스크톱 앱" → 만든 뒤 JSON 을 내려받습니다.'),
        h('li', {}, '그 JSON 파일을 아래에서 고릅니다.')),
      pick,
      h('p', { class: 'dim' }, '파일은 이 맥의 .secrets/youtube/ 에만 저장되고 Google 로그인에만 쓰입니다.'), err);
  } else if (!y.connected) {
    box.replaceChildren(
      h('p', {}, 'OAuth 클라이언트가 들어 있습니다. 이제 YouTube 채널이 있는 Google 계정으로 연결하세요.'),
      h('div', {}, h('button', { class: 'btn primary', onclick: ytConnect }, 'Google 계정으로 연결')),
      pendingNote,
      err,
      h('details', {}, h('summary', { class: 'dim', style: 'cursor:pointer' }, '클라이언트 JSON 바꾸기'), pick));
  } else {
    box.replaceChildren(
      h('div', { class: 'yt-ok' }, `✓ 연결됨: ${y.channel?.title || '(채널 이름 모름)'}`),
      y.connectedAt && h('p', { class: 'dim' }, `연결한 때: ${when(new Date(y.connectedAt).toISOString())}. 연결이 끊기면(권한 취소, 비밀번호 변경 등) [다시 연결]을 누르세요.`),
      pendingNote,
      h('p', { class: 'dim' }, '자동 제작한 영상은 설정대로 비공개(또는 예약 공개)로 올라갑니다. 공개 전환은 휴대폰의 YouTube Studio 앱에서 할 수 있습니다.'),
      y.analytics ? h('p', { class: 'dim' }, '분석 읽기: 허용됨 (성과 보고: node studio/auto/stats.mjs)')
        : h('p', {}, '분석 읽기 권한이 없습니다. 성과(조회·유지율·노출)를 읽으려면 [다시 연결]을 누르고 "YouTube 분석" 권한에도 체크하세요.'),
      err,
      h('div', { style: 'display:flex;gap:6px' }, h('button', { class: 'btn small', onclick: ytConnect, title: 'Google 로그인을 새로 합니다' }, '다시 연결'), h('button', { class: 'btn small', onclick: async () => {
        if (!confirm('YouTube 연결을 끊을까요? (Google 에도 권한 취소를 보냅니다)')) return;
        try { S.yt = await api('/api/youtube/disconnect', { method: 'POST', body: {} }); toast('연결을 끊었습니다'); } catch (x) { toast(x.message, true); }
        renderYT();
      } }, '연결 끊기')));
  }
}

async function ytConnect() {
  const w = window.open('about:blank', '_blank');   // 클릭한 순간에 열어야 팝업 차단을 피한다
  try {
    const { url } = await api('/api/youtube/connect', { method: 'POST', body: {} });
    S.ytAuthUrl = url;
    if (w) w.location = url;
    S.yt = { ...S.yt, pending: true, lastError: null };
    renderYT();
    const t0 = Date.now();
    const iv = setInterval(async () => {
      const y = await api('/api/youtube').catch(() => null);
      if (!y) return;
      S.yt = y;
      if (!y.pending || Date.now() - t0 > 10 * 60 * 1000) {   // 다시 연결할 때는 옛 연결이 남아 있으니 로그인이 끝날 때(pending 해제)까지 본다
        clearInterval(iv); S.ytAuthUrl = null; renderYT();
        if (y.connected && y.connectedAt >= t0) toast(`YouTube 연결됨: ${y.channel?.title || ''}`);
      }
    }, 2000);
  } catch (e) { w?.close(); toast(e.message, true); }
}

// 설정
function fillAutoSettings() {
  if (S.autoDirty) return;
  const s = S.auto.settings, f = $('#auto-settings').elements;
  baseOptions(f.namedItem('base'), s.base, false);
  f.namedItem('seconds').value = s.seconds;
  for (const k of ['approveScript', 'aiReview', 'aiDisclosure', 'madeForKids']) f.namedItem(k).checked = !!s[k];
  f.namedItem('upload').value = s.upload;
  f.namedItem('publishTime').value = s.publishTime;
  f.namedItem('publishMinHours').value = s.publishMinHours;
  f.namedItem('scheduleEnabled').checked = s.schedule.enabled;
  f.namedItem('scheduleTime').value = s.schedule.time;
  f.namedItem('perDay').value = s.perDay;
  f.namedItem('model').value = s.model;
  f.namedItem('effort').value = s.effort;
  for (const k of ['script', 'visual', 'review']) { f.namedItem(`budget.${k}`).value = s.budget[k]; f.namedItem(`minutes.${k}`).value = s.minutes[k]; }
  syncShow($('#auto-settings'), s.upload);
  const sc = S.auto.schedule;
  $('#sched-state').textContent = !s.schedule.enabled ? '꺼짐. 켜면 macOS launchd 에 예약을 등록합니다 (~/Library/LaunchAgents).'
    : sc.loaded ? `켜짐: 매일 ${s.schedule.time}, 대기열 맨 위 주제부터 (오늘 ${sc.doneToday}/${s.perDay}편). 그 시각에 맥이 잠자고 있으면 깨어날 때 돌고, 꺼져 있으면 건너뜁니다.`
      : '켜져 있지만 launchd 에 등록돼 있지 않습니다. 저장을 다시 누르세요.';
}
$('#auto-settings').addEventListener('input', () => { S.autoDirty = true; });
$('#auto-settings').elements.namedItem('upload').addEventListener('change', (e) => syncShow($('#auto-settings'), e.target.value));
$('#auto-settings').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements, n = (k) => +f.namedItem(k).value;
  const body = {
    base: f.namedItem('base').value, seconds: n('seconds'), upload: f.namedItem('upload').value,
    publishTime: f.namedItem('publishTime').value, publishMinHours: n('publishMinHours'), perDay: n('perDay'),
    model: f.namedItem('model').value.trim(), effort: f.namedItem('effort').value,
    schedule: { enabled: f.namedItem('scheduleEnabled').checked, time: f.namedItem('scheduleTime').value },
    budget: { script: n('budget.script'), visual: n('budget.visual'), review: n('budget.review') },
    minutes: { script: n('minutes.script'), visual: n('minutes.visual'), review: n('minutes.review') },
  };
  for (const k of ['approveScript', 'aiReview', 'aiDisclosure', 'madeForKids']) body[k] = f.namedItem(k).checked;
  try { await api('/api/auto/settings', { method: 'PUT', body }); S.autoDirty = false; toast('자동화 설정을 저장했습니다'); }
  catch (x) { toast(x.message, true); }
  loadAuto();
});

// ───────────────────────────── 탭·키보드·시작 ─────────────────────────────
function showTab(name) {
  $$('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  $('#tab-projects').hidden = name !== 'projects';
  $('#tab-styles').hidden = name !== 'styles';
  $('#tab-auto').hidden = name !== 'auto';
  if (name === 'auto') loadAuto();
  if (name !== 'projects') S.viewer?.pause();
  if (name !== 'styles') S.readerViewer?.pause();
  if (name === 'styles') loadStyles().catch((e) => toast(e.message, true));
  history.replaceState(null, '', name === 'projects' ? location.pathname : '#' + name);
}
$$('.tabs [data-tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
addEventListener('hashchange', () => showTab(location.hash === '#auto' ? 'auto' : location.hash === '#styles' ? 'styles' : 'projects'));

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, textarea, select, [contenteditable], dialog')) return;
  const v = !$('#tab-projects').hidden ? (S.current ? S.viewer : null) : !$('#tab-styles').hidden ? S.readerViewer : null;
  if (v && v.key(e)) e.preventDefault();
});

function renderHealth(items) {
  $('#health').replaceChildren(...items.map((i) => h('span', { class: i.ok ? '' : 'bad', title: i.ok ? i.detail : `${i.detail}\n해결: ${i.fix}` }, i.label)));
}

// 다른 곳(Claude Code 등)에서 프로젝트를 만들거나 렌더해도 화면이 따라오게 가볍게 살핀다
async function poll() {
  if (document.hidden) return;
  try {
    const list = await api('/api/projects');
    if (JSON.stringify(list.map((p) => [p.slug, p.title, p.width, p.height, p.duration])) !==
        JSON.stringify(S.projects.map((p) => [p.slug, p.title, p.width, p.height, p.duration]))) {
      S.projects = list; renderProjectList();
      if (!S.current && list.length) openProject(list[0].slug);
      if (S.current && !list.some((p) => p.slug === S.current)) showEmpty();
    }
    if (S.current && S.job?.status !== 'running') refreshMeta();
    if (!$('#tab-auto').hidden) loadAuto();
  } catch {}
}

async function start() {
  S.config = await api('/api/config');
  renderHealth(S.config.health);
  S.viewer = new Viewer($('#viewer'));
  await loadProjects();
  if (S.config.running) attachJob(S.config.running);
  if (location.hash === '#styles') showTab('styles');
  else if (location.hash === '#auto') showTab('auto');
  else loadAuto({ quiet: true });
  setInterval(poll, 5000);
}
start().catch((e) => toast('스튜디오 서버에 연결하지 못했습니다: ' + e.message, true));
