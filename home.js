const EN = document.documentElement.lang === "en";
const tr = (ko,en) => EN ? en : ko;
function fresh(date, now=Date.now(), versions=[]){
 const age=now-Date.parse(date);
 if(!(age>=0 && age<72*3600000)) return "";
 const debut=versions.length===1 && Date.parse(versions[0].date)===Date.parse(date);
 const label=debut?tr("신규 출시","New release"):tr("최근 72시간 내 업데이트","Updated in the last 72 hours");
 return `<span class="fresh ${debut?"debut":"updated"}" title="${label}" aria-label="${label}">${debut?"NEW":tr("업데이트","Updated")}</span>`;
}
const releaseBadge=d=>fresh(d?.date,Date.now(),d?.versions);
const releaseNotes=(m,d)=>!d?[]:EN?englishNotes(m,d):d.notes||[];

const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const IMG = "img/";
const base = m => `https://github.com/${OWNER}/${m.repo}`;
const st = v => `<span class="st ${v}"><i aria-hidden="true"></i>${COMPAT_WORD[v]}</span>`;
const info = {};   // GitHub에서 읽은 것

document.getElementById("menu").innerHTML = MODS.map(m => `<a href="#${m.id}" data-id="${m.id}"><span>${esc(m.name)}</span><small data-v></small></a>`).join("");
document.getElementById("compatRows").innerHTML = MODS.map(m => `
  <tr><th scope="row"><a href="#${m.id}">${esc(m.name)}</a>${m.compat.lang !== tr("상관없음","Any") ? `<small class="lang-m">${tr("게임 언어","Game language")} ${m.compat.lang}</small>` : ""}</th>
  <td data-platform="Steam">${st(m.compat.steam)}</td><td data-platform="${tr("PC 게임패스","PC Game Pass")}">${st(m.compat.gamepass)}</td><td data-platform="Mac">${st(m.compat.mac)}</td><td class="lang">${m.compat.lang}</td></tr>`).join("");
document.getElementById("faqList").innerHTML = FAQ.map(f => `<details><summary>${esc(f.q)}</summary><div class="a">${f.a}</div></details>`).join("");

// 모드마다 보여 줄 그림: shots가 있으면 게임 화면 여러 장, 없으면 대표 그림 한 장
// 바뀐 점은 기능 줄을 먼저 보인다. 설치·오류 고침 줄은 처음 온 사람에게 불안하게 읽히므로 뒤로
const setupLine = t => /설치|오류|BepInEx|ZIP|경고/.test(t);
const featureFirst = a => [...a.filter(t => !setupLine(t)), ...a.filter(setupLine)];
const shotsOf = m => {
 const frames=m.shots?.length?m.shots:[{f:m.img,alt:m.imgAlt,pos:m.imgPos}];
 return [...frames.filter(s=>!s.f.endsWith("-cover")),...frames.filter(s=>s.f.endsWith("-cover"))];
};
// 목록에는 게임 화면, 상세에는 표지를 사용한다. 교체된 단장 표지는 이전 캐시와 구분한다.
const picture = (f, size = "") => `${IMG}${f}${size}.webp${f === "dof-cover" ? "?v=e231042" : ""}`;
const big = f => picture(f);
const tiny = f => picture(f, "-400");
const medium = f => picture(f, "-800");
const cardImage = (m, small) => {
  const frame = m.shots.find(s => !s.f.endsWith("-cover")) || m.shots[0];
  return small ? tiny(frame.f) : medium(frame.f);
};
const imgTag = (s, extra = "") => `<img src="${big(s.f)}" srcset="${tiny(s.f)} 400w, ${medium(s.f)} 800w, ${big(s.f)} 1600w" sizes="(max-width:900px) 100vw, 720px" alt="${esc(s.alt)}"${s.pos ? ` style="object-position:${s.pos}"` : ""}${extra}>`;

