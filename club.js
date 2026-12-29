(()=>{
const el=id=>document.getElementById(id);
const group=EN?{playtime:"Players",chore:"Tools",transfer:"Transfers",hotline:"Immersion",recap:"Immersion",advice:"Tools",loan:"Transfers",complaint:"Players",dof:"Career",pk:"Matches",truth:"Players",tabs:"Tools",cardtuner:"Matches",turf:"Matches"}:{playtime:"선수 관리",chore:"편의성",transfer:"이적시장",hotline:"몰입감",recap:"몰입감",advice:"편의성",loan:"이적시장",complaint:"선수 관리",dof:"새로운 플레이",pk:"경기",truth:"선수 관리",tabs:"편의성",cardtuner:"경기",turf:"경기"};
for(const g of new Set(Object.values(group)))el("category").add(new Option(g,g));
const cards=[...el("cards").children];
const data=id=>window.MOD_DATA?.mods?.[id]||info[id]||{};
const first=d=>Math.min(...(d.versions||[]).map(v=>Date.parse(v.date)),Date.parse(d.date)||0);
const normalize = text => text.toLowerCase().replace(/\s+/g,"");
const shortcuts = new Map(MODS.map((m,i)=>[m.id,normalize(cards[i].querySelector("kbd").textContent)]));
const searchText = new Map(MODS.map((m,i)=>[m.id,
 [m.name,m.originalName||"",m.searchAlias||"",m.tag,m.line,m.opens,group[m.id],shortcuts.get(m.id),...m.points,...m.shots.map(s=>s.alt),m.id==="loan"?"주전으로 뛸 수 있어요":"",m.id==="dof"?"팔아도 괜찮습니다":""]
   .map(normalize).join(" ")
]));
function clearFilters(){
 for(const id of ["query","category","sort"]) el(id).value="";
}
window.syncSelection=m=>{
 if(cards[MODS.indexOf(m)].hidden){
  clearFilters();
  filter();
 }
};
function filter(){
 const term=normalize(el("query").value),g=el("category").value;
 const exactKey = /^f\d+$/.test(term) && [...shortcuts.values()].includes(term);
 const score=m=>{
  const d=data(m.id);
  return ({popular:d.downloads,date:Date.parse(d.date),new:first(d)})[el("sort").value]||0;
 };
 let n=0,firstMatch=-1;
 for(const m of [...MODS].sort((a,b)=>score(b)-score(a))){
  const c=cards[MODS.indexOf(m)];
  const match=exactKey ? shortcuts.get(m.id)===term : searchText.get(m.id).includes(term);
  c.hidden=!!((g&&group[m.id]!==g)||!match);
  if(!c.hidden){if(!n)firstMatch=MODS.indexOf(m);n++;}
  el("cards").append(c);
 }
 el("modPanel").hidden=!n;
 if(n && cards[cur].hidden){
  show(firstMatch,false);
  if(MODS.some(m=>"#"+m.id===location.hash)) history.replaceState(null,"","#"+MODS[cur].id);
 }else{
  window.refreshGuide?.();
 }
 el("cards").scrollLeft=0;
 const showKey=!term&&!g&&el("sort").value!=="new"&&!!el("cards").querySelector(".updated");
 el("matches").classList.toggle("key",showKey);
 el("matches").textContent=!term&&!g&&el("sort").value!=="new"?(showKey?tr("72시간 내 업데이트","Updated within 72h"):""):EN?(n?n+(n===1?" mod":" mods")+(el("sort").value==="new"?" · By first recorded release":""):"No matches. Try another term or category."):n?"모드 "+n+"개"+(el("sort").value==="new"?" · 공개 기록의 첫 버전 기준":""):"조건에 맞는 모드가 없습니다. 검색어나 분류를 바꿔 보세요.";
}
for(const id of ["query","category","sort"])el(id).oninput=filter;
el("reset").onclick=()=>{clearFilters();filter()};
filter();
const installMod=el("installMod");
installMod.add(new Option(tr("모드 선택","Choose mod"),""));
installMod.options[0].disabled=true;
for(const m of MODS)installMod.add(new Option(m.name,m.id));
installMod.onchange=()=>{
 const i=MODS.findIndex(m=>m.id===installMod.value);
 if(i<0)return;
 show(i,false);
 history.replaceState(null,"","#install");
 el("install").scrollIntoView({block:"start"});
};
let os="steam";
window.choosePlatform=value=>{
 os=value;
 window.refreshGuide();
};
window.refreshGuide=()=>{
 const m=MODS[cur],mac=os==="mac";
 for(const b of el("platforms").children)b.setAttribute("aria-pressed",b.dataset.os===os);
 const platform={steam:"Steam",gamepass:tr("PC 게임패스","PC Game Pass"),mac:"Mac"}[os];
 const status=m.compat[os];
 const empty=el("modPanel").hidden;
 const ok=MODS.filter(x=>x.compat[os]==="ok");
 const prompt=EN?(empty?"Choose a mod above.":status==="no"?"Not supported on "+platform:status==="wait"?"Untested on "+platform:"Available on "+platform):empty?"위에서 설치할 모드를 선택하세요.":
  status==="no"?platform+"에서는 이 모드를 지원하지 않습니다.":
  status==="wait"?platform+"에서 아직 작동을 확인하지 못했습니다.":
  platform+"에서 사용 가능";
 installMod.value=empty?"":m.id;
 for(const opt of installMod.options){
  const mod=MODS.find(x=>x.id===opt.value);
  if(mod) opt.textContent=mod.name+(mod.compat[os]==="ok"?"":" · "+COMPAT_WORD[mod.compat[os]]);
 }
 el("available").innerHTML=`<span class="st ${empty?"":status}">${esc(prompt)}</span>`;
 if(empty||status!=="ok"){
  el("available").innerHTML+='<div class="supported">'+tr("사용 가능","Verified")+'　'+ok.map(x=>'<a href="#'+x.id+'">'+esc(x.name)+'</a>').join(" · ")+'</div>';
  for(const link of el("available").querySelectorAll("a"))link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   installMod.value=link.hash.slice(1);
   installMod.onchange();
  };
 }
 const blocked=empty || status!=="ok";
 el("guide").hidden=blocked;
 el("guide").replaceChildren();
 el("checkMod").textContent="";
 if(blocked)return;
 const get='<a data-get="'+m.id+'" href="'+esc(dlUrl(m))+'">' +esc(m.name)+tr(" 받기"," · Download")+"</a>";
 const steps=EN?(mac?[
  ["Check your Mac",'On Apple Silicon with Steam or Epic, follow the <a href="https://sortitoutsi.net/content/78080/fm27-bepinex-6-il2cpp-for-macos-apple-silicon-latest-macos-no-game-files-modified">BepInEx for Mac guide</a>.'],
  ["Extract the ZIP",get+"<br>Double-click the downloaded archive."],
  ["Install","Quit FM27 and run <code>Install_Mac.command</code> in the extracted folder."]
 ]:[
  ["Download",get+"<br>On GitHub, choose the mod ZIP instead of Source code."],
  ["Extract and install","Close FM27. Right-click the ZIP, choose Extract All, then run <code>Install_FM27.cmd</code>. If “Windows protected your PC” appears, choose More info, then Run anyway. Windows shows it for files it does not recognise yet."],
  ["Follow the prompts","Select the "+platform+" game folder if asked. The installer sets up missing BepInEx files. If prompted, launch FM27 to the main menu and quit. The first launch can take a few minutes and may open a black window. This is normal."+(os==="gamepass"?" Then press Enter in the installer window.":"")]
 ]):mac?[
  ["Mac 환경 확인",'애플 실리콘(M1 이상)의 Steam·Epic판에서 <a href="https://sortitoutsi.net/content/78080/fm27-bepinex-6-il2cpp-for-macos-apple-silicon-latest-macos-no-game-files-modified">맥용 BepInEx 안내</a>를 따라 준비하세요.'],
  ["모드 ZIP 풀기",get+"<br>내려받은 ZIP을 두 번 클릭하세요."],
  ["게임을 끄고 설치","압축을 푼 폴더의 <code>Install_Mac.command</code>를 실행하세요."]
 ]:[
  ["모드 받기",get+'<br>GitHub에서 직접 받을 때는 <i>Source code</i> 대신 모드 ZIP을 고르세요.'],
  ["압축 풀고 설치하기","FM27을 끄고 ZIP을 우클릭해 ‘모두 압축 풀기’를 선택하세요. 풀린 폴더의 <code>Install_FM27.cmd</code>를 실행하세요. ‘Windows의 PC 보호’ 창이 뜨면 ‘추가 정보’, ‘실행’을 차례로 누르세요. 널리 알려지지 않은 파일을 처음 열 때 뜨는 창입니다."],
  ["설치 창 안내 따르기","선택 창이 뜨면 "+platform+" 폴더를 고르세요. BepInEx가 없으면 자동으로 설치합니다. 게임 실행을 요청하면 메인 메뉴까지 연 뒤 종료하세요. 처음에는 몇 분 걸리거나 검은 창이 함께 뜰 수 있습니다. 고장이 아닙니다."+(os==="gamepass"?" 종료한 뒤 설치 창에서 Enter를 누르세요.":"")]
 ];
 el("guide").innerHTML=steps.map(([title,body])=>'<li><h3>'+title+'</h3><p>'+body+'</p></li>').join("");
 if(m.guideImg&&!EN&&!mac)el("guide").lastElementChild.insertAdjacentHTML("beforeend",`<details class="guide-img"><summary>그림으로 보는 설치 순서</summary><a href="${esc(m.guideImg.src)}"><img src="${esc(m.guideImg.src)}" width="${m.guideImg.w}" height="${m.guideImg.h}" alt="${esc(m.name)} 설치 순서 그림" loading="lazy"></a></details>`);
 el("checkMod").innerHTML=`<b>${tr("설치 후 확인","After installation")}</b><span>${esc(m.opens)}</span><span>${esc(mac?m.compat.lang:m.needs)}</span>`;
};
for(const b of el("platforms").children)b.onclick=()=>{window.choosePlatform(b.dataset.os);el("install").scrollIntoView()};
refreshGuide();
function news(){
 const date=d=>new Date(d).toLocaleDateString(EN?"en-GB":"ko-KR");
 el("sync").textContent=window.MOD_DATA?.updated?date(MOD_DATA.updated)+tr(" 집계 · 3시간마다 갱신 예정"," · Scheduled every 3 hours"):"GitHub";
 const releases=MODS.filter(m=>data(m.id).date).sort((a,b)=>Date.parse(data(b.id).date)-Date.parse(data(a.id).date));
 const days=new Map();
 for(const m of releases){
  const key=date(data(m.id).date);
  if(!days.has(key))days.set(key,[]);
  days.get(key).push(m);
 }
 el("updates").innerHTML=[...days].map(([day,items])=>`
  <div class="match-day"><h3><time datetime="${esc(data(items[0].id).date)}">${day}</time></h3>
  <div>${items.map(m=>{
  const d=data(m.id);
  const notes=releaseNotes(m,d);
  const highlight=notes.find(t=>!t.startsWith("아쉬운 점을 바로"))||notes[0]||tr("릴리스 보기","View release");
  return `<a href="${base(m)}/releases/tag/${encodeURIComponent(d.tag)}"><span>${esc(m.name)} <em>${esc(d.tag)}</em>${d.versions?.length===1?releaseBadge(d):""}</span><small>${esc(highlight)}</small></a>`;
  }).join("")}</div></div>`).join("")||tr("업데이트 정보를 불러오지 못했습니다.","Updates unavailable.");
 const toggle=el("moreNews");
 const rows=[...el("updates").querySelectorAll("a")];
 const limit=3;
 toggle.hidden=rows.length<=limit;
 function displayNews(expanded){
  rows.forEach((row,i)=>row.hidden=!expanded&&i>=limit);
  for(const group of el("updates").children)group.hidden=!group.querySelector("a:not([hidden])");
  toggle.setAttribute("aria-expanded",String(expanded));
  toggle.textContent=expanded?tr("최근 3개만 보기","Show latest 3"):tr("업데이트 "+(rows.length-limit)+"개 더 보기","Show "+(rows.length-limit)+" more updates");
 }
 toggle.onclick=()=>{
  const expand=toggle.getAttribute("aria-expanded")!=="true";
  displayNews(expand);
  if(!expand)el("news").scrollIntoView({block:"start"});
  else rows[limit]?.focus({preventScroll:true});
 };
 displayNews(false);
 const plans=MODS.flatMap(m=>(data(m.id).roadmap||[]).map(item=>({m,item})));
 const commonPlans="<section><h4>"+tr("모든 모드","All mods")+"</h4><ul>"+
  "<li>"+tr("업데이트 안내 카드 켜기·끄기 기능 추가","Add an option to show or hide update cards")+"</li>"+
  "<li>"+tr("각종 오류 수정","Fix various bugs")+"</li></ul></section>";
 el("roadmap").innerHTML="<h3>"+tr("개발 계획","Roadmap")+"</h3>"+commonPlans+(MODS.every(m=>Array.isArray(data(m.id).roadmap))?
 !plans.length?"":
 ["active","review"].filter(stage=>plans.some(x=>x.item.stage===stage)).map(stage=>{
  const rows=plans.filter(x=>x.item.stage===stage).map(({m,item})=>
   `<li><a href="${esc(item.url)}">${esc(m.name)} · ${esc(EN?item.titleEn||item.title:item.title)}</a></li>`);
  return "<section><h4>"+(stage==="active"?tr("개발 중","In development"):tr("검토 중","Under review"))+"</h4>"+(rows.length?"<ul>"+rows.join("")+"</ul>":tr("공개된 항목이 없습니다.","No public plans yet."))+"</section>";
 }).join(""):tr("개발 계획을 불러오지 못했습니다.","Roadmap unavailable."));
}
news();
const problems=EN?[
 ["Only one ZIP downloaded","Check your browser’s downloads list. If multiple downloads were blocked, download each missing mod from its own card."],
 ["I cannot find the installer","Choose the mod ZIP under GitHub Releases. Extract the entire archive, then look for Install_FM27.cmd on Windows or Install_Mac.command on supported Macs."],
 ["The mod does not appear in FM27","Check the platform and game language above. Confirm the installer selected the game folder you launch. Restart the game and try the shortcut shown for this mod."],
 ["It stopped working after a Game Pass repair","A repair may remove BepInEx. Quit FM27, confirm the Xbox game folder and run the latest installer for the affected mod."],
 ["I still need help","Send a report with your platform, game and mod versions, and steps to reproduce. Review attachments and remove private information before submitting."]
]:[
 ["모드를 여러 개 골랐는데 ZIP이 하나만 왔어요","브라우저의 다운로드 목록에서 여러 파일 받기가 차단됐는지 확인하세요. 빠진 모드는 카드에서 하나씩 받을 수 있어요."],
 ["설치 파일이 안 보여요","GitHub Releases의 Source code 대신 모드 이름이 적힌 ZIP을 받으세요. 전체 압축을 푼 뒤 Windows에서는 Install_FM27.cmd, 지원되는 Mac에서는 Install_Mac.command를 찾으세요."],
 ["설치했는데 게임에서 안 떠요","위 표에서 플랫폼과 게임 언어를 확인하세요. 설치할 때 선택한 폴더가 실제로 실행하는 FM27 폴더와 같은지 확인한 뒤 게임을 다시 켜고 모드별 여는 법을 따라 해보세요."],
 ["게임패스 복구 후 모드가 사라졌어요","Xbox 앱의 확인 및 복구 과정에서 BepInEx가 지워질 수 있어요. 게임을 종료하고 Xbox 앱에서 설치 폴더를 확인한 뒤 해당 모드의 최신 설치 파일을 다시 실행하세요."],
 ["아직 해결되지 않았어요","버그 제보에 플랫폼, 게임과 모드 버전, 문제가 발생한 순서를 적어 주세요. 첨부할 자료는 직접 열어 개인 정보가 없는지 확인하고 보내 주세요."]
];
el("helpList").innerHTML=problems.map(([q,a])=>`<details><summary>${esc(q)}</summary><div class="a">${esc(a)}</div></details>`).join("");
const language=document.querySelector(".brand a[lang]");
language.addEventListener("click",()=>language.hash=location.hash);
})();

// Close the header menus after selection, outside clicks or Escape.
for(const group of document.querySelectorAll(".brand details")){
 const summary=group.querySelector("summary");
 document.addEventListener("click",e=>{
  if(!group.contains(e.target)||e.target.closest("a"))group.open=false;
 });
 group.addEventListener("focusout",e=>{
  if(e.relatedTarget && !group.contains(e.relatedTarget))group.open=false;
 });
 group.addEventListener("keydown",e=>{
  if(e.key==="Escape"){group.open=false;summary.focus();}
 });
}
