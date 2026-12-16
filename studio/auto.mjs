// 자동 제작: 주제 대기열 → 대본(Claude) → 내레이션(CosyVoice·WhisperX, 다시 읽히기) → 그림(Claude) → 렌더 → 자동 점검 → AI 검토(Claude) → YouTube 비공개 업로드.
// 스튜디오 서버 안에서 "작업" 하나로 돈다(한 번에 하나, 로그·취소는 다른 작업과 같다). 단계마다 대기열에 기록해서 멈춘 곳부터 다시 할 수 있다.
//
// 데이터: <ROOT>/auto/queue.json (주제·상태), auto/settings.json (설정), auto/logs/ (실행 기록)
// 프롬프트: studio/auto/prompts/*.md ({{이름}} 자리에 값이 들어간다. 고쳐 써도 된다)
// 예약: macOS launchd (~/Library/LaunchAgents/com.my-youtube.auto.plist) 가 정해진 시각에 studio/auto/cli.mjs 를 부른다.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { videoResource } from './youtube.mjs';

export const PHASES = ['prepare', 'script', 'voice', 'visual', 'render', 'check', 'review', 'upload', 'shorts'];
export const PHASE_LABEL = {
  prepare: '준비', script: '대본 (Claude)', voice: '내레이션', visual: '그림 (Claude)',
  render: '소리·렌더·합치기', check: '자동 점검', review: 'AI 검토 (Claude)', upload: 'YouTube 업로드', shorts: '쇼츠 (본편에서 세로로)',
};
const RETRY_BELOW = 0.98;   // 받아쓰기 일치율이 이보다 낮은 문장은 seed 를 바꿔 다시 읽힌다
const HOLD_BELOW = 0.9;     // 가장 좋은 것도 이보다 낮으면 사람 확인으로 멈춘다
const HOLD_BELOW_LONG = 0.85;   // 10분 영상(문장 100개 안팎)은 조금 너그럽게 (숫자 표기 차이는 align.py 가 이미 맞춰 본다)
const RETAKES = 2;          // 다시 읽히기 최대 횟수
const LABEL = 'com.my-youtube.auto';
const PLIST = path.join(os.homedir(), 'Library', 'LaunchAgents', `${LABEL}.plist`);

const readJSON = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const writeJSON = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p + '.tmp', JSON.stringify(o, null, 2) + '\n'); fs.renameSync(p + '.tmp', p); };
const oneLine = (s, n = 300) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const hhmm = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s || ''));
const today = () => new Date().toLocaleDateString('sv-SE');   // YYYY-MM-DD (현지 시각)

function capture(cmd, args, opts = {}) {
  return new Promise((resolve) => execFile(cmd, args, { maxBuffer: 64 * 1024 * 1024, ...opts }, (err, stdout, stderr) =>
    resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, stdout: String(stdout), stderr: String(stderr) })));
}

