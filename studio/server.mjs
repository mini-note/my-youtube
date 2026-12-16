#!/usr/bin/env node
// my-youtube 웹 스튜디오: node studio/server.mjs  →  http://127.0.0.1:5173
//
// 세 개의 로컬 서버를 띄운다 (모두 127.0.0.1 전용):
//   :5173  스튜디오 화면 + 제어 API (작업 실행은 여기서만, POST는 Origin 검사)
//   :5174  영상 프로젝트(projects/<slug>/) 읽기 전용. /core·/node_modules·/styles 는 ~/lemo-opuscar 에서 (Lemo 페이지 호환)
//   :5175  refs/mg-styles-15 읽기 전용 (데모 미리보기)
// 영상 페이지는 루트 기준 절대 경로(/core/lib.js, /assets/fonts/…)를 쓰므로 루트마다 출처(포트)를 따로 둔다.
// 각 콘텐츠 서버의 /_player.html 이 같은 출처에서 영상 페이지를 iframe으로 열고, 스튜디오 화면과 postMessage로 주고받는다.
//
// 렌더는 Lemo-Opuscar core 도구(still.mjs, video.mjs, mux.sh)를 하위 프로세스로, 효과음·음악은 mgaudio 전용 venv로 실행한다.
// refs/ 와 ~/lemo-opuscar 에는 아무것도 쓰지 않는다.

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createYouTube } from './youtube.mjs';
import { createAuto } from './auto.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PUBLIC = path.join(HERE, 'public');
const TEMPLATE = path.join(HERE, 'template');
const PROJECTS = path.join(ROOT, 'projects');
const LIB = path.resolve(process.env.LEMO_LIB || path.join(os.homedir(), 'lemo-opuscar'));
const MG = path.join(ROOT, 'refs', 'mg-styles-15');
const MG_PY = path.join(MG, '.venv', 'bin', 'python');
// 내레이션 (시험 설치: tools/cosyvoice, tools/whisperx). 스크립트는 studio/voice/
const COSY_PY = path.join(ROOT, 'tools', 'cosyvoice', '.venv', 'bin', 'python');
const WX_PY = path.join(ROOT, 'tools', 'whisperx', '.venv', 'bin', 'python');
const VOICE_SCRIPTS = path.join(HERE, 'voice');
// YouTube 로그인 정보 (어느 콘텐츠 서버에서도 보내지 않는 곳)
const SECRETS = path.resolve(process.env.STUDIO_SECRETS || path.join(ROOT, '.secrets', 'youtube'));   // 시험용으로 바꿀 수 있다

const PORT = +(process.env.STUDIO_PORT || 5173);
const FILMS_PORT = PORT + 1;
const MG_PORT = PORT + 2;
const HOST = '127.0.0.1';
const STUDIO_ORIGINS = new Set([`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`]);

const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;
const RESERVED = new Set(['core', 'node_modules', 'styles', 'api']);
const PRESETS = { landscape: [1920, 1080], shorts: [1080, 1920], square: [1080, 1080] };

fs.mkdirSync(PROJECTS, { recursive: true });

// ───────────────────────────── 공통: 파일 보내기 ─────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.srt': 'text/plain; charset=utf-8', '.map': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
  '.glsl': 'text/plain', '.frag': 'text/plain', '.vert': 'text/plain', '.hdr': 'application/octet-stream', '.exr': 'application/octet-stream',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.ktx2': 'application/octet-stream',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
};

const hostOk = (req, port) => new RegExp(`^(127\\.0\\.0\\.1|localhost):${port}$`).test(req.headers.host || '');

// base 안의 파일만. 점으로 시작하는 경로 조각(.git, .venv, .env …)은 거부.
function inside(base, urlPath) {
  let u;
  try { u = decodeURIComponent(urlPath); } catch { return null; }
  if (u.includes('\0')) return null;
  if (u.split('/').some((s) => s.startsWith('.') && s.length > 0)) return null;
  const p = path.resolve(base, '.' + path.sep + u.replace(/^\/+/, ''));
  if (p !== base && !p.startsWith(base + path.sep)) return null;
  return p;
}

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}
const json = (res, code, obj) => send(res, code, JSON.stringify(obj), 'application/json; charset=utf-8');

