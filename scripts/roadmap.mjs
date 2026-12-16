// 공개 모드 저장소에서 관리자가 명시한 계획만 표시한다. 제보 본문·작성자·댓글은 가져오지 않는다.
export function roadmapItems(repo, issues) {
  return issues.flatMap(issue => {
    if (issue.state !== "open" || issue.pull_request || !Number.isSafeInteger(issue.number)) return [];
    const labels = (issue.labels || []).map(label => label.name);
    const stage = labels.includes("roadmap:active") ? "active" :
      labels.includes("roadmap:review") ? "review" : null;
    if (!stage || !["OWNER","MEMBER","COLLABORATOR"].includes(issue.author_association)) return [];
    const [title, titleEn] = issue.title.split(" | ").map(s => s.trim().slice(0,140));
    if (!title) return [];
    return [{stage, title, titleEn, url:"https://github.com/wakoop/"+repo+"/issues/"+issue.number}];
  });
}
export function englishHighlights(body = "") {
  const lines=(body||"").split(/\r?\n/);
  const i=lines.findIndex(s=>/^\s*(?:#+\s*)?(?:\*\*)?(?:\[EN\]|English\b|What's new\b)/i.test(s));
  if(i<0)return [];
  const notes=[];
  for(const line of lines.slice(i+1)){
    if(/^\s*(?:#+|\[\w+\])/.test(line)||notes.length===3) break;
    if(/^\s*[-*] /.test(line))notes.push(line.trim().slice(2).replace(/\*\*/g,"").slice(0,300));
    else if(notes.length)break;
  }
  return notes;
}