export function createAuto(D) {
  // D: { ROOT, PROJECTS, LIB, TEMPLATE, SLUG, yt, projectMeta, stepsFor, createProject }
  const { ROOT, PROJECTS, LIB, TEMPLATE, yt } = D;
  const DATA = path.join(ROOT, 'auto');
  const LOGS = path.join(DATA, 'logs');
  const QUEUE = path.join(DATA, 'queue.json');
  const SETTINGS = path.join(DATA, 'settings.json');
  const PROMPTS = path.join(ROOT, 'studio', 'auto', 'prompts');
  const TOOLS = path.join(ROOT, 'studio', 'auto', 'tools.mjs');
  const CLI = path.join(ROOT, 'studio', 'auto', 'cli.mjs');
  const projDir = (slug) => path.join(PROJECTS, slug);
  fs.mkdirSync(LOGS, { recursive: true });

  // ───────── 설정 ─────────
  const defaults = () => ({
    base: fs.existsSync(path.join(projDir('sky-blue-watercolor'), 'index.html')) ? 'sky-blue-watercolor' : '',
    seconds: 40,
    approveScript: true,
    aiReview: true,
    upload: 'private',          // private: 비공개로 올림 · scheduled: 비공개 + 예약 공개 · none: 올리지 않음
    publishTime: '18:00',
    publishMinHours: 12,
    madeForKids: false,
    aiDisclosure: true,
    categoryId: '27',
    schedule: { enabled: false, time: '03:00', days: [] },   // days: 요일(0 일요일 … 6 토요일). 비우면 매일
    perDay: 1,
    model: 'opus',              // 자동 제작은 사용자 설정을 싣지 않으므로 모델을 직접 정한다
    effort: 'high',             // 비우면 Claude Code 사용자 기본값(지금 xhigh)을 따른다
    budget: { script: 3, visual: 25, review: 2, scriptLong: 8, visualAct: 15, thumbs: 4, reviewLong: 5, visualFix: 3, shortEdit: 3 },
    minutes: { script: 20, visual: 120, review: 15, scriptLong: 40, visualAct: 90, thumbs: 25, reviewLong: 25, visualFix: 20, shortEdit: 25 },
    shorts: 1,                  // 10분 본편을 올린 뒤 그 본편에서 세로 쇼츠를 몇 개 만들지 (0 이면 안 만든다)
    longSeconds: 600,           // IFVERSE 우주(verse)로 넣은 주제: 10분 가로 영상
    keepFiles: false,           // 올린 뒤 큰 중간 파일(out/video.mp4·stems·stills)을 지운다 (최종본 final.mp4 는 남긴다)
  });
  function settings() {
    const d = defaults(), s = readJSON(SETTINGS, {});
    return { ...d, ...s, schedule: { ...d.schedule, ...(s.schedule || {}) }, budget: { ...d.budget, ...(s.budget || {}) }, minutes: { ...d.minutes, ...(s.minutes || {}) } };
  }

  function saveSettings(b) {
    const cur = settings(), n = structuredClone(cur);
    const num = (v, lo, hi) => { const x = +v; return Number.isFinite(x) && x >= lo && x <= hi ? x : null; };
    if ('base' in b) {
      if (b.base && !(D.SLUG.test(b.base) && D.projectMeta(b.base))) throw new Error(`기반 프로젝트 projects/${b.base} 가 없습니다.`);
      n.base = b.base || '';
    }
    if ('seconds' in b) n.seconds = num(b.seconds, 15, 170) ?? cur.seconds;
    if ('longSeconds' in b) n.longSeconds = num(b.longSeconds, 180, 1200) ?? cur.longSeconds;
    if ('keepFiles' in b) n.keepFiles = !!b.keepFiles;
    for (const k of ['approveScript', 'aiReview', 'madeForKids', 'aiDisclosure']) if (k in b) n[k] = !!b[k];
    if ('upload' in b && ['private', 'scheduled', 'none'].includes(b.upload)) n.upload = b.upload;
    if ('publishTime' in b && hhmm(b.publishTime)) n.publishTime = b.publishTime;
    if ('publishMinHours' in b) n.publishMinHours = num(b.publishMinHours, 1, 168) ?? cur.publishMinHours;
    if ('categoryId' in b && /^\d{1,3}$/.test(String(b.categoryId))) n.categoryId = String(b.categoryId);
    if ('perDay' in b) n.perDay = num(b.perDay, 1, 5) ?? cur.perDay;
    if ('shorts' in b) n.shorts = num(b.shorts, 0, 3) ?? cur.shorts;
    if ('model' in b) n.model = /^[A-Za-z0-9.\-[\]_]{0,60}$/.test(String(b.model)) ? String(b.model) : cur.model;
    if ('effort' in b) n.effort = ['', 'low', 'medium', 'high', 'xhigh', 'max'].includes(b.effort) ? b.effort : cur.effort;
    for (const k of ['script', 'visual', 'review', 'scriptLong', 'visualAct', 'thumbs', 'reviewLong']) {
      if (b.budget && k in b.budget) n.budget[k] = num(b.budget[k], 0.1, 500) ?? cur.budget[k];
      if (b.minutes && k in b.minutes) n.minutes[k] = num(b.minutes[k], 1, 600) ?? cur.minutes[k];
    }
    if (b.schedule) {
      if ('enabled' in b.schedule) n.schedule.enabled = !!b.schedule.enabled;
      if ('time' in b.schedule && hhmm(b.schedule.time)) n.schedule.time = b.schedule.time;
      if (Array.isArray(b.schedule.days)) n.schedule.days = [...new Set(b.schedule.days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
    }
    const dayKey = (x) => JSON.stringify(x.schedule.days || []);
    const schedChanged = n.schedule.enabled !== cur.schedule.enabled || n.schedule.time !== cur.schedule.time || dayKey(n) !== dayKey(cur)
      || (n.schedule.enabled && !scheduleStatus().loaded);
    if (schedChanged) {
      if (n.schedule.enabled) installSchedule(n.schedule.time, n.schedule.days);
      else removeSchedule();
    }
    writeJSON(SETTINGS, n);
    return n;
  }

  // ───────── IFVERSE 우주 (studio/auto/verses.json: 우주 → Lemo 스타일·기반 프로젝트) ─────────
  const VERSES = path.join(ROOT, 'studio', 'auto', 'verses.json');
  const THUMB_GUIDE = path.join(ROOT, 'studio', 'auto', 'thumbnail-guide.md');
  const verses = () => readJSON(VERSES, {})?.verses || {};
  function verseOf(it) {
    if (!it.verse) return null;
    const v = verses()[it.verse];
    if (!v) throw new Error(`우주 ${it.verse} 가 studio/auto/verses.json 에 없습니다.`);
    return v;
  }
  const isLong = (it) => !!it.verse;
  // 시리즈 전용 단계 프롬프트(verses.json 의 prompts: {script, visual, thumbs, review}). 없으면 공용 파일.
  const promptOf = (v, kind, def) => v?.prompts?.[kind] || def;

  // ───────── 대기열 ─────────
  let Q = readJSON(QUEUE, null) || { items: [], runs: [] };
  Q.items ||= []; Q.runs ||= [];
  const save = () => writeJSON(QUEUE, Q);
  const get = (id) => Q.items.find((x) => x.id === id);
  const touch = (it, patch = {}) => { Object.assign(it, patch, { updatedAt: Date.now() }); save(); };

  // 서버가 꺼질 때 돌고 있던 것은 실패로 남긴다(그 단계부터 다시 할 수 있다)
  function recover() {
    let n = 0;
    for (const it of Q.items) if (it.status === 'running') { it.status = 'failed'; it.error = '스튜디오가 꺼져서 멈췄습니다. 다시 시도하면 멈춘 단계부터 이어서 합니다.'; n++; }
    if (n) save();
  }

  function addItem({ topic, notes, base, slug, verse }) {
    topic = oneLine(topic, 200);
    if (!topic) throw new Error('주제를 쓰세요.');
    if (verse) {   // IFVERSE 우주: 기반은 그 우주의 검증된 기반 프로젝트로 정해진다
      const v = verses()[verse];
      if (!v) throw new Error(`모르는 우주: ${verse} (studio/auto/verses.json)`);
      if (!v.ready) throw new Error(`'${v.name}' 우주는 아직 기반 프로젝트(${v.base})가 준비되지 않았습니다. 지금 만들 수 있는 우주: ${Object.entries(verses()).filter(([, x]) => x.ready).map(([k, x]) => `${x.name}(${k})`).join(', ') || '없음'}`);
      if (!D.projectMeta(v.base)) throw new Error(`'${v.name}' 우주의 기반 프로젝트 projects/${v.base} 가 없습니다.`);
      base = v.base;
    }
    base = base === '__template' ? '' : base || null;   // null: 설정값 따름 · '': 스튜디오 기본 템플릿 · 이름: 그 프로젝트
    if (base && !(D.SLUG.test(base) && D.projectMeta(base))) throw new Error(`기반 프로젝트 projects/${base} 가 없습니다.`);
    if (slug) {
      if (!D.SLUG.test(slug)) throw new Error('폴더 이름은 영문 소문자·숫자·하이픈(-)만, 40자 이내로 쓰세요.');
      if (fs.existsSync(projDir(slug)) || Q.items.some((x) => x.slug === slug)) throw new Error(`projects/${slug} 가 이미 있습니다.`);
    }
    const it = {
      id: 't' + crypto.randomBytes(4).toString('hex'), topic, notes: oneLine(notes, 1000), base,
      slug: slug || null, verse: verse || null, status: 'queued', phase: 'prepare', approved: false, createdAt: Date.now(), updatedAt: Date.now(),
      error: null, issues: [], warnings: [], cost: {}, video: null,
    };
    Q.items.push(it); save();
    return it;
  }

  function removeItem(id) {
    const it = get(id);
    if (!it) throw new Error('주제가 없습니다.');
    if (it.status === 'running') throw Object.assign(new Error('만드는 중인 주제는 지울 수 없습니다. 먼저 취소하세요.'), { code: 409 });
    Q.items = Q.items.filter((x) => x !== it); save();
    return { ok: true, slug: it.slug };
  }

  function act(id, action, body = {}) {
    const it = get(id);
    if (!it) throw new Error('주제가 없습니다.');
    if (it.status === 'running') throw Object.assign(new Error('만드는 중입니다.'), { code: 409 });
    const i = Q.items.indexOf(it);
    switch (action) {
      case 'up': case 'down': {
        const j = action === 'up' ? i - 1 : i + 1;
        if (j >= 0 && j < Q.items.length) [Q.items[i], Q.items[j]] = [Q.items[j], Q.items[i]];
        save(); break;
      }
      case 'approve':   // 대본 승인 → 내레이션부터 (stopAfter: 그 단계가 끝나면 사람 확인으로 멈춘다)
        if (it.status !== 'script-review') throw new Error('대본 확인 단계가 아닙니다.');
        touch(it, { status: 'queued', approved: true, phase: 'voice', error: null, stopAfter: PHASES.includes(body.stopAfter) ? body.stopAfter : null }); break;
      case 'rewrite':   // 대본 다시 (메모를 고쳐서)
        if ('notes' in body) it.notes = oneLine(body.notes, 1000);
        touch(it, { status: 'queued', approved: false, phase: 'script', error: null, issues: [] }); break;
      case 'retry': {   // 멈춘 단계부터, 또는 from 단계부터
        const from = body.from && PHASES.includes(body.from) ? body.from : it.phase || 'prepare';
        if (PHASES.indexOf(from) > PHASES.indexOf('script') && !it.slug) throw new Error('아직 프로젝트가 없습니다. 처음부터 하세요.');
        touch(it, { status: 'queued', phase: from, error: null, issues: [], heldAt: null, approved: from === 'script' || from === 'prepare' ? false : it.approved }); break;
      }
      case 'force': {   // 점검에서 멈춘 것: 그 문제를 받아들이고 다음 단계부터 계속한다
        if (it.status !== 'held') throw new Error('점검에서 멈춘 주제가 아닙니다.');
        const at = PHASES.includes(it.heldAt) ? it.heldAt : it.phase;
        const accepted = [...(it.accepted || []), ...(it.issues || []).map((x) => `${PHASE_LABEL[at]}: ${x}`)];
        touch(it, { status: 'queued', phase: PHASES[PHASES.indexOf(at) + 1] || 'upload', heldAt: null, error: null, issues: [], accepted }); break;
      }
      case 'upload':    // 올리지 않고 끝난 완성본을 올린다
        if (it.status !== 'done') throw new Error('완성된 주제가 아닙니다.');
        touch(it, { status: 'queued', phase: 'upload', error: null }); break;
      case 'shorts':    // 올린 본편에서 쇼츠를 (다시) 만든다
        if (it.status !== 'uploaded' || !isLong(it)) throw new Error('올린 10분 본편이 아닙니다.');
        touch(it, { status: 'queued', phase: 'shorts', error: null, shortsRedo: true }); break;
      default: throw new Error('모르는 동작: ' + action);
    }
    return it;
  }

  // ───────── 실행 ─────────
  function nextItem(id) {
    if (id) {
      const it = get(id);
      if (!it) throw new Error('주제가 없습니다.');
      if (it.status !== 'queued') throw new Error('대기 중인 주제가 아닙니다.');
      return it;
    }
    return Q.items.find((x) => x.status === 'queued') || null;
  }

  // 예약 실행은 하루 perDay 편까지
  function scheduledToday() { return Q.runs.filter((r) => r.trigger === 'schedule' && r.day === today()).length; }

  function plan(it) {
    const S = settings();
    const steps = [];
    for (const ph of PHASES.slice(Math.max(0, PHASES.indexOf(it.phase || 'prepare')))) {
      if (ph === 'review' && !S.aiReview) continue;
      steps.push({ label: PHASE_LABEL[ph], run: (ctx) => runPhase(ctx, it, ph) });
    }
    return steps;
  }

  // launchJob: 서버의 작업 실행기 (한 번에 하나)
  function start({ itemId, trigger = 'manual' } = {}, launchJob) {
    const S = settings();
    if (trigger === 'schedule') {
      if (!S.schedule.enabled) return { started: false, reason: '예약이 꺼져 있습니다.' };
      const days = S.schedule.days || [];
      if (days.length && !days.includes(new Date().getDay())) return { started: false, reason: `오늘은 예약 요일이 아닙니다 (${days.map((d) => '일월화수목금토'[d]).join('·')}).` };
      if (scheduledToday() >= S.perDay) return { started: false, reason: `오늘 예약 실행을 이미 ${S.perDay}번 했습니다.` };
    }
    const it = nextItem(itemId);
    if (!it) return { started: false, reason: '대기 중인 주제가 없습니다.' };
    const job = launchJob({
      slug: it.slug || '(자동 제작)', kind: 'auto', steps: plan(it), title: it.topic,
      logFile: path.join(LOGS, `${it.id}.log`), appendLog: true,
      onEnd: (job) => finish(it, job, { trigger, launchJob }),
    });
    // 만드는 동안 맥이 잠들지 않게 (스튜디오가 꺼지면 같이 끝난다)
    try { job.caffeinate = spawn('caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' }); job.caffeinate.on('error', () => {}); } catch {}
    it.jobId = job.id;
    Q.runs.push({ at: Date.now(), day: today(), trigger, item: it.id, job: job.id });
    Q.runs = Q.runs.slice(-200);
    touch(it, { status: 'running', error: null, startedAt: Date.now() });
    return { started: true, job, item: it };
  }

  function finish(it, job, { trigger, launchJob } = {}) {
    try { job.caffeinate?.kill(); } catch {}
    if (job.status === 'failed' || job.status === 'cancelled') touch(it, { status: 'failed', error: job.error || '멈췄습니다.' });
    else if (it.status === 'running') touch(it, { status: 'done' });
    else touch(it, {});
    const up = it.video?.publishAt ? `예약 공개 ${new Date(it.video.publishAt).toLocaleString('ko-KR')}` : '비공개';
    const word = { 'script-review': '대본 확인이 필요합니다', held: '점검에서 멈췄습니다. 확인이 필요합니다', uploaded: `YouTube 에 올렸습니다 (${up})`, done: '완성했습니다', failed: '실패했습니다' }[it.status] || it.status;
    notify(`자동 제작: ${it.topic}`, word);
    // 예약 실행이면 하루 최대 편수까지 다음 주제를 이어서 만든다 (취소했으면 멈춘다)
    if (trigger === 'schedule' && launchJob && job.status !== 'cancelled') {
      setTimeout(() => {
        try { const r = start({ trigger: 'schedule' }, launchJob); if (r.started) console.log(`예약: 이어서 "${r.item.topic}"`); } catch {}
      }, 3000).unref?.();
    }
  }

  async function runPhase(ctx, it, ph) {
    touch(it, { status: 'running', phase: ph, error: null });
    const r = await PHASE_RUN[ph](ctx, it);
    if (r?.stop) return r;
    const next = PHASES[PHASES.indexOf(ph) + 1] || 'done';
    touch(it, { phase: next });
    if (it.stopAfter === ph) {   // 사람이 정한 멈춤: "계속"(force)을 누르면 다음 단계부터
      touch(it, { status: 'held', heldAt: ph, stopAfter: null, issues: [`${PHASE_LABEL[ph]} 뒤에서 멈추도록 정해 두었습니다. 확인한 뒤 계속하세요.`] });
      return { stop: true, message: `${PHASE_LABEL[ph]} 뒤에서 멈춥니다.` };
    }
    return r;
  }

  // ───────── Claude (헤드리스) ─────────
  function claudeBin() {
    const cands = [process.env.CLAUDE_BIN, ...String(process.env.PATH || '').split(':').map((d) => d && path.join(d, 'claude')),
      '/opt/homebrew/bin/claude', '/usr/local/bin/claude', path.join(os.homedir(), '.local', 'bin', 'claude'), path.join(os.homedir(), '.claude', 'local', 'claude')];
    for (const c of cands) { try { if (c && fs.statSync(c).isFile()) { fs.accessSync(c, fs.constants.X_OK); return c; } } catch {} }
    return null;
  }
  // 이 스튜디오를 Claude Code 안에서 켰더라도, 자동 제작의 Claude 는 따로 떨어진 새 세션으로 돈다
  function claudeEnv() {
    const env = {};
    for (const [k, v] of Object.entries(process.env)) {
      if (/^(CLAUDECODE|CLAUDE_PID|CLAUDE_EFFORT)$/.test(k) || /^CLAUDE_CODE_(ENTRYPOINT|SESSION|CHILD|MESSAGING|BRIDGE|EXECPATH)/.test(k)) continue;
      env[k] = v;
    }
    return env;
  }
  // 단계마다 읽어도 되는 곳만 (작업 폴더는 원래 읽을 수 있다). .secrets/ 와 voice/(본인 녹음)는 넣지 않는다
  const R = (p) => `Read(/${p})`;
  const baseDirOf = (it) => (baseOf(it) ? projDir(baseOf(it)) : TEMPLATE);
  const scriptReads = (it) => [R(`${baseDirOf(it)}/**`), R(`${ROOT}/CLAUDE.md`)];
  const visualReads = (it) => [R(`${baseDirOf(it)}/**`), R(`${ROOT}/CLAUDE.md`), R(`${ROOT}/studio/auto/**`), R(`${ROOT}/studio/template/**`),
    R(`${ROOT}/refs/mg-styles-15/lib/audio/**`), R(`${LIB}/**`)];

  function describeTool(c, cwd) {
    const i = c.input || {}, rel = (p) => (p ? path.relative(cwd, p) || '.' : '');
    switch (c.name) {
      case 'Read': return `읽기 ${rel(i.file_path)}`;
      case 'Write': return `쓰기 ${rel(i.file_path)}`;
      case 'Edit': case 'MultiEdit': return `고치기 ${rel(i.file_path)}`;
      case 'Bash': return `실행 ${oneLine(i.command, 220)}`;
      case 'Glob': case 'Grep': return `${c.name} ${oneLine(i.pattern, 120)}`;
      case 'WebSearch': return `웹 검색 ${oneLine(i.query, 160)}`;
      case 'WebFetch': return `웹 읽기 ${oneLine(i.url, 160)}`;
      default: return c.name;
    }
  }

  // 헤드리스 Claude Code. 사람이 없으니 물어볼 일이 생기면 거부된다(--permission-prompts none).
  // 사용자 설정·MCP 연결(메일·드라이브 등)·스킬은 싣지 않고, 작업 폴더 안 편집과 allow 에 적은 것만 된다.
  async function runClaude(ctx, { name, prompt, cwd, tools = null, allow = [], budget, minutes, schema = null, model = null, effort = null }) {
    let bin = claudeBin();
    for (let i = 0; !bin && i < 12; i++) {   // Claude Code 가 자동 업데이트하는 동안 잠깐 없을 수 있다
      if (i === 0) ctx.log('claude 명령이 잠깐 없습니다 (업데이트 중일 수 있음). 1분까지 기다립니다.');
      await new Promise((r) => setTimeout(r, 5000));
      bin = claudeBin();
    }
    if (!bin) throw new Error('claude 명령을 찾지 못했습니다 (Claude Code 설치 확인).');
    const S = settings();
    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--permission-prompts', 'none',
      '--no-session-persistence', '--disable-slash-commands', '--strict-mcp-config', '--setting-sources', 'project,local',
      '--max-budget-usd', String(budget)];
    if (model || S.model) args.push('--model', model || S.model);
    if (effort || S.effort) args.push('--effort', effort || S.effort);
    if (schema) args.push('--json-schema', JSON.stringify(schema));
    if (tools) args.push('--tools', tools.join(','));
    if (allow.length) args.push('--allowedTools', ...allow);   // 여러 값을 받는 옵션이라 맨 끝에. 프롬프트는 표준 입력으로
    ctx.log(`Claude 에게 맡김: ${name} · 한도 ${budget}달러 · 최대 ${minutes}분`);
    let result = null, denials = 0;
    const t0 = Date.now();
    const code = await ctx.spawn(bin, args, {
      cwd, env: claudeEnv(), input: prompt, timeoutMs: minutes * 60 * 1000,
      onLine: (stream, line) => {
        if (stream === 'err') { if (line.trim()) ctx.log('[claude] ' + oneLine(line, 300)); return; }
        let o;
        try { o = JSON.parse(line); } catch { if (line.trim()) ctx.log(oneLine(line, 300)); return; }
        if (o.type === 'system' && o.subtype === 'init') ctx.log(`Claude 시작 · 모델 ${o.model} · 작업 폴더 ${path.relative(ROOT, o.cwd || cwd) || '.'}`);
        else if (o.type === 'system' && o.subtype === 'permission_denied') denials++;
        else if (o.type === 'assistant') {
          for (const c of o.message?.content || []) {
            if (c.type === 'text' && c.text.trim()) ctx.log('💬 ' + oneLine(c.text, 500));
            else if (c.type === 'tool_use') ctx.log('🛠 ' + describeTool(c, cwd));
          }
        } else if (o.type === 'user' && Array.isArray(o.message?.content)) {
          for (const c of o.message.content) {
            if (c?.type === 'tool_result' && c.is_error) {
              const text = Array.isArray(c.content) ? c.content.map((x) => x.text || '').join(' ') : c.content;
              ctx.log('⚠ ' + oneLine(text, 260));
            }
          }
        } else if (o.type === 'result') result = o;
      },
    });
    const mins = ((Date.now() - t0) / 60000).toFixed(1);
    if (ctx.cancelled()) throw new Error('취소했습니다.');
    if (!result) throw new Error(`Claude(${name})가 결과 없이 끝났습니다 (종료 코드 ${code}${ctx.job.timedOut ? ', 시간 초과' : ''}). 로그를 보세요.`);
    const cost = +result.total_cost_usd || 0;
    ctx.log(`Claude 끝 · ${name} · ${result.num_turns ?? '?'}턴 · ${mins}분 · 약 ${cost.toFixed(2)}달러${denials ? ` · 거부된 도구 ${denials}번` : ''}`);
    if (result.is_error || result.subtype !== 'success') {
      const why = /budget/i.test(result.subtype || '') ? `한도(${budget}달러)를 넘어 멈췄습니다. 설정에서 한도를 올리거나 다시 시도하세요.`
        : /turns/i.test(result.subtype || '') ? '대화 횟수 한도에 걸려 멈췄습니다.' : oneLine(result.result || result.subtype, 300);
      throw Object.assign(new Error(`Claude(${name}) 실패: ${why}`), { cost });
    }
    return { text: result.result || '', structured: result.structured_output ?? null, cost };
  }

  function fill(name, vars) {
    let s = fs.readFileSync(path.join(PROMPTS, name), 'utf8');
    for (const [k, v] of Object.entries(vars)) s = s.split(`{{${k}}}`).join(String(v ?? ''));
    return s;
  }

  // ───────── 단계 ─────────
  const EXCLUDE = new Set(['out', 'events.json', 'timing.json', 'narration.json', 'youtube.json', 'PLAN.md', 'TREATMENT.md',
    'build.sh', 'texts.json', 'poster.jpg', 'subtitles_ko.srt', '__pycache__']);

  function defaultVoice() {
    for (const s of fs.readdirSync(PROJECTS)) {
      const v = readJSON(path.join(PROJECTS, s, 'project.json'), {})?.voice;
      if (v?.prompt === 'voice/기준음성.wav' && v.promptText) return v;
    }
    const txt = (() => { try { return fs.readFileSync(path.join(ROOT, 'voice', '녹음대본.txt'), 'utf8').trim(); } catch { return ''; } })();
    return { name: '내 목소리', prompt: 'voice/기준음성.wav', promptText: txt, speed: 1.0, seed: 1234 };
  }

  function newSlug() {
    const d = new Date(), ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    for (;;) {
      const s = `ep-${ymd}-${crypto.randomBytes(2).toString('hex')}`;
      if (!fs.existsSync(projDir(s)) && !Q.items.some((x) => x.slug === s)) return s;
    }
  }

  const baseOf = (it) => (it.base === null || it.base === undefined ? settings().base : it.base) || '';
  const P = (it) => readJSON(path.join(projDir(it.slug), 'project.json'), {});

  // ───────── 10분 영상(IFVERSE) 단계 ─────────
  const linesOf = (dir) => readJSON(path.join(dir, 'narration.json'), {})?.lines || [];
  const actsOf = (dir) => readJSON(path.join(dir, 'acts.json'), {})?.acts || [];

  async function scriptLong(ctx, it) {
    const S = settings(), dir = projDir(it.slug), pj = P(it), v = verseOf(it);
    for (const f of ['narration.json', 'youtube.json', 'PLAN.md', 'acts.json', 'score.json', 'FACTS.md']) fs.rmSync(path.join(dir, f), { force: true });
    const prompt = fill(promptOf(v, 'script', 'script-long.md'), {
      topic: it.topic, notes: it.notes || '(없음)', dir, verseName: v.name, verseAbout: v.about, epNo: it.epNo || '#0000',
      thumbGuide: THUMB_GUIDE, width: pj.width, height: pj.height, seconds: S.longSeconds,
    });
    const r = await runClaude(ctx, {
      name: '대본(10분)', prompt, cwd: dir, tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch'],
      allow: [...scriptReads(it), R(THUMB_GUIDE), 'WebSearch', 'WebFetch'], budget: S.budget.scriptLong, minutes: S.minutes.scriptLong,
    });
    touch(it, { cost: { ...it.cost, script: r.cost } });
    const N = readJSON(path.join(dir, 'narration.json'));
    const lines = Array.isArray(N?.lines) ? N.lines : [];
    if (lines.length < 50 || lines.length > 150) throw new Error(`narration.json 이 없거나 문장 수가 10분 영상에 맞지 않습니다 (${lines.length}개, 50~150개).`);
    const ids = new Set();
    lines.forEach((ln, i) => {
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(String(ln.id || '')) || ids.has(ln.id)) ln.id = `l${i + 1}`;
      ids.add(ln.id);
      if (!String(ln.text || '').trim()) throw new Error(`narration.json ${ln.id}: 문장이 비어 있습니다.`);
    });
    N.fitDuration = true;
    writeJSON(path.join(dir, 'narration.json'), N);
    // 막: 문장을 빈틈없이 순서대로 나눠야 한다
    const A = actsOf(dir), order = lines.map((l) => l.id);
    if (A.length < 3 || A.length > 9) throw new Error(`acts.json 의 막 수가 이상합니다 (${A.length}개, 3~9개).`);
    let next = 0;
    for (const a of A) {
      if (!/^act\d{1,2}$/.test(String(a.id || ''))) throw new Error(`acts.json: 막 id 는 act1, act2 … 형식이어야 합니다 (${a.id}).`);
      const i0 = order.indexOf(a.from), i1 = order.indexOf(a.to);
      if (i0 !== next || i1 < i0) throw new Error(`acts.json: 막 ${a.id} 의 문장 범위(${a.from}~${a.to})가 앞 막에 이어지지 않습니다.`);
      next = i1 + 1;
    }
    if (next !== order.length) throw new Error(`acts.json: 마지막 막이 마지막 문장(${order[order.length - 1]})까지 닿지 않습니다.`);
    for (const f of ['PLAN.md', 'FACTS.md', 'score.json']) if (!fs.existsSync(path.join(dir, f))) throw new Error(`${f} 가 없습니다.`);
    const Y = readJSON(path.join(dir, 'youtube.json'));
    if (!Y?.title) throw new Error('youtube.json 이 없거나 제목이 없습니다.');
    const p2 = P(it); p2.title = String(Y.title).slice(0, 120); writeJSON(path.join(dir, 'project.json'), p2);
    const chars = lines.map((l) => l.text).join('').replace(/\s/g, '').length;
    touch(it, { title: Y.title, script: { title: Y.title, description: Y.description || '', acts: A.map((a) => ({ id: a.id, title: a.title, from: a.from, to: a.to })), lines: lines.map((l) => ({ id: l.id, text: l.text })) }, actsDone: [] });
    ctx.log(`대본: "${Y.title}" · 문장 ${lines.length}개 · ${chars}자(약 ${Math.round(chars / 4.7 / 60 * 10) / 10}분 말소리) · 막 ${A.length}개`);
    if (S.approveScript && !it.approved) {
      touch(it, { status: 'script-review', phase: 'voice' });
      return { stop: true, message: '대본 확인을 기다립니다. 스튜디오 자동화 탭에서 승인하면 이어서 만듭니다.' };
    }
  }

  async function visualLong(ctx, it, keep) {
    const S = settings(), dir = projDir(it.slug), pj = P(it), v = verseOf(it), A = actsOf(dir);
    const T = readJSON(path.join(dir, 'timing.json'), {}), L = Object.fromEntries((T.lines || []).map((l) => [l.id, l]));
    if (!A.length) throw new Error('acts.json 이 없습니다. 대본부터 다시 하세요.');
    const style = (pj.ifverse?.styles || []).map((s) => path.join(LIB, 'styles', s, 'STYLE.md')).filter((f) => fs.existsSync(f));
    const done = new Set(it.actsDone || []);
    const restore = () => { for (const [f, buf] of keep) { if (!buf) continue; const now = (() => { try { return fs.readFileSync(path.join(dir, f)); } catch { return null; } })(); if (!now || !now.equals(buf)) { fs.writeFileSync(path.join(dir, f), buf); ctx.log(`⚠ 그림 단계가 ${f} 를 바꿔서 되돌렸습니다.`); } } };
    const allow = [...visualReads(it), R(THUMB_GUIDE), `Bash(node ${TOOLS} *)`];
    let cost = +(it.cost?.visual || 0);
    for (const [i, a] of A.entries()) {
      if (done.has(a.id)) { ctx.log(`막 ${a.id}: 이미 그렸습니다 (건너뜀)`); continue; }
      const prompt = fill(promptOf(v, 'visual', 'visual-act.md'), {
        act: a.id, actIndex: i + 1, actCount: A.length, from: a.from, to: a.to, actTitle: a.title || '',
        t0: (L[a.from]?.start ?? 0).toFixed(1), t1: (L[a.to]?.end ?? 0).toFixed(1), dir, slug: it.slug, tools: TOOLS, baseDir: baseDirOf(it),
        prevActs: i ? A.slice(0, i).map((x) => `film/${x.id}.js`).join(', ') : '없음(이 막이 첫 막)', epNo: it.epNo || '#0000', verseName: v.name,
        styleDoc: style.length ? `\n- 스타일 문서(기법 참고): ${style.join(', ')}` : '',
      });
      const r = await runClaude(ctx, { name: `그림 ${a.id} (${i + 1}/${A.length})`, prompt, cwd: dir, allow, budget: S.budget.visualAct, minutes: S.minutes.visualAct });
      cost += r.cost; restore();
      const acts = (() => { try { return fs.readFileSync(path.join(dir, 'film', 'acts.js'), 'utf8'); } catch { return ''; } })();
      if (!fs.existsSync(path.join(dir, 'film', `${a.id}.js`)) || !acts.includes(`'${a.id}'`)) throw new Error(`막 ${a.id} 를 만들지 못했습니다 (film/${a.id}.js 또는 film/acts.js). "그림부터 다시"를 누르면 이 막부터 이어서 합니다.`);
      ctx.log(`▶ check (막 ${a.id} 뒤)`);
      if (await ctx.spawn(process.execPath, [TOOLS, 'check', it.slug], { cwd: ROOT }) !== 0) throw new Error(`막 ${a.id} 뒤 페이지 확인(check)에서 문제가 나왔습니다. "그림부터 다시"를 누르면 이 막부터 이어서 합니다.`);
      done.add(a.id); touch(it, { actsDone: [...done], cost: { ...it.cost, visual: +cost.toFixed(2) } });
    }
    if (!it.thumbsDone) {
      const prompt = fill(promptOf(v, 'thumbs', 'thumbs.md'), { dir, slug: it.slug, tools: TOOLS, thumbGuide: THUMB_GUIDE, epNo: it.epNo || '#0000', verseName: v.name });
      const r = await runClaude(ctx, { name: '썸네일', prompt, cwd: dir, allow, budget: S.budget.thumbs, minutes: S.minutes.thumbs });
      cost += r.cost; restore(); touch(it, { cost: { ...it.cost, visual: +cost.toFixed(2) } });
      ctx.log('▶ thumbs');
      if (await ctx.spawn(process.execPath, [TOOLS, 'thumbs', it.slug], { cwd: ROOT }) !== 0) throw new Error('썸네일 시안 셋을 만들지 못했습니다 (film/thumbs.js).');
      touch(it, { thumbsDone: true });
    }
    ctx.log('▶ events (효과음 시각)');
    if (await ctx.spawn(process.execPath, [TOOLS, 'events', it.slug], { cwd: ROOT }) !== 0) throw new Error('효과음 사건(events.json)을 뽑지 못했습니다.');
  }

  async function reviewLong(ctx, it) {
    const S = settings(), dir = projDir(it.slug), A = actsOf(dir), vv = verseOf(it);
    const sheets = [];
    for (const a of A) {
      const code = await ctx.spawn(process.execPath, [TOOLS, 'sheet', it.slug, '--act', a.id], { cwd: ROOT });
      const f = path.join(dir, 'out', 'review', `sheet-${a.id}.jpg`);
      if (code !== 0 || !fs.existsSync(f)) throw new Error(`검토용 그림(sheet-${a.id})을 만들지 못했습니다.`);
      sheets.push(`  - ${a.id} "${a.title || ''}" (${a.from}~${a.to}): \`${f}\``);
    }
    const small = path.join(dir, 'out', 'thumbs', 'small.jpg');
    if (!fs.existsSync(small)) await ctx.spawn(process.execPath, [TOOLS, 'thumbs', it.slug], { cwd: ROOT });
    const prompt = fill(promptOf(vv, 'review', 'review-long.md'), { topic: it.topic, title: readJSON(path.join(dir, 'youtube.json'), {})?.title || P(it).title, dir, sheets: sheets.join('\n'), thumbs: small });
    const schema = { type: 'object', properties: { pass: { type: 'boolean' }, issues: { type: 'array', items: { type: 'string' } }, summary: { type: 'string' }, thumb: { type: 'integer' }, thumbWhy: { type: 'string' } }, required: ['pass', 'issues', 'summary', 'thumb'] };
    const r = await runClaude(ctx, { name: 'AI 검토(10분)', prompt, cwd: dir, tools: ['Read'], allow: [`Read(/${dir}/**)`], budget: S.budget.reviewLong, minutes: S.minutes.reviewLong, schema });
    touch(it, { cost: { ...it.cost, review: r.cost } });
    let v = r.structured;
    if (!v) { try { v = JSON.parse(/\{[\s\S]*\}/.exec(r.text)?.[0] || ''); } catch {} }
    if (!v || typeof v.pass !== 'boolean') throw new Error('AI 검토 결과를 읽지 못했습니다.');
    const n = [1, 2, 3].includes(+v.thumb) ? +v.thumb : 0;
    if (n) { fs.copyFileSync(path.join(dir, 'out', 'thumbs', `thumb-${n}.png`), path.join(dir, 'out', 'thumbnail.png')); ctx.log(`썸네일: 시안 ${n} · ${oneLine(v.thumbWhy, 200)}`); }
    else ctx.log('썸네일: 고르지 못함 (YouTube 기본 장면이 쓰입니다)');
    touch(it, { review: { pass: v.pass, issues: v.issues || [], summary: v.summary || '', thumb: n, thumbWhy: v.thumbWhy || '' } });
    ctx.log(`AI 검토: ${v.pass ? '통과' : '확인 필요'} · ${oneLine(v.summary, 200)}`);
    for (const x of v.issues || []) ctx.log(' - ' + oneLine(x, 300));
    if (!v.pass) {
      touch(it, { status: 'held', issues: (v.issues || []).map((x) => 'AI 검토: ' + x), phase: 'review', heldAt: 'review' });
      return { stop: true, message: 'AI 검토에서 확인할 것이 나왔습니다.' };
    }
  }

  // YouTube 챕터: acts.json 의 막 제목과 timing.json 의 시각 (0:00 부터, 3개 이상, 10초 이상씩)
  function chapters(dir) {
    const A = actsOf(dir), T = readJSON(path.join(dir, 'timing.json'), {}), L = Object.fromEntries((T.lines || []).map((l) => [l.id, l]));
    const fmt = (t) => { t = Math.max(0, Math.floor(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
    const out = []; let last = -99;
    A.forEach((a, i) => { const t = i === 0 ? 0 : Math.max(0, (L[a.from]?.start ?? 0) - 0.5); if (t - last >= 10 && a.title) { out.push(`${fmt(t)} ${oneLine(a.title, 60)}`); last = t; } });
    return out.length >= 3 ? out : [];
  }

  // ───────── 쇼츠 만들기: 본편 소스를 복사한 세로 프로젝트(<본편>-s<n>) → Claude 가 구간·자를 창·질문·제목 → 렌더 → 본편 소리 자르기 → 합치기 → 비공개 업로드 ─────────
  const SHORT_INFO = path.join(ROOT, 'studio', 'auto', 'short-info.mjs');
  const SHORT_ENGINE = ['film/film.js', 'film/core.js', 'film/main.js', 'film/short.js'];
  async function makeShort(ctx, it, n) {
    const S = settings(), v = verseOf(it), dir = projDir(it.slug), bdir = baseDirOf(it);
    const slug = `${it.slug}-s${n}`, sdir = projDir(slug), long = path.join(dir, 'out', 'audio.wav');
    if (!fs.existsSync(long)) throw new Error('본편 소리(out/audio.wav)가 없습니다.');
    if (!fs.existsSync(path.join(bdir, 'film', 'short.js'))) throw new Error(`기반 프로젝트에 쇼츠 엔진(film/short.js)이 없습니다: ${bdir}`);
    ctx.log(`▶ 쇼츠 ${n}: projects/${slug}`);
    // 1) 본편 소스 복사(out/ 빼고) + 쇼츠 엔진(기반의 film.js·core.js·main.js·short.js)
    const outDir = path.join(dir, 'out');
    fs.cpSync(dir, sdir, { recursive: true, force: true, filter: (src) => src !== outDir && !src.startsWith(outDir + path.sep) });
    for (const f of SHORT_ENGINE) fs.copyFileSync(path.join(bdir, f), path.join(sdir, f));
    for (const f of ['youtube.json', 'short.json']) try { fs.rmSync(path.join(sdir, f)); } catch {}
    const lpj = readJSON(path.join(dir, 'project.json'), {});
    const pj = { ...lpj, width: 1080, height: 1920, title: `쇼츠 ${n}: ${lpj.title || it.topic}`, short: { of: it.slug, n } };
    delete pj.ifverse;
    writeJSON(path.join(sdir, 'project.json'), pj);
    // 2) Claude: 구간·자를 창·맨 위 질문·제목
    const prompt = fill(promptOf(v, 'short', 'short-cosmos.md'), {
      dir: sdir, slug, tools: TOOLS, info: SHORT_INFO, epNo: it.epNo || '', mainUrl: it.video?.url || '', mainTitle: it.video?.title || it.topic,
    });
    const r = await runClaude(ctx, { name: `쇼츠 ${n} (구간·자르기)`, prompt, cwd: sdir, allow: [...visualReads(it), `Bash(node ${TOOLS} *)`, `Bash(node ${SHORT_INFO} *)`], budget: S.budget.shortEdit, minutes: S.minutes.shortEdit });
    touch(it, { cost: { ...it.cost, shorts: +((+it.cost?.shorts || 0) + r.cost).toFixed(2) } });
    for (const f of SHORT_ENGINE) fs.copyFileSync(path.join(bdir, f), path.join(sdir, f));   // 엔진은 고치지 못하게 다시 덮는다
    if (!readJSON(path.join(sdir, 'short.json'))) throw new Error('short.json 을 만들지 못했습니다.');
    const y = readJSON(path.join(sdir, 'youtube.json'));
    if (!y?.title) throw new Error('쇼츠 youtube.json(제목)을 만들지 못했습니다.');
    // 본편 바로가기: 설명란에 본편 주소를 반드시 넣는다(Claude 가 빠뜨리거나 틀려도). 쇼츠 설명란 링크는 눌리지 않아서,
    // 누를 수 있는 '관련 동영상'은 API 로 넣을 수 없다 → 올린 뒤 사용자가 Studio 에서 고르게 바로가기를 남긴다(아래 6)
    const mainUrl = it.video?.url || '';
    if (mainUrl) {
      const line = `전체 관측(본편): ${mainUrl}`, re = /^전체 관측\(본편\):.*$/m;
      let d = String(y.description || '').trim();
      d = re.test(d) ? d.replace(re, line) : (d.includes('\n\n') ? d.replace('\n\n', `\n\n${line}\n`) : `${d}\n\n${line}`);
      writeJSON(path.join(sdir, 'youtube.json'), { ...y, description: d });
    }
    // 3) 길이: 페이지가 계산한 구간(본편에서 자른 시각)으로 맞춘다
    const info = await new Promise((res) => {
      let out = ''; const p = spawn(process.execPath, [SHORT_INFO, sdir], { cwd: ROOT });
      p.stdout.on('data', (b) => { out += b; }); p.on('close', () => { try { res(JSON.parse(out.trim().split('\n').pop())); } catch { res(null); } });
    });
    if (!info) throw new Error('쇼츠 페이지가 뜨지 않았습니다 (short-info).');
    if (info.len < 15 || info.len > 62) throw new Error(`쇼츠 길이가 맞지 않습니다 (${info.len.toFixed(1)}초, 15~62초).`);
    pj.duration = +(info.len + info.end).toFixed(3); writeJSON(path.join(sdir, 'project.json'), pj);
    const cutW = (info.cutTexts || []).map((c) => `쇼츠 ${n} ${c.t0}~${c.t1}초: '${c.text}' ${c.why}`);
    if (cutW.length) { ctx.log('⚠ ' + cutW.join(' / ')); touch(it, { warnings: [...(it.warnings || []), ...cutW] }); }
    ctx.log(`쇼츠 ${n}: 본편 ${info.from.toFixed(1)}~${info.to.toFixed(1)}초 (${info.len.toFixed(1)}초) + 끝 화면 ${info.end}초`);
    // 4) 소리: 본편 소리를 자르고(앞 0.15초·뒤 0.5초 페이드) 끝 화면에는 작은 종소리
    const sout = path.join(sdir, 'out'); fs.mkdirSync(sout, { recursive: true });
    const ff = (args) => new Promise((res, rej) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args]); let e = ''; p.stderr.on('data', (b) => { e += b; }); p.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg: ' + oneLine(e, 200))))); });
    const cut = path.join(sout, 'cut.wav'), chime = path.join(sout, 'chime.wav');
    await ff(['-ss', String(info.from), '-t', String(info.len), '-i', long, '-af', `afade=t=in:d=0.15,afade=t=out:st=${Math.max(0, info.len - 0.5).toFixed(3)}:d=0.5`, '-ar', '48000', '-ac', '2', cut]);
    await ff(['-f', 'lavfi', '-i', `aevalsrc='0.22*sin(2*PI*880*t)*exp(-3*t)+0.15*sin(2*PI*1318.5*t)*exp(-3.5*t)+0.08*sin(2*PI*1760*t)*exp(-4*t)':s=48000:d=${info.end}`, '-ac', '2', chime]);
    await ff(['-i', cut, '-i', chime, '-filter_complex', '[0][1]concat=n=2:v=0:a=1', path.join(sout, 'audio.wav')]);
    for (const f of [cut, chime]) try { fs.rmSync(f); } catch {}
    // 5) 렌더 → 합치기 (스튜디오의 단계 그대로, 소리 단계는 빼고)
    const meta = D.projectMeta(slug);
    if (!meta) throw new Error(`쇼츠 프로젝트를 읽지 못했습니다: projects/${slug}`);
    for (const st of D.stepsFor('all', meta, {}).filter((x) => /영상 렌더|합치기/.test(x.label))) await ctx.exec(st);
    const fin = path.join(sout, 'final.mp4');
    if (!fs.existsSync(fin)) throw new Error('쇼츠 최종본(out/final.mp4)이 없습니다.');
    // 6) 비공개 업로드 (썸네일·챕터 없음)
    const rec = await uploadProject(ctx, slug, { privacy: 'private' });
    if (mainUrl) {
      const w = `쇼츠 ${n} 관련 동영상 직접 넣기: https://studio.youtube.com/video/${rec.videoId}/edit → '관련 동영상'에 본편 ${mainUrl}`;
      ctx.log('ℹ ' + w); touch(it, { warnings: [...(it.warnings || []), w] });
    }
    return { slug, url: rec.url, videoId: rec.videoId, from: info.from, to: info.to };
  }

  // 올린 뒤 로컬 영상 정리(2026-12-13 사용자 요청: 그날 올린 영상만 남기고 전부 지운다).
  // 방금 올린 편은 out/final.mp4 만 남긴다. 올린 적 있는 프로젝트(out/upload.json)와 시리즈 기반의 영상 파일(mp4·mov·webm·m4v)은 지운다.
  // 아직 만드는 중이거나 올리기 전인 편은 건드리지 않는다. 소스·내레이션·소리는 남으니 다시 렌더할 수 있다.
  function pruneVideos(ctx, keepSlug) {
    const busy = new Set(Q.items.filter((x) => x.slug && x.slug !== keepSlug && x.status !== 'uploaded').map((x) => x.slug));
    const bases = new Set(Object.values(verses()).map((v) => v.base).filter(Boolean));
    const keep = path.join(projDir(keepSlug), 'out', 'final.mp4');
    const todayKeep = new Set();   // 오늘 올린 프로젝트의 최종본도 남긴다(본편과 쇼츠를 같은 날 올린다)
    for (const name of fs.readdirSync(PROJECTS)) { const u = readJSON(path.join(projDir(name), 'out', 'upload.json')); if (u?.uploadedAt && new Date(u.uploadedAt).toDateString() === new Date().toDateString()) todayKeep.add(path.join(projDir(name), 'out', 'final.mp4')); }
    let n = 0, freed = 0;
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); continue; }
      if (!/\.(mp4|mov|webm|m4v)$/i.test(e.name) || p === keep || todayKeep.has(p)) continue;
      try { freed += fs.statSync(p).size; fs.rmSync(p); n++; } catch {}
    } };
    for (const name of fs.readdirSync(PROJECTS)) {
      const dir = projDir(name);
      if (!fs.statSync(dir).isDirectory() || busy.has(name)) continue;
      if (name !== keepSlug && !bases.has(name) && !fs.existsSync(path.join(dir, 'out', 'upload.json'))) continue;   // 올린 적 없는 작업은 남긴다
      walk(dir);
    }
    if (n) ctx.log(`정리: 영상 파일 ${n}개(${Math.round(freed / 1048576)} MB)를 지웠습니다. 남긴 영상: projects/${keepSlug}/out/final.mp4`);
  }

  function cleanOut(ctx, slug) {
    const out = path.join(projDir(slug), 'out');
    let freed = 0;
    for (const rel of ['video.mp4', 'stems', 'stills', 'frames']) {
      const p = path.join(out, rel);
      if (!fs.existsSync(p)) continue;
      try { freed += Number(execFileSync('du', ['-sk', p]).toString().split(/\s/)[0]) * 1024; fs.rmSync(p, { recursive: true, force: true }); } catch {}
    }
    if (freed) ctx.log(`정리: 중간 파일 ${Math.round(freed / 1048576)} MB 를 지웠습니다 (최종본 out/final.mp4 는 남김).`);
  }

  const PHASE_RUN = {
    async prepare(ctx, it) {
      const S = settings(), base = baseOf(it);
      if (!it.slug) touch(it, { slug: newSlug() });
      const dir = projDir(it.slug);
      if (!fs.existsSync(path.join(dir, 'index.html'))) {
        if (base) {
          if (!D.projectMeta(base)) throw new Error(`기반 프로젝트 projects/${base} 가 없습니다. 설정에서 기반을 바꾸세요.`);
          const src = projDir(base);
          fs.cpSync(src, dir, {
            recursive: true,
            filter: (p) => {
              const rel = path.relative(src, p);
              if (!rel) return true;
              const parts = rel.split(path.sep);
              return !EXCLUDE.has(parts[0]) && !parts.some((x) => x.startsWith('.') || x === '__pycache__') && !/\.(mp4|mov|log)$/i.test(rel);
            },
          });
        } else {
          D.createProject({ slug: it.slug, title: it.topic, preset: 'shorts', fps: 30, duration: S.seconds + 4 });
        }
        const pj = readJSON(path.join(dir, 'project.json'), {});
        pj.title = it.topic.slice(0, 120);
        pj.notes = `자동 제작 · 주제: ${it.topic}${it.notes ? ` · 메모: ${it.notes}` : ''} · 기반: ${base || '스튜디오 기본 템플릿'}`;
        if (isLong(it)) {   // IFVERSE 10분 가로 영상: 편 번호는 실제로 만들기 시작할 때 매긴다
          const v = verseOf(it);
          if (!it.epNo) { Q.epCounter = (Q.epCounter || 0) + 1; touch(it, { epNo: `#${String(Q.epCounter).padStart(4, '0')}` }); }
          Object.assign(pj, { width: 1920, height: 1080, fps: 24, duration: S.longSeconds });
          pj.ifverse = { verse: it.verse, name: v.name, epNo: it.epNo, styles: v.styles };
          pj.style = { source: 'lemo', slug: v.styles[0] };
          for (const f of ['score.json', 'FACTS.md', 'acts.json']) fs.rmSync(path.join(dir, f), { force: true });   // 기반의 본보기는 대본 단계가 새로 쓴다
          if (base && fs.existsSync(path.join(projDir(base), 'TREATMENT.md')) && !fs.existsSync(path.join(dir, 'TREATMENT.md'))) fs.copyFileSync(path.join(projDir(base), 'TREATMENT.md'), path.join(dir, 'TREATMENT.md'));   // 시리즈 연출 문법(쇼츠와 달리 편마다 쓰지 않는다)
          // 기반의 본보기 막(film/act*.js)은 지운다: 그림 단계가 막을 못 만들고 끝나도 본보기 때문에 '만들었음'으로 보이지 않게
          const fd = path.join(dir, 'film');
          if (fs.existsSync(fd)) { for (const f of fs.readdirSync(fd)) if (/^act\d+\.js$/.test(f)) fs.rmSync(path.join(fd, f), { force: true }); if (fs.existsSync(path.join(fd, 'acts.js'))) fs.writeFileSync(path.join(fd, 'acts.js'), "// 막의 순서. 자동 제작의 그림 단계가 막을 하나씩 만들며 여기에 이름을 더한다.\nexport const ACTS = [];\n"); }
        }
        if (!pj.voice) pj.voice = defaultVoice();
        pj.auto = { item: it.id, base: base || null, createdAt: Date.now() };
        writeJSON(path.join(dir, 'project.json'), pj);
        ctx.log(`프로젝트를 만들었습니다: projects/${it.slug} (기반: ${base || '스튜디오 기본 템플릿'})`);
      } else ctx.log(`이미 있는 프로젝트에 이어서 만듭니다: projects/${it.slug}`);
      ctx.setSlug(it.slug);
    },

    async script(ctx, it) {
      if (isLong(it)) return scriptLong(ctx, it);
      const S = settings(), dir = projDir(it.slug), pj = P(it), base = baseOf(it);
      const portrait = (+pj.height || 1920) > (+pj.width || 1080);
      for (const f of ['narration.json', 'youtube.json', 'PLAN.md']) fs.rmSync(path.join(dir, f), { force: true });
      const prompt = fill('script.md', {
        topic: it.topic, notes: it.notes || '(없음)', dir, baseDir: base ? projDir(base) : TEMPLATE,
        width: pj.width, height: pj.height, shape: portrait ? '세로 쇼츠' : '가로 영상', seconds: S.seconds, chars: Math.round(S.seconds * 4.5),
      });
      const r = await runClaude(ctx, {
        name: '대본', prompt, cwd: dir, tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch'],
        allow: [...scriptReads(it), 'WebSearch', 'WebFetch'], budget: S.budget.script, minutes: S.minutes.script,
      });
      touch(it, { cost: { ...it.cost, script: r.cost } });
      const N = readJSON(path.join(dir, 'narration.json'));
      const lines = Array.isArray(N?.lines) ? N.lines : [];
      if (lines.length < 2 || lines.length > 30) throw new Error(`narration.json 이 없거나 문장 수가 이상합니다 (${lines.length}개).`);
      lines.forEach((ln, i) => {
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(String(ln.id || ''))) ln.id = `l${i + 1}`;
        if (!String(ln.text || '').trim()) throw new Error(`narration.json ${ln.id}: 문장이 비어 있습니다.`);
      });
      N.fitDuration = true;
      writeJSON(path.join(dir, 'narration.json'), N);
      const Y = readJSON(path.join(dir, 'youtube.json'));
      if (!Y?.title) throw new Error('youtube.json 이 없거나 제목이 없습니다.');
      const p2 = P(it); p2.title = String(Y.title).slice(0, 120); writeJSON(path.join(dir, 'project.json'), p2);
      touch(it, { title: Y.title, script: { title: Y.title, description: Y.description || '', lines: lines.map((l) => ({ id: l.id, text: l.text })) } });
      ctx.log(`대본: "${Y.title}" · 문장 ${lines.length}개 · ${lines.map((l) => l.text).join(' ').replace(/\s/g, '').length}자`);
      if (S.approveScript && !it.approved) {
        touch(it, { status: 'script-review', phase: 'voice' });
        return { stop: true, message: '대본 확인을 기다립니다. 스튜디오 자동화 탭에서 승인하면 이어서 만듭니다.' };
      }
    },

    async voice(ctx, it) {
      const dir = projDir(it.slug), NP = path.join(dir, 'narration.json'), TP = path.join(dir, 'timing.json');
      const meta = D.projectMeta(it.slug);
      if (!meta?.hasNarration) throw new Error('narration.json 이 없습니다.');
      const [narrate, align] = D.stepsFor('voice', meta, {});
      const vseed = +(P(it).voice?.seed ?? 1234);
      const seedOf = (ln, i) => (ln.seed !== undefined ? +ln.seed : vseed + i);
      const tried = {};   // 문장 id → [{seed, sim, heard}]
      const both = async () => { await ctx.exec(narrate); await ctx.exec(align); return readJSON(TP)?.lines || []; };
      const record = (tl, ids) => {
        const N = readJSON(NP);
        N.lines.forEach((ln, i) => {
          if (ids && !ids.includes(ln.id)) return;
          const t = tl.find((x) => x.id === ln.id);
          (tried[ln.id] ||= []).push({ seed: seedOf(ln, i), sim: t?.similarity ?? 0, heard: t?.heard || '' });
        });
      };
      const best = (id) => (tried[id] || []).reduce((a, b) => (b.sim > a.sim ? b : a), { sim: -1 });
      record(await both());
      for (let round = 1; round <= RETAKES; round++) {
        const N = readJSON(NP);
        const low = N.lines.filter((ln) => best(ln.id).sim < RETRY_BELOW);
        if (!low.length) break;
        ctx.log(`다시 읽히기 ${round}/${RETAKES}: ${low.map((ln) => `${ln.id}(${Math.round(best(ln.id).sim * 100)}%)`).join(', ')}`);
        N.lines.forEach((ln, i) => { if (low.includes(ln)) ln.seed = seedOf(ln, i) + 7919 * round; });
        writeJSON(NP, N);
        record(await both(), low.map((ln) => ln.id));
      }
      // 문장마다 가장 잘 들린 것을 고른다 (out/voice/takes 에 남아 있어서 다시 만들지 않는다)
      const N = readJSON(NP);
      let changed = false;
      N.lines.forEach((ln, i) => {
        const b = best(ln.id);
        if (b.sim >= 0 && b.seed !== seedOf(ln, i)) { ln.seed = b.seed; changed = true; }
      });
      let lines = readJSON(TP)?.lines || [];
      if (changed) { writeJSON(NP, N); ctx.log('문장마다 가장 잘 들린 것으로 되돌립니다.'); lines = await both(); }
      const warn = lines.filter((l) => (l.similarity ?? 0) < RETRY_BELOW && (l.similarity ?? 0) >= (isLong(it) ? HOLD_BELOW_LONG : HOLD_BELOW))
        .map((l) => `${l.id} 받아쓰기 ${Math.round(l.similarity * 100)}%: "${l.heard}" (대본: "${l.text}")`);
      const hold = isLong(it) ? HOLD_BELOW_LONG : HOLD_BELOW;
      const bad = lines.filter((l) => (l.similarity ?? 0) < hold)
        .map((l) => `${l.id} 발음이 대본과 다르게 들립니다 (${Math.round((l.similarity ?? 0) * 100)}%): "${l.heard}" (대본: "${l.text}")`);
      touch(it, { warnings: warn, voice: lines.map((l) => ({ id: l.id, sim: l.similarity, heard: l.heard })) });
      if (bad.length) {
        touch(it, { status: 'held', issues: bad, phase: 'voice', heldAt: 'voice' });
        return { stop: true, message: '내레이션 발음 확인이 필요합니다.' };
      }
    },

    async visual(ctx, it) {
      const S = settings(), dir = projDir(it.slug), pj = P(it), base = baseOf(it);
      const keep = ['narration.json', 'timing.json', 'youtube.json', 'acts.json', 'score.json'].map((f) => [f, (() => { try { return fs.readFileSync(path.join(dir, f)); } catch { return null; } })()]);
      const style = pj.style?.source === 'lemo' && D.SLUG.test(pj.style.slug || '') ? path.join(LIB, 'styles', pj.style.slug, 'STYLE.md') : null;
      const prompt = fill('visual.md', {
        topic: it.topic, dir, baseDir: base ? projDir(base) : TEMPLATE, root: ROOT, slug: it.slug, tools: TOOLS,
        width: pj.width, height: pj.height, fps: pj.fps, duration: pj.duration, shape: (+pj.height > +pj.width) ? '세로 쇼츠' : '가로 영상',
        styleDoc: style && fs.existsSync(style) ? `\n   스타일 문서(기법 참고): ${style}` : '',
      });
      if (isLong(it)) await visualLong(ctx, it, keep);
      else {
        const r = await runClaude(ctx, {
          // 도구는 절대 경로로만 허용한다(상대 경로 규칙은 작업 폴더 안에 같은 이름의 파일을 만들어 우회할 수 있다)
          name: '그림', prompt, cwd: dir, allow: [...visualReads(it), `Bash(node ${TOOLS} *)`],
          budget: S.budget.visual, minutes: S.minutes.visual,
        });
        touch(it, { cost: { ...it.cost, visual: r.cost } });
      }
      for (const [f, buf] of keep) {   // 고치지 말라고 한 파일이 바뀌었으면 되돌린다
        if (!buf) continue;
        const now = (() => { try { return fs.readFileSync(path.join(dir, f)); } catch { return null; } })();
        if (!now || !now.equals(buf)) { fs.writeFileSync(path.join(dir, f), buf); ctx.log(`⚠ 그림 단계가 ${f} 를 바꿔서 되돌렸습니다.`); }
      }
      // 파이프라인이 직접 확인한다: 페이지가 뜨는지 → 글꼴을 지금 화면 글자로 다시 받기·빠진 글자 → 글자 읽는 시간
      const tool = async (cmd) => { ctx.log(`▶ ${cmd}`); return ctx.spawn(process.execPath, [TOOLS, cmd, it.slug], { cwd: ROOT }); };
      if (await tool('check') !== 0) throw new Error('그림 단계 뒤 페이지 확인(check)에서 문제가 나왔습니다. 위 로그를 보고 "그림부터 다시"를 하세요.');
      const issues = [];
      if (await tool('fonts') === 1) issues.push('어느 글꼴에도 없는 글자가 화면·자막에 있습니다 (macOS 기본 글꼴로 대신 그려짐). 로그의 fonts 결과를 보세요.');
      let rc = fs.existsSync(path.join(dir, 'fonts.css')) || /TEXTS/.test(fs.readdirSync(dir).filter((f) => /\.(js|html)$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join(''))
        ? await tool('readcheck') : 2;
      if (rc === 1 && isLong(it)) {
        // 막을 따로 그려서 막 경계에서 글자 시간이 모자란 것(다음 막 카드가 덮는 등): 모든 막 파일의 글자 시각만 고치는 마무리를 한 번 돌린다
        const v = verseOf(it), A = actsOf(dir);
        const prompt = fill(promptOf(v, 'fix', 'visual-fix.md'), { dir, slug: it.slug, tools: TOOLS, acts: A.map((a) => `film/${a.id}.js`).join(', ') });
        const r = await runClaude(ctx, { name: '그림 마무리 (글자 읽는 시간)', prompt, cwd: dir, allow: [...visualReads(it), `Bash(node ${TOOLS} *)`], budget: S.budget.visualFix, minutes: S.minutes.visualFix });
        touch(it, { cost: { ...it.cost, visual: +((+it.cost?.visual || 0) + r.cost).toFixed(2) } });
        for (const [f, buf] of keep) { if (!buf) continue; const now = (() => { try { return fs.readFileSync(path.join(dir, f)); } catch { return null; } })(); if (!now || !now.equals(buf)) { fs.writeFileSync(path.join(dir, f), buf); ctx.log(`⚠ 그림 마무리가 ${f} 를 바꿔서 되돌렸습니다.`); } }
        if (await tool('check') !== 0) throw new Error('그림 마무리 뒤 페이지 확인(check)에서 문제가 나왔습니다. 위 로그를 보고 "그림부터 다시"를 하세요.');
        if (await tool('events') !== 0) throw new Error('그림 마무리 뒤 효과음 사건(events.json)을 뽑지 못했습니다.');
        rc = await tool('readcheck');
      }
      if (rc === 1) issues.push('화면 글자 가운데 읽을 시간이 모자란 것이 있습니다 (readcheck BAD). 로그의 readcheck 결과를 보세요.');
      if (issues.length) {
        touch(it, { status: 'held', issues, phase: 'visual', heldAt: 'visual' });
        return { stop: true, message: '그림 점검에서 멈췄습니다.' };
      }
    },

    async render(ctx, it) {
      const meta = D.projectMeta(it.slug);
      const steps = D.stepsFor('all', meta, {}).filter((s) => !s.label.startsWith('내레이션'));
      for (const s of steps) await ctx.exec(s);
    },

    async check(ctx, it) {
      const dir = projDir(it.slug), pj = P(it), f = path.join(dir, 'out', 'final.mp4');
      const checks = [];
      const add = (name, ok, detail) => { checks.push({ name, ok, detail }); ctx.log(`${ok ? '✓' : '✗'} ${name}: ${detail}`); };
      if (!fs.existsSync(f)) throw new Error('out/final.mp4 가 없습니다.');
      const pr = await capture('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', f]);
      const info = readJSONs(pr.stdout);
      const v = info?.streams?.find((s) => s.codec_type === 'video'), a = info?.streams?.find((s) => s.codec_type === 'audio');
      const dur = +info?.format?.duration || 0;
      add('화면 크기', !!v && v.width === +pj.width && v.height === +pj.height, v ? `${v.width}×${v.height} (설정 ${pj.width}×${pj.height})` : '영상 없음');
      add('길이', Math.abs(dur - +pj.duration) <= 0.3, `${dur.toFixed(2)}초 (설정 ${pj.duration}초)`);
      if (+pj.height > +pj.width) add('쇼츠 길이', dur <= 180, `${dur.toFixed(1)}초 (쇼츠는 3분까지)`);
      if (isLong(it)) add('긴 영상 길이', dur >= 420 && dur <= 900, `${(dur / 60).toFixed(1)}분 (목표 ${(settings().longSeconds / 60).toFixed(0)}분, 7~15분이면 통과)`);
      add('소리', !!a, a ? `${a.codec_name} ${a.sample_rate} Hz` : '소리 없음');
      const lu = await capture('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-']);
      const I = +(/I:\s+(-?[\d.]+) LUFS/.exec(lu.stderr.split('Summary:').pop() || '')?.[1]);
      add('음량', Number.isFinite(I) && Math.abs(I + 14) <= 1.5, Number.isFinite(I) ? `${I.toFixed(1)} LUFS (목표 −14)` : '측정 못 함');
      const bl = await capture('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-vf', 'blackdetect=d=0.4:pix_th=0.08', '-an', '-f', 'null', '-']);
      const blacks = [...bl.stderr.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => `${(+m[1]).toFixed(1)}~${(+m[2]).toFixed(1)}초`);
      add('검은 화면', !blacks.length, blacks.length ? blacks.join(', ') : '없음');
      const apy = path.join(dir, 'audio.py');
      if (fs.existsSync(apy)) add('내레이션 섞기', /voice\.wav|out['"]?\s*,\s*['"]voice/.test(fs.readFileSync(apy, 'utf8')), 'audio.py 가 out/voice/voice.wav 를 읽는지');
      const sims = (it.voice || []).map((l) => l.sim ?? 0);
      if (sims.length) { const hold = isLong(it) ? HOLD_BELOW_LONG : HOLD_BELOW, acc = (it.accepted || []).join(' '), low = (it.voice || []).filter((l) => (l.sim ?? 0) < hold && !acc.includes(`${l.id} `)); add('내레이션 받아쓰기', !low.length, low.length ? `기준 ${Math.round(hold * 100)}% 미만: ${low.map((l) => `${l.id}(${Math.round((l.sim ?? 0) * 100)}%)`).join(', ')}` : `가장 낮은 문장 ${Math.round(Math.min(...sims) * 100)}% (받아들인 문장 제외)`); }
      touch(it, { checks });
      const bad = checks.filter((c) => !c.ok);
      if (bad.length) {
        touch(it, { status: 'held', issues: bad.map((c) => `${c.name}: ${c.detail}`), phase: 'check', heldAt: 'check' });
        return { stop: true, message: '자동 점검에서 멈췄습니다.' };
      }
    },

    async review(ctx, it) {
      if (isLong(it)) return reviewLong(ctx, it);
      const S = settings(), dir = projDir(it.slug), pj = P(it);
      let times = '';
      const code = await ctx.spawn(process.execPath, [TOOLS, 'sheet', it.slug], {
        cwd: ROOT, onLine: (_s, line) => { const m = /순서\(초\): (.+?)\s+·/.exec(line); if (m) times = m[1]; if (line.trim()) ctx.log(line); },
      });
      const sheet = path.join(dir, 'out', 'review', 'sheet.jpg');
      if (code !== 0 || !fs.existsSync(sheet)) throw new Error('검토용 그림(sheet)을 만들지 못했습니다.');
      const N = readJSON(path.join(dir, 'narration.json'), {});
      const prompt = fill('review.md', {
        topic: it.topic, title: readJSON(path.join(dir, 'youtube.json'), {})?.title || pj.title,
        lines: (N.lines || []).map((l) => `  ${l.id}. ${l.text}`).join('\n'), sheet, times, width: pj.width, height: pj.height,
      });
      const schema = { type: 'object', properties: { pass: { type: 'boolean' }, issues: { type: 'array', items: { type: 'string' } }, summary: { type: 'string' } }, required: ['pass', 'issues', 'summary'] };
      const r = await runClaude(ctx, { name: 'AI 검토', prompt, cwd: dir, tools: ['Read'], allow: [`Read(/${dir}/**)`], budget: S.budget.review, minutes: S.minutes.review, schema });
      touch(it, { cost: { ...it.cost, review: r.cost } });
      let v = r.structured;
      if (!v) { try { v = JSON.parse(/\{[\s\S]*\}/.exec(r.text)?.[0] || ''); } catch {} }
      if (!v || typeof v.pass !== 'boolean') throw new Error('AI 검토 결과를 읽지 못했습니다.');
      touch(it, { review: { pass: v.pass, issues: v.issues || [], summary: v.summary || '' } });
      ctx.log(`AI 검토: ${v.pass ? '통과' : '확인 필요'} · ${oneLine(v.summary, 200)}`);
      for (const x of v.issues || []) ctx.log(' - ' + oneLine(x, 300));
      if (!v.pass) {
        touch(it, { status: 'held', issues: (v.issues || []).map((x) => 'AI 검토: ' + x), phase: 'review', heldAt: 'review' });
        return { stop: true, message: 'AI 검토에서 확인할 것이 나왔습니다.' };
      }
    },

    async upload(ctx, it) {
      const S = settings();
      if (S.upload === 'none') {
        touch(it, { status: 'done', note: '설정이 "올리지 않음"이라 완성본만 만들었습니다.' });
        return { stop: true, message: '완성. 설정에 따라 올리지 않았습니다.' };
      }
      if (!yt.status().connected) {
        touch(it, { status: 'done', note: 'YouTube 에 연결돼 있지 않아 올리지 않았습니다. 연결한 뒤 "올리기"를 누르세요.' });
        return { stop: true, message: '완성. YouTube 연결이 없어 올리지 않았습니다.' };
      }
      const publishAt = S.upload === 'scheduled' ? nextPublishAt(S) : null;
      let rec;
      try { rec = await uploadProject(ctx, it.slug, { privacy: 'private', publishAt }); }
      catch (e) {
        if (!/끊겼|만료|연결돼 있지 않/.test(e.message)) throw e;
        // 연결이 끊겼으면(권한 취소·만료) 실패가 아니라 "완성, 올리기 대기"로 남긴다
        touch(it, { status: 'done', note: `${e.message} 다시 연결한 뒤 "올리기"를 누르세요.` });
        return { stop: true, message: '완성. YouTube 연결이 끊겨 올리지 못했습니다.' };
      }
      touch(it, { status: 'uploaded', video: rec, phase: 'done', note: null });
      const th = path.join(projDir(it.slug), 'out', 'thumbnail.png');
      if (fs.existsSync(th)) {
        try { await yt.setThumbnail(rec.videoId, th); ctx.log('썸네일을 넣었습니다: out/thumbnail.png'); touch(it, { video: { ...rec, thumbnail: true } }); }
        catch (e) { ctx.log(`⚠ 썸네일을 넣지 못했습니다: ${e.message}. YouTube Studio 에서 out/thumbnail.png 를 직접 넣으세요 (맞춤 썸네일은 채널 인증이 필요합니다).`); touch(it, { warnings: [...(it.warnings || []), '썸네일 직접 넣기: ' + oneLine(e.message, 160)] }); }
      }
      if (isLong(it) && !S.keepFiles) cleanOut(ctx, it.slug);
      if (isLong(it) && S.shorts > 0) return;   // 이어서 쇼츠
      return { stop: true, message: `올림: ${rec.url}` };
    },

    // 쇼츠: 올린 본편의 한 구간을 세로로 만들어 비공개로 올린다. 실패해도 본편은 그대로 두고 경고만 남긴다
    async shorts(ctx, it) {
      const S = settings(), n = Math.max(0, Math.min(3, +S.shorts || 0)), done = [];
      for (let k = 1; k <= n; k++) {
        try { const r = await makeShort(ctx, it, k); if (r) done.push(r); }
        catch (e) {
          ctx.log(`⚠ 쇼츠 ${k} 를 만들지 못했습니다: ${e.message}`);
          touch(it, { warnings: [...(it.warnings || []), `쇼츠 ${k}: ${oneLine(e.message, 200)}`] });
          if (ctx.cancelled()) throw e;
        }
      }
      touch(it, { status: 'uploaded', phase: 'done', shortsRedo: false, shorts: [...(it.shorts || []).filter((x) => !done.some((d) => d.slug === x.slug)), ...done] });
      return { stop: true, message: `올림: ${it.video?.url || ''}${done.length ? ` · 쇼츠 ${done.map((d) => d.url).join(', ')}` : ''}` };
    },
  };

  function readJSONs(s) { try { return JSON.parse(s); } catch { return null; } }

  function nextPublishAt(S) {
    const min = new Date(Date.now() + S.publishMinHours * 3600 * 1000);
    const [h, m] = S.publishTime.split(':').map(Number);
    const at = new Date(min); at.setHours(h, m, 0, 0);
    if (at < min) at.setDate(at.getDate() + 1);
    return at.toISOString();
  }

  // ───────── 업로드 (자동 제작과 프로젝트 화면의 [올리기]가 함께 쓴다) ─────────
  async function uploadProject(ctx, slug, { privacy = 'private', publishAt = null, force = false } = {}) {
    const dir = projDir(slug), file = path.join(dir, 'out', 'final.mp4');
    if (!fs.existsSync(file)) throw new Error('최종본(out/final.mp4)이 없습니다. 합치기를 먼저 하세요.');
    const S = settings(), pj = readJSON(path.join(dir, 'project.json'), {});
    const y = readJSON(path.join(dir, 'youtube.json'), {}) || {};
    if (!y.title) y.title = pj.title || slug;
    const ch = pj.ifverse ? chapters(dir) : [];
    if (ch.length && !/(^|\n)0:00 /.test(y.description || '')) y.description = `${String(y.description || '').trim()}\n\n${ch.join('\n')}`;
    if (!y.categoryId) y.categoryId = S.categoryId;
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    const UP = path.join(dir, 'out', 'upload.json');
    const prev = readJSON(UP);
    if (prev?.sha256 === sha256 && !force) throw Object.assign(new Error(`이 최종본은 이미 올렸습니다: ${prev.url} (같은 영상을 또 올리려면 "다시 올리기")`), { code: 409 });
    const resource = videoResource(y, { privacy, publishAt, madeForKids: y.madeForKids ?? S.madeForKids, synthetic: y.syntheticMedia ?? S.aiDisclosure });
    const word = resource.status.publishAt ? `비공개 → ${new Date(resource.status.publishAt).toLocaleString('ko-KR')} 예약 공개` : { private: '비공개', unlisted: '일부 공개', public: '공개' }[resource.status.privacyStatus];
    ctx.log(`제목: ${resource.snippet.title}`);
    ctx.log(`${word} · AI 표시 ${resource.status.containsSyntheticMedia ? '예' : '아니요'} · 아동용 ${resource.status.selfDeclaredMadeForKids ? '예' : '아니요'} · 태그 ${resource.snippet.tags.length}개`);
    const v = await yt.upload({ file, resource, log: ctx.log, signal: ctx.signal });
    const portrait = +pj.height > +pj.width;
    const rec = {
      videoId: v.id, url: portrait ? `https://youtube.com/shorts/${v.id}` : `https://youtu.be/${v.id}`, studio: `https://studio.youtube.com/video/${v.id}/edit`,
      privacy: v.status?.privacyStatus || resource.status.privacyStatus, publishAt: v.status?.publishAt || resource.status.publishAt || null,
      title: v.snippet?.title || resource.snippet.title, uploadedAt: Date.now(), sha256, size: fs.statSync(file).size, channel: yt.status().channel,
    };
    if (v.status?.privacyStatus && v.status.privacyStatus !== resource.status.privacyStatus) ctx.log(`⚠ YouTube 가 알려 준 공개 범위(${v.status.privacyStatus})가 요청(${resource.status.privacyStatus})과 다릅니다. YouTube Studio 에서 확인하세요.`);
    const history = [...(prev?.history || []), ...(prev ? [{ videoId: prev.videoId, url: prev.url, uploadedAt: prev.uploadedAt }] : [])].slice(-20);
    writeJSON(UP, { ...rec, history });
    ctx.log(`올림: ${rec.url}  (YouTube Studio: ${rec.studio})`);
    try { pruneVideos(ctx, slug); } catch (e) { ctx.log(`⚠ 영상 정리 중 문제: ${e.message}`); }
    return rec;
  }

  // ───────── 알림·예약 ─────────
  function notify(title, text) {
    const q = (s) => String(s).replace(/["\\]/g, ' ').slice(0, 200);
    execFile('osascript', ['-e', `display notification "${q(text)}" with title "${q(title)}"`], () => {});
  }

  const uid = () => process.getuid();
  // node 를 업데이트해도 예약이 깨지지 않게 버전 폴더(Cellar) 대신 PATH 의 node 를 쓴다
  function nodeBin() {
    for (const d of String(process.env.PATH || '').split(':').concat(['/opt/homebrew/bin', '/usr/local/bin'])) {
      const c = d && path.join(d, 'node');
      try { if (c && fs.statSync(c).isFile() && !c.includes('/Cellar/')) { fs.accessSync(c, fs.constants.X_OK); return c; } } catch {}
    }
    return process.execPath;
  }
  function scheduleStatus() {
    const installed = fs.existsSync(PLIST);
    let loaded = false;
    try { execFileSync('launchctl', ['print', `gui/${uid()}/${LABEL}`], { stdio: 'ignore' }); loaded = true; } catch {}
    return { installed, loaded, plist: PLIST };
  }
  function installSchedule(time, days = []) {
    const [hour, minute] = time.split(':').map(Number);
    const at = (w) => `<dict>${w === null ? '' : `<key>Weekday</key><integer>${w}</integer>`}<key>Hour</key><integer>${hour}</integer><key>Minute</key><integer>${minute}</integer></dict>`;
    const cal = days.length ? `<array>${days.map(at).join('')}</array>` : at(null);   // launchd Weekday: 0 일요일 … 6 토요일
    const bin = claudeBin(), node = nodeBin();
    const dirs = [...new Set([path.dirname(node), bin && path.dirname(bin),
      '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin', '/usr/sbin', '/sbin'].filter(Boolean))];
    const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const env = { PATH: dirs.join(':'), LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8', PYTHONIOENCODING: 'utf-8', ...(process.env.STUDIO_PORT ? { STUDIO_PORT: process.env.STUDIO_PORT } : {}) };
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>Comment</key><string>my-youtube 스튜디오 자동 제작 예약 (스튜디오 자동화 탭에서 끄고 켠다)</string>
  <key>ProgramArguments</key><array><string>${x(node)}</string><string>${x(CLI)}</string><string>scheduled</string></array>
  <key>WorkingDirectory</key><string>${x(ROOT)}</string>
  <key>StartCalendarInterval</key>${cal}
  <key>EnvironmentVariables</key><dict>${Object.entries(env).map(([k, v]) => `<key>${x(k)}</key><string>${x(v)}</string>`).join('')}</dict>
  <key>StandardOutPath</key><string>${x(path.join(LOGS, 'schedule.log'))}</string>
  <key>StandardErrorPath</key><string>${x(path.join(LOGS, 'schedule.log'))}</string>
  <key>AbandonProcessGroup</key><true/>
  <key>RunAtLoad</key><false/>
</dict>
</plist>
`;
    fs.mkdirSync(path.dirname(PLIST), { recursive: true });
    fs.writeFileSync(PLIST, xml);
    try { execFileSync('launchctl', ['bootout', `gui/${uid()}/${LABEL}`], { stdio: 'ignore' }); } catch {}
    try { execFileSync('launchctl', ['bootstrap', `gui/${uid()}`, PLIST], { stdio: 'pipe' }); }
    catch (e) { throw new Error('예약을 등록하지 못했습니다: ' + oneLine(e.stderr || e.message, 200)); }
  }
  function removeSchedule() {
    try { execFileSync('launchctl', ['bootout', `gui/${uid()}/${LABEL}`], { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(PLIST); } catch {}
  }

  function view(running) {
    const S = settings();
    return {
      settings: S, items: Q.items, schedule: { ...scheduleStatus(), ...S.schedule, doneToday: scheduledToday() },
      claude: claudeBin(), runningItem: running?.kind === 'auto' ? Q.items.find((x) => x.jobId === running.id)?.id || null : null,
      phases: PHASES.map((p) => ({ key: p, label: PHASE_LABEL[p] })),
      verses: Object.fromEntries(Object.entries(verses()).map(([k, v]) => [k, { name: v.name, ready: !!v.ready, styles: v.styles || [], about: v.about || '' }])),
    };
  }

  return { view, settings, saveSettings, addItem, removeItem, act, start, recover, uploadProject, scheduleStatus, get, runClaude, PHASE_RUN };
}