// Range 지원(<video>·<audio> 탐색에 필요)
function sendFile(req, res, p, extraHeaders = {}) {
  let st;
  try { st = fs.statSync(p); } catch { return send(res, 404, 'not found'); }
  if (st.isDirectory()) { p = path.join(p, 'index.html'); try { st = fs.statSync(p); } catch { return send(res, 404, 'not found'); } }
  const type = MIME[path.extname(p).toLowerCase()] || 'application/octet-stream';
  const head = { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', ...extraHeaders };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (m && (m[1] || m[2])) {
    let a = m[1] ? +m[1] : st.size - +m[2], b = m[1] && m[2] ? +m[2] : st.size - 1;
    if (a < 0) a = 0;
    if (a >= st.size || b < a) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    b = Math.min(b, st.size - 1);
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(p, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { ...head, 'Content-Length': st.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(p).pipe(res);
}

// /_player.html: 스튜디오 화면만 이 플레이어를 조종할 수 있게 허용 출처를 넣어서 보낸다
function sendPlayer(res) {
  const html = fs.readFileSync(path.join(PUBLIC, 'player.html'), 'utf8')
    .replace('__STUDIO_ORIGINS__', JSON.stringify([...STUDIO_ORIGINS]));
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
}

// ───────────────────────────── 콘텐츠 서버 (읽기 전용) ─────────────────────────────
function contentServer(port, resolve) {
  return http.createServer((req, res) => {
    if (!hostOk(req, port)) return send(res, 403, 'bad host');
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'read only');
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/_player.html') return sendPlayer(res);
    const p = resolve(u.pathname);
    if (!p) return send(res, 403, 'outside root');
    sendFile(req, res, p);
  });
}

const LEMO_MOUNTS = ['/core/', '/node_modules/', '/styles/'];
const filmsServer = contentServer(FILMS_PORT, (pathname) => {
  if (LEMO_MOUNTS.some((m) => pathname.startsWith(m))) return inside(LIB, pathname);
  const slug = pathname.split('/')[1];
  if (!SLUG.test(slug || '')) return null;
  return inside(PROJECTS, pathname);
});
const mgServer = contentServer(MG_PORT, (pathname) => inside(MG, pathname));

// ───────────────────────────── 프로젝트 ─────────────────────────────
const projDir = (slug) => path.join(PROJECTS, slug);
const readJSON = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const fileInfo = (p) => { try { const s = fs.statSync(p); return s.isFile() && s.size > 0 ? { mtime: s.mtimeMs, size: s.size } : null; } catch { return null; } };

function projectMeta(slug) {
  const dir = projDir(slug);
  if (!fs.existsSync(path.join(dir, 'index.html'))) return null;
  const pj = readJSON(path.join(dir, 'project.json'), {});
  const width = +pj.width || 1920, height = +pj.height || 1080;
  const out = path.join(dir, 'out');
  let stills = [];
  try {
    stills = fs.readdirSync(path.join(out, 'stills')).filter((f) => /^t_[\d.]+\.jpg$/.test(f))
      .map((f) => ({ file: f, t: parseFloat(f.slice(2, -4)), mtime: fs.statSync(path.join(out, 'stills', f)).mtimeMs }))
      .sort((a, b) => a.t - b.t);
  } catch {}
  return {
    slug,
    title: String(pj.title || slug),
    width, height,
    fps: +pj.fps || 24,
    duration: +pj.duration || 10,
    grain: pj.grain === undefined ? 0 : +pj.grain,
    style: pj.style || null,
    notes: String(pj.notes || ''),
    hasAudioPy: fs.existsSync(path.join(dir, 'audio.py')),
    hasNarration: fs.existsSync(path.join(dir, 'narration.json')),
    voiceName: pj.voice && pj.voice.name ? String(pj.voice.name) : null,
    hasProjectJson: fs.existsSync(path.join(dir, 'project.json')),
    outputs: {
      video: fileInfo(path.join(out, 'video.mp4')),
      audio: fileInfo(path.join(out, 'audio.wav')),
      final: fileInfo(path.join(out, 'final.mp4')),
      voice: fileInfo(path.join(out, 'voice', 'voice.wav')),
      srt: fileInfo(path.join(out, 'subtitles.srt')),
    },
    hasYoutubeJson: fs.existsSync(path.join(dir, 'youtube.json')),
    upload: (() => { const u = readJSON(path.join(out, 'upload.json')); return u ? { url: u.url, studio: u.studio, privacy: u.privacy, publishAt: u.publishAt, uploadedAt: u.uploadedAt, title: u.title, sha256: u.sha256 } : null; })(),
    auto: pj.auto || null,
    stills,
    running: running && running.slug === slug ? running.id : null,
  };
}

function listProjects() {
  let names = [];
  try { names = fs.readdirSync(PROJECTS).filter((n) => SLUG.test(n)); } catch {}
  return names.map(projectMeta).filter(Boolean)
    .sort((a, b) => projMtime(b.slug) - projMtime(a.slug));
}
function projMtime(slug) {
  try { return fs.statSync(path.join(projDir(slug), 'index.html')).mtimeMs; } catch { return 0; }
}

function makeCues(duration) {
  const D = duration, r = (x) => Math.round(x * 1000) / 1000;
  const drop = r(Math.max(1, D * 0.42));
  const outro = r(Math.max(drop + 0.5, D - Math.min(2.5, D * 0.22)));
  const hits = [];
  for (let k = 0; k < 4; k++) hits.push(r(drop + (outro - drop) * (k / 4)));
  return {
    comment: '그림(index.html)과 소리(audio.py)가 함께 읽는 타이밍(초). 바꾸면 둘 다 따라간다.',
    title_in: r(Math.min(0.6, D * 0.08)),
    subtitle_in: r(Math.min(1.2, D * 0.16)),
    drop, hits, outro,
  };
}

function createProject({ slug, title, preset, fps, duration }) {
  if (!SLUG.test(slug || '') || RESERVED.has(slug)) throw new Error('이름은 영문 소문자·숫자·하이픈(-)만, 40자 이내로 쓰세요.');
  if (fs.existsSync(projDir(slug))) throw new Error(`projects/${slug} 가 이미 있습니다.`);
  const [width, height] = PRESETS[preset] || PRESETS.landscape;
  fps = [24, 30, 60].includes(+fps) ? +fps : 30;
  duration = Math.min(600, Math.max(3, +duration || 10));
  const dir = projDir(slug);
  fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
  for (const f of ['index.html', 'audio.py']) fs.copyFileSync(path.join(TEMPLATE, f), path.join(dir, f));
  const pj = { title: String(title || slug).slice(0, 120), width, height, fps, duration, grain: 0, style: null, notes: '' };
  fs.writeFileSync(path.join(dir, 'project.json'), JSON.stringify(pj, null, 2) + '\n');
  fs.writeFileSync(path.join(dir, 'cues.json'), JSON.stringify(makeCues(duration), null, 2) + '\n');
  return projectMeta(slug);
}

function updateProject(slug, body) {
  const p = path.join(projDir(slug), 'project.json');
  const pj = readJSON(p, {});
  if ('title' in body) pj.title = String(body.title).slice(0, 120);
  if ('notes' in body) pj.notes = String(body.notes).slice(0, 4000);
  if ('fps' in body && [24, 25, 30, 60].includes(+body.fps)) pj.fps = +body.fps;
  if ('duration' in body && +body.duration >= 1 && +body.duration <= 600) pj.duration = +body.duration;
  if ('grain' in body && +body.grain >= 0 && +body.grain <= 10) pj.grain = +body.grain;
  if ('preset' in body && PRESETS[body.preset]) [pj.width, pj.height] = PRESETS[body.preset];
  if ('style' in body) {
    const s = body.style;
    pj.style = s && ['lemo', 'mg'].includes(s.source) && /^[a-z0-9][a-z0-9-]{0,60}$/.test(s.slug)
      ? { source: s.source, slug: s.slug, name: String(s.name || s.slug).slice(0, 80) } : null;
  }
  fs.writeFileSync(p, JSON.stringify(pj, null, 2) + '\n');
  return projectMeta(slug);
}

// 삭제: 폴더를 macOS 휴지통으로 옮긴다(Finder에서 '되돌려 놓기' 가능). 영구 삭제는 하지 않는다.
const TRASH = '/usr/bin/trash';   // macOS 15부터 기본 명령
const watchers = new Map();       // slug → 열린 /watch 연결을 닫는 함수들
const deleting = new Set();

async function trashProject(slug) {
  if (running && running.slug === slug) {
    throw Object.assign(new Error('이 프로젝트의 작업이 실행 중입니다. 끝나거나 취소한 뒤에 지우세요.'), { code: 409 });
  }
  if (deleting.has(slug)) throw Object.assign(new Error('이미 지우는 중입니다.'), { code: 409 });
  const dir = projDir(slug);
  deleting.add(slug);
  try {
    for (const close of [...(watchers.get(slug) || [])]) close();
    if (fs.existsSync(TRASH)) {
      await new Promise((resolve, reject) => execFile(TRASH, [dir], { timeout: 60000 }, (err, _out, errText) => {
        if (!err) return resolve();
        console.error(errText || err.message);
        reject(new Error('휴지통으로 옮기지 못했습니다: ' + String(errText || err.message).trim().split('\n').pop().slice(0, 300)));
      }));
    } else {
      // trash 명령이 없는 macOS: ~/.Trash 로 바로 옮긴다(이때는 '되돌려 놓기'가 안 되고 직접 끌어다 놓아야 한다)
      const bin = path.join(os.homedir(), '.Trash');
      let dest = path.join(bin, slug);
      if (fs.existsSync(dest)) dest = `${dest} ${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '.')}`;
      fs.renameSync(dir, dest);
    }
    if (fs.existsSync(dir)) throw new Error('휴지통으로 옮기지 못했습니다. 폴더가 그대로 있습니다.');
    for (const [id, j] of jobs) if (j.slug === slug && j.status !== 'running') jobs.delete(id);   // 같은 이름으로 다시 만들 때 옛 로그가 뜨지 않게
  } finally {
    deleting.delete(slug);
  }
}

// ───────────────────────────── 작업 (한 번에 하나) ─────────────────────────────
const jobs = new Map();   // id → job
let running = null;
let seq = 0;

function stepsFor(kind, meta, opts) {
  const dir = projDir(meta.slug), out = path.join(dir, 'out');
  const size = `${meta.width}x${meta.height}`;
  const still = (times) => ({
    label: '스틸', cmd: process.execPath, cwd: dir,
    args: [path.join(LIB, 'core/render/still.mjs'), dir, ...times, '--size', size, '--out', path.join(out, 'stills'), '--prefix', 't_'],
    before: () => {
      fs.mkdirSync(path.join(out, 'stills'), { recursive: true });
      for (const f of fs.readdirSync(path.join(out, 'stills'))) if (/\.jpg$/.test(f)) fs.rmSync(path.join(out, 'stills', f));
    },
  });
  const video = {
    label: '영상 렌더', cmd: process.execPath, cwd: dir,
    args: [path.join(LIB, 'core/render/video.mjs'), dir, '--fps', String(meta.fps), '--size', size,
      '--workers', String(opts.workers || 3), '--out', path.join(out, 'video.mp4')],
  };
  const audio = {
    label: '효과음·음악', cmd: MG_PY, cwd: dir, args: [path.join(dir, 'audio.py')],
    check: () => meta.hasAudioPy || 'audio.py 가 없습니다.',
  };
  const narrate = {
    label: '내레이션 (목소리)', cmd: COSY_PY, cwd: dir, args: [path.join(VOICE_SCRIPTS, 'narrate.py'), dir],
    check: () => (!meta.hasNarration ? 'narration.json 이 없습니다.' : !fs.existsSync(COSY_PY) ? 'CosyVoice 가 설치돼 있지 않습니다 (tools/cosyvoice).' : true),
  };
  const align = {
    label: '내레이션 (단어 시각)', cmd: WX_PY, cwd: dir, args: [path.join(VOICE_SCRIPTS, 'align.py'), dir],
    check: () => (!fs.existsSync(WX_PY) ? 'WhisperX 가 설치돼 있지 않습니다 (tools/whisperx).' : true),
  };
  const mux = {
    label: '합치기', cmd: '/bin/sh', cwd: dir, env: { LEMO_COLOR: 'bt709' },
    args: [path.join(LIB, 'core/render/mux.sh'), path.join(out, 'video.mp4'), path.join(out, 'audio.wav'),
      path.join(out, 'final.mp4'), String(meta.fps), String(meta.grain)],
    check: () => (fs.existsSync(path.join(out, 'video.mp4')) ? (fs.existsSync(path.join(out, 'audio.wav')) ? true
      : '소리(out/audio.wav)가 없습니다. 효과음·음악을 먼저 만드세요.') : '영상(out/video.mp4)이 없습니다. 영상 렌더를 먼저 하세요.'),
  };
  if (kind === 'stills') {
    let times = String(opts.times || '').split(/[\s,]+/).filter(Boolean).map(Number);
    if (!times.length) times = [0, 0.15, 0.35, 0.55, 0.75, 0.95].map((f) => f * meta.duration);
    const maxT = meta.hasProjectJson ? meta.duration : 3600;   // project.json 없는 페이지(Lemo 영상 등)는 길이를 모른다
    times = times.filter((t) => Number.isFinite(t) && t >= 0 && t <= maxT).slice(0, 48);
    if (!times.length) throw new Error(`시간은 0 ~ ${maxT} 초 사이로 쓰세요.`);
    return [still([...new Set(times.map((t) => t.toFixed(2)))])];
  }
  if (kind === 'voice') return [narrate, align];
  if (kind === 'upload') {   // 이 프로젝트의 out/final.mp4 를 YouTube 에 (비공개·일부 공개·예약 공개만. 공개 전환은 YouTube Studio 에서)
    const privacy = opts.privacy === 'unlisted' ? 'unlisted' : 'private';
    const publishAt = privacy === 'private' && opts.publishAt ? String(opts.publishAt) : null;
    return [{
      label: 'YouTube 업로드',
      check: () => (yt.status().connected ? true : 'YouTube 에 연결돼 있지 않습니다. 자동화 탭에서 연결하세요.'),
      run: (ctx) => auto.uploadProject(ctx, meta.slug, { privacy, publishAt, force: !!opts.force }),
    }];
  }
  if (kind === 'audio') return [audio];
  if (kind === 'video') return [video];
  if (kind === 'mux') return [mux];
  if (kind === 'all') {
    const steps = meta.hasNarration ? [narrate, align] : [];
    if (meta.hasAudioPy) return [...steps, audio, video, { ...mux, check: () => true }];
    if (meta.hasNarration) {   // audio.py 없이 목소리만: voice.wav 를 그대로 합친다
      const a = [...mux.args]; a[2] = path.join(out, 'voice', 'voice.wav');
      return [...steps, video, { ...mux, args: a, check: () => true }];
    }
    return [video];
  }
  throw new Error('알 수 없는 작업: ' + kind);
}

function broadcast(job, ev) {
  const data = `data: ${JSON.stringify(ev)}\n\n`;
  for (const r of job.subs) r.write(data);
}
function logLine(job, stream, text) {
  for (const line of String(text).split(/\r?\n|\r/)) {
    if (!line.trim()) continue;
    const ev = { type: 'log', stream, line: line.slice(0, 2000), at: Date.now() };
    job.log.push(ev);
    if (job.log.length > 3000) job.log.splice(0, job.log.length - 3000);
    broadcast(job, ev);
  }
}
function setStatus(job, status, extra = {}) {
  Object.assign(job, { status }, extra);
  broadcast(job, { type: 'status', status, step: job.step, steps: job.steps.map((s) => s.label), error: job.error || null, slug: job.slug });
}

async function startJob(slug, kind, opts = {}) {
  if (running) throw Object.assign(new Error(`다른 작업이 실행 중입니다 (${running.slug} · ${running.kind}).`), { code: 409 });
  if (deleting.has(slug)) throw Object.assign(new Error('이 프로젝트를 지우는 중입니다.'), { code: 409 });
  const meta = projectMeta(slug);
  if (!meta) throw Object.assign(new Error('프로젝트가 없습니다.'), { code: 404 });
  return launchJob({ slug, kind, steps: stepsFor(kind, meta, opts) });
}

// 작업 하나를 시작한다. steps 의 한 칸은 명령({label, cmd, args, cwd, env, check, before}) 이거나 함수({label, run(ctx)}).
// 함수 칸이 {stop: true} 를 돌려주면 거기서 끝낸다(자동 제작의 "확인 대기" 등).
function launchJob({ slug, kind, steps, title = null, logFile = null, appendLog = false, onEnd = null }) {
  if (running) throw Object.assign(new Error(`다른 작업이 실행 중입니다 (${running.slug} · ${running.kind}).`), { code: 409 });
  const job = { id: `j${++seq}-${Date.now().toString(36)}`, slug, kind, title, steps, step: -1, status: 'running', log: [], subs: new Set(),
    startedAt: Date.now(), endedAt: null, proc: null, cancelled: false, error: null, ac: new AbortController(), logFile, appendLog, onEnd };
  jobs.set(job.id, job);
  running = job;
  runSteps(job).catch((e) => { job.error = String(e.message || e); });
  return job;
}

// 하위 프로세스: 줄 단위로 로그에 (한글이 조각나지 않게 utf8 로 읽는다). 취소하면 프로세스 묶음째 끈다.
function spawnTracked(job, cmd, args, { cwd, env, onLine = null, input = null, timeoutMs = 0 } = {}) {
  return new Promise((resolve) => {
    let p;
    try { p = spawn(cmd, args, { cwd, env: env || process.env, detached: true, stdio: [input != null ? 'pipe' : 'ignore', 'pipe', 'pipe'] }); }
    catch (e) { logLine(job, 'err', e.message); return resolve(-1); }
    job.proc = p;
    const line = onLine || ((stream, l) => logLine(job, stream, l));
    const buf = { out: '', err: '' };
    const feed = (stream, d) => {
      buf[stream] += d;
      const parts = buf[stream].split(/\r?\n|\r/);
      buf[stream] = parts.pop();
      for (const l of parts) line(stream, l);
      if (buf[stream].length > 1e6) { line(stream, buf[stream]); buf[stream] = ''; }
    };
    p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8');
    p.stdout.on('data', (d) => feed('out', d));
    p.stderr.on('data', (d) => feed('err', d));
    if (input != null) { p.stdin.on('error', () => {}); p.stdin.end(input); }
    const timer = timeoutMs ? setTimeout(() => {
      job.timedOut = true;
      logLine(job, 'sys', `시간 초과 (${Math.round(timeoutMs / 60000)}분): 멈춥니다`);
      killGroup(p, 'SIGTERM');
      setTimeout(() => { if (p.exitCode === null && p.signalCode === null) killGroup(p, 'SIGKILL'); }, 5000).unref();
    }, timeoutMs) : null;
    let done = false;
    const end = (code) => {
      if (done) return; done = true;
      clearTimeout(timer);
      for (const s of ['out', 'err']) if (buf[s]) { line(s, buf[s]); buf[s] = ''; }
      if (job.proc === p) job.proc = null;
      resolve(code);
    };
    p.on('error', (e) => { logLine(job, 'err', e.message); end(-1); });
    p.on('close', (c, sig) => end(sig ? 128 : (c ?? -1)));
  });
}

const showCmd = (s) => [path.basename(s.cmd), ...s.args.map((a) => a.replace(ROOT + '/', '').replace(LIB, '~/lemo-opuscar'))].join(' ');

async function runCommandStep(job, s) {
  const ok = s.check ? s.check() : true;
  if (ok !== true) throw new Error(ok);
  s.before?.();
  logLine(job, 'sys', `▶ ${s.label}: ${showCmd(s)}`);
  const code = await spawnTracked(job, s.cmd, s.args, { cwd: s.cwd, env: { ...process.env, ...(s.env || {}) } });
  if (job.cancelled) throw new Error('취소했습니다.');
  if (code !== 0) throw new Error(`${s.label} 실패 (종료 코드 ${code}). 위 로그를 보세요.`);
}

function jobCtx(job) {
  return {
    job,
    signal: job.ac.signal,
    log: (l) => logLine(job, 'out', l),
    cancelled: () => job.cancelled,
    exec: (s) => runCommandStep(job, s),
    spawn: (cmd, args, opts) => spawnTracked(job, cmd, args, opts),
    setSlug: (slug) => { job.slug = slug; setStatus(job, 'running'); },
  };
}

async function runSteps(job) {
  const t0 = Date.now();
  try {
    for (let i = 0; i < job.steps.length; i++) {
      const s = job.steps[i];
      job.step = i;
      setStatus(job, 'running');
      if (s.run) {
        const ok = s.check ? s.check() : true;
        if (ok !== true) throw new Error(ok);
        logLine(job, 'sys', `▶ ${s.label}`);
        const r = await s.run(jobCtx(job));
        if (job.cancelled) throw new Error('취소했습니다.');
        if (r?.stop) { logLine(job, 'sys', `■ ${r.message || '여기서 멈춥니다.'}`); break; }
      } else {
        await runCommandStep(job, s);
      }
    }
    logLine(job, 'sys', `✔ 완료 (${((Date.now() - t0) / 1000).toFixed(1)}초)`);
    setStatus(job, 'done', { endedAt: Date.now() });
  } catch (e) {
    job.error = String(e.message || e);
    logLine(job, 'sys', `✖ ${job.error}`);
    setStatus(job, job.cancelled ? 'cancelled' : 'failed', { endedAt: Date.now() });
  } finally {
    running = null;
    try {
      const text = job.log.map((l) => l.line).join('\n') + '\n';
      if (job.logFile) {
        fs.mkdirSync(path.dirname(job.logFile), { recursive: true });
        const head = `\n===== ${new Date(job.startedAt).toLocaleString('ko-KR')} · ${job.status} · ${job.slug} =====\n`;
        if (job.appendLog) fs.appendFileSync(job.logFile, head + text); else fs.writeFileSync(job.logFile, text);
      } else if (SLUG.test(job.slug) && fs.existsSync(projDir(job.slug))) {
        const out = path.join(projDir(job.slug), 'out');
        fs.mkdirSync(out, { recursive: true });
        fs.writeFileSync(path.join(out, `last-${job.kind}.log`), text);
      }
    } catch {}
    try { job.onEnd?.(job); } catch (e) { console.error(e); }
    for (const r of job.subs) r.end();
    job.subs.clear();
    // 끝난 작업은 최근 20개만 보관
    const done = [...jobs.values()].filter((j) => j.status !== 'running');
    for (const j of done.slice(0, Math.max(0, done.length - 20))) jobs.delete(j.id);
  }
}

function killGroup(p, sig) { try { process.kill(-p.pid, sig); } catch { try { p.kill(sig); } catch {} } }
function cancelJob(job) {
  if (job.status !== 'running') return;
  job.cancelled = true;
  job.ac?.abort();
  if (job.proc) {
    const p = job.proc;
    killGroup(p, 'SIGTERM');
    setTimeout(() => { if (p.exitCode === null && p.signalCode === null) killGroup(p, 'SIGKILL'); }, 5000).unref();
  }
}

const jobView = (j) => ({ id: j.id, slug: j.slug, kind: j.kind, title: j.title || null, status: j.status, step: j.step, steps: j.steps.map((s) => s.label),
  startedAt: j.startedAt, endedAt: j.endedAt, error: j.error });

// ───────────────────────────── 스타일 목록 (제자리에서 읽기만) ─────────────────────────────
let styleCache = null;
function loadStyles() {
  if (styleCache) return styleCache;
  const lemo = [];
  try {
    for (const slug of fs.readdirSync(path.join(LIB, 'styles')).sort()) {
      if (slug.startsWith('_') || !SLUG.test(slug)) continue;
      const s = readJSON(path.join(LIB, 'styles', slug, 'style.json'));
      if (!s) continue;
      lemo.push({ source: 'lemo', slug, num: s.num || '', name: s.en || slug, nameCn: s.cn || '', category: s.category_en || '',
        film: s.film || '', line: s.line || '', uses: Array.isArray(s.uses) ? s.uses : [], dur: s.dur || 0,
        portrait: false, gallery: `https://lemomo-ai.github.io/lemo-opuscar/styles/${slug}/` });
    }
  } catch {}
  const mg = [];
  // mg 데모 글꼴은 따로 받아야 한다(assets/fonts/README.md 표: 글꼴 이름 → 파일 경로). 데모마다 없는 글꼴을 알려 준다.
  const fontFiles = {};
  try {
    for (const m of fs.readFileSync(path.join(MG, 'assets', 'fonts', 'README.md'), 'utf8').matchAll(/^\|\s*([^|`]+?)\s*\|\s*`([^`]+)`\s*\|/gm)) {
      (fontFiles[m[1]] ||= []).push(m[2]);
    }
  } catch {}
  const fontMissing = (names) => (names || []).filter((n) => fontFiles[n] && !fontFiles[n].every((p) => {
    const abs = path.resolve(MG, p);
    return abs.startsWith(MG + path.sep) && fs.existsSync(abs);
  }));
  try {
    const src = fs.readFileSync(path.join(MG, 'site', 'data.js'), 'utf8');
    const i = src.indexOf('window.FILMS = ') + 'window.FILMS = '.length, j = src.indexOf('\n];', i) + 2;
    for (const f of JSON.parse(src.slice(i, j))) {
      if (!SLUG.test(f.slug || '')) continue;
      mg.push({ source: 'mg', slug: f.slug, num: String(f.n || ''), name: f.name_en || f.slug, nameCn: (f.name || []).join(' / '),
        category: 'Motion design', film: f.work_en || '', line: String(f.about_en || '').split(/(?<=\.)\s/)[0],
        uses: [], dur: f.dur || 10, w: f.w, h: f.h, fps: f.fps, portrait: !!f.portrait,
        hasVideo: !!fileInfo(path.join(MG, 'demos', f.slug, 'out', 'video.mp4')),
        fontsMissing: fontMissing(f.fonts),
        gallery: `https://vincentwei1021.github.io/mg-styles-15/#${f.slug}` });
    }
  } catch {}
  return (styleCache = { lemo, mg });
}

function styleDoc(source, slug, which) {
  if (!SLUG.test(slug)) return null;
  const p = source === 'lemo'
    ? path.join(LIB, 'styles', slug, which === 'demo' ? 'DEMO.md' : 'STYLE.md')
    : source === 'mg' ? path.join(MG, 'prompts', `${slug}.md`) : null;
  try { return p && fs.readFileSync(p, 'utf8'); } catch { return null; }
}

// ───────────────────────────── 점검 ─────────────────────────────
function health() {
  const items = [];
  const add = (key, label, ok, detail, fix) => items.push({ key, label, ok, detail, fix });
  let ff = '';
  try { ff = execFileSync('ffmpeg', ['-version'], { encoding: 'utf8' }).split('\n')[0].replace(/ Copyright.*/, ''); } catch {}
  add('ffmpeg', 'ffmpeg', !!ff, ff || '없음', 'brew install ffmpeg');
  const lemoOk = fs.existsSync(path.join(LIB, 'core/render/video.mjs')) && fs.existsSync(path.join(LIB, 'node_modules/playwright-core'));
  let shell = false, shellDetail = '';
  try {
    const b = readJSON(path.join(LIB, 'node_modules/playwright-core/browsers.json'));
    const rev = b.browsers.find((x) => x.name === 'chromium-headless-shell').revision;
    const cache = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), 'Library/Caches/ms-playwright');
    shell = !!process.env.PLAYWRIGHT_CHROME || fs.existsSync(path.join(cache, `chromium_headless_shell-${rev}`));
    shellDetail = `headless shell r${rev}`;
  } catch {}
  add('lemo', 'Lemo 렌더 도구', lemoOk && shell, lemoOk ? shellDetail + (shell ? '' : ' 미설치') : `${LIB} 에 core 도구 없음`,
    `sh ${LIB}/plugin/skills/lemo-opuscar/scripts/setup.sh deps`);
  const mgOk = fs.existsSync(MG_PY) && fs.existsSync(path.join(MG, 'lib/audio/mgaudio'));
  add('mgaudio', 'mgaudio', mgOk, mgOk ? 'refs/mg-styles-15/.venv' : 'venv 또는 lib/audio 없음', 'CLAUDE.md의 mgaudio 항목 참고');
  const cosyOk = fs.existsSync(COSY_PY) && fs.existsSync(path.join(ROOT, 'tools/cosyvoice/pretrained_models/Fun-CosyVoice3-0.5B/llm.pt'));
  add('cosyvoice', '목소리(CosyVoice)', cosyOk, cosyOk ? '시험 설치 · tools/cosyvoice' : '설치 안 됨', 'CLAUDE.md의 시험 설치 항목 참고');
  const wxOk = fs.existsSync(WX_PY);
  add('whisperx', '받아쓰기(WhisperX)', wxOk, wxOk ? '시험 설치 · tools/whisperx' : '설치 안 됨', 'CLAUDE.md의 시험 설치 항목 참고');
  return items;
}

// ───────────────────────────── 스튜디오 서버 (제어 API) ─────────────────────────────
async function readBody(req) {
  let n = 0; const chunks = [];
  for await (const c of req) { n += c.length; if (n > 1e6) throw new Error('too large'); chunks.push(c); }
  const s = Buffer.concat(chunks).toString('utf8');
  return s ? JSON.parse(s) : {};
}

function sse(res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  res.write(': ok\n\n');
  const ping = setInterval(() => res.write(': ping\n\n'), 20000);
  res.on('close', () => clearInterval(ping));
}

// YouTube 연결과 자동 제작 (studio/youtube.mjs, studio/auto.mjs)
const yt = createYouTube(SECRETS, { dataDirs: [path.join(ROOT, 'auto', 'stats')] });   // 분석 자료(studio/auto/stats.mjs)는 연결을 끊으면 지운다
const auto = createAuto({ ROOT, PROJECTS, LIB, TEMPLATE, SLUG, yt, projectMeta, stepsFor, createProject });
auto.recover();

function youtubeJson(slug, body) {
  const p = path.join(projDir(slug), 'youtube.json'), y = readJSON(p, {}) || {};
  if ('title' in body) y.title = String(body.title).replace(/[<>]/g, '').slice(0, 100);
  if ('description' in body) y.description = String(body.description).replace(/[<>]/g, '').slice(0, 5000);
  if ('tags' in body) y.tags = (Array.isArray(body.tags) ? body.tags : String(body.tags).split(',')).map((t) => String(t).trim()).filter(Boolean).slice(0, 30);
  if ('categoryId' in body && /^\d{1,3}$/.test(String(body.categoryId))) y.categoryId = String(body.categoryId);
  if ('madeForKids' in body) y.madeForKids = !!body.madeForKids;
  if ('syntheticMedia' in body) y.syntheticMedia = !!body.syntheticMedia;
  fs.writeFileSync(p, JSON.stringify(y, null, 2) + '\n');
  return y;
}

const studio = http.createServer(async (req, res) => {
  try {
    if (!hostOk(req, PORT)) return send(res, 403, 'bad host');
    const u = new URL(req.url, 'http://x');
    const parts = u.pathname.split('/').filter(Boolean);
    const write = req.method !== 'GET' && req.method !== 'HEAD';
    if (write) {
      // 다른 사이트가 이 API를 부르지 못하게: 스튜디오 화면에서 온 JSON 요청만 받는다
      if (!STUDIO_ORIGINS.has(req.headers.origin || '')) return json(res, 403, { error: 'origin not allowed' });
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'json only' });
    }

    if (parts[0] !== 'api') {
      if (write) return send(res, 405, 'method not allowed');
      if (u.pathname === '/') return sendFile(req, res, path.join(PUBLIC, 'index.html'));
      if (u.pathname === '/player.html') return send(res, 404, 'not found');
      const p = inside(PUBLIC, u.pathname);
      return p ? sendFile(req, res, p) : send(res, 403, 'forbidden');
    }

    const [, a, b, c, d] = parts;
    if (a === 'config' && !write) {
      return json(res, 200, { ports: { studio: PORT, films: FILMS_PORT, mg: MG_PORT }, root: ROOT, lib: LIB, health: health(),
        running: running ? jobView(running) : null });
    }
    if (a === 'youtube') {
      if (!b && !write) return json(res, 200, yt.status());
      try {
        if (b === 'client' && req.method === 'POST') return json(res, 200, yt.saveClient((await readBody(req)).json));
        if (b === 'connect' && req.method === 'POST') return json(res, 200, await yt.connect());
        if (b === 'disconnect' && req.method === 'POST') return json(res, 200, await yt.disconnect());
      } catch (e) { return json(res, 400, { error: e.message }); }
      return json(res, 404, { error: 'not found' });
    }
    if (a === 'auto') {
      if (!b && !write) return json(res, 200, auto.view(running));
      try {
        if (b === 'settings' && req.method === 'PUT') return json(res, 200, auto.saveSettings(await readBody(req)));
        if (b === 'items' && !c && req.method === 'POST') return json(res, 201, auto.addItem(await readBody(req)));
        if (b === 'items' && c && !d && req.method === 'DELETE') return json(res, 200, auto.removeItem(c));
        if (b === 'items' && c && d && req.method === 'POST') {
          const body = await readBody(req);
          const it = auto.act(c, d, body);
          let job = null;
          if (body.start && it.status === 'queued' && !running) {
            const r = auto.start({ itemId: it.id, trigger: 'manual' }, launchJob);
            if (r.started) job = jobView(r.job);
          }
          return json(res, 200, { item: auto.get(c), job });
        }
        if (b === 'run' && req.method === 'POST') {
          const body = await readBody(req);
          if (running) return json(res, 409, { error: `다른 작업이 실행 중입니다 (${running.slug} · ${running.kind}).` });
          const r = auto.start({ itemId: body.itemId || null, trigger: body.trigger === 'schedule' ? 'schedule' : 'manual' }, launchJob);
          return json(res, 200, r.started ? { started: true, job: jobView(r.job), item: r.item } : r);
        }
      } catch (e) { return json(res, e.code || 400, { error: e.message }); }
      return json(res, 404, { error: 'not found' });
    }
    if (a === 'projects') {
      if (!b) {
        if (req.method === 'GET') return json(res, 200, listProjects());
        if (req.method === 'POST') {
          try { return json(res, 201, createProject(await readBody(req))); }
          catch (e) { return json(res, 400, { error: e.message }); }
        }
        return json(res, 405, { error: 'method' });
      }
      if (!SLUG.test(b)) return json(res, 400, { error: 'bad slug' });
      const meta = projectMeta(b);
      if (!meta) return json(res, 404, { error: '프로젝트가 없습니다.' });
      if (!c) {
        if (req.method === 'GET') return json(res, 200, meta);
        if (req.method === 'PUT') return json(res, 200, updateProject(b, await readBody(req)));
        if (req.method === 'DELETE') {
          // 잘못 부른 요청으로 지워지지 않게 본문에 같은 이름을 한 번 더 받는다
          if ((await readBody(req)).confirm !== b) return json(res, 400, { error: '확인용 이름이 맞지 않습니다.' });
          try { await trashProject(b); return json(res, 200, { ok: true, slug: b, trashed: true }); }
          catch (e) { return json(res, e.code || 500, { error: e.message }); }
        }
        return json(res, 405, { error: 'method' });
      }
      if (c === 'jobs' && req.method === 'POST') {
        const body = await readBody(req);
        try { const job = await startJob(b, String(body.kind || ''), body); return json(res, 202, jobView(job)); }
        catch (e) { return json(res, e.code || 400, { error: e.message }); }
      }
      if (c === 'youtube') {
        if (!write) return json(res, 200, { youtube: readJSON(path.join(projDir(b), 'youtube.json'), null), defaults: { madeForKids: auto.settings().madeForKids, syntheticMedia: auto.settings().aiDisclosure, categoryId: auto.settings().categoryId }, connected: yt.status().connected, channel: yt.status().channel });
        if (req.method === 'PUT') return json(res, 200, { youtube: youtubeJson(b, await readBody(req)) });
        return json(res, 405, { error: 'method' });
      }
      if (c === 'reveal' && req.method === 'POST') {
        const target = path.join(projDir(b), d === 'out' ? 'out' : '');
        fs.mkdirSync(target, { recursive: true });
        spawn('open', [target], { stdio: 'ignore', detached: true }).unref();
        return json(res, 200, { ok: true });
      }
      if (c === 'watch' && !write) {
        sse(res);
        let timer = null, w;
        const top = (n) => n.split(path.sep)[0];
        try {
          w = fs.watch(projDir(b), { recursive: true }, (_ev, f) => {
          const name = String(f || '');
          if (!name || ['out', 'stills'].includes(top(name)) || name.split(path.sep).some((s) => s.startsWith('.'))) return;
          if (/\.(log|pyc)$/.test(name) || name.includes('__pycache__')) return;
          clearTimeout(timer);
          timer = setTimeout(() => res.write(`data: ${JSON.stringify({ type: 'change', file: name })}\n\n`), 250);
          });
        } catch { return res.end(); }
        let stopped = false;
        const stop = () => {
          if (stopped) return;
          stopped = true;
          clearTimeout(timer);
          try { w.close(); } catch {}
          const set = watchers.get(b);
          set?.delete(stop);
          if (set && !set.size) watchers.delete(b);
          res.end();
        };
        if (!watchers.has(b)) watchers.set(b, new Set());
        watchers.get(b).add(stop);
        w.on('error', stop);   // 폴더를 지웠을 때 등
        res.on('close', stop);
        return;
      }
      return json(res, 404, { error: 'not found' });
    }
    if (a === 'jobs') {
      if (!b && !write) return json(res, 200, [...jobs.values()].map(jobView).reverse());
      const job = jobs.get(b);
      if (!job) return json(res, 404, { error: '작업이 없습니다.' });
      if (c === 'events' && !write) {
        sse(res);
        for (const ev of job.log) res.write(`data: ${JSON.stringify(ev)}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'status', status: job.status, step: job.step, steps: job.steps.map((s) => s.label), error: job.error, slug: job.slug })}\n\n`);
        if (job.status !== 'running') return res.end();
        job.subs.add(res);
        res.on('close', () => job.subs.delete(res));
        return;
      }
      if (c === 'cancel' && req.method === 'POST') { cancelJob(job); return json(res, 200, jobView(job)); }
      return json(res, 404, { error: 'not found' });
    }
    if (a === 'styles' && !write) {
      const all = loadStyles();
      if (!b) return json(res, 200, all);
      if ((b === 'lemo' || b === 'mg') && c && d === 'doc') {
        const text = styleDoc(b, c, u.searchParams.get('which'));
        return text == null ? json(res, 404, { error: '문서가 없습니다.' }) : json(res, 200, { text });
      }
      return json(res, 404, { error: 'not found' });
    }
    return json(res, 404, { error: 'not found' });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: String(e.message || e) });
    else res.end();
  }
});

