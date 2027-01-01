// 모드 자료. 내용은 각 저장소 README와 릴리스 노트 원문에서 가져왔다(2026-12-05).
// shots: 게임에서 직접 찍은 화면. 큰 제목이 든 색 바탕 소개 표지는 쓰지 않는다(2026-12-27, 파일은 img/에 남김). img/<이름>.webp(1600), <이름>-800.webp, <이름>-400.webp 세 크기가 있어야 한다.
// 카드 그림은 img/card-<id>.webp(800)와 card-<id>-400.webp: 목록과 추천 영역에서 사용.
// tag: 카드에 쓰는 짧은 한 줄. also: 그 모드를 보는 사람에게 같이 권하는 모드 둘과 까닭(2026-12-09, 3초 테스트).
// 버전·날짜·파일·바뀐 점·받은 횟수는 GitHub에서 그때그때 읽는다.
window.OWNER = "wakoop";

// compat: ok = 확인됨, wait = 설치는 되지만 작동 확인 전, no = 안 됨
window.MODS = [
  {
    id: "playtime", repo: "fm27-playtime-chat-kr", asset: /PlaytimeChat.*\.zip$/i,
    img: "playtime-1", imgAlt: "선수단 단톡방: 선수들이 떠드는 대화",
    shots: [
      { f: "playtime-1", alt: "선수단 단톡방: 선수들이 떠드는 대화" },
      { f: "playtime-2", alt: "설정: 점검 주기와 로테이션 도우미" },
      { f: "playtime-3", alt: "메시지함 점검 카드: 먼저 챙길 선수" },
      { f: "playtime-4", alt: "벌칙 내기: 선수가 감독에게 건 내기와 답 고르기" },
      { f: "playtime-5", alt: "해 준 말 기억: 골 넣은 선수가 다시 꺼낸 감독의 말" },
      { f: "playtime-6", alt: "우리 팀 전통: 맨 뒷자리 주인이 다음 시즌에도 이어짐" }
    ],
    name: "출전시간 알림 & 단톡방",
    tag: "출전 약속, 이번 경기엔 누굴 뛰게 해야 할까?", searchAlias: "약속한 만큼 못 뛴 선수를 알려줘요",
    also: [{ id: "complaint", why: "쉬게 한 선수의 출전 불만을 줄여 줍니다" }, { id: "loan", why: "임대 보낸 선수가 약속만큼 뛰는지 봅니다" }],
    line: "약속한 출전시간을 지키고 있는지 경기마다 챙겨 줍니다.",
    points: [
      "출전시간을 약속받은 선수가 덜 뛰면 게임 메시지함으로 알려 줍니다.",
      "로테이션 도우미가 몸 상태를 보고 쉬게 할 선수와 선발로 쓸 선수를 권합니다.",
      "선수단 단톡방에서 선수들이 떠들고, 불만이 생긴 선수는 따로 DM을 보냅니다."
    ],
    opens: "Ctrl + Shift + F4", needs: "BepInEx be.793 이상",
    compat: { steam: "ok", gamepass: "ok", mac: "no", lang: "상관없음" }
  },
  {
    id: "chore", repo: "fm27-chore-butler-kr", asset: /ChoreButler.*\.zip$/i,
    img: "chore-training", imgAlt: "훈련 기초 자동화 개인 훈련 화면",
    shots: [
      { f: "chore-training", alt: "개인 훈련: 자동 관리를 켜면 날마다 전술 자리대로 훈련을 맞춤" },
      { f: "chore-board", alt: "전술판: 자리마다 누가 어떤 역할을 훈련하는지 보고 바꿈" },
      { f: "chore-changed", alt: "선수 상세: 게임에서 훈련이 바뀌면 덮지 않고 먼저 물어봄" },
      { f: "chore-rules", alt: "육성 규칙: 새 선수, 임대 복귀, 전술 변경 때 알아서 맞출지 정함" },
      { f: "chore-setup", alt: "처음 켜기: 켜면 누구의 훈련이 바뀌는지 먼저 보여 줌" },
      { f: "chore-mentoring", alt: "멘토링: 유망주와 베테랑으로 그룹을 만듦 (이전 판 화면)" },
      { f: "chore-scout", alt: "스카우트: 기준보다 낮은 추천을 폐기하고, 기준이 바뀌면 멈추고 확인받음" },
      { f: "chore-progress", alt: "진행: 오래 걸리는 훈련이 얼마나 됐는지 봄" },
      { f: "chore-intensity", alt: "강도: 부상에서 돌아온 선수의 훈련 강도를 낮춤 (이전 판 화면)" }
    ],
    name: "훈련 기초 자동화",
    tag: "전술에 맞춰 개인 훈련과 멘토링을 한 번에", searchAlias: "전술별 역할과 멘토링 조를 정해요",
    also: [{ id: "advice", why: "받은 편지함의 스탭 조언을 치워 줍니다" }, { id: "playtime", why: "출전 약속과 로테이션을 챙겨 줍니다" }],
    line: "매번 손으로 누르던 반복 작업 세 가지를 대신 합니다.",
    points: [
      "개인 훈련: 주 전술의 자리에 맞춰 역할과 추가 집중을 정합니다.",
      "멘토링: 같은 포지션끼리 유망주 둘과 베테랑 하나로 그룹을 만듭니다.",
      "스카우트: 고른 등급보다 낮은 추천은 날마다 폐기합니다."
    ],
    opens: "오른쪽 아래 T 버튼, Ctrl + Shift + F8", needs: "BepInEx be.788 이상, 게임 언어 한국어",
    compat: { steam: "ok", gamepass: "ok", mac: "ok", lang: "한국어만" }
  },
  {
    id: "transfer", repo: "FM27TransferAlert", asset: /TransferAlert.*\.zip$/i,
    img: "transfer-today", imgAlt: "오늘 볼 선수: 마감까지 남은 날과 먼저 볼 선수 다섯 명",
    shots: [
      { f: "transfer-today", alt: "오늘 볼 선수: 마감까지 남은 날과 먼저 볼 선수 다섯 명" },
      { f: "transfer-list", alt: "전체 목록: 몸값이 떨어진 선수와 명단에 오른 선수" },
      { f: "transfer-alerts", alt: "알림 카드: 오늘 볼 선수와 찜한 선수 소식" }
    ],
    name: "이적시장 마감 알림",
    tag: "마감 직전 몸값이 뚝 떨어진 선수 찾기", searchAlias: "몸값이 급락한 선수를 찾아요",
    also: [{ id: "loan", why: "임대 보낼 팀에서 주전일지 미리 봅니다" }, { id: "chore", why: "새로 온 선수의 훈련 역할을 정해 줍니다" }],
    line: "마감 직전에 놓치기 쉬운 선수를 오른쪽 아래 알림으로 알려 줍니다.",
    points: [
      "5대 리그에서 이적·임대 명단에 오른 선수와, 마감 전보다 몸값이 갑자기 떨어진 선수를 찾습니다.",
      "선수 카드에서 바로 게임의 선수 화면을 엽니다."
    ],
    opens: "F8", needs: "BepInEx be.793에서 확인",
    compat: { steam: "ok", gamepass: "ok", mac: "no", lang: "상관없음" }
  },
  {
    id: "hotline", repo: "fm27-hotline-kr", asset: /Hotline.*\.zip$/i,
    img: "hotline-1", imgAlt: "요구: 진행 중인 요구, 지금 할 일과 결과, 협상권 쓰기",
    shots: [
      { f: "hotline-1", alt: "요구: 진행 중인 요구, 지금 할 일과 결과, 협상권 쓰기" },
      { f: "hotline-2", alt: "협상권 쓰기: 쓸 곳 다섯과 값" },
      { f: "hotline-3", alt: "구단주 특별 면담: 셋 가운데 하나를 부탁하고 말투를 고름" },
      { f: "hotline-4", alt: "시즌 면담: 한 시즌의 숫자와 기억에 남는 약속" },
      { f: "hotline-5", alt: "관리: 구단주 성격 카드" }
    ],
    name: "구단주 핫라인",
    tag: "구단주 요구를 들어주고 협상권을 챙기세요", searchAlias: "요구를 들어주면 협상권이 생겨요",
    also: [{ id: "recap", why: "구단주와 보낸 시즌을 결산으로 남깁니다" }, { id: "playtime", why: "선수단 분위기까지 챙깁니다" }],
    line: "구단주, 스폰서, 재무 담당이 휴대폰으로 요구를 보냅니다.",
    points: [
      "\"다음 3경기에서 승점 4점\" 같은 요구가 오고, 경기 결과와 출전 시간을 읽어 지켰는지 저절로 판정합니다.",
      "지키면 협상권과 신뢰가 쌓이고, 거듭 어기면 불이익이 옵니다.",
      "FM Bet 모드로 베팅하면 1~2주 뒤 구단주가 토토 소문을 묻습니다. 버튼으로 답하면 다음 소문 때 그 답을 기억합니다. 숫자는 바뀌지 않습니다.",
      "관리 화면 맨 위 스위치로 모드 전체를 끄고 켭니다. 끄면 읽기, 요구, 불이익이 모두 멈춥니다."
    ],
    caution: "이 모드는 실제 게임 값을 바꿀 수 있습니다. 요구를 거듭 어기면 이적 예산 일부를 급료 예산으로 옮기고, 마지막에는 감독을 내보냅니다. 둘 다 설정에서 끌 수 있으니 설치 안내를 먼저 읽어 주세요.",
    opens: "오른쪽 휴대폰 아이콘, Ctrl + Shift + ;", needs: "BepInEx be.791 이상, 게임 언어 한국어",
    compat: { steam: "ok", gamepass: "ok", mac: "no", lang: "한국어만" }
  },
  {
    id: "recap", repo: "fm27-season-recap-kr", asset: /season-recap.*\.zip$/i,
    img: "recap-story-1", imgAlt: "이야기 · 성적: 우승 트로피와 최종 순위표",
    shots: [
      { f: "recap-story-1", alt: "이야기 · 성적: 우승 트로피와 최종 순위표" },
      { f: "recap-story-2", alt: "이야기 · 흐름: 한 시즌 경기를 한눈에" },
      { f: "recap-story-3", alt: "이야기 · 선수: 시즌 MVP와 부문별 주인공" },
      { f: "recap-story-4", alt: "이야기 · 평가: 선수 등급과 우리 팀 시상식" },
      { f: "recap-story-5", alt: "이야기 · 명장면: 기억할 경기와 한 줄 메모" },
      { f: "recap-story-6", alt: "이야기 · 억까: 올해 가장 억울한 경기" },
      { f: "recap-story-7", alt: "이야기 · 다음 시즌: 임대 복귀와 계약 종료" },
      { f: "recap-story-8", alt: "이야기 · 공유: 시즌 포스터 고르기와 4K 저장" },
      { f: "recap-poster-1", alt: "시즌 포스터 · 우승 기념" },
      { f: "recap-poster-2", alt: "시즌 포스터 · 구단 연감" },
      { f: "recap-search", alt: "기록실 · 기록 찾기: 이름으로 경기와 선수 기록 찾기" },
      { f: "recap-records-1", alt: "기록실 · 대회: 공식전 합계와 대회별 성적" },
      { f: "recap-records-3", alt: "기록실 · 이적: 영입 성적표" }
    ],
    name: "시즌 결산",
    tag: "지난 시즌보다 나아졌을까? 명경기부터 구단 기록까지", searchAlias: "명경기와 기록을 지난 시즌과 비교해요",
    also: [{ id: "hotline", why: "시즌 내내 구단주의 요구가 옵니다" }, { id: "playtime", why: "선수단 단톡방으로 시즌 분위기를 봅니다" }],
    line: "한 시즌을 아홉 쪽의 이야기와 열두 장의 기록으로 정리하고, 4K 포스터로 남깁니다.",
    points: [
      "이야기는 성적, 흐름, 선수, 평가, 명장면, 억까, 성장, 다음 시즌, 공유까지 아홉 쪽을 내 구단 색으로 보여 줍니다. 시즌 전 예상과 실제 순위도 비교합니다.",
      "시즌 포스터를 4K 이미지로 저장합니다. 우승 시즌은 세 가지, 우승이 없는 시즌은 두 가지 디자인이 있습니다.",
      "선수를 S부터 D까지 등급으로 나누고, 두 팀이 만든 기회로 올해 가장 억울한 경기를 찾아 줍니다.",
      "기록실에서는 공식전 합계, 상대 전적, 홈 관중, 영입 성적표부터 재정, 수상, 부상까지 자세히 보고, 이름으로 기록을 찾습니다.",
      "표지에 남길 장면을 직접 고르고 한 줄 메모를 씁니다. 지난 결산도 다시 열고, 시즌 성적을 글로 복사합니다.",
      "결산은 시즌 끝에 저절로, 또는 Ctrl + F11로 HTML 파일로 저장합니다."
    ],
    opens: "구단 화면에서 Ctrl + F6", needs: "설치 파일이 BepInEx까지 준비",
    compat: { steam: "ok", gamepass: "ok", mac: "wait", lang: "상관없음" }
  },
  {
    id: "advice", repo: "fm27-staff-advice-mute-kr", asset: /StaffAdviceMute.*\.zip$/i,
    img: "advice-1", imgAlt: "스탭 조언이 빠진 받은 편지함",
    shots: [
      { f: "advice-1", alt: "받은 편지함: 스탭 조언 줄이 빠지고 다른 메시지만 남음" }
    ],
    name: "스탭 조언 끄기",
    tag: "매번 읽음 처리하던 스탭 조언만 쏙", searchAlias: "다른 메일은 남기고 조언만 숨겨요",
    also: [{ id: "chore", why: "훈련·멘토링·스카우트 반복 작업을 대신 합니다" }, { id: "transfer", why: "마감 직전 놓친 선수를 알려 줍니다" }],
    line: "매일 쌓이는 스탭 조언 메시지를 받은 편지함에서 치워 줍니다.",
    points: [
      "영입 조언, 코치 조언, 전술 조언 같은 스탭 조언을 날짜가 넘어갈 때 저절로 읽음 처리합니다.",
      "받은 편지함 목록에서 스탭 조언 줄을 안 보이게 합니다. 다른 메시지는 그대로 둡니다.",
      "따로 누를 것이 없습니다. 메시지를 지우지 않으니 모드를 빼면 다시 보입니다."
    ],
    opens: "누를 것 없음(저절로 돎)", needs: "BepInEx be.788 이상, 게임 언어 한국어",
    compat: { steam: "ok", gamepass: "wait", mac: "wait", lang: "한국어만" }
  },
  {
    id: "loan", repo: "fm27-loan-fit-kr", asset: /LoanFit.*\.zip$/i,
    img: "loan-1", imgAlt: "주전 판정: 시즌 끝까지 남은 경기, 결론과 까닭, 그 자리 순위",
    shots: [
      { f: "loan-1", alt: "주전 판정: 시즌 끝까지 남은 경기, 결론과 까닭, 그 자리 순위" },
      { f: "loan-2", alt: "임대 제의에서 열기: 제의한 구단, 임대 조건, 약속과 판정이 다를 때의 안내" },
      { f: "loan-3", alt: "구단 비교: 판정해 본 구단을 좋은 순서로 보기" },
      { f: "loan-4", alt: "임대 간 선수: 덜 뛰는 선수부터, 결론과 까닭, 약속한 출전과 지금 출전" },
      { f: "loan-5", alt: "사용법: 기능 셋을 쓰는 차례대로 보기" }
    ],
    name: "임대 주전 경쟁",
    tag: "이 팀에 임대 보내면 주전으로 뛸 수 있을까?", searchAlias: "보내기 전에 포지션별 순위를 확인해요",
    also: [{ id: "transfer", why: "마감 직전 몸값이 떨어진 선수를 알려 줍니다" }, { id: "playtime", why: "약속한 출전시간을 챙겨 줍니다" }],
    line: "선수를 임대 보내면 그 팀에서 주전으로 뛸지 미리 보여 줍니다.",
    points: [
      "그 팀 그 자리의 주전·벤치 순위와 함께 주전 유력, 경쟁, 벤치 위험 가운데 하나로 답합니다.",
      "임대 제의를 연 채로 누르면 제의 받은 선수와 임대 조건이 함께 나옵니다.",
      "임대 간 선수가 약속한 만큼 뛰고 있는지 덜 뛰는 선수부터 보여 줍니다."
    ],
    opens: "Ctrl + Shift + L", needs: "BepInEx be.788 이상, 게임 언어 한국어",
    compat: { steam: "ok", gamepass: "wait", mac: "wait", lang: "한국어에서 확인" }
  },
  {
    id: "complaint", repo: "fm27-complaint-tuner-kr", asset: /ComplaintTuner.*\.zip$/i,
    img: "complaint-1", imgAlt: "설정 창: 기능 여섯과 부상 복귀 보호 화면",
    shots: [
      { f: "complaint-1", alt: "설정 창: 기능 여섯과 부상 복귀 보호 화면" },
      { f: "complaint-2", alt: "컵 경기 결장 보호와 재계약 요구 간격 화면: 숫자를 직접 정함" },
      { f: "complaint-3", alt: "모드를 끄고 한 번, 켜고 한 번 돌린 결과" }
    ],
    name: "출전, 재계약 요구 줄이기",
    tag: "컵에선 로테이션, 부상 복귀는 천천히", searchAlias: "컵 경기 결장과 부상 복귀를 감안해요",
    also: [{ id: "playtime", why: "출전 약속을 어기면 먼저 알려 줍니다" }, { id: "loan", why: "임대 보낸 선수의 출전을 비교합니다" }],
    line: "컵 로테이션, 부상 복귀, 훈련 휴식으로 쉬게 한 선수가 출전 시간 불만을 덜 품게 합니다.",
    points: [
      "리그컵·FA컵·커뮤니티 실드에서 못 뛴 선수의 출전 점수 감점을 70% 되돌립니다. 시험 세이브의 컵 3경기에서 깎인 점수 합이 403점에서 131점으로 줄었습니다. 100%로 올리면 깎이지 않습니다.",
      "부상이나 징계에서 돌아온 선수는 한동안, 훈련에서 휴식을 준 선수는 쉬는 동안 벤치여도 보호합니다. 빡빡한 일정에 쉰 선수는 감점을 절반만 남깁니다.",
      "에이전트가 재계약을 다시 요구하러 오는 간격을 늘립니다(효과 확인 중). 컵 보호 정도, 부상·징계 보호 기간, 재계약 간격은 설정 창에서 바꿀 수 있습니다."
    ],
    opens: "Ctrl + Shift + B", needs: "BepInEx be.788 이상, 윈도우판",
    compat: { steam: "ok", gamepass: "wait", mac: "no", lang: "상관없음" }
  },
  {
    id: "dof", editorRequired: true, repo: "fm27-director-of-football-kr", asset: /DirectorOfFootball.*\.zip$/i,
    img: "dof-room", imgAlt: "단장의 방: 홈경기 날 밤, 방 안의 물건을 누르면 그 서류나 설정이 열림",
    shots: [
      { f: "dof-room", alt: "단장의 방: 홈경기 날 밤, 방 안의 물건을 누르면 그 서류나 설정이 열림" },
      { f: "dof-manager", alt: "감독 계약서: 감독의 신뢰도를 보고 면담, 판매 상의, 해임을 고름" },
      { f: "dof-hire", alt: "감독 후보 명단: 새 감독을 고르고 협상을 시작함" },
      { f: "dof-request", alt: "영입 요청서: 감독이 원하는 선수 가운데 한 명을 골라 결재함. 서류는 맡은 구단의 색으로 바뀜" },
      { f: "dof-report", alt: "경기 보고서: 결과와 감독 신뢰도, 선발을 바꾼 까닭을 알려 줌" },
      { f: "dof-plan", alt: "3년 계획: 이사회가 앞으로 어떤 구단을 만들지 묻고 넷 가운데 하나를 고름" },
      { f: "dof-dismiss", alt: "감독 해임 통보서: 도장을 찍으면 감독이 떠남" }
    ],
    name: "단장 모드",
    tag: "이번엔 단장으로. 감독을 뽑고 영입 요청에 사인하세요", searchAlias: "감독을 뽑고 영입 요청을 결재해요 Director of Football",
    also: [{ id: "hotline", why: "구단주의 요구까지 함께 받습니다" }, { id: "recap", why: "단장으로 보낸 시즌을 결산으로 남깁니다" }],
    line: "단장으로서 감독을 선임하고, 영입 요청서와 스카우트 보고서를 검토해 데려올 선수를 정합니다.",
    points: [
      "Ctrl + Shift + D로 단장실을 열어 감독 계약서, 결재할 서류, 구단 방침, 설정을 봅니다.",
      "감독이 원하는 선수를 영입 요청서로 올리고, 스카우트·에이전트·스폰서 서류도 결재합니다.",
      "이사회와 이적 자금을 다투고, 감독이 떠나면 우리 코치가 대행을 맡습니다.",
      "시즌 성적과 내가 데려온 선수가 단장 경력서로 쌓이고, 3년 계획을 내면 해마다 평가받습니다.",
      "경질설·신예 돌풍 같은 기사를 신문 지면으로 읽습니다. 기사는 이 PC에 로그인된 AI가 다시 쓰며, 설정에서 끌 수 있습니다."
    ],
    caution: "게임의 인게임 에디터(유료 DLC)가 꼭 있어야 합니다. 없으면 설치하지 마세요. 감독 선임, 감독 대행, 협상 조건, 이사회 예산이 에디터로 움직이고, 그 세이브에 에디터를 쓴 기록이 남습니다. 언론 보도에 Claude를 쓰고 계정의 '추가 사용'을 켜 두었다면 한도를 넘긴 만큼 요금이 나갈 수 있습니다.",
    opens: "Ctrl + Shift + D", needs: "인게임 에디터(유료 DLC) · BepInEx be.788 이상",
    compat: { steam: "ok", gamepass: "wait", mac: "wait", lang: "한국어에서 확인" }
  },
  {
    id: "pk", repo: "fm27-pk-tuner-kr", asset: /PkTuner.*\.zip$/i,
    img: "pk-1", imgAlt: "PK 조절기 설정 창",
    shots: [
      { f: "pk-1", alt: "설정 창: PK 다섯 종류마다 빈도와 성공률을 정함" }
    ],
    name: "PK 조절기",
    tag: "파넨카부터 강슛까지, 빈도와 성공률 조절", searchAlias: "페널티킥 패널티킥 승부차기 파넨카 칩슛 피케이 PK Tuner",
    also: [{ id: "complaint", why: "선수의 출전 불만도 직접 조절합니다" }, { id: "recap", why: "승부차기까지 간 시즌을 결산으로 남깁니다" }],
    line: "페널티킥과 승부차기에서 킥 종류별로 시도 빈도와 성공률을 정합니다.",
    points: [
      "강하게 차기, 구석으로 차기, 구석으로 낮게 차기, 보통 차기, 칩(파넨카)을 따로 설정합니다. 칩 빈도를 0으로 두면 파넨카를 차지 않습니다.",
      "모든 구단, 우리 팀만, 상대 팀만, 내 경기 두 팀 중에서 적용 대상을 고릅니다.",
      "바꾼 값은 다음 페널티킥부터 적용됩니다. ‘모두 게임대로’를 누르면 게임 기본값으로 돌아갑니다."
    ],
    caution: "기본 단축키(Ctrl + P)를 쓰면 FM 환경 설정은 게임 메뉴에서 열어야 합니다. PK 조절기 설정 창에서 단축키를 바꿀 수 있습니다.",
    opens: "Ctrl + P", needs: "BepInEx be.788 이상, 윈도우판",
    compat: { steam: "ok", gamepass: "wait", mac: "no", lang: "상관없음" }
  },
  {
    id: "truth", repo: "fm27-truth-room-kr", asset: /TruthRoom.*\.zip$/i,
    img: "truth-1", imgAlt: "진실의 방 설정 화면",
    shots: [
      { f: "truth-5", alt: "선수 선택: 이름 아래에 평소보다 얼마나 못했는지 보여 줌" },
      { f: "truth-9", alt: "면담: 지난 면담을 첫마디로 꺼내는 선수. 한마디만 하고 끝내도 됨" },
      { f: "truth-10", alt: "빠따로 두 번 맞은 뒤: 깨진 헬멧에 붕대를 감은 선수에게 마지막 한마디를 고름" },
      { f: "truth-7", alt: "각서: 면담 뒤 선수가 다음 경기 약속을 적고 서명함" },
      { f: "truth-8", alt: "면담 결과: 심한 반발로 사기가 18에서 8로 떨어지고 각서도 쓰지 않음" },
      { f: "truth-1", alt: "설정 화면: 모드 켜기·끄기, 단축키, 반발 세기, 업데이트 알림" }
    ],
    name: "진실의 방",
    tag: "경기 후 일대일 면담, 각성할까 반발할까", searchAlias: "선수 면담 일대일 빠따 헬멧 방망이 사기 동기 AI 대화 Truth Room",
    also: [{ id: "playtime", why: "선수단 분위기를 단톡방으로 봅니다" }, { id: "complaint", why: "선수의 출전 불만도 직접 조절합니다" }],
    line: "경기 뒤 선수 한 명을 방으로 불러 직접 한마디 합니다. 결과는 각성, 그대로, 위축, 반발 가운데 하나입니다.",
    points: [
      "경기 후 Ctrl + B를 누르고 출전 선수 한 명을 골라 [선수 부르기]를 누르세요. 방 안의 [설정]에서 단축키를 바꿀 수 있습니다.",
      "한 경기당 한 명과 면담하며 말과 행동을 합쳐 최대 세 번까지 선택합니다. 한마디만 하고 끝내도 됩니다. 선수의 성격과 평점, 감독의 말투에 따라 결과가 달라집니다.",
      "면담이 끝나면 다음 경기 약속을 적은 각서를 받을 수 있습니다. 지켰는지 경기 뒤에 한 번 알려 주고, 어긴 선수를 다시 부르면 각서를 들이밀 수 있습니다.",
      "AI 계정(ChatGPT, Claude, Gemini)을 연결하면 선수의 답을 AI가 씁니다. 연결하지 않아도 준비된 대사로 면담할 수 있습니다."
    ],
    caution: "면담 결과(사기·동기·불만)는 게임을 저장하면 세이브에 남습니다. [빠따로 때리기]에는 감독이 선수의 헬멧을 때리는 블랙코미디 장면이 나옵니다. AI 대화는 내 구독 계정의 사용량을 씁니다.",
    opens: "Ctrl + B", needs: "BepInEx be.788 이상, 윈도우판",
    compat: { steam: "ok", gamepass: "wait", mac: "no", lang: "한국어에서 확인" }
  },
  {
    id: "tabs", repo: "fm27-work-tabs-kr", asset: /WorkTabs.*\.zip$/i,
    img: "tabs-1", imgAlt: "게임 화면 위의 탭 줄",
    shots: [
      { f: "tabs-1", alt: "선수단, 선수, 전술을 탭으로 열어 둔 화면" },
      { f: "tabs-sets", alt: "탭 묶음 창: 함께 보는 탭을 저장해 두고 한 번에 엶" },
      { f: "tabs-settings", alt: "게임 안 설정 창: 단축키와 기능을 바꿈" }
    ],
    guideImg: { src: "img/tabs-install.webp", w: 1920, h: 2401 },
    name: "작업 탭",
    tag: "선수도 전술도 인터넷 창처럼 탭으로", searchAlias: "탭 새 탭 브라우저 창 화면 전환 단축키 Ctrl+Tab Work Tabs",
    also: [{ id: "transfer", why: "영입 후보를 찾아 탭으로 열어 비교합니다" }, { id: "advice", why: "받은 편지함도 덜 어수선해집니다" }],
    line: "게임 화면 위에 탭 줄을 넣습니다. 보던 선수, 전술, 훈련 화면을 남겨 두고 오갈 수 있습니다.",
    points: [
      "선수나 구단 이름, 메뉴를 마우스 휠로 누르거나 Ctrl을 누른 채 클릭하면 새 탭으로 열립니다. 지금 보는 화면은 Alt + P로 새 탭에 엽니다.",
      "단축키는 웹 브라우저와 같습니다. Ctrl + Tab으로 넘기고 Ctrl + W로 닫고 Ctrl + Shift + T로 다시 엽니다.",
      "자주 보는 화면은 탭을 오른쪽 클릭해서 고정합니다. 다른 메뉴를 눌러도 그대로 남습니다.",
      "게임을 껐다 켜도 그 세이브의 탭이 돌아옵니다. 탭 줄은 Ctrl + Shift + Y로 끄고 켭니다."
    ],
    caution: "베타입니다. 탭은 열두 개까지이고, 경기 중에는 탭 줄이 숨습니다. 게임 기본 스킨, 그록, 네로에서 확인했습니다. 사진 속 스킨과 선수 얼굴은 들어 있지 않습니다.",
    opens: "Ctrl + Shift + Y", needs: "BepInEx be.788 이상",
    compat: { steam: "ok", gamepass: "wait", mac: "wait", lang: "한국어에서 확인" }
  },
  {
    id: "cardtuner", repo: "fm27-card-tuner-kr", asset: /CardTuner.*\.zip$/i,
    img: "cardtuner-scope", imgAlt: "카드 조절기 설정 창",
    shots: [
      { f: "cardtuner-scope", alt: "설정 창: 적용할 팀을 내 리그 전체로 고르고 세 항목을 199로 올린 모습" },
      { f: "cardtuner-zero", alt: "다른 리그까지 고르고 0으로 둔 모습: 카드가 점선으로 바뀜" },
      { f: "cardtuner-match", alt: "내 리그 전체를 199로 두었을 때 다른 팀끼리 한 경기: 경고 7장, 퇴장 4명" }
    ],
    name: "카드 조절기",
    tag: "옐로와 레드를 덜 받거나 더 받게", searchAlias: "카드 옐로카드 레드카드 경고 퇴장 누적 심판 판정 반칙 파울 Card Tuner",
    also: [{ id: "pk", why: "페널티킥의 빈도와 성공률도 정합니다" }, { id: "truth", why: "퇴장당한 선수를 경기 뒤에 불러 이야기합니다" }],
    line: "내가 맡은 팀이 받는 카드를 조절합니다. 첫 옐로, 바로 퇴장, 두 번째 옐로를 0부터 200까지 따로 정합니다.",
    points: [
      "100이 게임 기본입니다. 0으로 두면 그 카드를 받지 않고, 50이면 절반쯤만 받습니다. 반칙은 그대로 남습니다.",
      "100보다 올리면 말로만 주의받고 넘어갈 반칙에도 카드가 나옵니다. 151부터는 일반 반칙에도 옐로가 나올 수 있습니다.",
      "바로 퇴장을 176 이상으로 올리면 일반 반칙에도 레드가 나올 수 있습니다. 200이면 한 경기에 여러 명이 퇴장하기도 합니다.",
      "카드의 숫자를 눌러 입력하거나 막대를 끌어 바꿉니다. ‘게임대로’를 누르면 100으로 돌아갑니다."
    ],
    caution: "베타입니다. 상대 팀의 카드는 바꾸지 않습니다. 경기 전에 정하고, 다시 보기가 끝날 때까지 같은 값을 두세요. FM 27.2.1에서만 작동하며, 게임이 업데이트되면 새 판이 나올 때까지 꺼질 수 있습니다. 사진 속 선수 얼굴은 들어 있지 않습니다.",
    opens: "Ctrl + Y", needs: "BepInEx be.788 이상, 윈도우판",
    compat: { steam: "ok", gamepass: "wait", mac: "no", lang: "한국어에서 확인" }
  },
  {
    id: "turf", repo: "fm27-turf-tuner-kr", asset: /TurfTuner.*\.zip$/i,
    img: "turf-1", imgAlt: "잔디 설정 창",
    shots: [
      { f: "turf-1", alt: "잔디 설정 창: 바둑판 줄을 45도로 돌리고 너비를 넓힌 모습" },
      { f: "turf-2", alt: "비스듬한 바둑판으로 바꾼 경기장" },
      { f: "turf-3", alt: "처음부터 있는 잔디 '중계 화면'으로 바꾼 경기장" }
    ],
    name: "잔디 조절기",
    tag: "3D 경기장 잔디를 내 마음대로", searchAlias: "Turf Tuner 잔디 설정 잔디밭 구장 경기장 그라운드 피치 무늬 줄무늬 바둑판 색 그래픽 터프 튜너",
    also: [{ id: "cardtuner", why: "경기에서 받는 카드 수도 정합니다" }, { id: "pk", why: "페널티킥의 빈도와 성공률도 정합니다" }],
    line: "3D 경기장의 잔디를 바꿉니다. 경기를 보면서 바꾸면 바로 보입니다.",
    points: [
      "실제 잔디, 중계 화면, 짙은 바둑판, FM26 느낌처럼 처음부터 있는 잔디 8가지 가운데 고릅니다.",
      "창 안의 잔디밭을 직접 만집니다. 줄 손잡이를 끌면 너비가, 돌림판을 돌리면 방향이 바뀝니다.",
      "잎 색과 재질, 얼룩, 닳은 곳, 흰 선, 물과 눈, 입체 풀잎까지 따로 맞춥니다.",
      "마음에 드는 모습은 이름을 붙여 저장합니다. 누르는 동안 게임 원래 잔디와 비교할 수 있습니다."
    ],
    caution: "DeepGreen 같은 다른 잔디 패치와 함께 쓸 수 없습니다. 윈도우 설치 파일이 찾아서 따로 옮겨 둡니다. 창이 열려 있는 동안에는 게임 단축키가 멈춥니다. 비는 가랑비까지만 확인했고, 많은 비와 눈 오는 경기는 아직 확인하지 못했습니다. 사진 속 스킨과 다른 단추는 들어 있지 않습니다.",
    opens: "Ctrl + G", needs: "BepInEx be.788 이상",
    compat: { steam: "ok", gamepass: "wait", mac: "wait", lang: "한국어에서 확인" }
  }
];

