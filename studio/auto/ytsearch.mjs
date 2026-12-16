// 주제 조사용 YouTube 검색: 검색어마다 한국(KR)·한국어 상위 10개 영상의 조회수·올린 날·길이·채널·제목을 보여 준다.
//   node studio/auto/ytsearch.mjs "만약 서울이 하늘로 떠오른다면" "블랙홀 크기별로" ...
// 스튜디오의 YouTube 연결(youtube.readonly)을 쓴다. 검색 한 번에 할당량 100 단위(하루 기본 10,000)가 든다.
// 결과는 화면에만 낸다. 다른 채널의 숫자를 파일로 오래 쌓아 두지 않는다(주제 메모에는 요약만).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createYouTube, ENDPOINTS } from '../youtube.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const yt = createYouTube(path.join(ROOT, '.secrets', 'youtube'));
if (!yt.status().connected) { console.error('YouTube 에 연결돼 있지 않습니다. 스튜디오 자동화 탭에서 연결하세요.'); process.exit(1); }
const tok = await yt.accessToken();
const get = async (q) => (await fetch(`${ENDPOINTS.api}${q}`, { headers: { Authorization: `Bearer ${tok}` } })).json();
for (const q of process.argv.slice(2)) {
  const s = await get(`/search?part=snippet&type=video&maxResults=10&regionCode=KR&relevanceLanguage=ko&q=${encodeURIComponent(q)}`);
  if (s.error) { console.log('오류', JSON.stringify(s.error).slice(0, 200)); continue; }
  const ids = s.items.map((i) => i.id.videoId).join(',');
  if (!ids) { console.log(`\n## ${q}\n(결과 없음)`); continue; }
  const v = await get(`/videos?part=statistics,snippet,contentDetails&id=${ids}`);
  console.log(`\n## ${q}`);
  for (const x of v.items) console.log(String(x.statistics.viewCount).padStart(9), x.snippet.publishedAt.slice(0, 10), x.contentDetails.duration.padEnd(9), '|', x.snippet.channelTitle.slice(0, 14), '|', x.snippet.title.slice(0, 60));
}
