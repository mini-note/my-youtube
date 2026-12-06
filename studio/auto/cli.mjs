#!/usr/bin/env node
// 자동 제작을 바깥에서 시작한다.
//   node studio/auto/cli.mjs scheduled   launchd 가 정해진 시각에 부른다 (예약이 켜져 있고 오늘 횟수가 남았을 때만 1편)
//   node studio/auto/cli.mjs run         지금 1편 (대기열 맨 위)
// 스튜디오 서버가 꺼져 있으면 켜 둔다(로그: auto/logs/server.log). 제작은 서버 안의 작업으로 돌아서 스튜디오 화면에서 볼 수 있다.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const PORT = +(process.env.STUDIO_PORT || 5173);
const BASE = `http://127.0.0.1:${PORT}`;
const mode = process.argv[2] || 'run';
const stamp = () => new Date().toLocaleString('ko-KR');
const log = (s) => console.log(`[${stamp()}] ${s}`);

async function up() {
  try { const r = await fetch(`${BASE}/api/config`, { signal: AbortSignal.timeout(3000) }); return r.ok; } catch { return false; }
}

if (!['scheduled', 'run'].includes(mode)) { console.error('사용법: node studio/auto/cli.mjs [scheduled|run]'); process.exit(2); }
log(mode === 'scheduled' ? '예약 실행' : '지금 실행');

if (!(await up())) {
  const logs = path.join(ROOT, 'auto', 'logs');
  fs.mkdirSync(logs, { recursive: true });
  const out = fs.openSync(path.join(logs, 'server.log'), 'a');
  const p = spawn(process.execPath, [path.join(ROOT, 'studio', 'server.mjs')], { cwd: ROOT, detached: true, stdio: ['ignore', out, out], env: process.env });
  p.unref();
  log(`스튜디오 서버를 켰습니다 (pid ${p.pid}, 로그 auto/logs/server.log)`);
  let ok = false;
  for (let i = 0; i < 60 && !(ok = await up()); i++) await new Promise((r) => setTimeout(r, 500));
  if (!ok) { log('스튜디오 서버가 30초 안에 뜨지 않았습니다. auto/logs/server.log 를 보세요.'); process.exit(1); }
}

try {
  const r = await fetch(`${BASE}/api/auto/run`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE },
    body: JSON.stringify({ trigger: mode === 'scheduled' ? 'schedule' : 'manual' }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { log(`시작하지 못함: ${j.error || r.status}`); process.exit(1); }
  log(j.started ? `시작: "${j.item.topic}" (작업 ${j.job.id}) → 스튜디오 자동화 탭에서 진행 상황을 볼 수 있습니다.` : `건너뜀: ${j.reason}`);
} catch (e) {
  log('요청 실패: ' + e.message);
  process.exit(1);
}
