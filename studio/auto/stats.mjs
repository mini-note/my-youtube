// 채널 성과 읽기: 영상마다 조회·시청 시간·평균 시청 비율·구독, 유입 경로, 시청 유지율(어디서 나가는지), 노출 수·노출 클릭률.
// 연결에 'YouTube 분석 읽기'(yt-analytics.readonly) 권한이 있어야 한다. 사람이 부를 때만 돈다(예약 없음).
//
//   node studio/auto/stats.mjs [--from 2026-12-01] [--to 2026-12-16]
//
// 결과는 이 컴퓨터의 auto/stats/ 에만 쓴다: <날짜>.md(보고서), <날짜>.json(원자료), reach/(노출 CSV), reach-job.json.
// 스튜디오에서 YouTube 연결을 끊으면 auto/stats/ 는 지워진다(youtube.mjs dataDirs).
// 숫자는 YouTube 쪽에서 2~3일 늦게 잡힌다. 노출 수·클릭률은 Reporting API 의 하루 단위 보고서에만 있어서,
// 처음 실행하면 보고서 작업(job)을 만들고 이틀쯤 뒤부터(지난 30일치 포함) 받을 수 있다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createYouTube, ENDPOINTS } from '../youtube.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'auto', 'stats');
const REACH_TYPE = 'channel_reach_basic_a1';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ymd = (d) => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'America/Los_Angeles' });   // YouTube 날짜는 태평양 시간
const readJSON = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const pct = (x) => (x == null || Number.isNaN(x) ? '-' : `${(x * 100).toFixed(1)}%`);
const isoDur = (d) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '') || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };

const SOURCE = {
  SHORTS: '쇼츠 피드', YT_SEARCH: '검색', RELATED_VIDEO: '추천 영상', SUBSCRIBER: '탐색(홈·구독 피드)', YT_CHANNEL: '채널 페이지',
  EXT_URL: '외부 링크', NO_LINK_OTHER: '직접·알 수 없음', NO_LINK_EMBEDDED: '퍼가기', NOTIFICATION: '알림', PLAYLIST: '재생목록',
  END_SCREEN: '최종 화면', YT_OTHER_PAGE: '기타 YouTube 화면', SHORTS_CONTENT_LINKS: '쇼츠의 영상 링크', HASHTAGS: '해시태그',
  ANNOTATION: '카드', ADVERTISING: '광고', PROMOTED: '홍보', PRODUCT_PAGE: '상품 페이지', SOUND_PAGE: '사운드 페이지',
  VIDEO_REMIXES: '리믹스', LIVE_REDIRECT: '라이브 리디렉션', WATCH_WITH: '함께 보기',
};

const yt = createYouTube(path.join(ROOT, '.secrets', 'youtube'), { dataDirs: [OUT] });
const st = yt.status();
if (!st.connected) { console.error('YouTube 에 연결돼 있지 않습니다. 스튜디오 자동화 탭에서 연결하세요.'); process.exit(1); }
if (!st.analytics) { console.error('YouTube 분석 읽기 권한이 없습니다. 스튜디오 자동화 탭에서 [다시 연결]을 누르고 "YouTube 분석" 권한에도 체크하세요.'); process.exit(1); }
fs.mkdirSync(path.join(OUT, 'reach'), { recursive: true });

const rows = (r) => (r.rows || []).map((row) => Object.fromEntries(r.columnHeaders.map((h, i) => [h.name, row[i]])));
const tryq = async (label, fn) => { try { return await fn(); } catch (e) { warn.push(`${label}: ${e.message}`); return null; } };
const warn = [];

