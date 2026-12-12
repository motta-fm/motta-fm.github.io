// 홈페이지 제보 창 (A안: 로그 먼저). MottaReport.open("모드 id") 로 띄운다.
// 창 하나에 탭이 둘이다: 'bug' 버그 제보, 'idea' 아쉬운 점·바라는 점(글 한 칸만 꼭). open("모드 id", { topic: 'idea', version: '0.6.15' })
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
    complaint: ['게임이 튕김', '컵 경기 봐주기', '부상 복귀 봐주기', '재계약 조르기 줄이기', '휴식 중 봐주기', '설정 창', "'게임 업데이트로 꺼짐'으로 나옴", '설치·업데이트', '기타'],
    dof: ['단장실이 안 열림', '감독 선임·대행·계약', '결재 서류(영입 요청 등)', '이사회·이적 자금', '신문 기사(AI)', '화면 깨짐·클릭 안 됨', '설치·업데이트', '느려짐·꺼짐', '기타']
  };
  // 로그 말고 진단 파일을 따로 만드는 모드
  var ZIP_HINT = '설치 ZIP을 푼 폴더의 Collect_Diagnostics.cmd를 실행하면 바탕화면에 진단 ZIP이 생깁니다. 그 ZIP도 넣어 주시면 더 빨리 찾습니다.';
  var DIAG = {
    playtime: ZIP_HINT, chore: ZIP_HINT, recap: ZIP_HINT, dof: ZIP_HINT,
    transfer: '창의 [설정] → [진단 저장]을 누르면 BepInEx\\TransferAlert\\diagnostics.txt가 생깁니다. 그 파일도 넣어 주시면 더 빨리 찾습니다.'
  };
  // 아쉬운 점의 종류(안 골라도 된다)
  var IDEAS = ['쓰기 불편함', '있었으면 하는 기능', '쓰다가 지움', '그 밖에'];
  var EDITIONS = [['steam', 'Steam'], ['gamepass', '게임패스'], ['mac', '맥']];

  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var kb = function (n) { return n >= MB ? (n / MB).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'; };
  var modOf = function (id) { return (window.MODS || []).filter(function (m) { return m.id === id; })[0]; };

  var dlg, S;
  function fresh(mod) { return { choose: false, topic: 'bug', version: '', idea: '', mod: mod, kind: '', log: null, diag: null, shot: null, sending: false }; }
  var q = function (sel) { return dlg.querySelector(sel); };

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'rp';
    dlg.id = 'rp';
    dlg.setAttribute('aria-labelledby', 'rpTitle');
    dlg.innerHTML =
      '<form class="rp-box" novalidate>' +
      '<header class="rp-h"><h2 id="rpTitle" tabindex="-1"><em data-mod></em></h2><div class="rp-hd">' +
        '<label class="rp-mini rp-pick" data-pickbox>모드 바꾸기<select data-pick aria-label="모드 바꾸기">' +
          (window.MODS || []).map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join('') +
        '</select></label>' +
        '<button type="button" class="rp-x" data-close aria-label="닫기">×</button></div></header>' +
      '<div class="rp-tabs" role="group" aria-label="무엇을 보낼까요?" data-tabs>' +
        '<button type="button" data-topic="bug">버그 제보</button><button type="button" data-topic="idea">아쉬운 점·바라는 점</button></div>' +

      '<div class="rp-view" data-view="form">' +
      '<div class="rp-bd">' +
        '<fieldset class="rp-f" data-choose hidden><legend class="rp-l"><span>어떤 모드인가요?<i class="rp-need">꼭</i></span></legend><div class="rp-chips">' +
          (window.MODS || []).map(function (m) { return '<label class="rp-chip"><input type="radio" name="rpMod" value="' + esc(m.id) + '"><span>' + esc(m.name) + '</span></label>'; }).join('') +
        '</div></fieldset>' +
        '<div class="rp-f" data-for="bug">' +
          '<div class="rp-l"><span>로그 파일</span><small data-log-side>넣으면 나머지를 알아서 채웁니다</small></div>' +
          '<div data-log-empty>' +
            '<div class="rp-drop" data-zone="log" role="button" tabindex="0" aria-label="로그 파일 고르기">' +
              '<b>LogOutput.log를 여기에 끌어다 놓으세요</b><span>또는 눌러서 고르기 · 게임을 끈 직후의 파일이 가장 좋습니다</span>' +
              '<div class="rp-path" data-nopick><code>(게임 폴더)\\BepInEx\\LogOutput.log</code><button type="button" class="rp-mini" data-how aria-expanded="false">폴더 여는 법</button></div>' +
            '</div>' +
            '<div class="rp-how" data-howbox hidden><dl>' +
              '<dt>Steam</dt><dd>라이브러리에서 Football Manager 27을 오른쪽 클릭 → 관리 → 로컬 파일 보기. 열린 폴더의 <code>BepInEx</code> 안에 있습니다.</dd>' +
              '<dt>게임패스</dt><dd><code>XboxGames\\Football Manager 27\\Content\\BepInEx</code> 안에 있습니다. 보통 C 드라이브입니다.</dd>' +
              '<dt>맥</dt><dd>게임 폴더의 <code>FM27-BepInEx/BepInEx</code> 안에 있습니다.</dd>' +
            '</dl></div>' +
          '</div>' +
          '<div data-log-full hidden></div>' +
          '<div data-diag-full hidden></div>' +
          '<p class="rp-hint" data-diag-hint hidden><span data-diag-text></span><button type="button" class="rp-mini" data-pickfile="log">파일 고르기</button></p>' +
          '<input type="file" data-file="log" accept=".log,.txt,.zip" multiple hidden>' +
        '</div>' +

        '<fieldset class="rp-f" data-for="bug" data-kindbox><legend class="rp-l"><span>어떤 문제인가요?<i class="rp-need">꼭</i></span></legend><div class="rp-chips" data-kinds></div></fieldset>' +

        '<div class="rp-f"><label class="rp-l" for="rpText"><span><span data-text-name></span><i class="rp-need">꼭</i></span></label>' +
          '<textarea class="rp-ta" id="rpText" maxlength="' + CFG.textMax + '"></textarea></div>' +

        '<fieldset class="rp-f" data-for="idea"><legend class="rp-l"><span>어떤 이야기인가요?</span><small>선택</small></legend><div class="rp-chips">' +
          IDEAS.map(function (k) { return '<label class="rp-chip"><input type="radio" name="rpIdea" value="' + k + '"><span>' + k + '</span></label>'; }).join('') +
        '</div></fieldset>' +

        '<div class="rp-f" data-shot-field>' +
          '<div class="rp-l"><span>스크린샷</span><small>선택 · 붙여넣기(Ctrl+V)도 됩니다</small></div>' +
          '<div class="rp-drop rp-sm" data-zone="shot" data-shot-empty role="button" tabindex="0" aria-label="스크린샷 고르기"><span>그림을 끌어다 놓거나 붙여 넣으세요</span></div>' +
          '<div data-shot-full hidden></div>' +
          '<input type="file" data-file="shot" accept="image/png,image/jpeg,image/webp,image/bmp,image/gif" hidden>' +
        '</div>' +

        '<details class="rp-more" data-more><summary><span data-more-name></span><i></i></summary><div class="rp-more-in">' +
          '<div class="rp-two" data-for="bug">' +
            '<fieldset class="rp-f"><legend class="rp-l"><span>게임 판</span></legend><div class="rp-chips">' +
              EDITIONS.map(function (e) { return '<label class="rp-chip"><input type="radio" name="rpEdition" value="' + e[0] + '"><span>' + e[1] + '</span></label>'; }).join('') +
            '</div></fieldset>' +
            '<div class="rp-f"><label class="rp-l" for="rpFm"><span>FM27 버전</span><small>선택</small></label><input class="rp-in" id="rpFm" maxlength="20" placeholder="예: 27.2.0" autocomplete="off"></div>' +
          '</div>' +
          '<div class="rp-f"><label class="rp-l" for="rpEmail"><span>답장 받을 이메일</span><small>선택 · 답을 받고 싶을 때만</small></label><input class="rp-in" id="rpEmail" type="email" maxlength="120" placeholder="예: name@example.com" autocomplete="email"></div>' +
        '</div></details>' +
        '<input class="rp-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" data-hp>' +
        '<div data-ts></div>' +
      '</div>' +
      '<p class="rp-err" data-err role="alert" hidden></p>' +
      '<footer class="rp-ft"><span data-foot></span><button type="submit" class="rp-btn rp-go rp-off" data-send>보내기</button></footer>' +
      '</div>' +

      '<div class="rp-view" data-view="done" hidden>' +
        '<div class="rp-sent"><div class="rp-big" aria-hidden="true">✓</div><b data-done-name></b><div data-done></div></div>' +
        '<footer class="rp-ft"><span></span><button type="button" class="rp-btn" data-close>닫기</button></footer>' +
      '</div>' +
      '</form>';
    document.body.appendChild(dlg);

    dlg.addEventListener('click', onClick);
    dlg.addEventListener('keydown', function (e) {
      var z = e.target.closest && e.target.closest('[data-zone]');
      if (z && e.target === z && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(z.dataset.zone); }
    });
    dlg.addEventListener('change', onChange);
    dlg.addEventListener('input', function (e) { if (e.target.id === 'rpText' || e.target.id === 'rpEmail') { e.target.classList.remove('rp-bad'); paintSend(); } });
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
    var z = t.closest('[data-zone]');
    if (z && !t.closest('[data-nopick]')) pick(z.dataset.zone);
  }

  function onChange(e) {
    var t = e.target;
    if (t.matches('[data-pick]')) { setMod(t.value); return; }
    if (t.matches('[data-file]')) { if (t.files && t.files.length) take(t.files); t.value = ''; return; }
    if (t.name === 'rpMod') { setMod(t.value); showErr(''); return; }
    if (t.name === 'rpIdea') { S.idea = t.value; return; }
    if (t.name === 'rpKind') { S.kind = t.value; paintSend(); showErr(''); }
  }

  // ---------- 파일 ----------

  function extOf(name) { var m = /\.([A-Za-z0-9]+)$/.exec(name || ''); return m ? m[1].toLowerCase() : ''; }

  async function take(fileList) {
    if (S.sending) return;
    // 먼저 따로 담아 둔다. 고르는 칸을 비우거나 끌어다 놓기가 끝나면 원래 목록은 비어 버린다.
    fileList = [].slice.call(fileList);
    var problems = [];
    for (var i = 0; i < fileList.length; i++) {
      var f = fileList[i];
      try {
        var ext = extOf(f.name);
        if (/^image\//.test(f.type) || /^(png|jpe?g|webp|bmp|gif)$/.test(ext)) await takeShot(f);
        else if (S.topic === 'idea') throw new Error('여기에는 그림만 넣을 수 있습니다. 로그와 진단 파일은 [버그 제보]에 넣어 주세요.');
        else if (ext === 'zip' || f.type === 'application/zip' || f.type === 'application/x-zip-compressed') await takeZip(f);
        else await takeText(f);
      } catch (err) { problems.push(err.message || '파일을 읽지 못했습니다.'); }
    }
    paintFiles(); paintSend();
    showErr(problems.join(' '));
  }

  async function takeText(f) {
    if (f.size > 200 * MB) throw new Error(f.name + ': 파일이 너무 큽니다.');
    var raw = await f.text();
    if (raw.slice(0, 2000).indexOf('\u0000') !== -1) throw new Error(f.name + ': 받을 수 없는 파일입니다. LogOutput.log, 진단 파일, 그림만 넣어 주세요.');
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
    if (f.size > CFG.diagZipMax) throw new Error('진단 ZIP이 너무 큽니다(' + (CFG.diagZipMax / MB) + 'MB까지). 로그 파일만 넣어 주세요.');
    var bytes = new Uint8Array(await f.arrayBuffer());
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error(f.name + ': ZIP 파일이 아닙니다.');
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
      try { bmp = await createImageBitmap(f); } catch (e) { throw new Error(f.name + ': 그림을 읽지 못했습니다.'); }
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
      if (!blob || blob.size > CFG.shotMax) throw new Error(f.name + ': 그림이 너무 큽니다.');
      bytes = new Uint8Array(await blob.arrayBuffer());
      type = 'jpg';
      shrunk = true;
    }
    if (S.shot && S.shot.url) URL.revokeObjectURL(S.shot.url);
    var mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[type];
    if (S.topic === 'idea') q('[data-more]').open = true; // 그림 칸이 접힌 안쪽에 있다
    S.shot = { type: type, name: f.name || '붙여 넣은 그림', data: bytes, bytes: bytes.length, shrunk: shrunk, url: URL.createObjectURL(new Blob([bytes], { type: mime })) };
  }

  // ---------- 그리기 ----------

  function fileRow(key, name, sub, thumb) {
    return '<div class="rp-file"><span class="rp-ic" aria-hidden="true">' + (thumb ? '<img src="' + esc(thumb) + '" alt="">' : '✓') + '</span>' +
      '<div class="rp-fn"><b>' + esc(name) + '</b><span>' + esc(sub) + '</span></div>' +
      '<button type="button" class="rp-take" data-take="' + key + '">빼기</button></div>';
  }
  function maskNote(n) { return n == null ? '' : n > 0 ? ' · PC 사용자 이름 ' + n + '곳을 가렸습니다' : ' · 가릴 이름이 없었습니다'; }

  function paintFiles() {
    var m = modOf(S.mod);
    // 로그
    q('[data-log-empty]').hidden = !!S.log;
    var full = q('[data-log-full]');
    full.hidden = !S.log;
    q('[data-log-side]').hidden = !!S.log;
    if (S.log) {
      var L = S.log, info = L.info, mine = m && Core.findMod(info.plugins, S.mod);
      var others = info.plugins.filter(function (p) { return p !== mine; });
      var html = fileRow('log', L.name, kb(L.bytes) + maskNote(L.masked) + (L.cut ? ' · 커서 가운데를 줄였습니다' : ''));
      if (info.isBepInExLog) {
        html += '<div class="rp-read"><h4>로그에서 읽은 것</h4><dl>' +
          '<dt>모드 버전</dt><dd>' + (mine ? esc(m.name + ' ' + mine.version) : m ? '이 로그에는 없습니다' : '모드를 고르면 나옵니다') + '</dd>' +
          '<dt>BepInEx</dt><dd>' + esc([info.bepinex || '모름', info.platform].filter(Boolean).join(' · ')) + '</dd>' +
          '<dt>같이 쓰는 모드</dt><dd>' + (others.length ? others.length + '개 (' + esc(others.slice(0, 2).map(function (p) { return p.name + ' ' + p.version; }).join(', ')) + (others.length > 2 ? ' …' : '') + ')' : '없음') + '</dd>' +
          '</dl></div>';
        if (m && !mine) html += '<p class="rp-note">이 로그에는 ' + esc(m.name) + '이(가) 켜진 기록이 없습니다. 다른 게임 폴더의 로그이거나 모드가 설치되지 않았을 수 있습니다. 그래도 보낼 수 있습니다.</p>';
      } else {
        html += '<p class="rp-note">BepInEx 로그가 아닌 것 같습니다. <b>BepInEx</b> 폴더의 LogOutput.log가 맞는지 확인해 주세요. 그래도 보낼 수 있습니다.</p>';
      }
      full.innerHTML = html;
    } else full.innerHTML = '';
    // 진단 파일
    var d = q('[data-diag-full]');
    d.hidden = !S.diag;
    d.innerHTML = S.diag ? fileRow('diag', S.diag.name, '진단 파일 · ' + kb(S.diag.bytes) + maskNote(S.diag.masked)) : '';
    var hint = q('[data-diag-hint]');
    hint.hidden = !DIAG[S.mod] || !!S.diag;
    q('[data-diag-text]').textContent = DIAG[S.mod] || '';
    // 스크린샷
    q('[data-shot-empty]').hidden = !!S.shot;
    var sf = q('[data-shot-full]');
    sf.hidden = !S.shot;
    sf.innerHTML = S.shot ? fileRow('shot', S.shot.name, kb(S.shot.bytes) + (S.shot.shrunk ? ' · 크기를 줄였습니다' : ''), S.shot.url) : '';
  }

  // 탭에 맞는 칸만 보인다. 적던 글, 그림, 이메일은 두 탭이 같이 쓴다(잘못 눌러도 다시 안 적게).
  function paintTopic() {
    var idea = S.topic === 'idea';
    [].forEach.call(dlg.querySelectorAll('[data-for]'), function (el) { el.hidden = el.dataset.for !== S.topic; });
    paintKindBox();
    [].forEach.call(dlg.querySelectorAll('[data-topic]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.topic === S.topic)); });
    q('[data-text-name]').textContent = idea ? '쓰면서 아쉬웠던 것 하나만 알려 주세요' : '생긴 일';
    q('#rpText').placeholder = idea ? '예: 이 기능은 왜 없지? 여기서 한 번 더 눌러야 해서 귀찮다. 버그가 아니어도 되고 한 줄이면 됩니다.'
      : '무엇을 하다가 어떻게 됐는지 적어 주세요. 팀과 선수 이름이 있으면 찾기 쉽습니다.';
    q('[data-more-name]').innerHTML = idea ? '<b>더 남기기</b>스크린샷 · 답장 받을 이메일' : '<b>더 알려 주기</b>게임 판 · FM27 버전 · 답장 받을 이메일';
    // 스크린샷 칸: 버그 제보에서는 밖에, 아쉬운 점에서는 '더 남기기' 안에
    var shot = q('[data-shot-field]'), inner = q('.rp-more-in'), more = q('[data-more]');
    if (idea) inner.insertBefore(shot, inner.firstChild); else more.parentNode.insertBefore(shot, more);
    if (idea && S.shot) more.open = true;
    paintFoot();
  }
  function paintKindBox() { q('[data-kindbox]').hidden = S.topic === 'idea' || !S.mod; } // 문제 종류는 모드마다 달라서 모드를 고른 뒤에 보인다
  function paintFoot() {
    var m = modOf(S.mod);
    q('[data-foot]').innerHTML = S.topic === 'idea' ? '로그인 없이 보내고, 만든 사람만 봅니다.'
      : "'꼭' " + (S.choose ? '세' : '두') + ' 칸을 채우면 보낼 수 있습니다.<br>로그인 없이 보내고, 만든 사람만 봅니다. ' +
        (m ? '<a href="https://github.com/' + esc(window.OWNER) + '/' + esc(m.repo) + '/issues/new/choose" target="_blank" rel="noopener">GitHub에 쓰기</a>' : '');
  }

  function paintMod() {
    var m = modOf(S.mod);
    q('[data-mod]').textContent = m ? m.name : '아쉬운 점 · 버그 남기기';
    q('[data-pick]').value = S.mod;
    q('[data-choose]').hidden = !S.choose;
    q('[data-pickbox]').hidden = S.choose; // 고르는 칸이 창 안에 있으면 위의 '모드 바꾸기'는 겹친다
    [].forEach.call(dlg.querySelectorAll('input[name="rpMod"]'), function (r) { r.checked = r.value === S.mod; });
    paintKindBox();
    q('[data-kinds]').innerHTML = (KINDS[S.mod] || ['기타']).map(function (k) {
      return '<label class="rp-chip"><input type="radio" name="rpKind" value="' + esc(k) + '"' + (k === S.kind ? ' checked' : '') + '><span>' + esc(k) + '</span></label>';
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

  function missing() {
    var idea = S.topic === 'idea';
    if (!S.mod) return { el: q('input[name="rpMod"]'), msg: '어떤 모드인지 골라 주세요.' };
    if (!idea && !S.kind) return { el: q('input[name="rpKind"]'), msg: '어떤 문제인지 골라 주세요.' };
    var text = q('#rpText');
    if (text.value.trim().length < 5) return { el: text, msg: idea ? '아쉬웠던 것을 조금만 더 적어 주세요.' : '생긴 일을 적어 주세요.' };
    var email = q('#rpEmail');
    if (email.value.trim() && !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(email.value.trim())) return { el: email, msg: '이메일 주소를 다시 확인해 주세요.', open: true };
    return null;
  }
  function paintSend() {
    var b = q('[data-send]');
    b.classList.toggle('rp-off', !!missing() && !S.sending);
    b.disabled = S.sending;
    if (!S.sending) b.textContent = '보내기';
  }
  function showErr(msg) { var e = q('[data-err]'); e.textContent = msg || ''; e.hidden = !msg; }
  function step(msg) { q('[data-send]').textContent = msg; }

  // ---------- 보내기 ----------

  function fail(message, code, stop) { var e = new Error(message); e.code = code; e.stop = stop; return e; }

  async function post(path, body, headers) {
    var r;
    try { r = await fetch(CFG.url + path, { method: 'POST', headers: headers, body: body }); }
    catch (e) { throw fail('접수 서버에 닿지 못했습니다. 인터넷 연결을 확인하고 다시 보내 주세요.', 'network', true); }
    var j = null;
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j || j.ok !== true) throw fail((j && j.message) || '보내지 못했습니다. 잠시 뒤에 다시 보내 주세요.', j && j.error, r.status === 429 || r.status === 403 || r.status === 503);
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
      window.turnstile.render(box, { sitekey: CFG.sitekey, callback: res, 'error-callback': function () { rej(fail('자동 등록 방지 확인에 실패했습니다. 다시 눌러 주세요.', 'check', true)); } });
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
      return;
    }
    showErr('');
    var idea = S.topic === 'idea';
    S.sending = true; paintSend(); step('보내는 중…');
    try {
      var token = await checkToken();
      var st = await post('/start', JSON.stringify({ hp: q('[data-hp]').value, token: token }), { 'Content-Type': 'application/json' });
      var files = {};
      if (st.ticket) {
        if (S.log && !idea) { step('로그 올리는 중…'); files.log = await upload('/file/log', Core.textToBase64(S.log.text), st.ticket, { bytes: S.log.bytes, masked: S.log.masked }); }
        if (S.diag && !idea) {
          step('진단 파일 올리는 중…');
          files.diag = await upload('/file/diag?type=' + S.diag.type, S.diag.type === 'zip' ? Core.bytesToBase64(S.diag.data) : Core.textToBase64(S.diag.text), st.ticket,
            { type: S.diag.type, bytes: S.diag.bytes, masked: S.diag.masked });
        }
        if (S.shot) { step('스크린샷 올리는 중…'); files.shot = await upload('/file/shot?type=' + S.shot.type, Core.bytesToBase64(S.shot.data), st.ticket, { type: S.shot.type, bytes: S.shot.bytes }); }
      }
      step(idea ? '보내는 중…' : '제보 보내는 중…');
      var ed = q('input[name="rpEdition"]:checked');
      var email = q('#rpEmail').value.trim();
      var out = st.ticket ? await post('/send', JSON.stringify({
        topic: S.topic, mod: S.mod, kind: idea ? S.idea : S.kind, text: q('#rpText').value,
        edition: ed && !idea ? ed.value : '', fmVersion: idea ? '' : q('#rpFm').value.trim(), email: email,
        summary: S.log && !idea ? Core.summarize(S.log.info, S.mod) : S.version ? { modVersion: S.version } : null,
        files: files
      }), { 'Content-Type': 'application/json', 'X-Ticket': st.ticket }) : { number: null };
      var lost = Object.keys(files).filter(function (k) { return !files[k].ok; }).map(function (k) { return { log: '로그', diag: '진단 파일', shot: '스크린샷' }[k]; });
      done(out.number, lost, !!email);
    } catch (err) {
      showErr(err && err.message ? err.message : '보내지 못했습니다. 잠시 뒤에 다시 보내 주세요.');
    } finally {
      S.sending = false; paintSend();
    }
  }

  function done(number, lost, hasEmail) {
    var idea = S.topic === 'idea';
    q('[data-done-name]').textContent = idea ? '잘 받았습니다. 고맙습니다' : '제보가 접수됐습니다';
    q('[data-done]').innerHTML =
      (number != null ? '<p>접수 번호 <code>' + esc(number) + '</code></p>' : '') +
      (lost.length ? '<p>글은 접수됐지만 ' + esc(lost.join(', ')) + ' 파일은 올리지 못했습니다.</p>' : '') +
      '<p>' + (idea ? '반영하면' : '고치면') + " 다음 판의 '바뀐 점'에 적습니다." + (hasEmail ? '<br>남기신 이메일로 답장을 드릴 수 있습니다.' : '') + '</p>';
    q('[data-view="form"]').hidden = true;
    q('[data-view="done"]').hidden = false;
    q('[data-pickbox]').hidden = true;
    q('[data-tabs]').hidden = true;
    q('#rpTitle').textContent = '보냈습니다';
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
      [].forEach.call(dlg.querySelectorAll('input[name="rpEdition"],input[name="rpIdea"]'), function (r) { r.checked = false; });
      q('[data-more]').open = false;
      q('[data-howbox]').hidden = true;
      q('#rpTitle').innerHTML = '<em data-mod></em>';
      q('[data-tabs]').hidden = false;
      q('[data-view="form"]').hidden = false;
      q('[data-view="done"]').hidden = true;
      showErr('');
    } else if (S.mod !== id) {
      S.mod = id; S.kind = ''; S.version = '';
    }
    S.choose = choose;
    S.topic = opt.topic === 'idea' ? 'idea' : 'bug';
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
