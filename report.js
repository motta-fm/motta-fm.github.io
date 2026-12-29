// 홈페이지 제보 창 (A안: 로그 먼저). MottaReport.open("모드 id") 로 띄운다.
// 버그 제보에는 로그나 진단 파일이 하나는 있어야 한다. 넣을 수 없으면 까닭을 고르게 하고, 그 까닭을 글 끝에 붙여 보낸다(2026-12-24).
// 창 하나에서 둘을 받는다: 'bug' 안 되거나 이상해요, 'idea' 바라는 점이 있어요(글 한 칸만 꼭). open("모드 id", { topic: 'idea', version: '0.6.15' })
// topic: 'ask' 면 어느 쪽도 미리 고르지 않고 "어떤 이야기인가요?"부터 묻는다(2026-12-29). 게임 안 버튼과 홈페이지 맨 위 버튼이 이렇게 연다.
// 모드 id 를 비우면(홈페이지 맨 위 버튼) 창 첫 칸에서 모드를 고르게 한다.
// 필요한 것: report-core.js(이름 가리기·로그 읽기), report.css, window.MODS·OWNER(mods.js), window.REPORT_URL(접수 서버 주소).
// 접수 서버가 받는 모양과 한도는 fm27-plugins-src 의 홈페이지-제보접수\worker\src\index.js 와 맞춘다.
(function () {
  'use strict';
  var Core = window.ReportCore;
  var MB = 1024 * 1024;
  var CFG = {
    url: String(window.REPORT_URL || '').replace(/\/+$/, ''),
    sitekey: String(window.REPORT_SITEKEY || ''),
    logMax: 2 * MB, diagZipMax: 4 * MB, diagTxtMax: 2 * MB, shotMax: 4 * MB, textMax: 5000
  };

  // 모드마다 고르는 문제 종류. GitHub 제보 양식의 "어디에서 생긴 문제인가요?"를 줄여 쓴 것.
  var KINDS = {
    playtime: ['출전시간 점검·메시지함', '단톡방·DM', 'AI 대화', '설치·설정', '느려짐·멈춤', '기타'],
    chore: ['개인 훈련(역할·추가 집중)', '멘토링 그룹', '스카우트 추천 자동 폐기', '창이 안 열림·화면 깨짐', '설치·설정·업데이트', '느려짐·멈춤', '기타'],
    transfer: ['창이 안 열림(F8)', '알림이 안 뜨거나 선수가 빠짐', '몸값·명단 정보가 틀림', '선수 카드·능력치 표', '선수 필터', '화면 깨짐·클릭 안 됨', '설치·업데이트', '느려짐·꺼짐', '기타'],
    hotline: ['요구 판정이 틀림', '요구가 안 오거나 이상함', '예산 불이익·감독 내보내기·금고', '휴대폰 화면', '설치·설정', '느려짐·멈춤', '기타'],
    recap: ['결산이 안 열림(Ctrl+F6)', '기록·숫자가 틀림', '장이 비어 있거나 빠짐', 'HTML 저장(Ctrl+F11)', '화면 깨짐·클릭 안 됨', '설치·업데이트', '느려짐·꺼짐', '기타'],
    advice: ['읽음 처리가 안 됨', '목록에 그대로 보임', '다른 메시지가 숨겨짐', '단축키', '설치·설정·업데이트', '느려짐·꺼짐', '기타'],
    loan: ['능력(CA)을 못 읽음', '주전 판정이 이상함', '임대 제의에서 연 판정', '임대 간 선수 탭', '창이 안 열림', '화면 깨짐·클릭 안 됨', '설치·설정·업데이트', '느려짐·꺼짐', '기타'],
    complaint: ['게임이 튕김', '컵 경기 결장 보호', '부상 복귀 보호', '재계약 요구 간격', '훈련 휴식 중 보호', '설정 창', "'게임 업데이트로 꺼짐'으로 나옴", '설치·업데이트', '기타'],
    dof: ['단장실이 안 열림', '감독 선임·대행·계약', '결재 서류(영입 요청 등)', '이사회·이적 자금', '신문 기사(AI)', '화면 깨짐·클릭 안 됨', '설치·업데이트', '느려짐·꺼짐', '기타'],
    pk: ['빈도가 설정과 다름', '성공률이 설정과 다름', '골키퍼 움직임', '적용 대상(우리 팀·상대 팀)', '설정 창·단축키', "'지금은 PK를 조절하지 못해요'로 나옴", '게임이 튕김', '설치·업데이트', '기타'],
    truth: ['방이 안 열림', '선수 명단·평점', '면담 결과(각성·위축·반발)', 'AI 대화', '화면 깨짐·클릭 안 됨', "'이 게임 판에서는 쓸 수 없어요'로 나옴", '게임이 튕김', '설치·업데이트', '기타'],
    tabs: ['탭 줄이 안 보임·자리가 이상함', '새 탭으로 안 열림', '다른 화면이 나옴', '단축키', '다시 켠 뒤 탭이 달라짐', '설치·업데이트', '느려짐·꺼짐', '기타'],
    cardtuner: ['카드 수가 설정과 다름', '상대 팀 카드가 달라짐', '다시 보기 결과가 다름', '설정 창·단축키', '업데이트 카드', '게임이 튕김', '설치·업데이트', '기타'],
    turf: ['잔디가 안 바뀜', '잔디가 이상하게 보임', '설정 창·단축키', '저장한 잔디', '느려짐·꺼짐', '게임이 튕김', '설치·업데이트', '기타']
  };
  // 로그 말고 진단 파일을 따로 만드는 모드
  var english = document.documentElement.lang === "en";
  function local(ko,en) { return english ? en : ko; }
  // Keep original values for the report API.
  var translations = {
    "출전시간 점검·메시지함": "Playing time or inbox",
    "단톡방·DM": "Squad chat or DMs",
    "AI 대화": "AI chat",
    "설치·설정": "Installation or settings",
    "느려짐·멈춤": "Slow or frozen",
    "기타": "Other",
    "개인 훈련(역할·추가 집중)": "Individual training",
    "멘토링 그룹": "Mentoring groups",
    "스카우트 추천 자동 폐기": "Scouting filters",
    "창이 안 열림·화면 깨짐": "Window or display",
    "설치·설정·업데이트": "Setup or updates",
    "창이 안 열림(F8)": "F8 does not open",
    "알림이 안 뜨거나 선수가 빠짐": "Missing alerts or players",
    "몸값·명단 정보가 틀림": "Incorrect values or details",
    "선수 카드·능력치 표": "Player card or attributes",
    "선수 필터": "Player filters",
    "화면 깨짐·클릭 안 됨": "Display or clicks",
    "설치·업데이트": "Installation or updates",
    "느려짐·꺼짐": "Slow or crashing",
    "요구 판정이 틀림": "Incorrect decision",
    "요구가 안 오거나 이상함": "Missing or unexpected demands",
    "예산 불이익·감독 내보내기·금고": "Budget, dismissal or vault",
    "휴대폰 화면": "Phone display",
    "결산이 안 열림(Ctrl+F6)": "Ctrl+F6 does not open",
    "기록·숫자가 틀림": "Incorrect records",
    "장이 비어 있거나 빠짐": "Missing pages",
    "HTML 저장(Ctrl+F11)": "HTML export (Ctrl+F11)",
    "읽음 처리가 안 됨": "Unread messages",
    "목록에 그대로 보임": "Still visible",
    "다른 메시지가 숨겨짐": "Wrong messages hidden",
    "단축키": "Shortcut",
    "능력(CA)을 못 읽음": "Cannot read CA",
    "주전 판정이 이상함": "Incorrect starter prediction",
    "임대 제의에서 연 판정": "Loan offer assessment",
    "임대 간 선수 탭": "Loaned players tab",
    "창이 안 열림": "Window does not open",
    "게임이 튕김": "Crash",
    "컵 경기 결장 보호": "Cup matches",
    "부상 복귀 보호": "Return from injury",
    "재계약 요구 간격": "Contract requests",
    "훈련 휴식 중 보호": "Rest periods",
    "설정 창": "Settings window",
    "'게임 업데이트로 꺼짐'으로 나옴": "Disabled after game update",
    "단장실이 안 열림": "Office does not open",
    "감독 선임·대행·계약": "Manager or contracts",
    "결재 서류(영입 요청 등)": "Approval requests",
    "이사회·이적 자금": "Board or budget",
    "신문 기사(AI)": "AI news",
    "빈도가 설정과 다름": "Frequency differs from settings",
    "성공률이 설정과 다름": "Success rate differs from settings",
    "골키퍼 움직임": "Goalkeeper movement",
    "적용 대상(우리 팀·상대 팀)": "Who it applies to",
    "설정 창·단축키": "Settings window or shortcut",
    "'지금은 PK를 조절하지 못해요'로 나옴": "Shows 'cannot adjust penalties'",
    "방이 안 열림": "Room does not open",
    "선수 명단·평점": "Player list or ratings",
    "면담 결과(각성·위축·반발)": "Talk outcome",
    "AI 대화": "AI chat",
    "'이 게임 판에서는 쓸 수 없어요'로 나옴": "Shows 'not available on this game version'",
    "탭 줄이 안 보임·자리가 이상함": "Tab bar missing or misplaced",
    "새 탭으로 안 열림": "Does not open in a new tab",
    "다른 화면이 나옴": "Opens the wrong screen",
    "단축키": "Shortcuts",
    "다시 켠 뒤 탭이 달라짐": "Tabs change after a restart",
    "잔디가 안 바뀜": "Pitch does not change",
    "잔디가 이상하게 보임": "Pitch looks wrong",
    "저장한 잔디": "Saved pitches",
    "카드 수가 설정과 다름": "Cards do not match settings",
    "상대 팀 카드가 달라짐": "Opponent cards changed",
    "다시 보기 결과가 다름": "Replay shows a different result",
    "업데이트 카드": "Update card",
    "쓰기 불편함": "Hard to use",
    "있었으면 하는 기능": "Feature request",
    "쓰다가 지움": "Stopped using it",
    "그 밖에": "Other"
};
  function label(k) { return english ? translations[k] || k : k; }
  // [아직 파일이 없을 때, 로그를 이미 넣었을 때]
  var ZIP_HINT = [local('설치 ZIP을 푼 폴더의 Collect_Diagnostics.cmd를 실행하면 바탕화면에 진단 ZIP이 생깁니다. 로그 대신 이 ZIP을 넣어도 됩니다.', 'You can attach a diagnostic ZIP instead of the log. Run Collect_Diagnostics.cmd in the extracted folder, then review the ZIP on your desktop.'),
    local('설치 ZIP을 푼 폴더의 Collect_Diagnostics.cmd를 실행하면 바탕화면에 진단 ZIP이 생깁니다. 그 ZIP도 넣어 주시면 더 빨리 찾습니다.', 'Run Collect_Diagnostics.cmd in the extracted folder. Review the diagnostic ZIP on your desktop before attaching it.')];
  var DIAG = {
    playtime: ZIP_HINT, chore: ZIP_HINT, recap: ZIP_HINT, dof: ZIP_HINT,
    transfer: [local('창의 [설정] → [진단 저장]을 누르면 BepInEx\\TransferAlert\\diagnostics.txt가 생깁니다. 로그 대신 이 파일을 넣어도 됩니다.', 'You can attach BepInEx\\TransferAlert\\diagnostics.txt instead of the log. Create it with Settings → Save diagnostics.'),
      local('창의 [설정] → [진단 저장]을 누르면 BepInEx\\TransferAlert\\diagnostics.txt가 생깁니다. 그 파일도 넣어 주시면 더 빨리 찾습니다.', 'Use Settings → Save diagnostics and attach BepInEx\\TransferAlert\\diagnostics.txt after reviewing it.')]
  };
  // 아쉬운 점의 종류(안 골라도 된다)
  var IDEAS = ['쓰기 불편함', '있었으면 하는 기능', '쓰다가 지움', '그 밖에'];
  // 로그를 넣을 수 없는 까닭. 앞의 한국어가 제보에 적힌다.
  var NO_FILE = [['지금 휴대폰이에요', "I'm on my phone"], ['파일을 못 찾겠어요', "I can't find the file"], ['게임을 다시 켜서 로그가 바뀌었어요', 'I restarted the game and the log was replaced'], ['그 밖에', 'Other']];
  var EDITIONS = [['steam', 'Steam'], ['gamepass', local('게임패스', 'Game Pass')], ['mac', local('맥', 'Mac')]];

  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var kb = function (n) { return n >= MB ? (n / MB).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'; };
  var modOf = function (id) { return (window.MODS || []).filter(function (m) { return m.id === id; })[0]; };

  var dlg, S;
  function fresh(mod) { return { choose: false, topic: 'bug', version: '', idea: '', mod: mod, kind: '', log: null, diag: null, shot: null, noFile: false, why: '', reading: 0, sending: false }; }
  var q = function (sel) { return dlg.querySelector(sel); };

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'rp';
    dlg.id = 'rp';
    dlg.setAttribute('aria-labelledby', 'rpTitle');
    dlg.innerHTML =
      '<form class="rp-box" novalidate>' +
      '<header class="rp-h"><h2 id="rpTitle" tabindex="-1"><em data-mod></em></h2><div class="rp-hd">' +
        local('<label class="rp-mini rp-pick" data-pickbox>모드 바꾸기<select data-pick aria-label="모드 바꾸기">', '<label class="rp-mini rp-pick" data-pickbox>Change mod<select data-pick aria-label="Change mod">') +
          (window.MODS || []).map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join('') +
        '</select></label>' +
        local('<button type="button" class="rp-x" data-close aria-label="닫기">×</button></div></header>', '<button type="button" class="rp-x" data-close aria-label="Close">×</button></div></header>') +
      '<div class="rp-view" data-view="form">' +
      '<div class="rp-bd">' +
        '<div class="rp-f rp-start" role="group" aria-labelledby="rpAsk"><h3 id="rpAsk">' + local('어떤 이야기인가요?', 'What is this about?') + '</h3><div>' +
          '<button type="button" data-topic="bug"><b>' + local('안 되거나 이상해요', "Something's wrong") + '</b><span>' + local('창이 안 열림, 값이 틀림, 게임이 꺼짐<br>로그 파일이 있으면 원인을 찾기 쉬워요.', 'A window won\'t open, a value is wrong, the game closes<br>A log file helps us find the cause.') + '</span><i aria-hidden="true">›</i></button>' +
          '<button type="button" data-topic="idea"><b>' + local('바라는 점이 있어요', 'I have a suggestion') + '</b><span>' + local('있었으면 하는 기능, 쓰면서 불편한 점<br>한 줄만 적어도 돼요.', 'A missing feature, something inconvenient<br>One line is enough.') + '</span><i aria-hidden="true">›</i></button>' +
        '</div></div>' +
        local('<fieldset class="rp-f" data-choose hidden><legend class="rp-l"><span>어떤 모드인가요?<i class="rp-need">꼭</i></span></legend><div class="rp-chips">', '<fieldset class="rp-f" data-choose hidden><legend class="rp-l"><span>Which mod?<i class="rp-need">Required</i></span></legend><div class="rp-chips">') +
          (window.MODS || []).map(function (m) { return '<label class="rp-chip"><input type="radio" name="rpMod" value="' + esc(m.id) + '"><span>' + esc(m.name) + '</span></label>'; }).join('') +
        '</div></fieldset>' +
        '<div class="rp-f" data-for="bug">' +
          local('<div class="rp-l"><span>로그 파일<i class="rp-need" data-log-need>꼭</i></span><small data-log-side>이 파일이 있어야 원인을 찾습니다</small></div>', '<div class="rp-l"><span>Log file<i class="rp-need" data-log-need>Required</i></span><small data-log-side>Needed to find the cause</small></div>') +
          '<div data-log-empty>' +
            local('<div class="rp-drop" data-zone="log" role="button" tabindex="0" aria-label="로그 파일 고르기">', '<div class="rp-drop" data-zone="log" role="button" tabindex="0" aria-label="Choose a log">') +
              local('<b>LogOutput.log를 여기에 끌어다 놓으세요</b><span>또는 눌러서 고르기</span>', '<b>Drop LogOutput.log here</b><span>Or click to select a file</span>') +
              local('<div class="rp-path" data-nopick><code>(게임 폴더)\\BepInEx\\LogOutput.log</code><button type="button" class="rp-mini" data-how aria-expanded="false">폴더 여는 법</button></div>', '<div class="rp-path" data-nopick><code>(game folder)\\BepInEx\\LogOutput.log</code><button type="button" class="rp-mini" data-how aria-expanded="false">Find this folder</button></div>') +
            '</div>' +
            local('<p class="rp-when">게임을 다시 켜면 로그가 새로 써집니다. 문제가 생긴 뒤 다시 켜기 전에 넣어 주세요.</p>', '<p class="rp-when">Starting the game again replaces the log. Attach it before you restart.</p>') +
            '<div class="rp-how" data-howbox hidden><dl>' +
              local('<dt>Steam</dt><dd>라이브러리에서 Football Manager 27을 오른쪽 클릭 → 관리 → 로컬 파일 보기. 열린 폴더의 <code>BepInEx</code> 안에 있습니다.</dd>', '<dt>Steam</dt><dd>Right-click FM27 in your library → Manage → Browse local files. Open <code>BepInEx</code> </dd>') +
              local('<dt>게임패스</dt><dd><code>XboxGames\\Football Manager 27\\Content\\BepInEx</code> 안에 있습니다. 보통 C 드라이브입니다.</dd>', '<dt>Game Pass</dt><dd><code>XboxGames\\Football Manager 27\\Content\\BepInEx</code> Usually on drive C.</dd>') +
              local('<dt>맥</dt><dd>게임 폴더의 <code>FM27-BepInEx/BepInEx</code> 안에 있습니다.</dd>', '<dt>Mac</dt><dd>Open the game folder and look in <code>FM27-BepInEx/BepInEx</code> </dd>') +
            '</dl></div>' +
          '</div>' +
          '<div data-log-full hidden></div>' +
          '<div data-diag-full hidden></div>' +
          local('<p class="rp-hint" data-diag-hint hidden><span data-diag-text></span><button type="button" class="rp-mini" data-pickfile="log">파일 고르기</button></p>', '<p class="rp-hint" data-diag-hint hidden><span data-diag-text></span><button type="button" class="rp-mini" data-pickfile="log">Choose file</button></p>') +
          '<p class="rp-nofile" data-nofile-open><button type="button" class="rp-take" data-nofile="1">' + local('파일을 넣을 수 없어요', "I can't attach a file") + '</button></p>' +
          '<div class="rp-why" data-whybox hidden><div class="rp-why-h"><b id="rpWhyName">' + local('왜 넣을 수 없나요?', "Why can't you attach it?") + '</b><button type="button" class="rp-take" data-nofile="">' + local('파일 넣기', 'Attach a file') + '</button></div>' +
            '<div class="rp-chips" role="radiogroup" aria-labelledby="rpWhyName">' +
              NO_FILE.map(function (w) { return '<label class="rp-chip"><input type="radio" name="rpWhy" value="' + w[0] + '"><span>' + local(w[0], w[1]) + '</span></label>'; }).join('') +
            '</div>' +
            local('<p>로그가 없으면 원인을 못 찾을 수도 있습니다. 아래 ‘더 알려 주기’에 이메일을 적어 주시면 필요할 때 여쭤보겠습니다.</p>', '<p>Without a log, we may not find the cause. Add your email under ‘More details’ so we can ask if needed.</p>') +
          '</div>' +
          '<input type="file" data-file="log" accept=".log,.txt,.zip" multiple hidden>' +
        '</div>' +

        local('<fieldset class="rp-f" data-for="bug" data-kindbox><legend class="rp-l"><span>어떤 문제인가요?<i class="rp-need">꼭</i></span></legend><div class="rp-chips" data-kinds></div></fieldset>', '<fieldset class="rp-f" data-for="bug" data-kindbox><legend class="rp-l"><span>What went wrong?<i class="rp-need">Required</i></span></legend><div class="rp-chips" data-kinds></div></fieldset>') +

        local('<div class="rp-f"><label class="rp-l" for="rpText"><span><span data-text-name></span><i class="rp-need">꼭</i></span></label>', '<div class="rp-f"><label class="rp-l" for="rpText"><span><span data-text-name></span><i class="rp-need">Required</i></span></label>') +
          '<textarea class="rp-ta" id="rpText" maxlength="' + CFG.textMax + '"></textarea></div>' +

        local('<fieldset class="rp-f" data-for="idea"><legend class="rp-l"><span>어느 쪽에 가까운가요?</span><small>선택</small></legend><div class="rp-chips">', '<fieldset class="rp-f" data-for="idea"><legend class="rp-l"><span>Type of feedback</span><small>Optional</small></legend><div class="rp-chips">') +
          IDEAS.map(function (k) { return '<label class="rp-chip"><input type="radio" name="rpIdea" value="' + k + '"><span>' + label(k) + '</span></label>'; }).join('') +
        '</div></fieldset>' +

        '<div class="rp-f" data-shot-field>' +
          local('<div class="rp-l"><span>스크린샷</span><small>선택 · 붙여넣기(Ctrl+V)도 됩니다</small></div>', '<div class="rp-l"><span>Screenshot</span><small>Optional · Paste with Ctrl+V</small></div>') +
          local('<div class="rp-drop rp-sm" data-zone="shot" data-shot-empty role="button" tabindex="0" aria-label="스크린샷 고르기"><span>그림을 끌어다 놓거나 붙여 넣으세요</span></div>', '<div class="rp-drop rp-sm" data-zone="shot" data-shot-empty role="button" tabindex="0" aria-label="Choose screenshot"><span>Drop or paste an image</span></div>') +
          '<div data-shot-full hidden></div>' +
          '<input type="file" data-file="shot" accept="image/png,image/jpeg,image/webp,image/bmp,image/gif" hidden>' +
        '</div>' +

        '<details class="rp-more" data-more><summary><span data-more-name></span><i></i></summary><div class="rp-more-in">' +
          '<div class="rp-two" data-for="bug">' +
            local('<fieldset class="rp-f"><legend class="rp-l"><span>게임 판</span></legend><div class="rp-chips">', '<fieldset class="rp-f"><legend class="rp-l"><span>Edition</span></legend><div class="rp-chips">') +
              EDITIONS.map(function (e) { return '<label class="rp-chip"><input type="radio" name="rpEdition" value="' + e[0] + '"><span>' + e[1] + '</span></label>'; }).join('') +
            '</div></fieldset>' +
            local('<div class="rp-f"><label class="rp-l" for="rpFm"><span>FM27 버전</span><small>선택</small></label><input class="rp-in" id="rpFm" maxlength="20" placeholder="예: 27.2.0" autocomplete="off"></div>', '<div class="rp-f"><label class="rp-l" for="rpFm"><span>FM27 version</span><small>Optional</small></label><input class="rp-in" id="rpFm" maxlength="20" placeholder="e.g. 27.2.0" autocomplete="off"></div>') +
          '</div>' +
          local('<div class="rp-f"><label class="rp-l" for="rpEmail"><span>답장 받을 이메일</span><small>선택 · 답을 받고 싶을 때만</small></label><input class="rp-in" id="rpEmail" type="email" maxlength="120" placeholder="예: name@example.com" autocomplete="email"></div>', '<div class="rp-f"><label class="rp-l" for="rpEmail"><span>Reply email</span><small>Optional · Only for replies</small></label><input class="rp-in" id="rpEmail" type="email" maxlength="120" placeholder="e.g. name@example.com" autocomplete="email"></div>') +
        '</div></details>' +
        '<input class="rp-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" data-hp>' +
        '<div data-ts></div>' +
      '</div>' +
      '<p class="rp-err" data-err role="alert" hidden></p>' +
      local('<footer class="rp-ft"><span data-foot></span><button type="submit" class="rp-btn rp-go rp-off" data-send>보내기</button></footer>', '<footer class="rp-ft"><span data-foot></span><button type="submit" class="rp-btn rp-go rp-off" data-send>Send</button></footer>') +
      '</div>' +

      '<div class="rp-view" data-view="done" hidden>' +
        '<div class="rp-sent"><div class="rp-big" aria-hidden="true">✓</div><b data-done-name></b><div data-done></div></div>' +
        local('<footer class="rp-ft"><span></span><button type="button" class="rp-btn" data-close>닫기</button></footer>', '<footer class="rp-ft"><span></span><button type="button" class="rp-btn" data-close>Close</button></footer>') +
      '</div>' +
      '</form>';
    document.body.appendChild(dlg);

    dlg.addEventListener('click', onClick);
    dlg.addEventListener('keydown', function (e) {
      var z = e.target.closest && e.target.closest('[data-zone]');
      if (z && e.target === z && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(z.dataset.zone); }
    });
    dlg.addEventListener('change', onChange);
    dlg.addEventListener('input', function (e) { if (e.target.id === 'rpText' || e.target.id === 'rpEmail') { if (e.target.classList.contains('rp-bad')) { e.target.classList.remove('rp-bad'); showErr(''); } paintSend(); } });
    dlg.addEventListener('paste', function (e) {
      var items = (e.clipboardData && e.clipboardData.files) || [];
      var imgs = [].filter.call(items, function (f) { return /^image\//.test(f.type); });
      if (imgs.length) { e.preventDefault(); take(imgs); }
    });
    dlg.addEventListener('dragover', function (e) { e.preventDefault(); over(e.target, true); });
    dlg.addEventListener('dragleave', function (e) { over(e.target, false); });
    dlg.addEventListener('drop', function (e) {
      e.preventDefault(); over(e.target, false);
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) take(e.dataTransfer.files);
    });
    q('form').addEventListener('submit', submit);
    // 적던 글이 있으면 Esc 로 닫혀도 지우지 않는다(창만 닫히고 내용은 남는다).
  }

  function over(target, on) {
    var z = target.closest && target.closest('[data-zone]');
    [].forEach.call(dlg.querySelectorAll('.rp-over'), function (x) { x.classList.remove('rp-over'); });
    if (on && z) z.classList.add('rp-over');
  }
  function pick(kind) { if (!S.sending) q('[data-file="' + kind + '"]').click(); }

  function onClick(e) {
    var t = e.target;
    if (t.closest('[data-close]')) { dlg.close(); return; }
    if (S.sending) return;
    var tab = t.closest('[data-topic]');
    if (tab) { S.topic = tab.dataset.topic; showErr(''); q('#rpText').classList.remove('rp-bad'); paintTopic(); paintSend(); return; }
    var how = t.closest('[data-how]');
    if (how) {
      var box = q('[data-howbox]');
      box.hidden = !box.hidden;
      how.setAttribute('aria-expanded', String(!box.hidden));
      return;
    }
    var pf = t.closest('[data-pickfile]');
    if (pf) { pick(pf.dataset.pickfile); return; }
    var rm = t.closest('[data-take]');
    if (rm) {
      if (rm.dataset.take === 'shot' && S.shot && S.shot.url) URL.revokeObjectURL(S.shot.url);
      S[rm.dataset.take] = null;
      paintFiles(); paintSend();
      return;
    }
    var nf = t.closest('[data-nofile]');
    if (nf) {
      S.noFile = !!nf.dataset.nofile;
      showErr('');
      paintFiles(); paintSend();
      (S.noFile ? q('input[name="rpWhy"]') : q('[data-zone="log"]')).focus();
      return;
    }
    var z = t.closest('[data-zone]');
    if (z && !t.closest('[data-nopick]')) pick(z.dataset.zone);
  }

  function onChange(e) {
    var t = e.target;
    if (t.matches('[data-pick]')) { setMod(t.value); return; }
    if (t.matches('[data-file]')) { if (t.files && t.files.length) take(t.files); t.value = ''; return; }
    if (t.name === 'rpMod') { setMod(t.value); showErr(''); return; }
    if (t.name === 'rpIdea') { S.idea = t.value; return; }
    if (t.name === 'rpWhy') { S.why = t.value; paintSend(); showErr(''); return; }
    if (t.name === 'rpKind') { S.kind = t.value; paintSend(); showErr(''); }
  }

  // ---------- 파일 ----------

  function extOf(name) { var m = /\.([A-Za-z0-9]+)$/.exec(name || ''); return m ? m[1].toLowerCase() : ''; }

  async function take(fileList) {
    if (S.sending) return;
    if (!S.topic) { S.topic = 'bug'; paintTopic(); paintSend(); } // 고르기 전에 파일부터 놓으면 그 파일을 넣는 칸이 있는 쪽을 연다
    // 먼저 따로 담아 둔다. 고르는 칸을 비우거나 끌어다 놓기가 끝나면 원래 목록은 비어 버린다.
    fileList = [].slice.call(fileList);
    var problems = [], mine = S, topic = S.topic;
    mine.reading++; paintSend(); // 다 읽기 전에 보내면 파일도 까닭도 빠진다
    for (var i = 0; i < fileList.length; i++) {
      var f = fileList[i];
      try {
        var ext = extOf(f.name);
        if (/^image\//.test(f.type) || /^(png|jpe?g|webp|bmp|gif)$/.test(ext)) await takeShot(f);
        else if (S.topic === 'idea') throw new Error(local('여기에는 그림만 넣을 수 있습니다. 로그와 진단 파일은 [안 되거나 이상해요]에 넣어 주세요.', 'Only images are accepted here. Attach logs and diagnostics under "Something\'s wrong".'));
        else if (ext === 'zip' || f.type === 'application/zip' || f.type === 'application/x-zip-compressed') await takeZip(f);
        else await takeText(f);
      } catch (err) { problems.push(err.message || local('파일을 읽지 못했습니다.', 'Could not read file.')); }
    }
    mine.reading--;
    paintFiles(); paintSend();
    if (mine === S && topic === S.topic) showErr(problems.join(' ')); // 읽는 사이 다른 탭으로 갔으면 거기에 띄우지 않는다
  }

  async function takeText(f) {
    if (!f.size) throw new Error(f.name + local(': 빈 파일입니다. 다른 파일을 넣어 주세요.', ' — Empty file. Choose another file.'));
    if (f.size > 200 * MB) throw new Error(f.name + local(': 파일이 너무 큽니다.', ' — File too large.'));
    var raw = await f.text();
    if (raw.slice(0, 2000).indexOf('\u0000') !== -1) throw new Error(f.name + local(': 받을 수 없는 파일입니다. LogOutput.log, 진단 파일, 그림만 넣어 주세요.', ' — Choose LogOutput.log, diagnostics or an image.'));
    var isDiag = /diagnos/i.test(f.name) && extOf(f.name) === 'txt';
    var fit = Core.fitLog(raw, (isDiag ? CFG.diagTxtMax : CFG.logMax) - 64 * 1024);
    var m = Core.maskLog(fit.text);
    var bytes = new TextEncoder().encode(m.text).length;
    if (isDiag) { S.diag = { type: 'txt', name: f.name, text: m.text, bytes: bytes, masked: m.count, cut: fit.cut }; return; }
    var info = Core.readLog(m.text);
    S.log = { name: f.name, text: m.text, bytes: bytes, masked: m.count, cut: fit.cut, info: info };
    if (info.edition && !q('input[name="rpEdition"]:checked')) {
      var r = q('input[name="rpEdition"][value="' + info.edition + '"]');
      if (r) r.checked = true;
    }
  }

  async function takeZip(f) {
    if (f.size > CFG.diagZipMax) throw new Error(local('진단 ZIP이 너무 큽니다(', 'Diagnostic ZIP too large (limit ') + (CFG.diagZipMax / MB) + local('MB까지). 로그 파일만 넣어 주세요.', 'MB). Try the log alone.'));
    var bytes = new Uint8Array(await f.arrayBuffer());
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error(f.name + local(': ZIP 파일이 아닙니다.', ' — Invalid ZIP.'));
    S.diag = { type: 'zip', name: f.name, data: bytes, bytes: bytes.length, masked: null, cut: 0 };
  }

  function sniff(bytes) {
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png';
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpg';
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45) return 'webp';
    return '';
  }

  async function takeShot(f) {
    var bytes = new Uint8Array(await f.arrayBuffer());
    var type = sniff(bytes);
    var shrunk = false;
    if (!type || bytes.length > CFG.shotMax) {
      // 못 받는 종류(BMP, GIF)이거나 너무 크면 JPG 로 다시 만든다.
      var bmp;
      try { bmp = await createImageBitmap(f); } catch (e) { throw new Error(f.name + local(': 그림을 읽지 못했습니다.', ' — Cannot read image.')); }
      var tries = [[2560, 0.85], [1920, 0.8], [1280, 0.7]];
      var blob = null;
      for (var i = 0; i < tries.length && !(blob && blob.size <= CFG.shotMax); i++) {
        var scale = Math.min(1, tries[i][0] / bmp.width);
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(bmp.width * scale));
        c.height = Math.max(1, Math.round(bmp.height * scale));
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        blob = await new Promise(function (res) { c.toBlob(res, 'image/jpeg', tries[i][1]); });
      }
      if (!blob || blob.size > CFG.shotMax) throw new Error(f.name + local(': 그림이 너무 큽니다.', ' — Image too large.'));
      bytes = new Uint8Array(await blob.arrayBuffer());
      type = 'jpg';
      shrunk = true;
    }
    if (S.shot && S.shot.url) URL.revokeObjectURL(S.shot.url);
    var mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[type];
    if (S.topic === 'idea') q('[data-more]').open = true; // 그림 칸이 접힌 안쪽에 있다
    S.shot = { type: type, name: f.name || local('붙여 넣은 그림', 'Pasted image'), data: bytes, bytes: bytes.length, shrunk: shrunk, url: URL.createObjectURL(new Blob([bytes], { type: mime })) };
  }

  // ---------- 그리기 ----------

  function fileRow(key, name, sub, thumb) {
    return '<div class="rp-file"><span class="rp-ic" aria-hidden="true">' + (thumb ? '<img src="' + esc(thumb) + '" alt="">' : '✓') + '</span>' +
      '<div class="rp-fn"><b>' + esc(name) + '</b><span>' + esc(sub) + '</span></div>' +
      '<button type="button" class="rp-take" data-take="' + key + local('">빼기</button></div>', '">Remove</button></div>');
  }
  function maskNote(n) { return n == null ? '' : n > 0 ? local(' · PC 사용자 이름 ', ' · Usernames masked ·  ') + n + local('곳을 가렸습니다', ' times') : local(' · 가릴 이름이 없었습니다', ' · No usernames found'); }

  function paintFiles() {
    var m = modOf(S.mod);
    // 로그
    var has = !!(S.log || S.diag);
    if (has) S.noFile = false; // 까닭을 고르다가 파일을 넣으면 그 파일로 보낸다
    q('[data-log-empty]').hidden = !!S.log || S.noFile;
    q('[data-nofile-open]').hidden = has || S.noFile;
    q('[data-whybox]').hidden = !S.noFile;
    var full = q('[data-log-full]');
    full.hidden = !S.log;
    q('[data-log-side]').hidden = has || S.noFile;
    q('[data-log-need]').hidden = !!S.diag && !S.log; // 진단 파일이 있으면 비어 있는 로그 칸은 안 채워도 된다
    if (S.log) {
      var L = S.log, info = L.info, mine = m && Core.findMod(info.plugins, S.mod);
      var others = info.plugins.filter(function (p) { return p !== mine; });
      var html = fileRow('log', L.name, kb(L.bytes) + maskNote(L.masked) + (L.cut ? local(' · 커서 가운데를 줄였습니다', ' · Middle section trimmed') : ''));
      if (info.isBepInExLog) {
        html += local('<div class="rp-read"><h4>로그에서 읽은 것</h4><dl>', '<div class="rp-read"><h4>Log summary</h4><dl>') +
          local('<dt>모드 버전</dt><dd>', '<dt>Mod version</dt><dd>') + (mine ? esc(m.name + ' ' + mine.version) : m ? local('이 로그에는 없습니다', 'Missing from log') : local('모드를 고르면 나옵니다', 'Choose a mod')) + '</dd>' +
          '<dt>BepInEx</dt><dd>' + esc([info.bepinex || local('모름', 'Unknown'), english ? { '윈도우': 'Windows', '맥': 'Mac', '리눅스': 'Linux' }[info.platform] || info.platform : info.platform].filter(Boolean).join(' · ')) + '</dd>' +
          local('<dt>같이 쓰는 모드</dt><dd>', '<dt>Other mods</dt><dd>') + (others.length ? others.length + local('개 (', ' (') + esc(others.slice(0, 2).map(function (p) { return p.name + ' ' + p.version; }).join(', ')) + (others.length > 2 ? ' …' : '') + ')' : local('없음', 'None')) + '</dd>' +
          '</dl></div>';
        if (m && !mine) html += local('<p class="rp-note">이 로그에는 ', '<p class="rp-note">No startup entry for ') + esc(m.name) + local('이(가) 켜진 기록이 없습니다. 다른 게임 폴더의 로그이거나 모드가 설치되지 않았을 수 있습니다. 그래도 보낼 수 있습니다.</p>', '. Check the game folder and mod installation. You can still send this report.</p>');
      } else {
        html += local('<p class="rp-note">BepInEx 로그가 아닌 것 같습니다. <b>BepInEx</b> 폴더의 LogOutput.log가 맞는지 확인해 주세요. 그래도 보낼 수 있습니다.</p>', '<p class="rp-note">This may not be a BepInEx log. <b>BepInEx</b> should contain LogOutput.log. You can still submit.</p>');
      }
      full.innerHTML = html;
    } else full.innerHTML = '';
    // 진단 파일
    var d = q('[data-diag-full]');
    d.hidden = !S.diag;
    d.innerHTML = S.diag ? fileRow('diag', S.diag.name, local('진단 파일 · ', 'Diagnostics · ') + kb(S.diag.bytes) + maskNote(S.diag.masked)) : '';
    var hint = q('[data-diag-hint]');
    hint.hidden = !DIAG[S.mod] || !!S.diag || S.noFile;
    q('[data-diag-text]').textContent = DIAG[S.mod] ? DIAG[S.mod][S.log ? 1 : 0] : '';
    // 스크린샷
    q('[data-shot-empty]').hidden = !!S.shot;
    var sf = q('[data-shot-full]');
    sf.hidden = !S.shot;
    sf.innerHTML = S.shot ? fileRow('shot', S.shot.name, kb(S.shot.bytes) + (S.shot.shrunk ? local(' · 크기를 줄였습니다', ' · Resized') : ''), S.shot.url) : '';
  }

  // 탭에 맞는 칸만 보인다. 적던 글, 그림, 이메일은 두 탭이 같이 쓴다(잘못 눌러도 다시 안 적게).
  function paintTopic() {
    var idea = S.topic === 'idea';
    [].forEach.call(dlg.querySelectorAll('[data-for]'), function (el) { el.hidden = el.dataset.for !== S.topic; });
    dlg.classList.toggle('rp-ask', !S.topic); // 아직 안 골랐으면 질문만 보인다
    paintKindBox();
    [].forEach.call(dlg.querySelectorAll('[data-topic]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.topic === S.topic)); });
    q('[data-text-name]').textContent = idea ? local('쓰면서 아쉬웠던 것 하나만 알려 주세요', 'What could be better?') : local('생긴 일', 'What happened?');
    q('#rpText').placeholder = idea ? local('예: 이 기능은 왜 없지? 여기서 한 번 더 눌러야 해서 귀찮다. 버그가 아니어도 되고 한 줄이면 됩니다.', 'Share a missing feature or an extra click you wish you could skip.')
      : local('무엇을 하다가 어떻게 됐는지 적어 주세요. 팀과 선수 이름이 있으면 찾기 쉽습니다.', 'Describe what you did and what happened. Team and player names can help.');
    q('[data-more-name]').innerHTML = idea ? local('<b>더 남기기</b>스크린샷 · 답장 받을 이메일', '<b>Add details</b>Screenshot · Reply email') : local('<b>더 알려 주기</b>게임 판 · FM27 버전 · 답장 받을 이메일', '<b>More details</b>Edition · FM27 version · Reply email');
    // 스크린샷 칸: 버그 제보에서는 밖에, 아쉬운 점에서는 '더 남기기' 안에
    var shot = q('[data-shot-field]'), inner = q('.rp-more-in'), more = q('[data-more]');
    if (idea) inner.insertBefore(shot, inner.firstChild); else more.parentNode.insertBefore(shot, more);
    if (idea && S.shot) more.open = true;
    paintFoot();
  }
  function paintKindBox() { q('[data-kindbox]').hidden = S.topic === 'idea' || !S.mod; } // 문제 종류는 모드마다 달라서 모드를 고른 뒤에 보인다
  function paintFoot() {
    var m = modOf(S.mod);
    q('[data-foot]').innerHTML = S.topic !== 'bug' ? local('로그인 없이 보내고, 만든 사람만 봅니다.', 'No sign-in. Only the developer sees your submission.')
      : local("'꼭' ", "Complete ") + (S.choose ? local('네', 'four') : local('세', 'three')) + local(' 칸을 채우면 보낼 수 있습니다.<br>로그인 없이 보내고, 만든 사람만 봅니다. ', '  required fields before sending.<br>No sign-in. Only the developer sees your submission. ') +
        (m ? '<a href="https://github.com/' + esc(window.OWNER) + '/' + esc(m.repo) + local('/issues/new/choose" target="_blank" rel="noopener">GitHub에 쓰기</a>', '/issues/new/choose" target="_blank" rel="noopener">Post on GitHub</a>') : '');
  }

  function paintMod() {
    var m = modOf(S.mod);
    q('[data-mod]').textContent = m ? m.name : local('의견 · 오류 남기기', 'Feedback & bug reports');
    q('[data-pick]').value = S.mod;
    q('[data-choose]').hidden = !S.choose;
    q('[data-pickbox]').hidden = S.choose; // 고르는 칸이 창 안에 있으면 위의 local('모드 바꾸기', 'Change mod')는 겹친다
    [].forEach.call(dlg.querySelectorAll('input[name="rpMod"]'), function (r) { r.checked = r.value === S.mod; });
    paintKindBox();
    q('[data-kinds]').innerHTML = (KINDS[S.mod] || ['기타']).map(function (k) {
      return '<label class="rp-chip"><input type="radio" name="rpKind" value="' + esc(k) + '"' + (k === S.kind ? ' checked' : '') + '><span>' + esc(label(k)) + '</span></label>';
    }).join('');
    paintFoot();
  }

  function setMod(id) {
    if (!modOf(id)) return;
    S.mod = id;
    S.kind = '';
    S.version = ''; // 버전은 모드가 넘겨준 그 모드의 것이다
    paintMod(); paintFiles(); paintSend();
  }

  // 파일 없이 보낼 때 글 끝에 붙는 줄
  function noFileLine() { return S.log || S.diag ? '' : '\n\n[로그 없음: ' + S.why + ']'; }

  function missing() {
    var idea = S.topic === 'idea';
    if (!S.mod) return { el: q('input[name="rpMod"]'), msg: local('어떤 모드인지 골라 주세요.', 'Choose a mod.') };
    if (!idea && S.reading) return { el: q('[data-send]'), msg: local('파일을 읽는 중입니다. 잠시 뒤에 다시 눌러 주세요.', 'Still reading the file. Try again in a moment.') };
    if (!idea && !S.log && !S.diag) {
      if (!S.noFile) return { el: q('[data-zone="log"]'), msg: local("로그 파일을 넣어 주세요. 없으면 '파일을 넣을 수 없어요'를 눌러 주세요.", "Attach the log file. If you can't, choose \"I can't attach a file\".") };
      if (!S.why) return { el: q('input[name="rpWhy"]'), msg: local('파일을 넣을 수 없는 까닭을 골라 주세요.', "Choose why you can't attach a file.") };
    }
    if (!idea && !S.kind) return { el: q('input[name="rpKind"]'), msg: local('어떤 문제인지 골라 주세요.', 'Choose a problem.') };
    var text = q('#rpText');
    if (text.value.trim().length < 5) return { el: text, msg: idea ? local('아쉬웠던 것을 조금만 더 적어 주세요.', 'Enter at least five characters.') : local('생긴 일을 적어 주세요.', 'Describe what happened in at least five characters.') };
    if (!idea && text.value.length + noFileLine().length > CFG.textMax) return { el: text, msg: local('글이 조금 깁니다. ', 'Your message is slightly too long. Remove ') + (text.value.length + noFileLine().length - CFG.textMax) + local('자만 줄여 주세요.', ' characters.') };
    var email = q('#rpEmail');
    if (email.value.trim() && !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(email.value.trim())) return { el: email, msg: local('이메일 주소를 다시 확인해 주세요.', 'Check your email address.'), open: true };
    return null;
  }
  function paintSend() {
    var b = q('[data-send]');
    b.classList.toggle('rp-off', !!missing() && !S.sending);
    b.disabled = S.sending;
    if (!S.sending) b.textContent = local('보내기', 'Send');
  }
  function showErr(msg) { var e = q('[data-err]'); e.textContent = msg || ''; e.hidden = !msg; }
  function step(msg) { q('[data-send]').textContent = msg; }

  // ---------- 보내기 ----------

  function fail(message, code, stop) { var e = new Error(message); e.code = code; e.stop = stop; return e; }

  async function post(path, body, headers) {
    var r;
    try { r = await fetch(CFG.url + path, { method: 'POST', headers: headers, body: body }); }
    catch (e) { throw fail(local('접수 서버에 닿지 못했습니다. 인터넷 연결을 확인하고 다시 보내 주세요.', 'Cannot reach the server. Check your connection and try again.'), 'network', true); }
    var j = null;
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j || j.ok !== true) throw fail((j && j.message && (!english || !/[가-힣]/.test(j.message)) && j.message) || local('보내지 못했습니다. 잠시 뒤에 다시 보내 주세요.', 'Could not send. Please try again shortly.'), j && j.error, r.status === 429 || r.status === 403 || r.status === 503);
    return j;
  }

  // 파일 하나 올리기. 실패해도 글은 보내야 하므로 멈출 까닭(인터넷 끊김, 횟수 제한)이 아니면 넘어간다.
  async function upload(path, b64, ticket, meta) {
    try { await post(path, b64, { 'Content-Type': 'text/plain', 'X-Ticket': ticket }); meta.ok = true; }
    catch (e) { if (e.stop) throw e; meta.ok = false; }
    return meta;
  }

  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  // 자동 등록 방지(Turnstile). 사이트 열쇠를 넣었을 때만 돈다.
  async function checkToken() {
    if (!CFG.sitekey) return '';
    if (!window.turnstile) await loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit');
    return new Promise(function (res, rej) {
      var box = q('[data-ts]');
      box.innerHTML = '';
      window.turnstile.render(box, { sitekey: CFG.sitekey, callback: res, 'error-callback': function () { rej(fail(local('자동 등록 방지 확인에 실패했습니다. 다시 눌러 주세요.', 'Verification failed. Please try again.'), 'check', true)); } });
    });
  }

  async function submit(e) {
    e.preventDefault();
    if (S.sending) return;
    var miss = missing();
    if (miss) {
      showErr(miss.msg);
      if (miss.open) q('[data-more]').open = true;
      if (miss.el.classList.contains('rp-in') || miss.el.classList.contains('rp-ta')) miss.el.classList.add('rp-bad');
      miss.el.focus();
      miss.el.scrollIntoView({ block: 'center' });
      return;
    }
    showErr('');
    var idea = S.topic === 'idea';
    var text = q('#rpText').value + (idea ? '' : noFileLine()); // 검사한 그대로 보낸다(보내는 사이 고쳐도 안 바뀜)
    S.sending = true; paintSend(); step(local('보내는 중…', 'Sending…'));
    try {
      var token = await checkToken();
      var st = await post('/start', JSON.stringify({ hp: q('[data-hp]').value, token: token }), { 'Content-Type': 'application/json' });
      var files = {};
      if (st.ticket) {
        if (S.log && !idea) { step(local('로그 올리는 중…', 'Uploading log…')); files.log = await upload('/file/log', Core.textToBase64(S.log.text), st.ticket, { bytes: S.log.bytes, masked: S.log.masked }); }
        if (S.diag && !idea) {
          step(local('진단 파일 올리는 중…', 'Uploading diagnostics…'));
          files.diag = await upload('/file/diag?type=' + S.diag.type, S.diag.type === 'zip' ? Core.bytesToBase64(S.diag.data) : Core.textToBase64(S.diag.text), st.ticket,
            { type: S.diag.type, bytes: S.diag.bytes, masked: S.diag.masked });
        }
        if (S.shot) { step(local('스크린샷 올리는 중…', 'Uploading screenshot…')); files.shot = await upload('/file/shot?type=' + S.shot.type, Core.bytesToBase64(S.shot.data), st.ticket, { type: S.shot.type, bytes: S.shot.bytes }); }
      }
      step(idea ? local('보내는 중…', 'Sending…') : local('제보 보내는 중…', 'Sending report…'));
      var ed = q('input[name="rpEdition"]:checked');
      var email = q('#rpEmail').value.trim();
      var out = st.ticket ? await post('/send', JSON.stringify({
        topic: S.topic, mod: S.mod, kind: idea ? S.idea : S.kind, text: text,
        edition: ed && !idea ? ed.value : '', fmVersion: idea ? '' : q('#rpFm').value.trim(), email: email,
        summary: S.log && !idea ? Core.summarize(S.log.info, S.mod) : S.version ? { modVersion: S.version } : null,
        files: files
      }), { 'Content-Type': 'application/json', 'X-Ticket': st.ticket }) : { number: null };
      var lost = Object.keys(files).filter(function (k) { return !files[k].ok; }).map(function (k) { return { log: local('로그', 'Log'), diag: local('진단 파일', 'Diagnostics'), shot: local('스크린샷', 'Screenshot') }[k]; });
      done(out.number, lost, !!email);
    } catch (err) {
      showErr(err && err.message ? err.message : local('보내지 못했습니다. 잠시 뒤에 다시 보내 주세요.', 'Could not send. Please try again shortly.'));
    } finally {
      S.sending = false; paintSend();
    }
  }

  function done(number, lost, hasEmail) {
    var idea = S.topic === 'idea';
    q('[data-done-name]').textContent = idea ? local('잘 받았습니다. 고맙습니다', 'Thanks for your feedback') : local('제보가 접수됐습니다', 'Report received');
    q('[data-done]').innerHTML =
      (number != null ? local('<p>접수 번호 <code>', '<p>Reference  <code>') + esc(number) + '</code></p>' : '') +
      (lost.length ? local('<p>글은 접수됐지만 ', '<p>Your message arrived. Upload failed for  ') + esc(lost.join(', ')) + local(' 파일은 올리지 못했습니다.</p>', ' .</p>') : '') +
      '<p>' + (idea ? local('반영하면', 'If implemented,') : local('고치면', 'If fixed,')) + local(" 다음 판의 '바뀐 점'에 적습니다.", "  see the next release under  'Changes'.") + (hasEmail ? local('<br>남기신 이메일로 답장을 드릴 수 있습니다.', '<br>We may reply by email.') : '') + '</p>';
    q('[data-view="form"]').hidden = true;
    q('[data-view="done"]').hidden = false;
    q('[data-pickbox]').hidden = true;
    q('#rpTitle').textContent = local('보냈습니다', 'Sent');
    if (S.shot && S.shot.url) URL.revokeObjectURL(S.shot.url);
    S = fresh(S.mod);
    S.sent = true;
    q('[data-view="done"] [data-close]').focus();
  }

  function open(modId, opt) {
    opt = opt || {};
    if (!dlg) build();
    var choose = !modOf(modId);
    // 맨 위 버튼으로 다시 열면 그때 고른 모드는 남기고, 다른 모드 창에서 넘어온 것이면 새로 고르게 한다(엉뚱한 모드로 보내지 않게).
    var id = !choose ? modId : S && S.choose && !S.sent ? S.mod : '';
    if (!S || S.sent) {
      // 처음이거나 방금 보낸 뒤: 빈 창으로
      S = fresh(id);
      q('#rpText').value = ''; q('#rpFm').value = ''; q('#rpEmail').value = ''; q('[data-hp]').value = '';
      [].forEach.call(dlg.querySelectorAll('input[name="rpEdition"],input[name="rpIdea"],input[name="rpWhy"]'), function (r) { r.checked = false; });
      q('[data-more]').open = false;
      q('[data-howbox]').hidden = true;
      q('#rpTitle').innerHTML = '<em data-mod></em>';
      q('[data-view="form"]').hidden = false;
      q('[data-view="done"]').hidden = true;
      showErr('');
    } else if (S.mod !== id) {
      S.mod = id; S.kind = ''; S.version = '';
    }
    showErr(''); // 닫기 전에 뜬 안내가 다른 탭에 남지 않게
    [].forEach.call(dlg.querySelectorAll('.rp-bad'), function (x) { x.classList.remove('rp-bad'); });
    S.choose = choose;
    S.topic = opt.topic === 'ask' ? '' : opt.topic === 'idea' ? 'idea' : 'bug';
    if (opt.version) S.version = String(opt.version);
    paintTopic(); paintMod(); paintFiles(); paintSend();
    if (!dlg.open) {
      dlg.showModal();
      q('#rpTitle').focus(); // 처음부터 '모드 바꾸기'에 테두리가 생기지 않게 제목에 둔다
    }
    q('.rp-bd').scrollTop = 0;
  }

  window.MottaReport = { open: open };
})();
