#!/usr/bin/env node
// 자동 제작의 그림 단계(Claude)와 사람이 함께 쓰는 도구. 프로젝트 하나에만 읽고 쓴다.
//
//   node studio/auto/tools.mjs stills    <프로젝트> <초> [<초> ...]  스틸 → out/stills/t_<초>.jpg (스튜디오 스틸 칸에도 보임)
//   node studio/auto/tools.mjs sheet     <프로젝트> [<초> ...]      여러 순간을 한 장에 → out/review/sheet.jpg (초를 안 주면 문장마다 한 장)
//   node studio/auto/tools.mjs sheet     <프로젝트> --act <막>      그 막(acts.json)의 문장들만 → out/review/sheet-<막>.jpg
//   node studio/auto/tools.mjs thumbs    <프로젝트>                 썸네일 시안(?thumb=1..3) → out/thumbs/thumb-<n>.png(1280×720) + 작게 본 모음 out/thumbs/small.jpg
//   node studio/auto/tools.mjs check     <프로젝트>                 페이지가 뜨는지, 규약(READY·render·DUR)과 길이가 맞는지, 그리는 중 오류가 없는지
//   node studio/auto/tools.mjs readcheck <프로젝트>                 화면 글자 읽는 시간 (Lemo readcheck, window.TEXTS 가 있을 때)
//   node studio/auto/tools.mjs events    <프로젝트>                 window.EV → events.json (효과음 시각)
//   node studio/auto/tools.mjs audio     <프로젝트>                 audio.py → out/audio.wav (mgaudio)
//   node studio/auto/tools.mjs fonts     <프로젝트>                 fonts.css 의 Google 글꼴을 지금 쓰는 글자로 다시 받고 빠진 글자를 알려 준다
//   node studio/auto/tools.mjs glyphs    <프로젝트>                 빠진 글자만 확인 (받지 않음)
//
// <프로젝트> 는 projects/ 아래 폴더 이름이나 그 폴더 경로. 끝 코드: 0 문제없음, 1 고칠 것 있음, 2 실행 못 함.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const PROJECTS = path.join(ROOT, 'projects');
const LIB = path.resolve(process.env.LEMO_LIB || path.join(os.homedir(), 'lemo-opuscar'));
const MG_PY = path.join(ROOT, 'refs', 'mg-styles-15', '.venv', 'bin', 'python');
const R = (f) => path.join(LIB, 'core', 'render', f);

const [cmd, target, ...rest] = process.argv.slice(2);
const die = (msg, code = 2) => { console.error(msg); process.exit(code); };
if (!cmd || !target) die(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).slice(0, 14).map((l) => l.slice(3)).join('\n'));