window.COMPAT_WORD = { ok: "됨", wait: "확인 전", no: "안 됨" };

// ---- GitHub에서 읽기 (한 번 읽은 것은 10분 동안 다시 씀) ----
async function cached(key, fn) {
  const now = Date.now();
  try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && now - c.t < 600000) return c.d; } catch {}
  const d = await fn();
  try { sessionStorage.setItem(key, JSON.stringify({ t: now, d })); } catch {}
  return d;
}
async function gh(path) {
  const r = await fetch("https://api.github.com" + path, { headers: { Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error("GitHub " + r.status);
  return r.json();
}

// 릴리스 노트에서 "한눈에" 같은 요약 줄을 3개까지 뽑는다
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
    if (/^\(v[\d.]+\)/.test(t)) continue;           // 예전 판 줄은 건너뜀
    const cut = t.indexOf("니다.");                   // 긴 문장은 첫 문장만
    if (cut > 0) t = t.slice(0, cut + 3);
    out.push(t);
  }
  return out;
}

// data.js(몇 시간마다 GitHub Actions가 새로 만듦)에 있으면 그것을 쓰고, 없을 때만 GitHub에 직접 묻는다
const pre = id => window.MOD_DATA && window.MOD_DATA.mods && window.MOD_DATA.mods[id];

window.latest = m => pre(m.id) ? Promise.resolve(pre(m.id)) : cached("rel2:" + m.repo, async () => {
  const j = await gh(`/repos/${OWNER}/${m.repo}/releases/latest`);
  const a = (j.assets || []).find(x => m.asset.test(x.name));
  return { tag: j.tag_name, date: j.published_at, url: a && a.browser_download_url, size: a && a.size, file: a && a.name, notes: highlights(j.body) };
});

window.totalDownloads = m => pre(m.id) ? Promise.resolve(pre(m.id).downloads) : cached("dl2:" + m.repo, async () => {
  const j = await gh(`/repos/${OWNER}/${m.repo}/releases?per_page=100`);
  return j.reduce((s, r) => s + (r.assets || []).filter(a => /\.zip$/i.test(a.name)).reduce((t, a) => t + a.download_count, 0), 0);
});

window.fmt = {
  mb: n => (n / 1048576).toFixed(1) + "MB",
  date: iso => { const d = new Date(iso); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; },
  num: n => n.toLocaleString("ko-KR")
};

// 언어를 번역하기 전에 호환성 기준을 보관한다.
for(const m of MODS)m.languageRule=m.compat.lang==="한국어만"?"ko":m.compat.lang==="한국어에서 확인"?"tested-ko":"any";

// 선택 목록의 ZIP 주소만 요청한다.
window.downloadAll = async (onMsg, selection=MODS) => {
  const urls = [];
  const failed=[];
  for (const m of selection) {
    try {
      const d=await latest(m);
      if(d.url){urls.push(d.url);continue;}
    } catch {}
    failed.push(m.name);
  }
  if (!urls.length) { onMsg(document.documentElement.lang==="en" ? "GitHub could not be reached. Try the individual download links." : "GitHub에 연결되지 않아 받을 수 없습니다. 모드마다 있는 받기 버튼을 눌러 주세요."); return; }
  const english=document.documentElement.lang==="en";
  let note=english?`Requesting ${urls.length} ZIP file(s). Check your browser’s downloads.`:`ZIP ${urls.length}개를 요청했습니다. 브라우저 다운로드 목록을 확인하세요.`;
  if(failed.length)note+=(english?" Missing files · ":" 받지 못한 모드 · ")+failed.join(", ");
  onMsg(note);
  // 숨은 틀(iframe)은 github.com이 막을 수 있어, 받기 링크를 1.2초 간격으로 하나씩 누릅니다.
  // 응답이 첨부 파일이라 페이지는 그대로 있고 파일만 받아집니다.
  urls.forEach((u, i) => setTimeout(() => {
    const a = document.createElement("a");
    a.href = u; a.rel = "noopener"; a.style.display = "none";
    document.body.appendChild(a); a.click(); a.remove();
  }, i * 1200));
};

window.FAQ = [
  { q: "BepInEx를 먼저 설치해야 하나요?",
    a: "BepInEx는 게임에 모드를 불러오는 프로그램입니다. Windows 64비트에서는 모드 ZIP을 풀고 <code>Install_FM27.cmd</code>를 실행하세요. BepInEx가 없으면 설치 파일이 준비합니다. 기존 설치가 오래됐거나 오류가 나면 모드별 설치 안내를 확인하세요. Mac은 아래 맥 안내를 참고하세요." },
  { q: "PC 게임패스(Xbox 앱)판에서도 되나요?",
    a: "모드에 따라 다릅니다. <a href=\"#compat\">호환성 표</a>에서 확인하세요. 지원하는 모드는 게임패스 게임 폴더(보통 <code>C:\\XboxGames\\Football Manager 27\\Content</code>)를 찾아 설치합니다. Xbox 앱에서 게임을 업데이트하거나 [확인 및 복구]를 하면 BepInEx가 지워질 수 있으니, 모드가 안 뜨면 BepInEx와 모드를 다시 넣어 주세요. BepInEx를 넣은 뒤 오류 창이 뜨면 <a href=\"https://github.com/wakoop/fm27-chore-butler-kr#readme\" target=\"_blank\" rel=\"noopener\">훈련 기초 자동화 안내</a>에 고치는 법이 있습니다." },
  { q: "맥에서도 되나요?",
    a: "<b>훈련 기초 자동화</b>는 됩니다. 애플 실리콘 맥(M1 이상)의 Steam판과 Epic판에서 확인했습니다. <b>시즌 결산</b>도 v0.6.19부터 ZIP에 맥 설치 파일(<code>Install_Mac.command</code>)이 들어 있지만, 맥에서 아직 다 확인하지는 못했습니다. <b>임대 주전 경쟁</b>, <b>스탭 조언 끄기</b>, <b>단장 모드</b>, <b>작업 탭</b>도 맥 설치 파일이 들어 있지만 아직 확인하지 못했습니다. 써 보시고 버그 제보로 알려 주세요. 나머지 모드는 아직 맥에서 안 됩니다. 맥에서는 커뮤니티의 <a href=\"https://sortitoutsi.net/content/78080/fm27-bepinex-6-il2cpp-for-macos-apple-silicon-latest-macos-no-game-files-modified\" target=\"_blank\" rel=\"noopener\">맥용 BepInEx</a>가 필요하고, 인텔 맥은 안 됩니다." },
  { q: "세이브가 망가지지는 않나요?",
    a: "이적시장 마감 알림, 시즌 결산, 임대 주전 경쟁은 게임을 읽기만 합니다. 출전시간 알림은 게임 메시지함에 알림을 넣고, 훈련 기초 자동화는 게임에서 직접 누르던 설정을 대신 누릅니다. <b>구단주 핫라인</b>은 예산을 옮기거나 감독을 내보낼 수 있고, 둘 다 설정에서 끌 수 있습니다. 어떤 모드든 중요한 세이브는 미리 복사해 두세요." },
  { q: "자동 업데이트는 무엇을 보내나요?",
    a: "보내는 정보는 없습니다. 게임을 켜면 GitHub에 새 판이 있는지 한 번 보고, 있으면 받아 두었다가 다음에 켤 때 적용합니다. 끄는 법은 모드마다 설치 안내에 있습니다." },
  { q: "모드별로 어떻게 지우나요?",
    a: `<p><strong>구단주 핫라인</strong>은 먼저 금고를 확인하세요. 돈이 묶여 있다면 설정에서 <code>Vault = false</code>로 바꾸고 해당 세이브에서 돈이 돌아온 것을 확인한 뒤 저장하세요. <a href="https://github.com/wakoop/fm27-hotline-kr#readme">핫라인 삭제 안내</a></p>
        <p>FM27을 종료한 뒤 게임 폴더의 <code>BepInEx/plugins</code>에서 아래 해당 폴더만 게임 폴더 밖으로 옮기세요. 세이브와 설정, 다른 모드는 그대로 두세요.</p>
        <dl class="uninstall">${window.MODS.map(m=>{
          const folder={playtime:"PromiseKeeper",chore:"FM27ChoreButler",transfer:"FM27TransferAlert",hotline:"Hotline",recap:"SeasonRecapKR",advice:"FM27StaffAdviceMute",loan:"FM27LoanFit",complaint:"FM27PlaytimeRules",dof:"FM27DirectorOfFootball",pk:"FM27LessPanenka",truth:"FM27TruthRoom",tabs:"FM27WorkTabs",cardtuner:"FM27CardTuner",turf:"FM27TurfControl"}[m.id];
          return '<dt>'+m.name+'</dt><dd><code>'+(folder||"모드별 설치 안내 확인")+'</code>'+(m.id==="recap"?'<br><strong>추가로</strong> <code>BepInEx/patchers/SeasonRecapKR</code>도 게임 폴더 밖으로 옮겨 업데이트를 중지하세요.':'')+'</dd>';
        }).join("")}</dl>
        <p>게임을 다시 켜서 해당 모드만 빠졌는지 확인하세요. 다시 사용하려면 게임을 끄고 옮긴 폴더를 원래 위치로 돌려놓으세요.</p>` }
];