// 1) 내 영상 목록 (Data API)
const api = async (q) => {
  const r = await fetch(`${ENDPOINTS.api}${q}`, { headers: { Authorization: `Bearer ${await yt.accessToken()}` } });
  const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.status); return j;
};
const ch = (await api('/channels?part=snippet,statistics,contentDetails&mine=true')).items[0];
const ids = [];
for (let page = ''; ;) {
  const pl = await api(`/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page ? '&pageToken=' + page : ''}`);
  ids.push(...pl.items.map((i) => i.contentDetails.videoId));
  if (!(page = pl.nextPageToken)) break;
}
const videos = [];
for (let i = 0; i < ids.length; i += 50) {
  const v = await api(`/videos?part=snippet,status,statistics,contentDetails&id=${ids.slice(i, i + 50).join(',')}`);
  videos.push(...v.items);
}
// 자동 제작 기록에서 본편 → 프로젝트(대본 시각) 를 찾는다
const queue = readJSON(path.join(ROOT, 'auto', 'queue.json'));
const projOf = {};
for (const it of queue?.items || []) if (it.video?.videoId) projOf[it.video.videoId] = { slug: it.slug, ep: it.epNo };

const from = arg('--from', ymd(Math.min(...videos.map((v) => Date.parse(v.snippet.publishedAt)), Date.now())));
const to = arg('--to', ymd(Date.now()));