const dir = target.includes('/') ? path.resolve(target) : path.join(PROJECTS, target);
if (!dir.startsWith(PROJECTS + path.sep) || !fs.existsSync(path.join(dir, 'index.html'))) die(`프로젝트가 없습니다: ${target} (projects/<이름>/index.html)`);
const readJSON = (p, d = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const P = readJSON(path.join(dir, 'project.json'), {});
const W = +P.width || 1920, H = +P.height || 1080, SIZE = `${W}x${H}`;
const T = readJSON(path.join(dir, 'timing.json'));
const run = (bin, args, opts = {}) => spawnSync(bin, args, { stdio: 'inherit', cwd: dir, ...opts }).status ?? 2;

async function openPage() {
  const { openDemo, closeServer } = await import(pathToFileURL(R('page.mjs')).href);
  const { browser, page } = await openDemo(dir, { w: W, h: H, gl: false });
  return { page, close: async () => { await browser.close(); closeServer(); } };
}

function cleanDir(d, re) {
  fs.mkdirSync(d, { recursive: true });
  for (const f of fs.readdirSync(d)) if (re.test(f)) fs.rmSync(path.join(d, f));
}

const fmtT = (t) => (Math.round(t * 100) / 100).toFixed(2);

// ───────── 명령 ─────────
const commands = {
  stills() {
    const times = rest.map(Number).filter((t) => Number.isFinite(t) && t >= 0);
    if (!times.length) die('초를 하나 이상 주세요. 예: stills <프로젝트> 1.5 6 12.25');
    const out = path.join(dir, 'out', 'stills');
    cleanDir(out, /^t_.*\.jpg$/);
    return run(process.execPath, [R('still.mjs'), dir, ...times.map(fmtT), '--size', SIZE, '--out', out, '--prefix', 't_']);
  },

  sheet() {
    const ai = rest.indexOf('--act'), act = ai >= 0 ? String(rest[ai + 1] || '') : '';
    if (ai >= 0 && !/^[A-Za-z0-9_-]{1,40}$/.test(act)) die('--act 다음에 막 이름을 주세요 (acts.json 의 id).');
    let times = ai >= 0 ? [] : rest.map(Number).filter((t) => Number.isFinite(t) && t >= 0);
    const dur = +P.duration || T?.duration || 10;
    let lines = T?.lines || [];
    if (act) {
      const A = (readJSON(path.join(dir, 'acts.json'), {})?.acts || []).find((a) => a.id === act);
      if (!A) die(`acts.json 에 막 ${act} 가 없습니다.`);
      const i0 = lines.findIndex((l) => l.id === A.from), i1 = lines.findIndex((l) => l.id === A.to);
      if (i0 < 0 || i1 < i0) die(`막 ${act} 의 문장 범위(${A.from}~${A.to})를 timing.json 에서 찾지 못했습니다.`);
      lines = lines.slice(i0, i1 + 1);
      if (lines.length > 16) { const k = lines.length / 16; lines = Array.from({ length: 16 }, (_, i) => lines[Math.floor(i * k)]); }
    }
    if (!times.length) {
      times = lines.map((l) => l.start + (l.end - l.start) * 0.8);   // 문장마다: 그 문장의 그림이 거의 다 그려진 순간
      if (!act) times.push(Math.max(0, dur - 0.4));                             // 마지막 화면
      if (times.length < 2) times = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => f * dur);
    }
    times = [...new Set(times.map(fmtT))].slice(0, 16);
    const out = path.join(dir, 'out', 'review'), pre = act ? `r_${act}_` : 'r_', name = act ? `sheet-${act}.jpg` : 'sheet.jpg';
    fs.mkdirSync(out, { recursive: true });
    for (const f of fs.readdirSync(out)) if (f === name || (f.startsWith(pre) && f.endsWith('.jpg') && (act || !/^r_[A-Za-z]/.test(f)))) fs.rmSync(path.join(out, f));
    const st = run(process.execPath, [R('still.mjs'), dir, ...times, '--size', SIZE, '--out', out, '--prefix', pre]);
    if (st !== 0) return st;
    const files = times.map((t) => path.join(out, `${pre}${t}.jpg`));
    const portrait = H > W;
    const st2 = run(MG_PY, [R('sheet.py'), path.join(out, name), ...files, '--cols', portrait ? '4' : '3', '--w', portrait ? '270' : '480']);
    if (st2 !== 0) return st2;
    console.log(`\n한 장으로 모음: ${path.join(out, name)}\n순서(초): ${times.join(', ')}  · 칸 위에 파일 이름(${pre}<초>.jpg)이 적혀 있다`);
    return 0;
  },

  async check() {
    const problems = [];
    const { page, close } = await openPage();   // 페이지 오류·필요한 파일 404 는 여기서 바로 끝 코드 1 로 멈춘다
    const info = await page.evaluate(() => ({
      ready: window.READY === true, render: typeof window.render, dur: window.DUR,
      ev: Array.isArray(window.EV) ? window.EV.length : null, texts: typeof window.TEXTS,
    }));
    const dur = +info.dur;
    if (info.render !== 'function') problems.push('window.render(t) 가 없습니다.');
    if (!(dur > 0)) problems.push('window.DUR 가 없습니다.');
    if (info.render === 'function' && dur > 0) {
      const t0 = Date.now();
      for (const f of [0, 0.2, 0.4, 0.6, 0.8, 0.999]) await page.evaluate((t) => window.render(t), f * dur);
      console.log(`그리기 6번: ${Date.now() - t0}ms`);
    }
    await close();
    const pd = +P.duration;
    if (!P.short && pd > 0 && dur > 0 && Math.abs(pd - dur) > 0.05) problems.push(`window.DUR(${dur}초)와 project.json 길이(${pd}초)가 다릅니다. DUR 는 project.json·timing.json 에서 읽으세요.`);
    if (!P.short && T && dur > 0 && dur + 0.01 < T.end) problems.push(`영상 길이(${dur}초)가 내레이션 끝(${T.end}초)보다 짧습니다.`);
    console.log(`READY ${info.ready} · DUR ${info.dur} · EV ${info.ev ?? '없음'} · TEXTS ${info.texts === 'function' ? '있음' : '없음'}`);
    for (const p of problems) console.log('문제: ' + p);
    console.log(problems.length ? `고칠 것 ${problems.length}개` : '문제없음');
    return problems.length ? 1 : 0;
  },

  async thumbs() {
    const { openDemo, closeServer } = await import(pathToFileURL(R('page.mjs')).href);
    const out = path.join(dir, 'out', 'thumbs'); cleanDir(out, /^(thumb-\d\.png|small\.jpg|big\.jpg)$/);
    const made = [];
    try {
      for (const n of [1, 2, 3]) {
        const { browser, page } = await openDemo(dir, { w: 1920, h: 1080, q: 'thumb=' + n, gl: false });
        await page.evaluate(() => (typeof window.render === 'function' ? window.render(0) : null));
        const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080 } }).catch(() => null);   // 3D 캔버스와 글자 캔버스를 함께 찍는다
        await browser.close();
        if (!buf) { console.log(`시안 ${n}: 화면을 찍지 못했습니다`); continue; }
        const big = path.join(out, `big-${n}.png`), f = path.join(out, `thumb-${n}.png`);
        fs.writeFileSync(big, buf);
        const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', big, '-vf', 'scale=1280:720:flags=lanczos', f], { stdio: 'inherit' });
        fs.rmSync(big, { force: true });
        if (r.status === 0) { made.push(f); console.log(`시안 ${n}: ${f} (${Math.round(fs.statSync(f).size / 1024)} KB)`); }
      }
    } finally { closeServer(); }
    if (!made.length) { console.log('썸네일을 하나도 만들지 못했습니다 (film/thumbs.js 와 ?thumb=n 을 확인).'); return 1; }
    // 휴대폰에서 보이는 크기(가로 약 168px)와 보통 크기(360px)를 나란히: 작게 봐도 읽히는지 보는 용도
    const py = `import sys\nfrom PIL import Image, ImageDraw\nfs=sys.argv[2:]; o=Image.new('RGB',(560*len(fs),300),'white'); d=ImageDraw.Draw(o)\nfor i,f in enumerate(fs):\n  im=Image.open(f).convert('RGB'); o.paste(im.resize((360,202),Image.LANCZOS),(i*560+10,40)); o.paste(im.resize((168,94),Image.LANCZOS),(i*560+380,40)); d.text((i*560+10,12),str(i+1),fill='black')\no.save(sys.argv[1],quality=90)\n`;
    const r = spawnSync(MG_PY, ['-c', py, path.join(out, 'small.jpg'), ...made], { stdio: 'inherit' });
    if (r.status === 0) console.log(`작게 본 모음: ${path.join(out, 'small.jpg')} (왼쪽부터 시안 1, 2, 3 · 각 시안은 보통 크기와 휴대폰 크기)`);
    return made.length === 3 ? 0 : 1;
  },

  // Lemo readcheck(긴 영상은 0.1초 간격). 모자란 시간이 SLACK 초 안쪽인 BAD(예: 필요 3.23초, 보임 3.20초)는 눈으로는 차이가 없어 통과로 본다.
  readcheck() {
    const SLACK = 0.15;
    const r = spawnSync(process.execPath, [R('readcheck.mjs'), dir, '--size', SIZE, ...(+P.duration > 120 ? ['--step', '0.1'] : [])], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64 << 20 });
    if (r.status === 2 || r.status === null) { process.stdout.write(r.stdout || ''); return 2; }
    let bad = 0, eased = 0;
    const out = (r.stdout || '').split('\n').map((ln) => {
      const m = /^BAD .* need ([\d.]+)s\s+got ([\d.]+)s/.exec(ln);
      if (m && +m[2] >= +m[1] - SLACK) { eased++; return 'OK~' + ln.slice(3) + `   (모자란 시간 ${SLACK}초 안쪽이라 통과)`; }
      if (ln.startsWith('BAD')) bad++;
      return ln;
    });
    process.stdout.write(out.join('\n'));
    if (eased) console.log(`\n거의 맞은 글자 ${eased}개는 통과로 봤습니다(모자란 시간 ${SLACK}초 안쪽).`);
    return bad ? 1 : (r.status === 1 && !eased ? 1 : 0);
  },
  events() { return run(process.execPath, [R('events.mjs'), dir, '--size', SIZE]); },
  audio() {
    if (!fs.existsSync(path.join(dir, 'audio.py'))) die('audio.py 가 없습니다.', 1);
    return run(MG_PY, [path.join(dir, 'audio.py')]);
  },
  async fonts() { return fontsCmd(true); },
  async glyphs() { return fontsCmd(false); },
};

