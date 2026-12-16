// Both the installation guide and the download list use the same platform.
(()=>{
 const dlg=document.createElement("dialog");
 dlg.id="picker";
 dlg.setAttribute("aria-labelledby","pickerTitle");
 dlg.innerHTML=`
  <header><h2 id="pickerTitle"></h2><button type="button" id="exitPicker" aria-label="${tr("닫기","Close")}">×</button></header>
  <div class="picker-content">
   <div class="picker-options">
    <label>${tr("플랫폼","Platform")}<select id="downloadOS">
     <option value="steam">Steam · Windows</option>
     <option value="gamepass">PC Game Pass</option>
     <option value="mac">Mac · Apple Silicon</option>
    </select></label>
   </div>
   <label class="editor-option"><input type="checkbox" id="hasEditor">${tr("인게임 에디터 보유 (유료 DLC)","I own the In-Game Editor DLC")}</label>
   <p id="pickerHint"></p>
   <div class="picker-tools"><span id="eligibleCount" role="status"></span><button type="button" id="selectEligible"></button></div>
   <div id="downloadRows"></div>
   <p id="pickerNote"></p>
  </div>
  <div class="picker-actions"><button id="compareMods" type="button">${tr("호환성 표","Compatibility")}</button>
  <button type="button" id="downloadSelected" class="btn btn-hero"></button></div>`;
 document.body.append(dlg);
 const el=id=>dlg.querySelector("#"+id);
 const platform=el("downloadOS"), editor=el("hasEditor");
 const rows=el("downloadRows"),submit=el("downloadSelected"),all=el("selectEligible");
 let single=null,opener;
 const selected=new Set();
 const list=()=>single?[single]:MODS;
 function reason(m){
  const status=m.compat[platform.value];
  if(status==="no")return tr("이 플랫폼은 지원하지 않아요","Unsupported platform");
  if(status==="wait")return tr("이 플랫폼에서 작동 확인 전","Not verified on this platform");
  if(m.editorRequired&&!editor.checked)return tr("유료 인게임 에디터 필요","Requires the In-Game Editor DLC");
  return "";
 }
 const eligible=()=>list().filter(m=>!reason(m));
 function sync(){
  const available=eligible();
  const count=available.filter(m=>selected.has(m.id)).length;
  el("eligibleCount").textContent=tr("선택 가능 "+available.length+"개","Eligible · "+available.length);
  all.disabled=!available.length;
  all.textContent=count&&count===available.length?tr("선택 해제","Clear selection"):tr("가능한 모드 모두 선택","Select eligible mods");
  if(count)submit.textContent=tr(count+"개 받기","Download "+count);
  else if(available.length)submit.textContent=tr("모드를 선택하세요","Select a mod");
  else submit.textContent=tr("선택 가능한 모드 없음","None available");
  submit.disabled=!count;
  el("pickerNote").textContent=count>1?tr("ZIP 파일을 하나씩 요청합니다. 브라우저에서 여러 파일 받기를 허용해 주세요.","Allow multiple downloads in your browser to receive each ZIP."):"";
 }
 function paint(){
  const valid=eligible();
  for(const id of selected)if(!valid.some(m=>m.id===id))selected.delete(id);
  if(single&&valid.length)selected.add(single.id);
  el("pickerHint").textContent=platform.value==="mac"?tr("Apple Silicon의 Steam·Epic판 기준입니다. Mac용 BepInEx가 필요해요.","For Apple Silicon on Steam or Epic. Requires BepInEx for Mac."):tr("Windows 64비트 기준입니다. 작동이 확인된 모드만 선택할 수 있어요.","64-bit Windows. Only verified combinations can be selected.");
  el("hasEditor").closest("label").hidden=!list().some(m=>m.editorRequired&&m.compat[platform.value]==="ok");
  function row(m){
   const why=reason(m);
   const note=why||((platform.value==="mac"?m.compat.lang:m.needs));
   return `<label class="pick-row"><input type="checkbox" value="${m.id}" ${why?"disabled":""} ${selected.has(m.id)?"checked":""}>
   <span>${esc(m.name)}<small>${esc(note)}</small>${m.caution&&!why?`<small class="pick-warning">${esc(m.caution)}</small>`:""}</span></label>`;
  }
  const excluded=list().filter(m=>reason(m)).sort((a,b)=>Number(b.compat[platform.value]==="ok")-Number(a.compat[platform.value]==="ok"));
  const unavailable=excluded.map(row).join("");
  rows.innerHTML=valid.map(row).join("")+(!single&&valid.length&&excluded.length?
    `<details class="excluded"><summary>${tr("선택할 수 없는 모드","Unavailable mods")} (${excluded.length})</summary>${unavailable}</details>`:unavailable);
  sync();
 }
 function open(m,trigger){
  opener=trigger;
  single=m;
  selected.clear();
  platform.value=document.querySelector("#platforms [aria-pressed=true]").dataset.os;
  el("pickerTitle").textContent=m?tr("다운로드 조건 확인","Check requirements"):tr("모드 골라 받기","Choose mods");
  all.hidden=!!m;
  paint();
  dlg.showModal();
  dlg.querySelector(".picker-content").scrollTop=0;
 }
 platform.onchange=()=>{window.choosePlatform(platform.value);paint();};
 editor.onchange=paint;
 rows.onchange=e=>{
  const input=e.target;
  if(input.checked)selected.add(input.value);else selected.delete(input.value);
  sync();
 };
 all.onclick=()=>{
  const available=eligible();
  const clear=available.every(m=>selected.has(m.id));
  selected.clear();
  if(!clear)for(const m of available)selected.add(m.id);
  paint();
 };
 el("exitPicker").onclick=()=>dlg.close();
 el("compareMods").onclick=()=>{dlg.close();location.hash="compat";document.getElementById("compat").scrollIntoView();};
 submit.onclick=async()=>{
  const files=eligible().filter(m=>selected.has(m.id));
  if(!files.length||submit.disabled)return;
  submit.disabled=true;
  dlg.close();
  downloadFeedback(opener);
  await downloadAll(toast,files);
 };
 document.getElementById("getAll").onclick=e=>open(null,e.currentTarget);
 document.addEventListener("click",e=>{
  const a=e.target.closest("a[data-get]");
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
  const m=byId(a.dataset.get);
  if(!m)return;
  e.preventDefault();
  open(m,a);
 });
})();
