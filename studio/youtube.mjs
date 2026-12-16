// YouTube 연결(OAuth 2.0, 데스크톱 앱 방식)과 영상 올리기(YouTube Data API v3, 이어 올리기).
// 바깥 패키지 없이 Node 내장 fetch만 쓴다. 로그인 정보는 <ROOT>/.secrets/youtube/ 에만 두고 Google 말고는 어디에도 보내지 않는다.
//
//   client_secret.json  Google Cloud 에서 받은 "데스크톱 앱" OAuth 클라이언트 (사용자가 스튜디오에서 넣는다)
//   token.json          refresh_token 과 연결된 채널 이름 (권한 600)
//
// 시험용으로 주소를 바꿀 수 있다: YT_AUTH_URL, YT_TOKEN_URL, YT_REVOKE_URL, YT_API_URL, YT_UPLOAD_URL, YT_ANALYTICS_URL, YT_REPORTING_URL
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';

export const ENDPOINTS = {
  auth: process.env.YT_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth',
  token: process.env.YT_TOKEN_URL || 'https://oauth2.googleapis.com/token',
  revoke: process.env.YT_REVOKE_URL || 'https://oauth2.googleapis.com/revoke',
  api: process.env.YT_API_URL || 'https://www.googleapis.com/youtube/v3',
  upload: process.env.YT_UPLOAD_URL || 'https://www.googleapis.com/upload/youtube/v3',
  analytics: process.env.YT_ANALYTICS_URL || 'https://youtubeanalytics.googleapis.com/v2',
  reporting: process.env.YT_REPORTING_URL || 'https://youtubereporting.googleapis.com/v1',
};
// 올리기 + 내 채널·내 영상 읽기(연결된 채널 이름, 올린 뒤 상태 확인) + 내 채널 분석 읽기(조회·시청 유지율·유입 경로·노출·클릭률).
// 영상 수정·삭제 권한은 받지 않는다. 꼭 있어야 하는 것은 올리기(SCOPES[0])뿐이고, 분석 읽기는 빠져도 올리기는 된다.
export const ANALYTICS_SCOPE = 'https://www.googleapis.com/auth/yt-analytics.readonly';
export const SCOPES = ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly', ANALYTICS_SCOPE];
const CHUNK = 8 * 1024 * 1024;   // 256 KiB 의 배수여야 한다

const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const readJSON = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const sleep = (ms, signal) => new Promise((resolve, reject) => {
  const t = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); reject(new Error('취소했습니다.')); }, { once: true });
});
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(title, body, ok) {
  return `<!doctype html><meta charset="utf-8"><title>${esc(title)}</title>
<body style="font:15px/1.6 -apple-system,sans-serif;background:#0e0f13;color:#ebe8e2;display:grid;place-items:center;height:100vh;margin:0">
<div style="max-width:460px;padding:24px;border:1px solid #323743;border-radius:12px;background:#15171d">
<h2 style="margin:0 0 8px;color:${ok ? '#4cc38a' : '#ff6b5a'}">${esc(title)}</h2><p style="margin:0">${esc(body)}</p></div>`;
}

// YouTube 가 받는 형태로 제목·설명·태그를 다듬는다 (제목 100자, 설명 5000바이트, 태그 합계 500자, 꺾쇠 금지)
export function videoResource(y, { privacy = 'private', publishAt = null, madeForKids = false, synthetic = true } = {}) {
  const clean = (s) => String(s || '').replace(/[<>]/g, '').trim();
  const title = clean(y.title).slice(0, 100);
  if (!title) throw new Error('youtube.json 에 제목(title)이 없습니다.');
  let description = clean(y.description);
  while (Buffer.byteLength(description) > 5000) description = description.slice(0, -1);
  const tags = [];
  let used = 0;
  for (const t of Array.isArray(y.tags) ? y.tags : []) {
    const tag = clean(t).replace(/,/g, ' ').slice(0, 100);
    if (!tag) continue;
    const cost = tag.length + (/\s/.test(tag) ? 2 : 0) + (tags.length ? 1 : 0);
    if (used + cost > 500) break;
    tags.push(tag); used += cost;
  }
  if (!['private', 'unlisted', 'public'].includes(privacy)) throw new Error('공개 범위가 이상합니다: ' + privacy);
  const status = { privacyStatus: privacy, selfDeclaredMadeForKids: !!madeForKids, containsSyntheticMedia: !!synthetic, embeddable: true, license: 'youtube' };
  if (publishAt) {
    const at = new Date(publishAt);
    if (!(at > new Date(Date.now() + 60 * 1000))) throw new Error('예약 공개 시각은 지금보다 뒤여야 합니다.');
    status.privacyStatus = 'private';   // 예약 공개는 비공개로 올려야 한다(정해진 시각에 YouTube 가 공개로 바꾼다)
    status.publishAt = at.toISOString();
  }
  const lang = y.language || 'ko';
  return {
    snippet: { title, description, tags, categoryId: String(y.categoryId || '27'), defaultLanguage: lang, defaultAudioLanguage: lang },
    status,
  };
}