// ───────── 글꼴 ─────────
function faces() {
  let css = '';
  try { css = fs.readFileSync(path.join(dir, 'fonts.css'), 'utf8'); } catch { return null; }
  const out = [];
  for (const m of css.matchAll(/@font-face\s*{([^}]*)}/g)) {
    const b = m[1];
    const family = /font-family:\s*['"]?([^;'"]+)['"]?\s*;/.exec(b)?.[1]?.trim();
    const weight = /font-weight:\s*(\d+)/.exec(b)?.[1] || '400';
    const src = /url\(\s*['"]?([^'")]+)['"]?\s*\)/.exec(b)?.[1];
    if (family && src && !/^(https?:|\/)/.test(src)) out.push({ family, weight, file: path.join(dir, src) });
  }
  return out;
}

async function screenTexts() {
  const texts = new Set();
  let viaPage = false;
  try {
    const { page, close } = await openPage();
    const got = await page.evaluate(() => {
      if (typeof window.TEXTS !== 'function' || !(window.DUR > 0)) return null;
      const s = new Set();
      const step = window.DUR > 120 ? 0.25 : 0.1;   // 긴 영상은 0.25초마다 (화면 글자는 1.8초 넘게 보인다)
      for (let t = 0; t <= window.DUR; t += step) { window.render(t); for (const b of window.TEXTS(t) || []) if (b && b.text) s.add(String(b.text)); }
      return [...s];
    });
    await close();
    if (got) { got.forEach((x) => texts.add(x)); viaPage = true; }
  } catch (e) { console.error('페이지에서 화면 글자를 읽지 못했습니다: ' + e.message); }
  {   // 코드 안의 한글 문자열도 모은다 (TEXTS 에 잡히지 않는 썸네일·인트로 글자, 하위 폴더 film/ kit/ 포함)
    const walk = (d, depth = 0) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (depth < 2 && !['out', 'node_modules', 'fonts'].includes(e.name) && !e.name.startsWith('.') ? walk(path.join(d, e.name), depth + 1) : []) : /\.(js|mjs|html)$/.test(e.name) ? [path.join(d, e.name)] : []);
    for (const f of walk(dir)) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*[가-힣](?:(?!\1)[^\\\n]|\\.)*)\1/g)) texts.add(m[2]);
    }
  }
  return { texts: [...texts].sort(), viaPage };
}

