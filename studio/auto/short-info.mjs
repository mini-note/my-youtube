#!/usr/bin/env node
// 쇼츠 프로젝트(short.json 이 있는 세로 프로젝트)의 구간 정보를 보여 준다: 본편에서 자른 시각, 길이, 숏이 바뀌는 쇼츠 시각,
// 그리고 장면 속 글자가 세로 창 가장자리에서 잘리거나 맨 위 질문 판에 가리는 곳(cutTexts: 쇼츠 시각 t0~t1, 글자, 상자, 그때 창 가운데 crop, 글자가 다 들어가는 창 가운데 범위 fit).
//   node studio/auto/short-info.mjs <프로젝트>      → JSON 한 줄 (from, to, len, end, cuts, cutTexts)
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIB = path.resolve(process.env.LEMO_LIB || path.join(os.homedir(), 'lemo-opuscar'));
const arg = process.argv[2];
if (!arg) { console.error('사용법: node studio/auto/short-info.mjs <프로젝트>'); process.exit(2); }
const dir = path.isAbsolute(arg) ? arg : arg.includes('/') ? path.resolve(arg) : path.join(ROOT, 'projects', arg);
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core', 'render', 'page.mjs')).href);
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, gl: false });
const info = await page.evaluate(() => (window.SHORT ? { ...window.SHORT, cutTexts: window.shortCheck ? window.shortCheck() : [] } : null));
await browser.close(); closeServer();
if (!info) { console.error('short.json 이 없거나 쇼츠 모드로 뜨지 않았습니다.'); process.exit(1); }
console.log(JSON.stringify(info));