// dataDirs: YouTube 에서 받아 저장한 분석 자료 폴더. 연결을 끊거나 권한이 취소되면 함께 지운다.
export function createYouTube(dir, { dataDirs = [] } = {}) {
  const CLIENT = path.join(dir, 'client_secret.json'), TOKEN = path.join(dir, 'token.json');
  let access = null;       // { token, exp }
  let pending = null;      // 진행 중인 로그인: { server, timer }
  let lastError = null;

  const ensureDir = () => { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); try { fs.chmodSync(dir, 0o700); } catch {} };
  const writeSecret = (p, obj) => { ensureDir(); fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', { mode: 0o600 }); fs.chmodSync(p, 0o600); };

  function client() {
    const j = readJSON(CLIENT), c = j && (j.installed || j.web);
    return c && c.client_id && c.client_secret ? { id: c.client_id, secret: c.client_secret, type: j.installed ? 'installed' : 'web' } : null;
  }

  function status() {
    const c = client(), t = readJSON(TOKEN);
    return {
      configured: !!c, clientType: c?.type || null,
      connected: !!t?.refresh_token, channel: t?.channel || null, connectedAt: t?.obtainedAt || null,
      analytics: String(t?.scope || '').split(/\s+/).includes(ANALYTICS_SCOPE),
      pending: !!pending, lastError,
    };
  }

  function saveClient(json) {
    const j = typeof json === 'string' ? JSON.parse(json) : json;
    const c = j && (j.installed || j.web);
    if (!c || !c.client_id || !c.client_secret) throw new Error('Google Cloud 에서 받은 OAuth 클라이언트 JSON 이 아닙니다 ("installed" 안에 client_id·client_secret 이 있어야 합니다).');
    if (!j.installed) throw new Error('"데스크톱 앱" 유형의 클라이언트가 필요합니다. 클라이언트를 만들 때 애플리케이션 유형을 "데스크톱 앱"으로 고르세요.');
    if (!/\.apps\.googleusercontent\.com$/.test(c.client_id) && !process.env.YT_TOKEN_URL) throw new Error('client_id 형식이 이상합니다.');
    writeSecret(CLIENT, { installed: { client_id: c.client_id, client_secret: c.client_secret, project_id: c.project_id || '' } });
    lastError = null;
    return status();
  }

  async function tokenRequest(params) {
    const r = await fetch(ENDPOINTS.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(`${j.error || r.status}${j.error_description ? ': ' + j.error_description : ''}`), { oauth: j.error });
    return j;
  }

  function stopPending() {
    if (!pending) return;
    clearTimeout(pending.timer);
    try { pending.server.close(); } catch {}
    pending = null;
  }

  // 로그인 시작: 임시 로컬 서버(127.0.0.1, 빈 포트)가 Google 의 응답을 받는다. 반환한 주소를 브라우저에서 연다.
  async function connect() {
    const c = client();
    if (!c) throw new Error('먼저 OAuth 클라이언트 JSON 을 넣으세요.');
    stopPending();
    const verifier = b64url(crypto.randomBytes(48));
    const challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
    const state = b64url(crypto.randomBytes(18));
    const server = http.createServer(async (req, res) => {
      const u = new URL(req.url, 'http://x');
      const send = (code, title, body, ok = false) => { res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(page(title, body, ok)); };
      if (u.pathname !== '/') return send(404, '없는 주소', '');
      if (u.searchParams.get('state') !== state) return send(400, '연결 실패', '요청이 맞지 않습니다. 스튜디오에서 다시 연결을 누르세요.');
      const err = u.searchParams.get('error');
      if (err) { lastError = err === 'access_denied' ? '권한을 허용하지 않았습니다.' : err; stopPending(); return send(400, '연결하지 않았습니다', lastError); }
      const code = u.searchParams.get('code');
      if (!code) return send(400, '연결 실패', 'code 가 없습니다.');
      try {
        const redirect = `http://127.0.0.1:${server.address().port}/`;
        const t = await tokenRequest({ code, client_id: c.id, client_secret: c.secret, redirect_uri: redirect, grant_type: 'authorization_code', code_verifier: verifier });
        if (!t.refresh_token) throw new Error('refresh_token 을 받지 못했습니다. 다시 연결하세요.');
        const granted = String(t.scope || '').split(/\s+/);
        if (!granted.includes(SCOPES[0])) throw new Error('업로드 권한(youtube.upload)에 체크하지 않았습니다. 다시 연결하고 권한을 모두 허용하세요.');
        access = { token: t.access_token, exp: Date.now() + (t.expires_in || 3600) * 1000 };
        const tok = { refresh_token: t.refresh_token, scope: t.scope, obtainedAt: Date.now(), channel: null };
        writeSecret(TOKEN, tok);
        try { tok.channel = await fetchChannel(); writeSecret(TOKEN, tok); } catch (e) { lastError = '채널 이름을 읽지 못했습니다: ' + e.message; }
        if (!tok.channel) lastError ||= '이 계정에 YouTube 채널이 없습니다. YouTube 에서 채널을 먼저 만드세요.';
        else lastError = null;
        send(200, 'YouTube 연결됨', tok.channel ? `채널 "${tok.channel.title}" 에 연결했습니다. 이 창을 닫고 스튜디오로 돌아가세요.` : '연결했습니다. 이 창을 닫고 스튜디오로 돌아가세요.', true);
      } catch (e) {
        lastError = e.message;
        send(400, '연결 실패', e.message);
      }
      setTimeout(stopPending, 200);
    });
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const redirect = `http://127.0.0.1:${server.address().port}/`;
    pending = { server, timer: setTimeout(() => { lastError = '10분 안에 로그인하지 않아 멈췄습니다.'; stopPending(); }, 10 * 60 * 1000) };
    lastError = null;
    const q = new URLSearchParams({
      client_id: c.id, redirect_uri: redirect, response_type: 'code', scope: SCOPES.join(' '),
      access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true',
      code_challenge: challenge, code_challenge_method: 'S256', state,
    });
    return { url: `${ENDPOINTS.auth}?${q}` };
  }

  function dropData() {
    for (const d of dataDirs) try { fs.rmSync(d, { recursive: true, force: true }); } catch {}
  }

  async function accessToken(force = false) {
    if (!force && access && access.exp > Date.now() + 60 * 1000) return access.token;
    const c = client(), t = readJSON(TOKEN);
    if (!c || !t?.refresh_token) throw new Error('YouTube 에 연결돼 있지 않습니다. 스튜디오 자동화 탭에서 연결하세요.');
    try {
      const r = await tokenRequest({ client_id: c.id, client_secret: c.secret, refresh_token: t.refresh_token, grant_type: 'refresh_token' });
      access = { token: r.access_token, exp: Date.now() + (r.expires_in || 3600) * 1000 };
      return access.token;
    } catch (e) {
      if (e.oauth === 'invalid_grant') {
        lastError = 'YouTube 연결이 끊겼습니다(권한 취소·만료). 자동화 탭에서 다시 연결하세요.';
        try { fs.rmSync(TOKEN); } catch {}
        dropData();
        access = null;
        throw new Error(lastError);
      }
      throw e;
    }
  }

  async function api(pathq, { method = 'GET', body, base = ENDPOINTS.api } = {}) {
    for (let attempt = 0; ; attempt++) {
      const r = await fetch(`${base}${pathq}`, {
        method, headers: { Authorization: `Bearer ${await accessToken(attempt > 0)}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (r.status === 401 && attempt === 0) continue;
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(apiError(r.status, j));
      return j;
    }
  }

  async function fetchChannel() {
    const j = await api('/channels?part=snippet&mine=true');
    const ch = j.items?.[0];
    return ch ? { id: ch.id, title: ch.snippet?.title || ch.id } : null;
  }

  async function disconnect() {
    stopPending();
    const t = readJSON(TOKEN);
    if (t?.refresh_token) {
      try { await fetch(ENDPOINTS.revoke, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: t.refresh_token }) }); } catch {}
    }
    try { fs.rmSync(TOKEN); } catch {}
    dropData();
    access = null; lastError = null;
    return status();
  }

  async function videoStatus(id) {
    const j = await api(`/videos?part=status,processingDetails&id=${encodeURIComponent(id)}`);
    return j.items?.[0] || null;
  }

  // 이어 올리기(resumable): 세션을 열고 8 MiB 씩 보낸다. 끊기면 받은 데까지 확인하고 이어서 보낸다.
  async function upload({ file, resource, log = () => {}, signal, notifySubscribers = true }) {
    const size = fs.statSync(file).size;
    if (!size) throw new Error('올릴 파일이 비어 있습니다.');
    const q = new URLSearchParams({ uploadType: 'resumable', part: 'snippet,status', notifySubscribers: String(!!notifySubscribers) });
    let session = null;
    for (let attempt = 0; !session; attempt++) {
      const r = await fetch(`${ENDPOINTS.upload}/videos?${q}`, {
        method: 'POST', signal,
        headers: {
          Authorization: `Bearer ${await accessToken(attempt > 0)}`, 'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(size), 'X-Upload-Content-Type': 'video/mp4',
        },
        body: JSON.stringify(resource),
      });
      if (r.status === 401 && attempt === 0) continue;
      if (!r.ok) throw new Error(apiError(r.status, await r.json().catch(() => ({}))));
      session = r.headers.get('location');
      if (!session) throw new Error('업로드 주소를 받지 못했습니다.');
    }
    log(`업로드 시작: ${(size / 1e6).toFixed(1)} MB`);
    const fh = await fsp.open(file, 'r');
    try {
      let offset = 0, retries = 0, lastPct = -1;
      const put = async (headers, body) => fetch(session, {
        method: 'PUT', signal, headers: { Authorization: `Bearer ${await accessToken()}`, ...headers }, body,
      });
      const resumeFrom = (r) => { const m = /bytes=0-(\d+)/.exec(r.headers.get('range') || ''); return m ? +m[1] + 1 : 0; };
      while (true) {
        let r;
        try {
          const n = Math.min(CHUNK, size - offset);
          const buf = Buffer.alloc(n);
          await fh.read(buf, 0, n, offset);
          r = await put({ 'Content-Length': String(n), 'Content-Range': `bytes ${offset}-${offset + n - 1}/${size}`, 'Content-Type': 'video/mp4' }, buf);
        } catch (e) {
          if (signal?.aborted) throw new Error('취소했습니다.');
          r = { status: 0, error: e };
        }
        if (r.status === 200 || r.status === 201) {
          const v = await r.json();
          log('업로드 100% · 받음');
          return v;
        }
        if (r.status === 308) {
          offset = resumeFrom(r); retries = 0;
          const pct = Math.floor((offset / size) * 100);
          if (pct !== lastPct) { log(`업로드 ${pct}% (${(offset / 1e6).toFixed(1)} / ${(size / 1e6).toFixed(1)} MB)`); lastPct = pct; }
          continue;
        }
        if (r.status === 401) { await accessToken(true); continue; }
        const retriable = r.status === 0 || r.status >= 500;
        if (!retriable || retries >= 8) {
          const j = r.json ? await r.json().catch(() => ({})) : {};
          throw new Error(r.status ? apiError(r.status, j) : `네트워크 오류: ${r.error?.message || r.error}`);
        }
        retries++;
        const wait = Math.min(32, 2 ** retries) * 1000;
        log(`업로드가 끊겼습니다 (${r.status || '네트워크'}). ${wait / 1000}초 뒤 이어서 보냅니다 (${retries}/8)`);
        await sleep(wait, signal);
        // 서버가 어디까지 받았는지 묻는다
        try {
          const s = await put({ 'Content-Length': '0', 'Content-Range': `bytes */${size}` });
          if (s.status === 200 || s.status === 201) return await s.json();
          if (s.status === 308) offset = resumeFrom(s);
        } catch {}
      }
    } finally {
      await fh.close();
    }
  }

  // 맞춤 썸네일 (thumbnails.set, 2MB 이하 PNG·JPEG). 채널 인증(전화번호)을 마치지 않았으면 403 으로 거절된다.
  async function setThumbnail(videoId, file) {
    const buf = await fsp.readFile(file);
    if (buf.length > 2 * 1024 * 1024) throw new Error(`썸네일이 2MB 를 넘습니다 (${Math.round(buf.length / 1024)} KB).`);
    const type = /\.jpe?g$/i.test(file) ? 'image/jpeg' : 'image/png';
    for (let attempt = 0; ; attempt++) {
      const r = await fetch(`${ENDPOINTS.upload}/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`, {
        method: 'POST', headers: { Authorization: `Bearer ${await accessToken(attempt > 0)}`, 'Content-Type': type, 'Content-Length': String(buf.length) }, body: buf,
      });
      if (r.status === 401 && attempt === 0) continue;
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(apiError(r.status, j));
      return j;
    }
  }

  // 분석 읽기 (yt-analytics.readonly). 권한 없이 연결했으면 다시 연결하라고 알린다.
  function needAnalytics() {
    if (!status().analytics) throw new Error('YouTube 분석 읽기 권한이 없습니다. 스튜디오 자동화 탭에서 [다시 연결]을 누르고 "YouTube 분석" 권한에도 체크하세요.');
  }
  // YouTube Analytics API reports.query: ids=channel==MINE 가 기본. params 는 startDate·endDate·metrics·dimensions·filters·sort·maxResults.
  async function analytics(params) {
    needAnalytics();
    const q = new URLSearchParams({ ids: 'channel==MINE', ...params });
    return api(`/reports?${q}`, { base: ENDPOINTS.analytics });
  }
  // YouTube Reporting API (하루 단위 CSV 보고서. 노출 수·노출 클릭률은 이쪽 reach 보고서에만 있다).
  async function reporting(pathq, opts = {}) {
    needAnalytics();
    return api(pathq, { ...opts, base: ENDPOINTS.reporting });
  }
  async function download(url) {
    needAnalytics();
    for (let attempt = 0; ; attempt++) {
      const r = await fetch(url, { headers: { Authorization: `Bearer ${await accessToken(attempt > 0)}` } });
      if (r.status === 401 && attempt === 0) continue;
      if (!r.ok) throw new Error(apiError(r.status, await r.json().catch(() => ({}))));
      return r.text();
    }
  }

  return { status, saveClient, connect, disconnect, upload, setThumbnail, fetchChannel, videoStatus, accessToken, analytics, reporting, download };
}

function apiError(code, j) {
  const e = j?.error || {};
  const reason = e.errors?.[0]?.reason || e.status || '';
  const msg = e.message || (typeof j?.error === 'string' ? j.error : '') || '';
  const hint = {
    quotaExceeded: '오늘 YouTube API 할당량을 다 썼습니다. 내일(태평양 시간 자정 뒤) 다시 하세요.',
    uploadLimitExceeded: '이 채널의 하루 업로드 한도를 넘었습니다.',
    forbidden: '권한이 없습니다. 채널이 있는 계정으로 연결했는지 보세요.',
    youtubeSignupRequired: '이 계정에 YouTube 채널이 없습니다. YouTube 에서 채널을 먼저 만드세요.',
    invalidTitle: '제목이 YouTube 규칙에 맞지 않습니다.',
    invalidDescription: '설명이 YouTube 규칙에 맞지 않습니다.',
    invalidPublishAt: '예약 공개 시각이 맞지 않습니다.',
    accessNotConfigured: `Google Cloud 프로젝트에서 ${/youtubeanalytics/.test(msg) ? 'YouTube Analytics API' : /youtubereporting/.test(msg) ? 'YouTube Reporting API' : 'YouTube Data API v3'} 를 사용 설정하지 않았습니다.`,
    insufficientPermissions: '권한이 모자랍니다. 자동화 탭에서 [다시 연결]을 누르고 권한을 모두 허용하세요.',
    ACCESS_TOKEN_SCOPE_INSUFFICIENT: '권한이 모자랍니다. 자동화 탭에서 [다시 연결]을 누르고 권한을 모두 허용하세요.',
  }[reason] || (/SERVICE_DISABLED|has not been used in project|is disabled/.test(msg) ? `Google Cloud 프로젝트에서 ${/youtubeanalytics/.test(msg) ? 'YouTube Analytics API' : /youtubereporting/.test(msg) ? 'YouTube Reporting API' : '이 API'} 를 사용 설정하세요.` : '');
  return `YouTube API ${code}${reason ? ' ' + reason : ''}: ${hint || msg || '알 수 없는 오류'}`;
}