// TTF/OTF 의 cmap(글자표)에서 들어 있는 글자 코드를 읽는다 (format 4, 12)
function cmapOf(file) {
  const b = fs.readFileSync(file);
  const tag = b.toString('latin1', 0, 4);
  if (tag === 'wOF2' || tag === 'wOFF') throw new Error('woff 파일은 확인하지 못합니다');
  const n = b.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < n; i++) { const r = 12 + 16 * i; if (b.toString('latin1', r, r + 4) === 'cmap') cmap = b.readUInt32BE(r + 8); }
  if (cmap < 0) throw new Error('cmap 표가 없습니다');
  const subs = [];
  for (let i = 0, k = b.readUInt16BE(cmap + 2); i < k; i++) {
    const r = cmap + 4 + 8 * i, at = cmap + b.readUInt32BE(r + 4);
    subs.push({ pid: b.readUInt16BE(r), eid: b.readUInt16BE(r + 2), fmt: b.readUInt16BE(at), at });
  }
  const set = new Set();
  const s12 = subs.find((s) => s.fmt === 12), s4 = subs.find((s) => s.fmt === 4 && (s.pid === 3 || s.pid === 0));
  if (s12) {
    for (let k = 0, g = b.readUInt32BE(s12.at + 12); k < g; k++) {
      const r = s12.at + 16 + 12 * k;
      for (let c = b.readUInt32BE(r), e = b.readUInt32BE(r + 4); c <= e; c++) set.add(c);
    }
  } else if (s4) {
    const a = s4.at, segX2 = b.readUInt16BE(a + 6), ends = a + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = b.readUInt16BE(ends + 2 * s), start = b.readUInt16BE(starts + 2 * s), delta = b.readInt16BE(deltas + 2 * s), ro = b.readUInt16BE(ranges + 2 * s);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let g = ro === 0 ? (c + delta) & 0xffff : b.readUInt16BE(ranges + 2 * s + ro + 2 * (c - start));
        if (ro !== 0 && g) g = (g + delta) & 0xffff;
        if (g) set.add(c);
      }
    }
  } else throw new Error('읽을 수 있는 cmap(format 4/12)이 없습니다');
  return set;
}

