const en=document.documentElement.lang==="en";

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const n = v => Number(v).toLocaleString("ko-KR");
const day = iso => { const d = new Date(iso); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };
const when = en ? iso=>new Date(iso).toLocaleString("en-GB") : iso => { const d = new Date(iso), h = d.getHours(); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`; };
const short = t => String(t).replace(/^v/, "").replace(/-beta$/, "");
const safe = u => /^https:\/\//.test(String(u)) ? String(u) : null;
const base = m => `https://github.com/${OWNER}/${m.repo}`;

const D = window.MOD_DATA;
const list = D && D.mods ? MODS.filter(m => D.mods[m.id] && D.mods[m.id].versions && D.mods[m.id].issues)
  .map(m => ({ m, d: D.mods[m.id] })).sort((a, b) => b.d.downloads - a.d.downloads) : [];
document.getElementById("statsCount").textContent = en ? "Overview · "+list.length+" mods" : list.length ? '현황 · 모드 ' + list.length + '개' : '현황';
let pick = list.length ? list[0].m.id : null;

if (!list.length) {
  $("rows").innerHTML = `<tr><td colspan="6" class="muted">${en?"Data unavailable. Try again later.":"자료를 아직 못 읽었습니다. 잠시 뒤 다시 열어 주세요."}</td></tr>`;
} else {
  const open = list.reduce((s, x) => s + x.d.issues.open, 0);
  $("total").textContent = n(D.total);
  $("openLine").textContent = en ? `${n(open)} open issues` : `열린 공개 이슈 ${n(open)}건`;
  $("asof").textContent = en ? `Updated every 3 hours · ${when(D.updated)}` : `GitHub에서 3시간마다 새로 모읍니다. 마지막으로 모은 때: ${when(D.updated)}`;

  // 순위표
  const max = list[0].d.downloads || 1;
  list.forEach(({ m, d }, i) => {
    const tr = document.createElement("tr");
    tr.dataset.id = m.id; tr.tabIndex = 0;
    tr.append(el("td", "rank num", i + 1));
    const th = el("th", "mod", m.name); th.scope = "row"; th.append(el("span", "", d.tag)); tr.append(th);
    const td = el("td"); const box = el("div", "dl"); const bar = el("i");
    bar.style.width = Math.max(3, 180 * d.downloads / max) + "px";
    box.append(bar, el("b", "num", n(d.downloads))); td.append(box); tr.append(td);
    const lat = (d.versions.find(v => v.tag === d.tag) || { downloads: 0 }).downloads;
    tr.append(el("td", "r num hide-s", n(lat)));
    tr.append(el("td", "r num " + (d.issues.open ? "open" : "muted"), n(d.issues.open)));
    tr.append(el("td", "r num hide-s " + (d.issues.closed ? "" : "muted"), n(d.issues.closed)));
    const go = () => { choose(m.id); $("versions").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); };
    tr.onclick = go;
    tr.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    $("rows").append(tr);
  });

  // 모드 고르기
  list.forEach(({ m }) => {
    const b = el("button", "", m.name); b.type = "button"; b.dataset.id = m.id;
    b.onclick = () => choose(m.id);
    $("picks").append(b);
  });

  // 버그 제보
  const all = list.flatMap(({ m, d }) => d.issues.recent.map(x => ({ ...x, mod: m })))
    .sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 30);
  const tot = list.reduce((s, x) => s + x.d.issues.open + x.d.issues.closed, 0);
  if (!all.length) {
    $("iempty").hidden = false;
    list.forEach(({ m }) => { const li = el("li"); const a = el("a", "", m.name + (en?" issues":" 제보 칸")); a.href = base(m) + "/issues"; a.target = "_blank"; a.rel = "noopener"; li.append(a); $("golinks").append(li); });
  } else {
    $("icount").textContent = en ? `${all.length} latest of ${n(tot)}` : tot > all.length ? `모두 ${n(tot)}건 중 최근 ${all.length}건` : `모두 ${n(tot)}건, 최근 것부터`;
    all.forEach(x => {
      const li = el("li");
      li.append(el("span", "st " + (x.state === "open" ? "open" : "closed"), x.state === "open" ? (en?"Open":"열림") : (en?"Closed":"닫힘")));
      const body = el("div"); const u = safe(x.url);
      const t = el(u ? "a" : "span", "it", x.title); if (u) { t.href = u; t.target = "_blank"; t.rel = "noopener"; }
      body.append(t, el("span", "im", `${x.mod.name} · #${x.n}${x.comments ? ` · ${en?"Comments":"댓글"} ${x.comments}` : ""}`));
      li.append(body, el("span", "id", day(x.date) + (en?" opened":" 올라옴") + (x.state === "closed" && x.closed ? ` · ${day(x.closed)} ${en?"closed":"닫음"}` : "")));
      $("ilist").append(li);
    });
  }

  choose(pick);
  let rw; addEventListener("resize", () => { clearTimeout(rw); rw = setTimeout(drawChart, 120); });
}