// 2) 영상별 기본 숫자 (Analytics reports.query, dimensions=video)
const basic = {};
const top = await tryq('영상별 숫자', () => yt.analytics({ startDate: from, endDate: to, dimensions: 'video', sort: '-views', maxResults: '200',
  metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained,shares' }));
if (top) for (const r of rows(top)) basic[r.video] = r;

// 3) 노출 수·노출 클릭률 (Reporting API reach 보고서)
const reach = {};
let reachNote = '';
await tryq('노출 보고서', async () => {
  const jobFile = path.join(OUT, 'reach-job.json');
  let job = readJSON(jobFile);
  if (!job) {
    const list = await yt.reporting('/jobs');
    job = (list.jobs || []).find((j) => j.reportTypeId === REACH_TYPE);
    if (!job) {
      const types = await yt.reporting('/reportTypes');
      if (!(types.reportTypes || []).some((t) => t.id === REACH_TYPE)) { reachNote = `이 채널에는 노출 보고서(${REACH_TYPE})가 없습니다. 노출 수·클릭률은 YouTube Studio 에서만 볼 수 있습니다.`; return; }
      job = await yt.reporting('/jobs', { method: 'POST', body: { reportTypeId: REACH_TYPE, name: 'mini-note-reach' } });
      reachNote = '노출 보고서 작업을 방금 만들었습니다. 이틀쯤 뒤부터 지난 30일치와 함께 받을 수 있습니다.';
    }
    fs.writeFileSync(jobFile, JSON.stringify({ id: job.id, reportTypeId: job.reportTypeId, createTime: job.createTime }, null, 2));
  }
  const reps = [];
  for (let page = ''; ;) {
    const r = await yt.reporting(`/jobs/${job.id}/reports?pageSize=100${page ? '&pageToken=' + page : ''}`);
    reps.push(...(r.reports || []));
    if (!(page = r.nextPageToken)) break;
  }
  // 같은 날의 보고서가 다시 나오면(되채우기) 나중에 만든 것을 쓴다
  const byDay = {};
  for (const r of reps) if (!byDay[r.startTime] || r.createTime > byDay[r.startTime].createTime) byDay[r.startTime] = r;
  for (const r of Object.values(byDay)) {
    const f = path.join(OUT, 'reach', `${r.startTime.slice(0, 10)}_${r.id}.csv`);
    if (!fs.existsSync(f)) fs.writeFileSync(f, await yt.download(r.downloadUrl));
  }
  const keep = new Set(Object.values(byDay).map((r) => `${r.startTime.slice(0, 10)}_${r.id}.csv`));
  for (const f of fs.readdirSync(path.join(OUT, 'reach'))) {
    if (!keep.has(f)) continue;
    const [head, ...lines] = fs.readFileSync(path.join(OUT, 'reach', f), 'utf8').trim().split('\n');
    const H = head.split(',');
    for (const line of lines) {
      const c = Object.fromEntries(line.split(',').map((x, i) => [H[i], x]));
      if (!c.video_id) continue;
      const imp = +c.video_thumbnail_impressions || 0, ctr = +c.video_thumbnail_impressions_ctr || 0;
      const a = (reach[c.video_id] ||= { impressions: 0, clicks: 0, ctrRaw: [] });
      a.impressions += imp; a.clicks += imp * ctr; a.ctrRaw.push(ctr);
    }
  }
  if (!reps.length && !reachNote) reachNote = `노출 보고서가 아직 없습니다(작업 만든 때: ${job.createTime || '?'}). 이틀쯤 기다리세요.`;
  // 클릭률이 퍼센트(0~100)로 오면 비율로 바꾼다
  const all = Object.values(reach).flatMap((a) => a.ctrRaw);
  const scale = all.some((x) => x > 1) ? 100 : 1;
  for (const a of Object.values(reach)) { a.ctr = a.impressions ? a.clicks / a.impressions / scale : null; delete a.ctrRaw; delete a.clicks; }
});

// 4) 영상마다 유입 경로·시청 유지율
const out = [];
for (const v of videos.sort((a, b) => Date.parse(b.snippet.publishedAt) - Date.parse(a.snippet.publishedAt))) {
  const dur = isoDur(v.contentDetails.duration);
  const short = dur <= 180 && /#shorts/i.test(v.snippet.title + v.snippet.description) || dur <= 60;
  const e = { id: v.id, title: v.snippet.title, short, published: v.snippet.publishedAt, privacy: v.status.privacyStatus, duration: dur,
    stats: v.statistics, basic: basic[v.id] || null, reach: reach[v.id] || null, sources: null, retention: null, drops: null, project: projOf[v.id] || null };
  if (v.status.privacyStatus === 'public' || +v.statistics.viewCount > 0) {
    const src = await tryq(`유입 경로 ${v.id}`, () => yt.analytics({ startDate: from, endDate: to, dimensions: 'insightTrafficSourceType', filters: `video==${v.id}`, metrics: 'views', sort: '-views' }));
    if (src) e.sources = rows(src).map((r) => ({ source: r.insightTrafficSourceType, label: SOURCE[r.insightTrafficSourceType] || r.insightTrafficSourceType, views: r.views }));
    const ret = await tryq(`시청 유지율 ${v.id}`, () => yt.analytics({ startDate: from, endDate: to, dimensions: 'elapsedVideoTimeRatio', filters: `video==${v.id}`, metrics: 'audienceWatchRatio,relativeRetentionPerformance' }));
    if (ret && ret.rows?.length) {
      e.retention = rows(ret).map((r) => ({ t: +(r.elapsedVideoTimeRatio * dur).toFixed(1), watch: r.audienceWatchRatio, rel: r.relativeRetentionPerformance }));
      // 가장 많이 빠지는 곳 셋 (앞 점과 비교해 떨어진 폭). 본편이면 그 구간 끝의 대본 문장·막을 붙인다
      const timing = e.project && readJSON(path.join(ROOT, 'projects', e.project.slug, 'timing.json'));
      const acts = e.project && readJSON(path.join(ROOT, 'projects', e.project.slug, 'acts.json'));
      const lineAt = (t) => timing?.lines?.find((l) => l.start <= t && t < (l.end ?? l.start) + 0.8) || timing?.lines?.filter((l) => l.start <= t).pop();
      const actOf = (l) => l && acts?.acts?.find((a) => { const n = (id) => +String(id).slice(1); return n(a.from) <= n(l.id) && n(l.id) <= n(a.to); });
      const R = e.retention;
      e.drops = R.slice(1).map((p, i) => ({ t: p.t, drop: R[i].watch - p.watch }))
        .sort((a, b) => b.drop - a.drop).slice(0, 3)
        .map((d) => { const l = lineAt(d.t); const a = actOf(l); return { ...d, line: l ? `${l.id} ${l.text}` : null, act: a ? `${a.id} ${a.title}` : null }; });
      const at = (s) => R.reduce((best, p) => (Math.abs(p.t - s) < Math.abs(best.t - s) ? p : best), R[0]);
      e.keep = { s30: dur > 40 ? at(30).watch : null, half: at(dur / 2).watch, end: R[R.length - 1].watch };
    }
  }
  out.push(e);
}

// 5) 보고서
const today = ymd(Date.now());
const md = [];
md.push(`# 관측루페 성과 보고 (${from} ~ ${to})`, '');
md.push(`채널: ${ch.snippet.title} · 구독자 ${ch.statistics.subscriberCount} · 총 조회 ${ch.statistics.viewCount} · 영상 ${ch.statistics.videoCount}`, '');
md.push('YouTube 분석 숫자는 2~3일 늦게 잡힙니다. 최근 이틀의 숫자는 아직 비어 있거나 작을 수 있습니다.', '');
if (reachNote) md.push(`노출: ${reachNote}`, '');
md.push('| 영상 | 종류 | 공개 | 조회 | 평균 시청 | 평균 비율 | 노출 | 클릭률 | 구독+ |', '|---|---|---|---|---|---|---|---|---|');
for (const e of out) {
  const b = e.basic;
  md.push(`| ${e.title.slice(0, 34)} (${e.id}) | ${e.short ? '쇼츠' : '본편'} | ${e.privacy} | ${e.stats.viewCount} | ${b ? mmss(b.averageViewDuration) : '-'} | ${b ? b.averageViewPercentage.toFixed(0) + '%' : '-'} | ${e.reach ? e.reach.impressions : '-'} | ${e.reach ? pct(e.reach.ctr) : '-'} | ${b ? b.subscribersGained : '-'} |`);
}
for (const e of out.filter((x) => x.sources || x.retention)) {
  md.push('', `## ${e.title} (${e.short ? '쇼츠' : '본편'}, ${mmss(e.duration)})`);
  if (e.sources?.length) md.push(`- 유입: ${e.sources.map((s) => `${s.label} ${s.views}`).join(' · ')}`);
  if (e.keep) md.push(`- 남은 비율: ${e.keep.s30 != null ? `30초 ${pct(e.keep.s30)} · ` : ''}중간 ${pct(e.keep.half)} · 끝 ${pct(e.keep.end)}`);
  for (const d of e.drops || []) md.push(`- 많이 나간 곳 ~${mmss(d.t)} (−${(d.drop * 100).toFixed(1)}%p)${d.act ? ` · ${d.act}` : ''}${d.line ? ` · "${d.line}"` : ''}`);
  if (!e.sources?.length && !e.retention) md.push('- 아직 데이터 없음');
}
if (warn.length) {   // 같은 까닭(예: API 를 켜지 않음)으로 실패한 것은 한 줄로 묶는다
  const by = new Map();
  for (const w of warn) { const i = w.indexOf(': '); const [what, why] = [w.slice(0, i), w.slice(i + 2)]; by.set(why, [...(by.get(why) || []), what]); }
  md.push('', '## 읽지 못한 것', ...[...by].map(([why, whats]) => `- ${why} (${whats.length > 3 ? `${whats.slice(0, 3).join(', ')} 외 ${whats.length - 3}개` : whats.join(', ')})`));
}
const report = md.join('\n') + '\n';
fs.writeFileSync(path.join(OUT, `${today}.json`), JSON.stringify({ from, to, at: new Date().toISOString(), channel: { id: ch.id, title: ch.snippet.title, stats: ch.statistics }, reachNote, warn, videos: out }, null, 2));
fs.writeFileSync(path.join(OUT, `${today}.md`), report);
console.log(report);
console.log(`저장: auto/stats/${today}.md, auto/stats/${today}.json`);
