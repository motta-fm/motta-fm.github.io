// 방문 수와 버튼 누른 수를 센다(GoatCounter). 쿠키를 쓰지 않고, 누가 눌렀는지는 남기지 않는다.
// 끄려면 GOAT를 빈 글자로 바꾼다. index.html과 stats.html이 함께 쓴다.
// 월요일 성적표(비공개 저장소 wakoop/fm27-reports의 scripts/weekly.mjs)가 아래 이름 그대로 숫자를 읽는다. 이름을 바꾸면 그쪽도 바꾼다.
(() => {
  const GOAT = "motta-fm";
  if (!GOAT || ["localhost","127.0.0.1",""].includes(location.hostname)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${GOAT}.goatcounter.com/count`;
  document.head.appendChild(s);

  const nameOf = t => {
    if (t.closest("#getAll, .getAll2")) return "get-all";
    const a = t.closest("a");
    if (!a) return null;
    if (a.dataset.get) return "get-" + a.dataset.get;
    if (a.dataset.report !== undefined) return "report-open";
    if (a.hostname === "ctee.kr") return "support-ctee";
    if (a.hostname === "toon.at") return "support-toon";
    return null;
  };
  document.addEventListener("click", e => {
    const name = e.target.closest && nameOf(e.target);
    if (name && window.goatcounter && goatcounter.count) goatcounter.count({ path: name, title: name, event: true });
  }, true);
})();
