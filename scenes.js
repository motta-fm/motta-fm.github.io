(()=>{
// 원본은 그대로 두고 400 × 250 기준으로 보여 줄 범위만 지정한다.
const scenes = {
  playtime:  ["playtime-1", 28, 164, 118, 61],
  chore:     ["chore-training", 112, 70, 113, 63],
  transfer:  ["transfer-today", 194, 102, 145, 59],
  hotline:   ["hotline-1", 27, 81, 92, 39],
  recap:     ["recap-story-5", 8, 46, 246, 68],
  advice:    ["card-advice", 6, 56, 269, 127],
  loan:      ["loan-1", 27, 120, 138, 44],
  complaint: ["complaint-1", 165, 84, 50, 34],
  dof:       ["dof-2", 104, 31, 189, 70],
  pk:        ["pk-1", 68, 50, 81, 67],
  truth:     ["truth-1", 78, 20, 190, 95],
  tabs:      ["tabs-1", 38, 26, 200, 96],
  cardtuner: ["cardtuner-1", 100, 48, 215, 96],
  turf:      ["turf-1", 40, 20, 190, 90]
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
  const width = Math.min(100, 52 * w / h);
  return `<span class="th sample" aria-hidden="true">
    <span class="sample-screen" style="width:${width}%;aspect-ratio:${w}/${h}">
      <img src="${src}" alt="" style="width:${40000/w}%;left:${-100*x/w}%;top:${-100*y/h}%">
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
