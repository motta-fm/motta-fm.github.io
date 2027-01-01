(()=>{
// 원본 너비 400 기준 [파일, 왼쪽, 위, 너비, 높이]. 16:9 화면은 높이 225, 16:10은 250.
// 설명과 화면이 한 장이면 게임 창을, 목록이 길면 제목과 주요 조작부를 함께 담는다.
const scenes = {
  playtime:  ["playtime-1", 175, 46, 215, 158],
  chore:     ["chore-board", 36, 0, 328, 250],
  transfer:  ["transfer-today", 55, 7, 290, 236],
  hotline:   ["hotline-1", 0, 0, 400, 250],
  recap:     ["recap-story-1", 0, 0, 400, 225],
  advice:    ["advice-1", 118, 0, 164, 126],
  loan:      ["loan-1", 176, 39, 213, 131],
  complaint: ["complaint-1", 161, 62, 222, 140],
  dof:       ["dof-room", 0, 0, 400, 250],
  pk:        ["pk-1", 58, 4, 284, 180],
  truth:     ["truth-9", 0, 0, 400, 225],
  tabs:      ["tabs-3", 36, 13, 213, 133],
  cardtuner: ["cardtuner-scope", 0, 0, 400, 250],
  turf:      ["turf-1", 0, 0, 400, 250]
};
// 삽화는 한 파일로 받고 모드 ID로 좌표를 고정한다.
const art = {
  playtime:"0% 0%", chore:"50% 0%", transfer:"100% 0%",
  hotline:"0% 50%", recap:"50% 50%", advice:"100% 50%",
  loan:"0% 100%", complaint:"50% 100%", dof:"100% 100%"
};
window.thumbnail = function(m, gameView=false) {
  if (!gameView && (m.id === "pk" || m.id === "truth" || m.id === "tabs" || m.id === "cardtuner" || m.id === "turf")) {
    return `<span class="th sample artwork ${m.id}-art" aria-hidden="true"><span></span></span>`;
  }
  if (!gameView && art[m.id]) {
    return `<span class="th sample artwork" aria-hidden="true"><span style="background-position:${art[m.id]}"></span></span>`;
  }
  const scene = scenes[m.id];
  if (!scene) return `<span class="th"><img src="${"img/"+m.img+"-800.webp"}" alt="" loading="lazy"></span>`;
  const [file,x,y,w,h] = scene;
  const src = "img/" + file + ".webp";
  // 16:10 틀 안에서 선택한 범위의 가로와 세로가 모두 보이게 맞춘다.
  const width = Math.min(100, 100 * (10 / 16) * w / h);
  return `<span class="th sample" aria-hidden="true">
    <span class="sample-screen" style="width:${width}%;aspect-ratio:${w}/${h}">
      <img src="${src}" alt="" loading="lazy" style="width:${40000/w}%;left:${-100*x/w}%;top:${-100*y/h}%">
    </span>
  </span>`;
};
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("gameView");
  if (!toggle) return;
  const byId = new Map(MODS.map(m => [m.id,m]));
  function update(){
    document.getElementById('cards').classList.toggle('game-view',toggle.checked);
    for (const card of document.querySelectorAll("#cards .card, #catalog .card")) {
      const m = byId.get(card.dataset.id);
      if (m) {
        card.querySelector(".th").outerHTML = thumbnail(m,toggle.checked);
        card.querySelector(".th").classList.add("changed");
      }
    }
  }
  toggle.addEventListener("change",update);
  if (toggle.checked) update();
});
})();
