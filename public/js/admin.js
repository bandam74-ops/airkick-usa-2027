/* 관리자 콘솔 */
(function () {
  var S = window.AKStore;
  var app = document.getElementById("app");
  var state = null, dirty = false, tab = "settings", saving = false, currentUser = null;

  /* ---------- helpers ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "style") el.style.cssText = v;
      else if (k === "value") el.value = v;
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      (Array.isArray(c) ? c : [c]).forEach(function (x) { if (x !== null && x !== undefined && x !== false) el.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
    }
    return el;
  }
  function toast(msg, isErr) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.className = "toast show" + (isErr ? " error" : "");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = "toast"; }, isErr ? 5000 : 2600);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function safePreview(u) { return /^(https?:|data:image\/|blob:)/i.test(u || "") || /^[\w\-./]+$/.test(u || "") ? u : ""; }
  function errMsg(e) {
    var code = e && (e.code || "");
    if (/permission-denied|unauthorized/.test(code)) return "권한이 없습니다. 관리자 계정인지 확인하세요.";
    if (/wrong-password|invalid-credential|user-not-found|invalid-login/.test(code)) return "이메일 또는 비밀번호가 올바르지 않습니다.";
    if (/too-many-requests/.test(code)) return "시도 횟수가 많습니다. 잠시 후 다시 시도하세요.";
    if (/network/.test(code)) return "네트워크 오류입니다. 인터넷 연결을 확인하세요.";
    return (e && e.message) || "오류가 발생했습니다.";
  }
  function markDirty() { dirty = true; updateSaveBar(); }
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- field builders ---------- */
  function field(label, control, hint) {
    return h("div", { class: "field" }, h("label", { text: label }), control, hint ? h("div", { class: "hint", text: hint }) : null);
  }
  function text(obj, key, opts) {
    opts = opts || {};
    var el = opts.multiline
      ? h("textarea", { rows: opts.rows || 3, placeholder: opts.placeholder || "", value: obj[key] || "" })
      : h("input", { type: "text", placeholder: opts.placeholder || "", value: obj[key] || "" });
    el.addEventListener("input", function () { obj[key] = el.value; markDirty(); if (opts.onchange) opts.onchange(); });
    return el;
  }
  function linesInput(obj, key, placeholder) {
    var cur = Array.isArray(obj[key]) ? obj[key].join("\n") : (obj[key] || "");
    var el = h("textarea", { rows: 5, placeholder: placeholder || "한 줄에 하나씩 입력", value: cur });
    el.addEventListener("input", function () {
      obj[key] = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      markDirty();
    });
    return el;
  }
  function check(obj, key, title, small, opts) {
    opts = opts || {};
    var input = h("input", { type: "checkbox" });
    input.checked = !!obj[key];
    input.disabled = !!opts.disabled;
    input.addEventListener("change", function () { obj[key] = input.checked; markDirty(); if (opts.onchange) opts.onchange(); });
    return h("label", { class: "check" + (opts.disabled ? " disabled" : "") }, input, h("span", null, h("b", { text: title }), small ? h("small", { text: small }) : null));
  }
  function kstInput(obj, key) {
    var toLocal = function (iso) { var d = new Date(iso); if (isNaN(d)) return ""; return new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 16); };
    var el = h("input", { type: "datetime-local", value: toLocal(obj[key]) });
    el.addEventListener("change", function () { if (el.value) { obj[key] = el.value + ":00+09:00"; markDirty(); } });
    return el;
  }
  function imageField(obj, key, opts) {
    opts = opts || {};
    var wrap = h("div", { class: "img-field" + (opts.wide ? " wide" : "") });
    var preview = h("div", { class: "preview" });
    var bar = h("div", { class: "bar" }, h("i"));
    var file = h("input", { type: "file", accept: opts.accept || "image/*", hidden: true });
    function paint() {
      preview.textContent = "";
      var u = safePreview(obj[key]);
      if (u) preview.appendChild(h("img", { src: u, alt: "" }));
      else preview.appendChild(h("span", { text: opts.empty || "사진 없음\n(업로드 영역)" }));
      del.disabled = !obj[key];
    }
    var up = h("button", { class: "btn sm", type: "button", text: "사진 업로드", onclick: function () { file.click(); } });
    var urlBtn = h("button", { class: "btn sm", type: "button", text: "URL 입력", onclick: function () {
      var v = prompt("이미지 주소(URL)를 입력하세요", obj[key] && !/^data:/.test(obj[key]) ? obj[key] : "https://");
      if (v === null) return;
      v = v.trim();
      if (v && !/^https?:\/\//i.test(v)) return toast("http(s):// 로 시작하는 주소만 사용할 수 있습니다.", true);
      obj[key] = v; markDirty(); paint();
    } });
    var del = h("button", { class: "btn sm danger", type: "button", text: "삭제", onclick: function () { obj[key] = ""; markDirty(); paint(); } });
    file.addEventListener("change", function () {
      var f = file.files[0]; file.value = "";
      if (!f) return;
      wrap.classList.add("uploading"); up.disabled = true;
      S.upload(f, opts.folder || "uploads/images", function (p) { bar.firstChild.style.width = Math.round(p * 100) + "%"; })
        .then(function (url) { obj[key] = url; markDirty(); paint(); toast("업로드 완료 — 하단의 [저장]을 눌러야 홈페이지에 반영됩니다."); })
        .catch(function (e) { toast(errMsg(e), true); })
        .then(function () { wrap.classList.remove("uploading"); up.disabled = false; bar.firstChild.style.width = "0"; });
    });
    wrap.appendChild(preview); wrap.appendChild(bar);
    wrap.appendChild(h("div", { class: "row" }, up, urlBtn, del)); wrap.appendChild(file);
    if (opts.hint) wrap.appendChild(h("div", { class: "hint", style: "font-size:12px;color:var(--dim);margin-top:6px", text: opts.hint }));
    preview.style.whiteSpace = "pre-line";
    paint();
    return wrap;
  }
  function listTools(arr, i, minLen) {
    function move(d) { var j = i + d; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; markDirty(); render(); }
    return h("div", { class: "tools" },
      h("button", { class: "btn sm", type: "button", title: "위로", text: "▲", disabled: i === 0, onclick: function () { move(-1); } }),
      h("button", { class: "btn sm", type: "button", title: "아래로", text: "▼", disabled: i === arr.length - 1, onclick: function () { move(1); } }),
      h("button", { class: "btn sm danger", type: "button", text: "삭제", disabled: arr.length <= (minLen || 0), onclick: function () {
        if (!confirm("이 항목을 삭제할까요? (저장해야 반영됩니다)")) return;
        arr.splice(i, 1); markDirty(); render();
      } }));
  }

  /* ---------- tabs ---------- */
  var TABS = [
    ["settings", "기본 설정 · 이미지"],
    ["leader", "총괄단장"],
    ["legends", "7 레전드"],
    ["schedule", "일정"],
    ["venues", "공연장 · 교육장"],
    ["moments", "에어킥 발자취 사진"],
    ["stars", "우수선수 · 공지"],
    ["gallery", "현지 사진 · 영상"]
  ];

  function viewSettings() {
    var st = state.settings;
    return [
      h("h2", { text: "기본 설정 · 이미지" }),
      h("p", { class: "desc", text: "D-DAY 카운트다운 기준 시각과 홈페이지 배경 이미지를 관리합니다. 모든 시각은 한국 시간(KST) 기준입니다." }),
      h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "ttl", text: "D-DAY 카운트다운" })),
        h("div", { class: "grid2" },
          field("출국 일시 (카운트다운 기준)", kstInput(st, "departureAt"), "확정된 항공편 출발 시각으로 맞추면 정확해집니다."),
          field("귀국 일시", kstInput(st, "returnAt"), "출국~귀국 사이에는 ‘DAY n · LIVE FROM PHOENIX’ 로 표시됩니다."))),
      h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "ttl", text: "배경 · 로고 이미지" })),
        h("div", { class: "grid2" },
          field("메인(히어로) 배경 — 피닉스 도시 전경 등", imageField(st, "heroImage", { wide: true, folder: "uploads/site" })),
          field("마지막 엔딩 배경 — 대형 공연 무대 등", imageField(st, "endingImage", { wide: true, folder: "uploads/site" })),
          field("PROJECT 섹션 이미지 — 태권도 공연 사진 등", imageField(st, "projectImage", { wide: true, folder: "uploads/site" })),
          field("로고 교체 (선택 · 투명 PNG/SVG)", imageField(st, "logoUrl", { wide: true, folder: "uploads/site", accept: "image/png,image/svg+xml,image/webp,image/jpeg", empty: "비워두면 기본 Air Kick 로고 사용" })))),
      S.DEMO ? h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "ttl", text: "데모 데이터" })),
        h("p", { class: "desc", text: "데모 모드에서 저장한 내용을 모두 지우고 기본값으로 되돌립니다." }),
        h("button", { class: "btn danger", type: "button", text: "데모 데이터 초기화", onclick: function () {
          if (!confirm("데모 모드에서 저장한 내용을 모두 지울까요?")) return;
          S.resetDemo(); dirty = false; location.reload();
        } })) : null
    ];
  }

  function memberEditor(m, opts) {
    return h("div", { class: "grid-photo" },
      h("div", null, h("div", { class: "field" }, h("span", { class: "lbl", text: "프로필 사진" }), imageField(m, "photo", { folder: "uploads/members", hint: "세로 사진(3:4) 권장" }))),
      h("div", null,
        h("div", { class: "grid2" },
          field("이름", text(m, "name")),
          field("영문 이름 (선택)", text(m, "nameEn", { placeholder: "예: PARK DONG YOUNG" }))),
        opts.leader ? field("직함 (영문)", text(m, "role", { placeholder: "GENERAL DIRECTOR" })) : field("대표 소개 문구 (카드에 표시)", text(m, "tagline", { multiline: true, rows: 2 })),
        field(opts.leader ? "주요 이력 (한 줄에 하나)" : "세부 이력 (팝업에 표시, 한 줄에 하나)", linesInput(m, "details"), "확인된 경력·수상 실적만 입력해 주세요."),
        field("소개글 (선택)", text(m, "bio", { multiline: true, rows: 3 }))));
  }

  function viewLeader() {
    return [
      h("h2", { text: "PROJECT LEADER — 총괄단장" }),
      h("p", { class: "desc", text: "레전드 멤버와 구분되어 상단에 독립적으로 표시됩니다." }),
      h("div", { class: "card" }, memberEditor(state.leader, { leader: true }))
    ];
  }

  function viewLegends() {
    var arr = state.legends;
    var out = [
      h("h2", { text: "THE 7 LEGENDS" }),
      h("p", { class: "desc", text: "카드 순서대로 01~번호가 매겨집니다. 사진을 클릭하면 세부 프로필 팝업이 열립니다." })
    ];
    arr.forEach(function (m, i) {
      out.push(h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "num", text: pad(i + 1) }), h("span", { class: "ttl", text: m.name || "(이름 없음)" }), listTools(arr, i, 1)),
        memberEditor(m, {})));
    });
    out.push(h("div", { class: "add-row" }, h("button", { class: "btn", type: "button", text: "+ 멤버 추가", onclick: function () {
      arr.push({ name: "", nameEn: "", tagline: "", details: [], bio: "", photo: "" }); markDirty(); render();
    } })));
    return out;
  }

  function viewSchedule() {
    var arr = state.schedule;
    var out = [
      h("h2", { text: "GLOBAL SCHEDULE" }),
      h("p", { class: "desc", text: "‘핵심 일정 강조’를 켜면 사진과 함께 크게 표시됩니다." })
    ];
    arr.forEach(function (s, i) {
      out.push(h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "num", text: s.date || "--" }), h("span", { class: "ttl", text: s.tag || "" }), s.highlight ? h("span", { class: "badge gold", text: "KEY EVENT" }) : null, listTools(arr, i, 1)),
        h("div", { class: "grid-photo" },
          h("div", null, h("div", { class: "field" }, h("span", { class: "lbl", text: "일정 사진" }), imageField(s, "image", { wide: true, folder: "uploads/schedule" }))),
          h("div", null,
            h("div", { class: "grid2" },
              field("날짜", text(s, "date", { placeholder: "02.05" })),
              field("요일", text(s, "day", { placeholder: "FRI" }))),
            field("일정명 (영문, 크게 표시)", text(s, "tag", { placeholder: "THE GRAND PERFORMANCE" })),
            field("한글 제목", text(s, "title")),
            field("상세 설명", text(s, "desc", { multiline: true, rows: 3 })),
            field("장소 (선택)", text(s, "place", { placeholder: "예: 700석 규모 공연장 · Gilbert, AZ" })),
            check(s, "highlight", "핵심 일정 강조", "사진 카드와 함께 크게 표시합니다.", { onchange: render })))));
    });
    out.push(h("div", { class: "add-row" }, h("button", { class: "btn", type: "button", text: "+ 일정 추가", onclick: function () {
      arr.push({ date: "", day: "", tag: "", title: "", desc: "", highlight: false, image: "" }); markDirty(); render();
    } })));
    return out;
  }

  function viewMoments() {
    if (!Array.isArray(state.moments)) state.moments = [];
    var arr = state.moments;
    var fileIn = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
    fileIn.addEventListener("change", function () {
      var files = Array.prototype.slice.call(fileIn.files); fileIn.value = "";
      var chain = Promise.resolve(), ok = 0;
      files.forEach(function (f, idx) {
        chain = chain.then(function () {
          toast("업로드 중… (" + (idx + 1) + "/" + files.length + ")");
          return S.upload(f, "uploads/moments").then(function (url) { arr.push({ src: url, caption: "", date: "" }); ok++; markDirty(); })
            .catch(function (e) { toast(f.name + ": " + errMsg(e), true); });
        });
      });
      chain.then(function () { render(); if (ok) toast(ok + "장 업로드 완료 — [저장]을 눌러 홈페이지에 반영하세요."); });
    });
    var out = [
      h("h2", { text: "AIRKICK MOMENTS · 에어킥의 발자취" }),
      h("p", { class: "desc", text: "PROJECT 섹션 아래 사진 모음입니다. 1번은 크게, 4번은 가로 전체 폭으로 표시됩니다. 순서는 ▲▼로 바꿀 수 있습니다." }),
      h("div", { class: "notice info", text: "수련생이 식별되는 사진은 보호자 동의를 받은 자료만 올려 주세요. 도복 띠의 이름 자수처럼 개인정보가 보이는 사진은 특히 확인해 주세요." }),
      h("div", { class: "add-row", style: "margin-bottom:18px" }, h("button", { class: "btn primary", type: "button", text: "+ 사진 업로드", onclick: function () { fileIn.click(); } }), fileIn)
    ];
    if (!arr.length) out.push(h("div", { class: "empty", text: "등록된 사진이 없습니다. (홈페이지에는 이 섹션이 숨겨집니다)" }));
    arr.forEach(function (m, i) {
      out.push(h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "num", text: "#" + (i + 1) }), h("span", { class: "ttl", text: m.caption || "" }), listTools(arr, i, 0)),
        h("div", { class: "grid-photo" },
          imageField(m, "src", { wide: true, folder: "uploads/moments" }),
          h("div", null,
            field("설명", text(m, "caption", { placeholder: "예: 2026 세계태권도한마당" })),
            field("연도·날짜 (선택)", text(m, "date", { placeholder: "2026" }))))));
    });
    return out;
  }

  function viewVenues() {
    if (!Array.isArray(state.venues)) state.venues = [];
    var arr = state.venues;
    var out = [
      h("h2", { text: "THE VENUES · 공연장 · 교육장" }),
      h("p", { class: "desc", text: "일정 섹션 아래에 큰 카드로 표시됩니다. 수용 인원 숫자는 사진 위에 크게 표시됩니다." }),
      h("div", { class: "notice info", text: "시설 사진은 시설 측의 사용 허락을 받은 사진 또는 직접 촬영한 사진을 올려 주세요. 사진이 없으면 무대·코트 모양의 그래픽이 표시됩니다." })
    ];
    arr.forEach(function (v, i) {
      if (!Array.isArray(v.features)) v.features = [];
      out.push(h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "num", text: pad(i + 1) }), h("span", { class: "ttl", text: v.title || "(이름 없음)" }), listTools(arr, i, 0)),
        h("div", { class: "grid-photo" },
          h("div", null, h("div", { class: "field" }, h("span", { class: "lbl", text: "시설 사진" }), imageField(v, "image", { wide: true, folder: "uploads/venues" }))),
          h("div", null,
            h("div", { class: "grid2" },
              field("영문 소제목", text(v, "tag", { placeholder: "THE PERFORMANCE STAGE" })),
              field("시설명 (영문, 크게 표시)", text(v, "title", { placeholder: "PERFORMANCE THEATER" }))),
            h("div", { class: "grid2" },
              field("한글 구분", text(v, "nameKo", { placeholder: "시범 · 공연장" })),
              field("도시", text(v, "city", { placeholder: "GILBERT, ARIZONA" }))),
            h("div", { class: "grid2" },
              field("수용 숫자 (크게 표시)", text(v, "capacity", { placeholder: "700" })),
              field("숫자 옆 단위", text(v, "unit", { placeholder: "SEATS" }))),
            field("규모 배지", text(v, "capacityKo", { placeholder: "700석 규모 공연장" })),
            field("사용 일정", text(v, "dates", { placeholder: "02.05 FRI · THE GRAND PERFORMANCE" })),
            field("소개", text(v, "desc", { multiline: true, rows: 3 })),
            field("시설 특징 (한 줄에 하나)", linesInput(v, "features")),
            field("참고 링크 (관리용, 홈페이지에 표시 안 됨)", text(v, "link"))))));
    });
    out.push(h("div", { class: "add-row" }, h("button", { class: "btn", type: "button", text: "+ 시설 추가", onclick: function () {
      arr.push({ tag: "", title: "", nameKo: "", city: "", capacity: "", unit: "", capacityKo: "", dates: "", desc: "", features: [], image: "", link: "" }); markDirty(); render();
    } })));
    return out;
  }

  function viewStars() {
    var sch = state.scholarship;
    var out = [
      h("h2", { text: "THE NEXT 3 STARS · 우수선수 선발" }),
      h("div", { class: "notice warn", text: "미성년 수련생의 사진·이름은 보호자 동의를 받은 경우에만 공개할 수 있습니다. ‘보호자 동의 확인’과 ‘홈페이지 공개’가 모두 체크되어야 홈페이지에 표시되며, 그 전까지 입력한 정보는 관리자만 볼 수 있는 별도 저장소에 보관됩니다." }),
      h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "ttl", text: "우수선수 선발 공지" })),
        field("진행 상태 (배지로 표시)", text(sch, "status", { placeholder: "예: 선발 계획 단계 / 선발 진행 중 / 선발 완료" })),
        h("div", { class: "field" }, h("span", { class: "lbl", text: "공지 항목" }),
          sch.notices.map(function (n, i) {
            return h("div", { class: "grid2", style: "grid-template-columns:1fr 2fr auto;align-items:center;gap:8px;margin-bottom:8px" },
              text(n, "label", { placeholder: "항목명" }), text(n, "value", { placeholder: "추후 공개 예정" }), listTools(sch.notices, i, 0));
          }),
          h("button", { class: "btn sm", type: "button", text: "+ 항목 추가", onclick: function () { sch.notices.push({ label: "", value: "" }); markDirty(); render(); } })),
        field("업데이트 공지 (선택)", text(sch, "announcement", { multiline: true, rows: 4, placeholder: "선발 기준·일정 등이 확정되면 이곳에 안내문을 입력하세요." }), "신청이나 합격을 보장하는 표현은 사용하지 않도록 주의해 주세요.")),
      h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "ttl", text: "선발 과정 안내 (SELECTION PROCESS)" })),
        field("제목", text(sch, "stepsTitle", { placeholder: "예: 1년의 노력으로 증명하는 세 개의 자리" })),
        h("div", { class: "field" }, h("span", { class: "lbl", text: "선발 단계 (마지막 ‘우수선수 3명 선발’ 카드는 자동으로 붙습니다)" }),
          (sch.steps = sch.steps || []).map(function (s, i) {
            return h("div", { style: "border:1px solid rgba(255,255,255,.08);padding:12px;margin-bottom:10px" },
              h("div", { class: "grid2", style: "grid-template-columns:1fr 1fr auto;align-items:center;gap:8px;margin-bottom:8px" },
                text(s, "title", { placeholder: "단계명 (예: 인터뷰)" }), text(s, "en", { placeholder: "영문 (예: INTERVIEW)" }), listTools(sch.steps, i, 0)),
              text(s, "desc", { placeholder: "설명 (선택)" }));
          }),
          h("button", { class: "btn sm", type: "button", text: "+ 단계 추가", onclick: function () { sch.steps.push({ title: "", en: "", desc: "" }); markDirty(); render(); } })),
        field("하단 안내 문구", text(sch, "stepsNote", { multiline: true, rows: 2 }), "단계를 모두 지우면 홈페이지에서 선발 과정 영역이 숨겨집니다."))
    ];
    state.stars.forEach(function (s, i) {
      var live = s.revealed && s.consent && s.name;
      out.push(h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "num", text: "STAR " + pad(i + 1) }), h("span", { class: "badge " + (live ? "on" : "off"), text: live ? "홈페이지 공개 중" : "COMING SOON 표시 중" })),
        h("div", { class: "grid-photo" },
          h("div", null, h("div", { class: "field" }, h("span", { class: "lbl", text: "사진" }), imageField(s, "photo", { folder: "private/stars" }))),
          h("div", null,
            field("이름", text(s, "name")),
            field("소개 (선택)", text(s, "intro", { multiline: true, rows: 2 })),
            check(s, "consent", "보호자 동의 확인 완료", "사진·이름·소개의 홈페이지 공개에 대해 보호자 동의를 받았습니다.", { onchange: function () { if (!s.consent) s.revealed = false; render(); } }),
            check(s, "revealed", "홈페이지에 공개", s.consent ? "체크 후 저장하면 물음표 카드 대신 사진과 이름이 표시됩니다." : "보호자 동의 확인 후 선택할 수 있습니다.", { disabled: !s.consent, onchange: render })))));
    });
    return out;
  }

  function viewGallery() {
    var arr = state.gallery;
    var fileIn = h("input", { type: "file", accept: "image/*,video/*", multiple: true, hidden: true });
    fileIn.addEventListener("change", function () {
      var files = Array.prototype.slice.call(fileIn.files); fileIn.value = "";
      var today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, ".");
      var chain = Promise.resolve(), ok = 0;
      files.forEach(function (f, idx) {
        chain = chain.then(function () {
          toast("업로드 중… (" + (idx + 1) + "/" + files.length + ")");
          return S.upload(f, "uploads/gallery", function (p) { toast("업로드 중… (" + (idx + 1) + "/" + files.length + ") " + Math.round(p * 100) + "%"); })
            .then(function (url) { arr.unshift({ type: /^video\//.test(f.type) ? "video" : "image", src: url, caption: "", date: today }); ok++; markDirty(); })
            .catch(function (e) { toast(f.name + ": " + errMsg(e), true); });
        });
      });
      chain.then(function () { render(); if (ok) toast(ok + "개 업로드 완료 — [저장]을 눌러 홈페이지에 반영하세요."); });
    });
    var out = [
      h("h2", { text: "LIVE FROM PHOENIX · 현지 사진/영상" }),
      h("p", { class: "desc", text: "항목이 하나 이상 있으면 홈페이지에 ‘ON THE STAGE’ 섹션이 나타납니다. 맨 위 항목이 가장 크게 표시됩니다." }),
      h("div", { class: "notice info", text: "수련생이 식별되는 사진·영상은 보호자 동의를 받은 자료만 올려 주세요. 긴 영상은 유튜브(일부공개)에 올린 뒤 링크로 추가하는 것을 권장합니다." }),
      h("div", { class: "add-row", style: "margin-bottom:18px" },
        h("button", { class: "btn primary", type: "button", text: "+ 사진/영상 업로드", onclick: function () { fileIn.click(); } }),
        h("button", { class: "btn", type: "button", text: "+ 유튜브 링크 추가", onclick: function () {
          var v = prompt("유튜브 영상 주소를 입력하세요");
          if (!v) return;
          if (!/(youtube\.com|youtu\.be)\//.test(v)) return toast("유튜브 주소가 아닙니다.", true);
          arr.unshift({ type: "video", src: v.trim(), caption: "", date: "" }); markDirty(); render();
        } }), fileIn)
    ];
    if (!arr.length) out.push(h("div", { class: "empty", text: "아직 등록된 사진·영상이 없습니다. (홈페이지에는 이 섹션이 숨겨져 있습니다)" }));
    arr.forEach(function (g, i) {
      var isYt = /(youtube\.com|youtu\.be)\//.test(g.src || "");
      var media = g.type === "video"
        ? h("div", { class: "img-field wide" }, h("div", { class: "preview", text: isYt ? "▶ YouTube\n" + g.src : "▶ 영상 파일" }))
        : h("div", { class: "img-field wide" }, h("div", { class: "preview" }, h("img", { src: safePreview(g.src), alt: "" })));
      media.querySelector(".preview").style.whiteSpace = "pre-line";
      media.querySelector(".preview").style.wordBreak = "break-all";
      out.push(h("div", { class: "card" },
        h("div", { class: "card-head" }, h("span", { class: "num", text: "#" + (i + 1) }), h("span", { class: "badge gold", text: g.type === "video" ? "VIDEO" : "PHOTO" }), listTools(arr, i, 0)),
        h("div", { class: "grid-photo" }, media,
          h("div", null,
            field("설명", text(g, "caption", { placeholder: "예: 2월 5일 그랜드 퍼포먼스" })),
            field("날짜 표시 (선택)", text(g, "date", { placeholder: "2027.02.05" }))))));
    });
    return out;
  }

  var VIEWS = { settings: viewSettings, leader: viewLeader, legends: viewLegends, schedule: viewSchedule, venues: viewVenues, moments: viewMoments, stars: viewStars, gallery: viewGallery };

  /* ---------- shell ---------- */
  var mainEl, saveBar, saveBtn, stateEl;
  function updateSaveBar() {
    if (!saveBar) return;
    saveBar.classList.toggle("dirty", dirty);
    stateEl.textContent = saving ? "저장 중…" : (dirty ? "저장하지 않은 변경 사항이 있습니다" : "모든 변경 사항이 저장되었습니다");
    saveBtn.disabled = saving || !dirty;
  }
  function render() {
    var y = window.scrollY;
    mainEl.textContent = "";
    VIEWS[tab]().forEach(function (n) { if (n) mainEl.appendChild(n); });
    window.scrollTo(0, y);
  }
  function save() {
    saving = true; updateSaveBar();
    try {
      S.save(state).then(function () {
        dirty = false; toast("저장되었습니다. 홈페이지에 바로 반영됩니다.");
      }).catch(function (e) { toast("저장 실패: " + errMsg(e), true); })
        .then(function () { saving = false; updateSaveBar(); });
    } catch (e) { saving = false; updateSaveBar(); toast("저장 실패: " + errMsg(e), true); }
  }

  function renderEditor(user) {
    app.textContent = "";
    var tabsEl = h("nav", { class: "tabs" });
    TABS.forEach(function (t) {
      tabsEl.appendChild(h("button", { type: "button", class: t[0] === tab ? "active" : "", text: t[1], onclick: function () {
        tab = t[0];
        Array.prototype.forEach.call(tabsEl.children, function (b) { b.classList.remove("active"); });
        this.classList.add("active"); render(); window.scrollTo(0, 0);
      } }));
    });
    mainEl = h("main", { class: "main" });
    stateEl = h("span", { class: "state" });
    saveBtn = h("button", { class: "btn primary", type: "button", text: "저장하고 홈페이지에 반영", onclick: save });
    saveBar = h("div", { class: "savebar" }, stateEl, saveBtn);
    app.appendChild(h("header", { class: "topbar" },
      h("img", { src: "assets/logo-mark-white.png", alt: "", style: "height:28px;width:auto" }),
      h("span", { class: "brand" }, "AIRKICK ", h("span", { text: "USA" }), " ADMIN"),
      h("span", { class: "who", text: S.DEMO ? "데모 모드" : (user.email || "") }),
      h("a", { class: "btn sm", href: "index.html", target: "_blank", rel: "noopener", text: "홈페이지 보기" }),
      S.DEMO ? null : h("button", { class: "btn sm", type: "button", text: "로그아웃", onclick: function () {
        if (dirty && !confirm("저장하지 않은 변경 사항이 있습니다. 로그아웃할까요?")) return;
        dirty = false; S.logout();
      } })));
    var demoNote = S.DEMO ? h("div", { class: "notice warn", style: "margin:16px 20px 0", text: "데모 모드입니다. Firebase가 연결되지 않아 로그인 없이 편집되며, 저장 내용은 이 브라우저에만 남습니다. 실제 운영 전 README의 ‘Firebase 연결’ 단계를 완료하세요." }) : null;
    if (demoNote) app.appendChild(demoNote);
    app.appendChild(h("div", { class: "layout" }, tabsEl, mainEl));
    app.appendChild(saveBar);
    render(); updateSaveBar();
  }

  function renderLogin(errText) {
    app.textContent = "";
    var email = h("input", { type: "email", autocomplete: "username", required: true });
    var pw = h("input", { type: "password", autocomplete: "current-password", required: true });
    var err = h("div", { class: "err", role: "alert", text: errText || "" });
    var btn = h("button", { class: "btn primary full", type: "submit", text: "로그인" });
    var form = h("form", { class: "login-card" },
      h("img", { src: "assets/emblem-demo-team.png", alt: "", style: "width:72px;height:72px;margin-bottom:16px" }),
      h("div", { class: "brand" }, "AIRKICK ", h("span", { text: "USA" })),
      h("div", { class: "sub", text: "관리자 로그인 · 콘텐츠 관리" }),
      field("이메일", email), field("비밀번호", pw), btn, err,
      h("button", { class: "link-btn", type: "button", text: "비밀번호를 잊으셨나요?", onclick: function () {
        if (!email.value) { err.textContent = "이메일을 먼저 입력하세요."; return; }
        S.resetPassword(email.value).then(function () { err.style.color = "var(--green)"; err.textContent = "비밀번호 재설정 메일을 보냈습니다."; })
          .catch(function (e) { err.style.color = ""; err.textContent = errMsg(e); });
      } }));
    form.addEventListener("submit", function (e) {
      e.preventDefault(); btn.disabled = true; err.textContent = "";
      S.login(email.value.trim(), pw.value).catch(function (e2) { err.style.color = ""; err.textContent = errMsg(e2); btn.disabled = false; });
    });
    app.appendChild(h("div", { class: "center-screen" }, form));
    email.focus();
  }

  function renderNotAdmin(user) {
    app.textContent = "";
    app.appendChild(h("div", { class: "center-screen" }, h("div", { class: "login-card" },
      h("div", { class: "brand" }, "ACCESS ", h("span", { text: "DENIED" })),
      h("p", { class: "sub", text: user.email + " 계정은 관리자로 등록되어 있지 않습니다." }),
      h("p", { style: "font-size:13px;color:var(--muted)" }, "관리자로 등록하려면 Firebase 콘솔 > Firestore 에서 ", h("code", { text: "admins" }), " 컬렉션에 아래 UID 이름으로 문서를 만드세요."),
      h("p", null, h("code", { text: user.uid })),
      h("button", { class: "btn full", type: "button", text: "로그아웃", onclick: function () { S.logout(); } }))));
  }

  function loading() { app.textContent = ""; app.appendChild(h("div", { class: "center-screen" }, h("div", { class: "spinner" }))); }

  S.onAuth(function (user, isAdmin, e) {
    if (e) return renderLogin("Firebase 연결 실패: " + errMsg(e));
    if (!user) { currentUser = null; state = null; return renderLogin(); }
    if (!isAdmin) return renderNotAdmin(user);
    if (currentUser && currentUser.uid === user.uid && state) return;
    currentUser = user;
    loading();
    S.loadAdmin().then(function (c) { state = c; dirty = false; renderEditor(user); })
      .catch(function (err) { renderLogin("콘텐츠를 불러오지 못했습니다: " + errMsg(err)); });
  });
})();
