// 모드 열세 개의 최신 릴리스 정보, 판마다 받은 횟수, 버그 제보(이슈)를 data.json 하나로 모은다.
// 홈페이지는 이 파일만 읽는다(방문자마다 GitHub에 묻지 않아서 호출 한도에 안 걸림).
// 쓰는 법: node build-data.mjs <출력 경로>   (GITHUB_TOKEN이 있으면 씀)
import { roadmapItems, englishHighlights } from "./roadmap.mjs";
import { writeFileSync } from "node:fs";

const OWNER = "wakoop";
const MODS = [
  { id: "playtime", repo: "fm27-playtime-chat-kr", asset: /PlaytimeChat.*\.zip$/i },
  { id: "chore",    repo: "fm27-chore-butler-kr",  asset: /ChoreButler.*\.zip$/i },
  { id: "transfer", repo: "FM27TransferAlert",     asset: /TransferAlert.*\.zip$/i },
  { id: "hotline",  repo: "fm27-hotline-kr",       asset: /Hotline.*\.zip$/i },
  { id: "recap",    repo: "fm27-season-recap-kr",  asset: /season-recap.*\.zip$/i },
  { id: "advice",   repo: "fm27-staff-advice-mute-kr", asset: /StaffAdviceMute.*\.zip$/i },
  { id: "loan",     repo: "fm27-loan-fit-kr",      asset: /LoanFit.*\.zip$/i },
  { id: "complaint", repo: "fm27-complaint-tuner-kr", asset: /ComplaintTuner.*\.zip$/i },
  { id: "dof",      repo: "fm27-director-of-football-kr", asset: /DirectorOfFootball.*\.zip$/i },
  { id: "pk",       repo: "fm27-pk-tuner-kr",      asset: /PkTuner.*\.zip$/i },
  { id: "truth",    repo: "fm27-truth-room-kr",    asset: /TruthRoom.*\.zip$/i },
  { id: "tabs",     repo: "fm27-work-tabs-kr",     asset: /WorkTabs.*\.zip$/i },
  { id: "cardtuner", repo: "fm27-card-tuner-kr",   asset: /CardTuner.*\.zip$/i },
  { id: "turf",     repo: "fm27-turf-tuner-kr",    asset: /TurfTuner.*\.zip$/i },
];

const headers = { Accept: "application/vnd.github+json", "User-Agent": "motta-fm27-site" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function gh(path) {
  const r = await fetch("https://api.github.com" + path, { headers });
  if (!r.ok) throw new Error(`${path}: GitHub ${r.status}`);
  return r.json();
}

// 릴리스 노트에서 "한눈에" 같은 요약 줄을 3개까지 뽑는다 (mods.js와 같은 규칙)
function highlights(body) {
  if (!body) return [];
  const lines = body.replace(/\r/g, "").split("\n");
  let i = lines.findIndex(l => /한눈에|^\s*\[KO\]|주요 변경/.test(l));
  if (i < 0) return [];
  const out = [];
  for (i = i + 1; i < lines.length && out.length < 3; i++) {
    const l = lines[i].trim();
    if (!l) { if (out.length) break; else continue; }
    if (!l.startsWith("- ")) { if (out.length) break; else continue; }
    let t = l.slice(2).replace(/\*\*/g, "").replace(/`/g, "").trim();
    if (/^\(v[\d.]+\)/.test(t)) continue;
    const cut = t.indexOf("니다.");
    if (cut > 0) t = t.slice(0, cut + 3);
    out.push(t);
  }
  return out;
}

const mods = {};
let total = 0;
for (const m of MODS) {
  const rels = (await gh(`/repos/${OWNER}/${m.repo}/releases?per_page=100`)).filter(r => !r.draft);
  const latest = rels.find(r => !r.prerelease) || rels[0];
  if (!latest) throw new Error(`${m.repo}: 릴리스 없음`);
  const a = (latest.assets || []).find(x => m.asset.test(x.name));
  if (!a) throw new Error(`${m.repo}: 설치 ZIP 없음 (${latest.tag_name})`);
  const zipCount = r => (r.assets || []).filter(x => /\.zip$/i.test(x.name)).reduce((t, x) => t + x.download_count, 0);
  const downloads = rels.reduce((s, r) => s + zipCount(r), 0);
  total += downloads;
  // 판마다 받은 횟수 (현황 페이지 stats.html이 씀)
  // updates: ZIP이 아니라 DLL로 자동 업데이트한 횟수(이적시장 마감 알림). 화면에는 안 쓰고 월요일 성적표만 읽는다
  const dllCount = r => (r.assets || []).filter(x => /\.dll$/i.test(x.name)).reduce((t, x) => t + x.download_count, 0);
  const versions = rels.map(r => ({ tag: r.tag_name, date: r.published_at, downloads: zipCount(r), ...(dllCount(r) ? { updates: dllCount(r) } : {}) }));
  // 버그 제보 = 그 저장소의 이슈(풀 리퀘스트는 뺌). 최근 것 100개까지
  const recentIssues = await gh(`/repos/${OWNER}/${m.repo}/issues?state=all&per_page=100&sort=created&direction=desc`);
  const iss = recentIssues.filter(x => !x.pull_request && !x.labels?.some(l => /^roadmap:(active|review)$/.test(l.name)));
  // 오래전에 시작된 미완료 작업도 집계한다.
  const open = recentIssues.length < 100 ? recentIssues : [];
  for(let page=1; recentIssues.length === 100; page++){
    const rows = await gh(`/repos/${OWNER}/${m.repo}/issues?state=open&per_page=100&page=${page}`);
    open.push(...rows);
    if(rows.length < 100) break;
  }
  const roadmap = roadmapItems(m.repo, open);
  const issues = {
    open: iss.filter(x => x.state === "open").length,
    closed: iss.filter(x => x.state === "closed").length,
    recent: iss.slice(0, 10).map(x => ({ n: x.number, title: x.title, state: x.state, date: x.created_at, closed: x.closed_at, comments: x.comments, url: x.html_url }))
  };
  mods[m.id] = {
    tag: latest.tag_name, date: latest.published_at,
    url: a.browser_download_url, size: a.size, file: a.name,
    notes: highlights(latest.body), notesEn: englishHighlights(latest.body), roadmap, downloads, versions, issues
  };
}

// .js로 쓰면 <script>로 읽히게 한다(파일로 연 페이지에서도 읽힘)
const out = process.argv[2] || "data.js";
const json = JSON.stringify({ updated: new Date().toISOString(), total, mods }, null, 2);
writeFileSync(out, (out.endsWith(".js") ? `window.MOD_DATA = ${json};` : json) + "\n");
console.log(`OK ${out}: 모드 ${Object.keys(mods).length}개, 모두 ${total}번 받음`);
for (const [id, d] of Object.entries(mods)) console.log(`  ${id} ${d.tag} ${d.file} ${d.size}B 받음 ${d.downloads} 제보 ${d.issues.open}/${d.issues.open + d.issues.closed} 바뀐 점 ${d.notes.length}줄`);
