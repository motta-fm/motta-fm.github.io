// 홈페이지 제보 창이 쓰는 부분 중 화면과 상관없는 것: 로그 읽기, PC 사용자 이름 가리기, 보낼 모양으로 바꾸기.
// 브라우저에서는 window.ReportCore, 시험(node)에서는 globalThis.ReportCore 로 쓴다.
// 홈페이지(motta-fm.github.io)에 넣을 때는 이 파일을 그대로 복사한다.
(function (root) {
  'use strict';

  // 모드가 BepInEx 로그에 찍는 이름(예전 이름 포함). 홈페이지 mods.js 의 id 와 맞춘다.
  var MOD_LOG_NAMES = {
    playtime: [/Playtime Alert & Squad Chat/i, /출전시간 알림/],
    chore: [/훈련 기초 자동화/, /잡일 집사/, /Chore Butler/i],
    transfer: [/Transfer Deadline Alert/i],
    hotline: [/구단주 핫라인/, /Hotline/i],
    recap: [/Season Recap/i, /시즌 결산/],
    advice: [/스탭 조언 끄기/, /Staff Advice Mute/i],
    loan: [/임대 주전 경쟁/, /Loan Fit/i],
    complaint: [/Complaint Tuner/i, /출전 불만 다듬기/],
    dof: [/Director of Football/i, /디렉터 오브 풋볼/],
    pk: [/PK Tuner/i, /PK 조절/],
    truth: [/진실의 방/, /Truth Room/i],
    tabs: [/작업 탭/, /Work Tabs/i],
    cardtuner: [/Card Tuner/i, /카드 조절/],
    turf: [/Turf Tuner/i, /Turf Control/i]
  };

  // 사람 이름이 아닌 사용자 폴더
  var NOT_A_PERSON = /^(public|default|default user|all users|shared|<이름>)$/i;
  var MASK = '<이름>';
  // 흔한 낱말과 같은 사용자 이름은 길(경로) 안에서만 가린다. 로그 곳곳의 같은 낱말까지 지우지 않게.
  var TOO_COMMON = /^(user|users|admin|administrator|owner|home|desktop|game|games|steam|사용자|관리자)$/i;

  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // 로그에서 PC 사용자 이름을 가린다. { text, count } 를 돌려준다(count = 가린 곳 수).
  function maskLog(text) {
    var names = {};
    var count = 0;
    function swap(whole, head, name) {
      if (NOT_A_PERSON.test(name)) return whole;
      names[name] = true;
      count++;
      return head + MASK;
    }
    // C:\Users\이름\ , C:/Users/이름/ , C:\\Users\\이름\\ (글자열 안에서 \ 가 두 번 찍힌 것)
    var out = text.replace(/([A-Za-z]:[\\/]+Users[\\/]+)([^\\/\r\n"<>|:*?]+)/gi, swap);
    // 맥 /Users/이름/ , 리눅스 /home/이름/
    out = out.replace(/((?:^|[^A-Za-z0-9_.:\\/-])\/(?:Users|home)\/)([^\/\r\n\s"']+)/g, swap);
    // 같은 이름이 길 밖에 또 나오면(PC 이름\사용자 이름 등) 그것도 가린다. 너무 짧은 이름은 다른 낱말을 망가뜨려서 뺀다.
    Object.keys(names).forEach(function (name) {
      if (name.length < 3 || TOO_COMMON.test(name)) return;
      var ascii = /^[\x20-\x7E]+$/.test(name);
      var re = ascii
        ? new RegExp('(^|[^A-Za-z0-9])' + escapeRegExp(name) + '(?![A-Za-z0-9])', 'gi')
        : new RegExp('()' + escapeRegExp(name), 'g');
      out = out.replace(re, function (whole, before) { count++; return before + MASK; });
    });
    return { text: out, count: count };
  }

  // BepInEx 로그 앞부분에서 버전과 모드 목록을 읽는다.
  function readLog(text) {
    var info = { isBepInExLog: false, bepinex: '', platform: '', edition: '', plugins: [], skipped: 0 };
    var m = /BepInEx (\d+\.\d+\.\d+[^\s]*) - /.exec(text);
    if (m) { info.isBepInExLog = true; info.bepinex = m[1]; }
    m = /System platform: ([^\r\n]+)/.exec(text);
    if (m) {
      var p = m[1];
      info.platform = /windows/i.test(p) ? '윈도우' : /mac|darwin|os ?x/i.test(p) ? '맥' : /linux/i.test(p) ? '리눅스' : p.trim().slice(0, 40);
    }
    var re = /\] Loading \[(.+) ([0-9][^\s\]]*)\]/g;
    while ((m = re.exec(text)) !== null) {
      info.isBepInExLog = true;
      info.plugins.push({ name: m[1].trim(), version: m[2] });
    }
    var sk = text.match(/\] Skipping \[/g);
    info.skipped = sk ? sk.length : 0;
    // 게임 판 짐작: 맥이면 맥, 길에 XboxGames 가 있으면 게임패스, steamapps 가 있으면 Steam. 모르면 빈 값.
    info.edition = info.platform === '맥' ? 'mac' : /[\\/]XboxGames[\\/]/i.test(text) ? 'gamepass' : /[\\/]steamapps[\\/]/i.test(text) ? 'steam' : '';
    return info;
  }

  // 모드 목록에서 고른 모드를 찾는다. 없으면 null (로그에 안 찍힘 = 설치가 안 됐거나 다른 게임 폴더의 로그).
  function findMod(plugins, modId) {
    var pats = MOD_LOG_NAMES[modId] || [];
    for (var i = 0; i < plugins.length; i++) {
      for (var j = 0; j < pats.length; j++) {
        if (pats[j].test(plugins[i].name)) return plugins[i];
      }
    }
    return null;
  }

  // 글(UTF-8)과 바이트를 base64 로. 큰 파일도 한 번에 터지지 않게 잘라서 한다.
  function bytesToBase64(bytes) {
    var bin = '';
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(bin);
  }
  function textToBase64(text) { return bytesToBase64(new TextEncoder().encode(text)); }

  // 로그가 한도보다 크면 가운데를 줄인다. 앞(모드 목록)과 뒤(방금 생긴 일)는 남긴다. cut = 줄인 바이트 수.
  function fitLog(text, maxBytes) {
    var bytes = new TextEncoder().encode(text);
    if (bytes.length <= maxBytes) return { text: text, cut: 0 };
    var headN = Math.min(300 * 1024, Math.floor(maxBytes / 4));
    var tailN = maxBytes - headN - 200;
    var dec = new TextDecoder('utf-8');
    var head = dec.decode(bytes.subarray(0, headN));
    head = head.slice(0, head.lastIndexOf('\n') + 1);
    var tail = dec.decode(bytes.subarray(bytes.length - tailN));
    tail = tail.slice(tail.indexOf('\n') + 1);
    var cut = bytes.length - headN - tailN;
    return { text: head + '... (로그가 커서 가운데 ' + Math.round(cut / 1024) + 'KB를 줄였습니다) ...\n' + tail, cut: cut };
  }

  // 접수 서버가 받는 "로그에서 읽은 것" 모양. 고른 모드는 목록에서 뺀다.
  function summarize(info, modId) {
    var mine = findMod(info.plugins, modId);
    return {
      modVersion: mine ? mine.version : '',
      bepinex: info.bepinex,
      platform: info.platform,
      mods: info.plugins.filter(function (p) { return p !== mine; })
        .map(function (p) { return (p.name + ' ' + p.version).slice(0, 80); })
    };
  }

  root.ReportCore = {
    MOD_LOG_NAMES: MOD_LOG_NAMES,
    maskLog: maskLog,
    readLog: readLog,
    findMod: findMod,
    summarize: summarize,
    fitLog: fitLog,
    bytesToBase64: bytesToBase64,
    textToBase64: textToBase64
  };
})(typeof window !== 'undefined' ? window : globalThis);