// 카드: 이름, 무엇을 해 주는지 한 줄, 받은 횟수(다른 사람도 받았다는 신호)
const dlOf = id => window.MOD_DATA && MOD_DATA.mods && MOD_DATA.mods[id] && MOD_DATA.mods[id].downloads;
document.getElementById("cards").innerHTML = MODS.map(m => {
  const n = dlOf(m.id);
  const key = m.opens.match(/Ctrl(?:\s*\+\s*Shift)?\s*\+\s*(?:F\d+|[A-Z;])|^F\d+/)?.[0].replaceAll(" ","") || tr("자동","Auto");
  return `<a class="card" href="#${m.id}" data-id="${m.id}">${thumbnail(m)}
    <b>${esc(m.name)}${releaseBadge(window.MOD_DATA?.mods?.[m.id])}</b><span class="tag">${esc(m.tag || m.line)}</span>
    <small><span>${n ? fmt.num(n)+tr("번 받음"," downloads") : ""}</span><kbd>${esc(key)}</kbd></small></a>`;
}).join("");
const byId = id => MODS.find(x => x.id === id);
const dlUrl = m => (info[m.id] && info[m.id].url) || `${base(m)}/releases/latest`;

let cur = 0, shot = 0;
function setShot(j) {
  const list = shotsOf(MODS[cur]);
  shot = (j + list.length) % list.length;
  const s = list[shot];
  document.getElementById("mainShot").innerHTML = `<button type="button" class="zoomBtn" aria-label="${esc(s.alt)}, ${tr("크게 보기","Zoom")}">` + imgTag(s, ` fetchpriority="high"`) +
    `<span class="zoomhint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5"/></svg>${tr("크게 보기","Zoom")}</span></button>`;
  document.getElementById("shotCap").innerHTML = esc(s.alt.replace(MODS[cur].name+" · ","")) + (list.length > 1 ? `<b>${shot + 1} / ${list.length}</b>` : "");
  document.querySelector("#mainShot .zoomBtn").onclick = () => openZoom();
  document.querySelectorAll("#thumbs button").forEach((b, k) => b.setAttribute("aria-pressed", k === shot));
}
function show(i, scroll, refreshOnly=false) {
  cur = (i + MODS.length) % MODS.length;
  const m = MODS[cur], d = info[m.id];
  if (!refreshOnly) window.syncSelection?.(m);
  document.getElementById("panelTitle").textContent = m.name;
  document.getElementById("panelPos").textContent = `${cur + 1} / ${MODS.length}`;
  document.querySelectorAll("#menu a, #cards a").forEach(a => a.setAttribute("aria-current", a.dataset.id === m.id));
  const dl = d && d.url ? d.url : `${base(m)}/releases/latest`;
  const list = shotsOf(m);
  document.getElementById("detail").innerHTML = `
    <div class="shot">
      <figure id="mainShot"></figure>
      <p class="cap" id="shotCap"></p>
      ${list.length > 1 ? `<div class="thumbs" id="thumbs">${list.map((s, k) => `<button type="button" aria-label="${esc(s.alt)}"><img src="${tiny(s.f)}" alt="" loading="lazy"${s.pos ? ` style="object-position:${s.pos}"` : ""}></button>`).join("")}</div>` : ""}
    </div>
    <div class="info">
      <p class="ver">${d ? `${esc(d.tag)} · ${fmt.date(d.date)}` : tr("최신판","Latest")}</p>
      <p class="line">${esc(m.line)}</p>
      <ul>${m.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      ${m.caution ? `<p class="caution">${esc(m.caution)}</p>` : ""}
      <dl class="facts"><dt>${tr("여는 법","Open")}</dt><dd>${esc(m.opens)}</dd><dt>${tr("필요한 것","Requires")}</dt><dd>${esc(m.needs)}</dd></dl>
      <div class="acts">
        <a class="btn btn-main" href="${dl}" data-get="${m.id}">${d && d.size ? `${tr("받기","Download")} (${fmt.mb(d.size)})` : tr("받기","Download")}</a>
        <a class="install-link" href="#install">${tr("설치 방법","Install guide")}</a>
      </div>
      ${releaseNotes(m,d).length ? `<details class="news"><summary>${tr("이번 판에서 바뀐 것","Release notes")}</summary><ul>${featureFirst(releaseNotes(m,d)).slice(0, 2).map(t => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}
      <div class="detail-links">
        <a href="${base(m)}#readme" target="_blank" rel="noopener">${tr("상세 설명서","README")}</a>
        <a href="${base(m)}/issues/new/choose" target="_blank" rel="noopener" data-report="${m.id}">${tr("버그 제보","Report a bug")}</a>
        <a href="${base(m)}/issues/new/choose" target="_blank" rel="noopener" data-report="${m.id}" data-topic="idea">${tr("의견 남기기","Send feedback")}</a>
      </div>
    </div>`;
  // 같이 쓰면 좋은 모드 둘: 이 모드를 보러 온 사람이 다른 모드도 받게
  const al = (m.also || []).map(a => ({ m: byId(a.id), why: a.why })).filter(a => a.m);
  document.getElementById("also").hidden = !al.length;
  document.getElementById("also").innerHTML = al.length ? `
    <div class="also-h"><h4>${tr("함께 쓰기 좋은 모드","Works well with")}</h4><span>${tr("설치 전 플랫폼과 게임 언어를 확인하세요.","Check your platform and game language first.")}</span></div>
    <ul>${al.map(a => `<li><a class="go" href="#${a.m.id}"><img src="${cardImage(a.m, true)}" alt="" loading="lazy"><span><b>${esc(a.m.name)}</b><span>${esc(a.why)}</span></span></a><a class="btn btn-sub" href="${dlUrl(a.m)}" data-get="${a.m.id}">${tr("받기","Download")}</a></li>`).join("")}</ul>
    ` : "";
  const p = MODS[(cur - 1 + MODS.length) % MODS.length], n = MODS[(cur + 1) % MODS.length];
  document.getElementById("prev").textContent = "‹ " + p.name;
  document.getElementById("next").textContent = n.name + " ›";
  // GitHub 자료가 와서 같은 모드를 다시 그릴 때는 보던 그림을 그대로 둔다
  if (show.last !== m.id) {
    shot = 0;
    if(show.last)document.querySelector("#detail .info").classList.add("changed");
  }
  show.last = m.id;
  setShot(shot);
  window.refreshGuide?.();
  document.querySelectorAll("#thumbs button").forEach((b, k) => b.onclick = () => setShot(k));
  if (scroll) document.getElementById("modPanel").scrollIntoView({ block: "start" });
}
const fromHash = () => { const i = MODS.findIndex(m => "#" + m.id === location.hash); if (i >= 0) { show(i, true); return true; } return false; };
window.addEventListener("hashchange", fromHash);
document.addEventListener("click", e => {
  const card = e.target.closest("#cards a[data-id], #menu a[data-id]");
  if (card && card.hash === location.hash && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    fromHash();
  }
});
document.getElementById("prev").onclick = () => history.replaceState(null, "", "#" + MODS[(cur - 1 + MODS.length) % MODS.length].id) || show(cur - 1);
document.getElementById("next").onclick = () => history.replaceState(null, "", "#" + MODS[(cur + 1) % MODS.length].id) || show(cur + 1);
if (!fromHash()) show(0);
else window.addEventListener("load", () => setTimeout(() => document.getElementById("modPanel").scrollIntoView({ block: "start" }), 50));

MODS.forEach(async m => {
  try {
    info[m.id] = await latest(m);
    document.querySelector(`#menu a[data-id="${m.id}"] [data-v]`).textContent = info[m.id].tag.replace(/-beta$/, "");
    if (MODS[cur].id === m.id) show(cur, false, true);
  } catch {}
});
Promise.all(MODS.map(m => totalDownloads(m).catch(() => null))).then(a => {
  if (a.some(x => x === null)) return;
  const total = fmt.num(a.reduce((s, x) => s + x, 0));
  document.getElementById("count").innerHTML = EN ? `<strong>${total}</strong> downloads` : `누적 다운로드 <strong>${total}</strong>회`;
});
const toast = t => { const e = document.getElementById("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 5000); };
const feedbackTimers=new WeakMap();
function downloadFeedback(button){
  clearTimeout(feedbackTimers.get(button));
  button.classList.add("requested");
  feedbackTimers.set(button,setTimeout(()=>button.classList.remove("requested"),1400));
}
// ${tr("크게 보기","Zoom")}: 큰 그림(1600)을 띄우고, 화살표 키나 버튼으로 같은 모드의 다른 그림으로 넘긴다
const zoom = document.getElementById("zoom");
function paintZoom() {
  const list = shotsOf(MODS[cur]), s = list[shot];
  const z = document.getElementById("zoomImg");
  z.src = big(s.f); z.alt = s.alt;
  document.getElementById("zoomCap").textContent = (s.alt.startsWith(MODS[cur].name)?s.alt:`${MODS[cur].name} · ${s.alt}`) + (list.length > 1 ? ` (${shot + 1}/${list.length})` : "");
  document.getElementById("zoomPrev").hidden = document.getElementById("zoomNext").hidden = list.length < 2;
}
function openZoom() { paintZoom(); if (!zoom.open) zoom.showModal(); }
const step = k => { setShot(shot + k); paintZoom(); };
document.getElementById("zoomPrev").onclick = () => step(-1);
document.getElementById("zoomNext").onclick = () => step(1);
document.getElementById("zoomClose").onclick = () => zoom.close();
zoom.addEventListener("click", e => { if (e.target === zoom || e.target.id === "zoomImg") zoom.close(); });
zoom.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });

// ${tr("버그 제보","Report a bug")}와 ${tr("아쉬운 점 남기기","Send feedback")}: 접수 서버 주소가 적혀 있으면 이 자리에서 제보 창을 띄운다(로그인 없이 글과 로그 파일을 보냄).
// 주소가 비어 있거나 창을 불러오지 못하면 예전처럼 GitHub 제보 양식으로 간다.
const REPORT_URL = "https://motta-fm-report.motta-fm.workers.dev";
window.REPORT_URL = REPORT_URL;
let reportParts;
const loadReport = () => reportParts || (reportParts = new Promise((ok, no) => {
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "report.css?v=ask1"; document.head.appendChild(css);
  const add = (src, next) => { const s = document.createElement("script"); s.src = src; s.onload = next; s.onerror = () => { reportParts = null; no(); }; document.head.appendChild(s); };
  add("report-core.js?v=turf100", () => add("report.js?v=ask1", ok));
}));
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[data-report]");
  if (!a || !REPORT_URL || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  loadReport().then(() => MottaReport.open(a.dataset.report, { topic: a.dataset.topic }), () => { location.href = a.href; });
});

// 게임 안의 [오류 제보 및 의견]이 여는 주소: ?say=<모드 id>&v=<모드 버전>#<모드 id>. 그 모드의 제보 창을 띄우고 어떤 이야기인지부터 묻는다.
(() => {
  const ask = new URLSearchParams(location.search), id = ask.get("say"), m = id && byId(id);
  if (!id) return;
  history.replaceState(null, "", location.pathname + (m ? "#" + m.id : "")); // 새로 고침하면 다시 뜨지 않게
  if (!m || !REPORT_URL) return;
  const v = /^[0-9][0-9A-Za-z.+-]{0,19}$/.test(ask.get("v") || "") ? ask.get("v") : "";
  show(MODS.indexOf(m));
  loadReport().then(() => MottaReport.open(m.id, { topic: "ask", version: v }), () => {});
})();