async function fontsCmd(download) {
  const F = faces();
  if (!F) { console.log('fonts.css 가 없습니다. 글꼴 파일을 쓰지 않는 프로젝트라 건너뜁니다.'); return 0; }
  if (!F.length) { console.log('fonts.css 에 이 폴더 안의 글꼴 파일(@font-face src)이 없습니다.'); return 0; }
  const { texts, viaPage } = await screenTexts();
  const N = readJSON(path.join(dir, 'narration.json'), {});
  const narr = (N.lines || []).map((l) => String(l.text || ''));
  let ascii = '';
  for (let c = 0x20; c < 0x7f; c++) ascii += String.fromCharCode(c);
  const used = [...new Set([...texts.join(''), ...narr.join('')])].filter((c) => !/\s/.test(c));    // 실제로 쓰는 글자(확인 대상)
  const chars = [...new Set([...used, ...ascii])].sort().join('');                                    // 받을 때는 영문·숫자도 함께 (나중 수정 대비)
  fs.writeFileSync(path.join(dir, 'texts.json'), JSON.stringify({ comment: 'studio/auto/tools.mjs fonts 가 페이지에서 모은 화면 글자 (글꼴 부분집합용)', screen: texts }, null, 1) + '\n');
  console.log(`화면 글자 ${texts.length}덩어리(${viaPage ? 'window.TEXTS' : '코드 안 문자열'}) + 내레이션 ${narr.length}문장 → 쓰는 글자 ${used.length}개`);

  if (download) {
    for (const f of F) {
      const fam = encodeURIComponent(f.family).replace(/%20/g, '+');
      const url = `https://fonts.googleapis.com/css2?family=${fam}:wght@${f.weight}&text=${encodeURIComponent(chars)}`;
      try {
        const r = await fetch(url, { headers: { 'User-Agent': 'curl/8.7.1' } });   // 오래된 형식(ttf)으로 받으려고
        if (!r.ok) throw new Error(`Google Fonts ${r.status} (이 글꼴이 Google Fonts 에 없거나 굵기가 없음)`);
        const css = await r.text();
        const src = /url\((https:[^)]+)\)/.exec(css)?.[1];
        if (!src) throw new Error('글꼴 주소를 찾지 못했습니다');
        const fr = await fetch(src);
        if (!fr.ok) throw new Error(`글꼴 파일 ${fr.status}`);
        const buf = Buffer.from(await fr.arrayBuffer());
        const tag = buf.toString('latin1', 0, 4);
        if (!['\0\x01\0\0', 'OTTO', 'true'].includes(tag)) throw new Error(`ttf/otf 가 아닙니다 (${JSON.stringify(tag)})`);
        fs.mkdirSync(path.dirname(f.file), { recursive: true });
        fs.writeFileSync(f.file, buf);
        console.log(`받음: ${f.family} ${f.weight} → ${path.relative(dir, f.file)} (${(buf.length / 1024).toFixed(0)} KB)`);
      } catch (e) {
        console.log(`못 받음: ${f.family} ${f.weight}: ${e.message}. 지금 파일을 그대로 둡니다.`);
      }
    }
  }

  // 빠진 글자: 어느 글꼴에도 없으면 macOS 기본 글꼴로 대신 그려진다(게시용 금지) → 끝 코드 1
  const isHangul = (c) => /[가-힣ㄱ-ㆎ]/.test(c);
  const need = used;
  const sets = [];
  for (const f of F) {
    try { sets.push({ f, set: cmapOf(f.file) }); } catch (e) { console.log(`확인 못 함: ${path.relative(dir, f.file)}: ${e.message}`); }
  }
  for (const { f, set } of sets) {
    const miss = need.filter((c) => !set.has(c.codePointAt(0)));
    const latinOnly = need.some(isHangul) && need.filter(isHangul).every((c) => !set.has(c.codePointAt(0)));
    const shown = latinOnly ? miss.filter((c) => !isHangul(c)) : miss;
    const label = `${f.family} ${f.weight}${latinOnly ? ' (한글 없는 글꼴: 이 글꼴로는 영문·숫자·기호만 쓴다)' : ''}`;
    console.log(shown.length ? `${label}: 없는 글자 ${shown.join(' ')}  ← 이 글꼴로 쓰는 글자라면 바꾸거나 다른 글꼴로` : `${label}: 다 있음`);
  }
  const nowhere = need.filter((c) => !sets.some(({ set }) => set.has(c.codePointAt(0))));
  if (nowhere.length) {
    console.log(`어느 글꼴에도 없는 글자: ${nowhere.join(' ')}  ← 화면·자막에서 빼거나 다른 표현으로 바꾸세요`);
    return 1;
  }
  console.log('모든 글자가 적어도 한 글꼴에 있습니다.');
  return 0;
}

const fn = commands[cmd];
if (!fn) die(`모르는 명령: ${cmd} (stills, sheet, thumbs, check, readcheck, events, audio, fonts, glyphs)`);
process.exit(await fn());