// ───────────────────────────── 시작·종료 ─────────────────────────────
function listen(server, port, name) {
  return new Promise((resolve, reject) => {
    server.once('error', (e) => reject(e.code === 'EADDRINUSE'
      ? new Error(`포트 ${port}(${name})를 이미 쓰고 있습니다. 스튜디오가 이미 켜져 있는지 보거나 STUDIO_PORT=6173 처럼 바꿔서 실행하세요.`) : e));
    server.listen(port, HOST, resolve);
  });
}

const url = `http://127.0.0.1:${PORT}`;
try {
  await listen(studio, PORT, '스튜디오');
} catch (e) {
  // 이미 켜진 스튜디오면(예: 예약 실행이 켜 둔 것) 브라우저만 연다
  let ours = false;
  try { ours = (await fetch(`${url}/api/config`, { signal: AbortSignal.timeout(2000) })).ok; } catch {}
  if (ours) {
    console.log(`스튜디오가 이미 켜져 있습니다: ${url}`);
    if (process.argv.includes('--open')) spawn('open', [url], { stdio: 'ignore', detached: true }).unref();
    process.exit(0);
  }
  console.error(e.message);
  process.exit(1);
}
try {
  await listen(filmsServer, FILMS_PORT, '프로젝트');
  await listen(mgServer, MG_PORT, 'mg-styles');
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

console.log(`my-youtube 스튜디오: ${url}`);
console.log(`  프로젝트 폴더  ${PROJECTS}`);
console.log(`  Lemo 라이브러리 ${LIB}`);
for (const h of health()) console.log(`  ${h.ok ? '✓' : '✗'} ${h.label}: ${h.detail}${h.ok ? '' : `  → ${h.fix}`}`);
console.log('끝내려면 Ctrl-C');
if (process.argv.includes('--open')) spawn('open', [url], { stdio: 'ignore', detached: true }).unref();

function shutdown() {
  if (running?.proc) { running.cancelled = true; killGroup(running.proc, 'SIGTERM'); }
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