function choose(id) {
  pick = id;
  document.querySelectorAll("#rows tr").forEach(tr => tr.setAttribute("aria-selected", tr.dataset.id === id));
  document.querySelectorAll("#picks button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
  const vs = picked();
  const top = vs.reduce((a, b) => (b.downloads > a.downloads ? b : a), vs[0]);
  $("vsum").replaceChildren(`${day(vs[0].date)}${en?" · ":"부터 "}`, el("b", "", `${vs.length}${en?" releases":"개 판"}`), en?" · Most downloaded version " : "을 올렸고, 가장 많이 받은 판은 ",
    el("b", "", top.tag), " (", el("b", "num", n(top.downloads) + (en?" downloads":"번")), en?")":")입니다.");
  drawChart();
}
function picked() {
  return [...D.mods[pick].versions].sort((a, b) => new Date(a.date) - new Date(b.date));
}

// 판마다 막대그래프 (라이브러리 없이 SVG로)
function drawChart() {
  const box = $("chart"); box.replaceChildren();
  const vs = picked(); if (!vs.length) return;
  const W = box.clientWidth || 600, H = 280, m = { t: 22, r: 4, b: 30, l: 44 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const raw = Math.max(...vs.map(v => v.downloads), 1);
  const stepY = niceStep(raw / 4), top = Math.ceil(raw / stepY) * stepY;
  const y = v => m.t + ih - ih * v / top;
  const step = iw / vs.length, bw = Math.max(2, step * 0.72);
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("height", H);
  svg.setAttribute("role", "img"); svg.setAttribute("aria-label", `${en?"Downloads per release":"판마다 받은 횟수"}, ${vs.length}${en?" releases":"개 판"}`);
  const mk = (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; svg.append(e); return e; };
  for (let v = 0; v <= top; v += stepY) {
    mk("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: v ? "#2C2C2C" : "#3A3A3A", "stroke-dasharray": v ? "2 4" : "" });
    mk("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end", class: "num" }, n(v));
  }
  const every = Math.max(1, Math.ceil(48 / step));
  const bars = vs.map((v, i) => {
    const x = m.l + step * i + (step - bw) / 2;
    const r = mk("rect", { x, y: y(v.downloads), width: bw, height: Math.max(0, y(0) - y(v.downloads)), rx: Math.min(3, bw / 4),
      fill: i === vs.length - 1 ? "#73b3ff" : "#4A4A47" });
    if (i % every === 0 || i === vs.length - 1) mk("text", { x: x + bw / 2, y: H - 8, "text-anchor": "middle" }, short(v.tag));
    if (bw >= 26) mk("text", { x: x + bw / 2, y: y(v.downloads) - 6, "text-anchor": "middle", class: "v num" }, n(v.downloads));
    return r;
  });
  const tip = el("div", "tip"); tip.hidden = true;
  vs.forEach((v, i) => {
    const hit = mk("rect", { x: m.l + step * i, y: m.t, width: step, height: ih, fill: "transparent" });
    hit.addEventListener("pointerenter", show); hit.addEventListener("pointermove", show);
    hit.addEventListener("pointerleave", () => { tip.hidden = true; bars.forEach(b => b.style.opacity = 1); });
    function show() {
      tip.replaceChildren(el("b", "num", n(v.downloads) + (en?" downloads":"번")), el("span", "", `${v.tag} · ${day(v.date)}`));
      tip.hidden = false;
      tip.style.left = Math.min(Math.max(m.l + step * i + step / 2, 80), W - 80) + "px";
      tip.style.top = y(v.downloads) + "px";
      bars.forEach((b, k) => b.style.opacity = k === i ? 1 : .5);
    }
  });
  box.append(svg, tip);
}
function niceStep(x) {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(x, 1))));
  const f = x / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}
