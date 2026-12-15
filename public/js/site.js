/* 공개 홈페이지 렌더링 */
(function () {
  var S = window.AKStore;
  var CFG = S.config;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DATA = null;

  /* ---------- helpers ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) el.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
      else el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return el;
  }
  function safeUrl(u) {
    if (!u || typeof u !== "string") return "";
    u = u.trim();
    if (/^(https?:|data:image\/|data:video\/|blob:)/i.test(u)) return u;
    if (/^[\w\-./]+$/.test(u) && u.indexOf("..") === -1) return u; // 상대 경로
    return "";
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function svgUse(id, cls) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg"); if (cls) s.setAttribute("class", cls); s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS(ns, "use"); u.setAttribute("href", "#" + id); s.appendChild(u); return s;
  }
  function photoSlot(url, cls, alt) {
    var slot = h("div", { class: "photo-slot " + (cls || "") });
    var src = safeUrl(url);
    if (src) slot.appendChild(h("img", { src: src, alt: alt || "", loading: "lazy", decoding: "async" }));
    else slot.appendChild(h("div", { class: "photo-empty" }, svgUse("i-photo"), h("span", { text: "PHOTO COMING SOON" })));
    return slot;
  }
  function lines(v) {
    if (Array.isArray(v)) return v.filter(Boolean);
    return String(v || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- render ---------- */
  function renderImages(st) {
    var hero = safeUrl(window.innerWidth < 760 && st.heroImageMobile && st.heroImage === S.defaults.settings.heroImage ? st.heroImageMobile : st.heroImage), end = safeUrl(st.endingImage), proj = safeUrl(st.projectImage), logo = safeUrl(st.logoUrl);
    $(".hero").classList.toggle("has-photo", !!hero);
    $("#heroBg").style.backgroundImage = hero ? "url(\"" + hero.replace(/"/g, "%22") + "\")" : "";
    $("#endingBg").style.backgroundImage = end ? "url(\"" + end.replace(/"/g, "%22") + "\")" : "";
    var pv = $("#projectVisual");
    var old = pv.querySelector("img.pv-img"); if (old) old.remove();
    if (proj) {
      pv.insertBefore(h("img", { class: "pv-img", src: proj, alt: "", loading: "lazy", style: "position:absolute;inset:0;opacity:.55" }), pv.firstChild);
    }
    if (logo) {
      var lg = $("#logo"); lg.textContent = ""; lg.appendChild(h("img", { src: logo, alt: "AIRKICK" }));
      var el = $("#endingLogo"); el.textContent = ""; el.appendChild(h("img", { src: logo, alt: "AIRKICK" })); el.appendChild(h("small", { text: "TAEKWONDO · KOREA → USA" }));
    }
  }

  function renderLeader(L) {
    var box = $("#leader"); box.textContent = "";
    var photo = photoSlot(L.photo, "leader-photo", L.name + " 프로필 사진");
    photo.setAttribute("role", "button"); photo.setAttribute("tabindex", "0");
    photo.setAttribute("aria-label", L.name + " 상세 프로필 보기");
    photo.addEventListener("click", function () { openProfile(L, "PROJECT LEADER"); });
    photo.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProfile(L, "PROJECT LEADER"); } });
    box.appendChild(photo);
    box.appendChild(h("div", null,
      h("div", { class: "leader-role", text: L.role || "GENERAL DIRECTOR" }),
      h("h3", { class: "leader-name", text: L.name }),
      L.nameEn ? h("div", { class: "leader-en", text: L.nameEn }) : null,
      h("ul", { class: "leader-list" }, lines(L.details).map(function (d) { return h("li", { text: d }); })),
      L.bio ? h("p", { class: "leader-bio", text: L.bio }) : null,
      h("button", { class: "link-more", text: "VIEW PROFILE", onclick: function () { openProfile(L, "PROJECT LEADER"); } })
    ));
  }

  function renderLegends(list) {
    var g = $("#legendsGrid"); g.textContent = "";
    list.forEach(function (m, i) {
      var no = pad(i + 1);
      var card = h("button", { class: "legend rv", style: "--d:" + (i % 4) * 0.08 + "s", "aria-label": m.name + " 상세 프로필 보기", onclick: function () { openProfile(m, "LEGEND " + no); } },
        photoSlot(m.photo, "", m.name + " 프로필 사진"),
        h("div", { class: "legend-shade" }),
        h("div", { class: "legend-no", text: no }),
        h("div", { class: "legend-tag", text: "THE 7 LEGENDS" }),
        h("div", { class: "legend-info" },
          h("div", { class: "legend-name", text: m.name }),
          m.nameEn ? h("div", { class: "legend-en", text: m.nameEn }) : null,
          h("div", { class: "legend-line" }),
          h("div", { class: "legend-tagline", text: m.tagline || "" })
        )
      );
      g.appendChild(card);
    });
  }

  function renderSchedule(list) {
    var t = $("#timeline"); t.textContent = "";
    list.forEach(function (s) {
      var long = (s.date || "").length > 6;
      var date = h("div", { class: "tl-date" },
        h("div", { class: "d" + (long ? " dd" : ""), text: s.date || "" }),
        h("div", { class: "w", text: s.day || "" }));
      var body;
      if (s.highlight) {
        body = h("div", { class: "tl-body" },
          h("div", { class: "tl-card" },
            photoSlot(s.image, "", s.tag),
            h("div", { class: "txt" },
              h("span", { class: "key-badge", text: "★ KEY EVENT" }),
              h("div", { class: "tl-tag", text: s.tag || "" }),
              s.title ? h("div", { class: "tl-title", text: s.title }) : null,
              s.desc ? h("div", { class: "tl-desc", text: s.desc }) : null,
              s.place ? h("div", { class: "tl-place", text: s.place }) : null)));
      } else {
        body = h("div", { class: "tl-body" },
          h("div", { class: "tl-tag", text: s.tag || "" }),
          s.title ? h("div", { class: "tl-title", text: s.title }) : null,
          s.desc ? h("div", { class: "tl-desc", text: s.desc }) : null,
          safeUrl(s.image) ? h("div", { style: "margin-top:14px;max-width:520px" }, photoSlot(s.image, "", s.tag)) : null);
      }
      t.appendChild(h("div", { class: "tl rv" + (s.highlight ? " major" : "") }, date, h("span", { class: "tl-dot" }), body));
    });
  }

  function renderProcess(sch) {
    var box = $("#selProcess"); box.textContent = "";
    var steps = (sch.steps || []).filter(function (s) { return s && s.title; });
    box.hidden = !steps.length;
    if (!steps.length) return;
    box.appendChild(h("div", { class: "sp-head rv" },
      h("div", { class: "sp-kicker", text: "SELECTION PROCESS" }),
      sch.stepsTitle ? h("h3", { class: "sp-title", text: sch.stepsTitle }) : null));
    var row = h("ol", { class: "sp-steps" });
    steps.forEach(function (s, i) {
      row.appendChild(h("li", { class: "sp-step rv", style: "--d:" + i * 0.15 + "s" },
        h("div", { class: "sp-no", text: pad(i + 1) }),
        s.en ? h("div", { class: "sp-en", text: s.en }) : null,
        h("div", { class: "sp-name", text: s.title }),
        s.desc ? h("p", { class: "sp-desc", text: s.desc }) : null));
    });
    row.appendChild(h("li", { class: "sp-step sp-final rv", style: "--d:" + steps.length * 0.15 + "s" },
      h("div", { class: "sp-no", text: "★" }),
      h("div", { class: "sp-en", text: "THE NEXT 3 STARS" }),
      h("div", { class: "sp-name", text: "우수선수 3명 선발" }),
      h("p", { class: "sp-desc", text: "미국 피닉스 무대를 함께 경험할 세 명의 주인공" })));
    box.appendChild(row);
    if (sch.stepsNote) box.appendChild(h("p", { class: "sp-note rv", text: sch.stepsNote }));
  }

  function renderStars(stars, sch) {
    renderProcess(sch || {});
    var box = $("#starCards"); box.textContent = "";
    stars.slice(0, 3).forEach(function (s, i) {
      var label = "STAR " + pad(i + 1);
      var card;
      if (s.revealed && s.consent && s.name) {
        card = h("div", { class: "star-card revealed rv-scale", style: "--d:" + i * 0.15 + "s" },
          photoSlot(s.photo, "", s.name),
          h("div", { class: "star-top", text: label }),
          h("div", { class: "info" }, h("div", { class: "nm", text: s.name }), s.intro ? h("div", { class: "it", text: s.intro }) : null));
      } else {
        card = h("div", { class: "star-card rv-scale", style: "--d:" + i * 0.15 + "s", "aria-label": label + " 공개 예정" },
          h("div", { class: "star-top", text: label }),
          h("div", { class: "star-q", "aria-hidden": "true", text: "?" }),
          h("div", { class: "star-soon" }, "COMING SOON", h("small", { text: "추후 공개" })));
      }
      box.appendChild(card);
    });

    $("#schStatus").textContent = sch.status || "추후 공개 예정";
    $("#schStatus").hidden = !sch.status;
    var rows = $("#schRows"); rows.textContent = "";
    (sch.notices || []).forEach(function (n) {
      rows.appendChild(h("div", { class: "sch-row" }, h("dt", { text: n.label }), h("dd", { text: n.value || "추후 공개 예정" })));
    });
    rows.classList.toggle("odd", (sch.notices || []).length % 2 === 1);
    var an = $("#schAnnounce");
    an.textContent = sch.announcement || ""; an.hidden = !sch.announcement;
  }

  function renderMoments(items) {
    var sec = $("#moments"), g = $("#momentsGrid"); g.textContent = "";
    items = (items || []).filter(function (it) { return it && safeUrl(it.src); });
    sec.hidden = !items.length;
    items.forEach(function (it, i) {
      var src = safeUrl(it.src);
      g.appendChild(h("figure", { class: "moment rv", style: "--d:" + (i % 4) * 0.1 + "s" },
        h("img", { src: src, alt: it.caption || "에어킥 활동 사진", loading: "lazy", decoding: "async" }),
        h("figcaption", null, it.date ? h("time", { text: it.date }) : null, h("span", { text: it.caption || "" })),
        h("button", { class: "g-open", "aria-label": (it.caption || "사진") + " 크게 보기", onclick: function () { openLightbox(src, it.caption); } })));
    });
  }

  function renderVenues(list) {
    var box = $("#venues"); box.textContent = "";
    list = list || [];
    $(".venues-head").hidden = !list.length;
    list.forEach(function (v, i) {
      box.appendChild(h("article", { class: "venue rv", style: "--d:" + i * 0.15 + "s" },
        h("div", { class: "venue-media" },
          photoSlot(v.image, "", v.title),
          h("div", { class: "venue-shade" }),
          v.credit && v.image ? h("span", { class: "venue-credit", text: v.credit }) : null,
          h("div", { class: "venue-cap" },
            h("div", { class: "venue-num gold-text", text: v.capacity || "" }),
            h("div", { class: "venue-unit", text: v.unit || "" }))),
        h("div", { class: "venue-body" },
          h("div", { class: "venue-tag", text: v.tag || "" }),
          h("h4", { class: "venue-title", text: v.title || "" }),
          h("div", { class: "venue-meta" },
            v.nameKo ? h("span", { class: "venue-ko", text: v.nameKo }) : null,
            v.capacityKo ? h("span", { class: "venue-chip", text: v.capacityKo }) : null),
          v.city ? h("div", { class: "venue-city", text: "📍 " + v.city }) : null,
          v.dates ? h("div", { class: "venue-dates", text: v.dates }) : null,
          v.desc ? h("p", { class: "venue-desc", text: v.desc }) : null,
          lines(v.features).length ? h("ul", { class: "venue-feat" }, lines(v.features).map(function (f) { return h("li", { text: f }); })) : null)));
    });
  }

  function ytId(u) {
    var m = String(u || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
    return m ? m[1] : null;
  }
  function renderGallery(items) {
    var sec = $("#gallery"), g = $("#galleryGrid"); g.textContent = "";
    items = (items || []).filter(function (it) { return it && (safeUrl(it.src) || ytId(it.src)); });
    sec.hidden = !items.length;
    $$("#navLinks .nav-gallery").forEach(function (x) { x.remove(); });
    items.forEach(function (it, i) {
      var cap = (it.caption || it.date) ? h("div", { class: "g-cap" }, it.date ? h("time", { text: it.date }) : null, it.caption || "") : null;
      var yid = ytId(it.src);
      var el;
      if (it.type === "video" || yid) {
        var media = yid
          ? h("iframe", { src: "https://www.youtube-nocookie.com/embed/" + yid + "?rel=0&playsinline=1", title: it.caption || "영상", allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen", allowfullscreen: true, loading: "lazy" })
          : h("video", { src: safeUrl(it.src), controls: true, playsinline: true, preload: "metadata" });
        el = h("div", { class: "g-item video rv", style: "--d:" + (i % 3) * 0.08 + "s" }, h("div", { class: "g-media", style: "aspect-ratio:16/9" }, media), cap);
      } else {
        el = h("div", { class: "g-item rv", style: "--d:" + (i % 3) * 0.08 + "s" },
          h("div", { class: "g-media" }, h("img", { src: safeUrl(it.src), alt: it.caption || "현지 사진", loading: "lazy" })),
          cap,
          h("button", { class: "g-open", "aria-label": "크게 보기", onclick: function () { openLightbox(safeUrl(it.src), it.caption); } }));
      }
      g.appendChild(el);
    });
  }

  /* ---------- modal ---------- */
  var lastFocus = null;
  function openProfile(m, label) {
    lastFocus = document.activeElement;
    var ph = $("#modalPhoto"); ph.textContent = "";
    var src = safeUrl(m.photo);
    if (src) ph.appendChild(h("img", { src: src, alt: m.name + " 프로필 사진" }));
    else ph.appendChild(h("div", { class: "photo-empty" }, svgUse("i-photo"), h("span", { text: "PHOTO COMING SOON" })));
    var body = $("#modalBody"); body.textContent = "";
    var det = lines(m.details);
    body.appendChild(h("div", { class: "modal-no", text: label }));
    body.appendChild(h("h3", { class: "modal-name", id: "modalName", text: m.name }));
    if (m.nameEn) body.appendChild(h("div", { class: "modal-en", text: m.nameEn }));
    if (m.role && label === "PROJECT LEADER") body.appendChild(h("div", { class: "modal-tagline", text: m.role }));
    if (m.tagline) body.appendChild(h("div", { class: "modal-tagline", text: m.tagline }));
    if (det.length) body.appendChild(h("ul", null, det.map(function (d) { return h("li", { text: d }); })));
    if (m.bio) body.appendChild(h("p", { class: "modal-bio", text: m.bio }));
    if (!det.length && !m.bio) body.appendChild(h("p", { class: "modal-bio", style: "color:var(--dim);font-size:14px", text: "세부 프로필은 추후 업데이트됩니다." }));
    $("#modal").classList.add("open");
    document.body.style.overflow = "hidden";
    $(".modal-close").focus();
  }
  function closeModal() {
    $("#modal").classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function openLightbox(src, cap) {
    var lb = $("#lightbox"); lb.querySelector("img").src = src; lb.querySelector("p").textContent = cap || "";
    lb.classList.add("open"); document.body.style.overflow = "hidden";
  }
  $("#lightbox").addEventListener("click", function () { this.classList.remove("open"); document.body.style.overflow = ""; });
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if ($("#modal").classList.contains("open")) closeModal();
      if ($("#lightbox").classList.contains("open")) $("#lightbox").click();
      if ($("#nav").classList.contains("open")) toggleNav(false);
    }
  });

  /* ---------- countdown ---------- */
  function kstDayNumber(t) { return Math.floor((t + 9 * 3600e3) / 864e5); }
  var cdToken = 0;
  function startCountdown(st) {
    var my = ++cdToken;
    var dep = Date.parse(st.departureAt), ret = Date.parse(st.returnAt);
    if (isNaN(dep)) dep = Date.parse(S.defaults.settings.departureAt);
    if (isNaN(ret)) ret = Date.parse(S.defaults.settings.returnAt);
    var els = {}; $$("#cdBoxes .cd-num").forEach(function (e) { els[e.dataset.u] = e; });
    function tick() {
      if (my !== cdToken) return;
      var now = Date.now();
      if (now < dep) {
        var diff = dep - now;
        var d = Math.floor(diff / 864e5), hh = Math.floor(diff / 3600e3) % 24, mm = Math.floor(diff / 60e3) % 60, ss = Math.floor(diff / 1e3) % 60;
        els.d.textContent = d < 10 ? pad(d) : d; els.h.textContent = pad(hh); els.m.textContent = pad(mm); els.s.textContent = pad(ss);
        var dd = kstDayNumber(dep) - kstDayNumber(now);
        $("#cdDday").textContent = dd <= 0 ? "D-DAY" : "D-" + dd;
        $("#cdLabel").textContent = "DEPARTURE COUNTDOWN";
        $("#cdBoxes").hidden = false;
      } else if (now < ret) {
        var day = kstDayNumber(now) - kstDayNumber(dep) + 1;
        $("#cdLabel").textContent = "THE JOURNEY IS ON";
        $("#cdDday").textContent = "DAY " + day + " · LIVE FROM PHOENIX";
        $("#cdBoxes").hidden = true;
      } else {
        $("#cdLabel").textContent = "THANK YOU";
        $("#cdDday").textContent = "MISSION COMPLETE";
        $("#cdBoxes").hidden = true;
        return;
      }
      setTimeout(tick, 1000 - (Date.now() % 1000));
    }
    tick();
  }

  /* ---------- share ---------- */
  function shareUrl() {
    var u = CFG.siteUrl || (location.origin + location.pathname);
    if (/^file:/i.test(u)) u = location.href.split("#")[0];
    return u;
  }
  var SHARE_TITLE = "2027 AIRKICK USA T.K.D DEMO SUMMIT";
  var SHARE_DESC = "대한민국을 넘어 세계로, 에어킥의 새로운 역사가 시작됩니다. 2027.02.03 — 02.09 PHOENIX, ARIZONA, USA";

  function copyLink() {
    var url = shareUrl();
    var done = function () { toast("링크가 복사되었습니다. 카카오톡 대화창에 붙여넣어 주세요."); };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(url).then(done, function () { legacyCopy(url); done(); });
    legacyCopy(url); done();
  }
  function legacyCopy(text) {
    var ta = h("textarea", { style: "position:fixed;opacity:0;top:0" }); ta.value = text;
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove();
  }
  function kakaoShare() {
    var url = shareUrl();
    if (CFG.kakaoJsKey && /^https?:/i.test(url)) {
      return S.loadScript("https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js").then(function () {
        if (!window.Kakao.isInitialized()) window.Kakao.init(CFG.kakaoJsKey);
        var img = new URL("assets/og-image.jpg", url).href;
        window.Kakao.Share.sendDefault({
          objectType: "feed",
          content: { title: SHARE_TITLE, description: SHARE_DESC, imageUrl: img, imageWidth: 1200, imageHeight: 630, link: { mobileWebUrl: url, webUrl: url } },
          buttons: [{ title: "홈페이지 보기", link: { mobileWebUrl: url, webUrl: url } }]
        });
      }).catch(function (e) { console.warn(e); nativeShare(); });
    }
    nativeShare();
  }
  function nativeShare() {
    var url = shareUrl();
    if (navigator.share && /^https?:/i.test(url)) {
      navigator.share({ title: SHARE_TITLE, text: SHARE_DESC, url: url }).catch(function (e) { if (e && e.name !== "AbortError") copyLink(); });
    } else copyLink();
  }
  $$("[data-share]").forEach(function (b) { b.addEventListener("click", function () { b.dataset.share === "kakao" ? kakaoShare() : nativeShare(); }); });
  $$("[data-copy]").forEach(function (b) { b.addEventListener("click", copyLink); });

  /* ---------- nav ---------- */
  var nav = $("#nav"), burger = $("#burger");
  function toggleNav(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { toggleNav(!nav.classList.contains("open")); });
  $$("#navLinks a, .logo").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return;
      var target = id === "#top" ? document.body : $(id);
      if (!target) return;
      e.preventDefault();
      toggleNav(false);
      var y = id === "#top" ? 0 : target.getBoundingClientRect().top + window.scrollY - (nav.offsetHeight - 1);
      window.scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", id === "#top" ? location.pathname : id);
    });
  });
  var progress = $("#progress"), fab = $("#fab");
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 30);
    progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    fab.classList.toggle("show", y > innerHeight * 0.8);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var sectionIds = ["project", "legends", "schedule", "stars", "vision"];
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) $$("#navLinks a").forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sectionIds.forEach(function (id) { var el = document.getElementById(id); if (el) secObs.observe(el); });
  }

  /* ---------- reveal ---------- */
  var rvObs = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rvObs.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function observeReveals() {
    $$(".rv:not(.in), .rv-scale:not(.in), .rv-line:not(.in)").forEach(function (el) { rvObs ? rvObs.observe(el) : el.classList.add("in"); });
  }

  /* count-up */
  function countUp() {
    $$("[data-count]").forEach(function (el) {
      var to = +el.dataset.count, t0 = 0, dur = 1400, done = false;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      function step() {
        if (done) return;
        var p = Math.min(1, (Date.now() - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step); else done = true;
      }
      setTimeout(function () { t0 = Date.now(); requestAnimationFrame(step); }, 600);
      setTimeout(function () { done = true; el.textContent = to; }, 600 + dur + 400);
    });
  }

  if (S.DEMO) {
    document.body.classList.add("has-demo");
    document.body.appendChild(h("div", { class: "demo-bar", text: "데모 모드 · Firebase 미연결 — 관리자 수정 내용이 이 브라우저에만 저장됩니다 (README 참고)" }));
  }

  /* ---------- boot ---------- */
  function renderAll(c) {
    DATA = c;
    renderImages(c.settings || {});
    renderLeader(c.leader);
    renderLegends(c.legends || []);
    renderSchedule(c.schedule || []);
    renderVenues(c.venues || []);
    renderMoments(c.moments || []);
    renderStars(c.stars || [], c.scholarship || {});
    renderGallery(c.gallery || []);
    observeReveals();
  }
  /* ---------- PROJECT 카드(PERFORMANCE · EDUCATION) → 소개 영상 ---------- */
  (function () {
    var box = $("#videoBox"), cards = document.querySelectorAll(".pillar-video[data-video]");
    if (!box || !cards.length) return;
    var v = box.querySelector("video"), msg = box.querySelector(".vbox-msg"), current = null;
    function showMsg() { if (v.getAttribute("src")) msg.hidden = false; }
    v.addEventListener("error", showMsg);
    v.addEventListener("loadeddata", function () { if (!v.videoWidth) showMsg(); });
    function open(card) {
      var src = card.getAttribute("data-video");
      current = card;
      msg.hidden = true;
      msg.querySelector("a").href = src;
      box.setAttribute("aria-label", card.getAttribute("data-title") || "소개 영상");
      if (v.getAttribute("src") !== src) {
        v.poster = card.getAttribute("data-poster") || "";
        v.src = src;
      }
      box.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(function () { box.classList.add("open"); });
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      box.querySelector(".vbox-close").focus();
    }
    function close() {
      v.pause();
      box.classList.remove("open"); box.hidden = true;
      document.body.style.overflow = "";
      if (current) current.focus();
    }
    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener("click", function () { open(card); });
      card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(card); } });
    });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.closest(".vbox-close")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });
  })();

  var cdSettings = S.defaults.settings;
  startCountdown(cdSettings);
  countUp();

  // 저장된 콘텐츠를 불러와 그림. 네트워크가 느리면 3초 후 기본값으로 먼저 표시하고, 도착하면 갱신.

  var fallback = setTimeout(function () { renderAll(S.clone(S.defaults)); }, 3000);
  S.loadPublic().then(function (c) {
    clearTimeout(fallback);
    renderAll(c);

    var st = c.settings || {};
    if (st.departureAt !== cdSettings.departureAt || st.returnAt !== cdSettings.returnAt) { cdSettings = st; startCountdown(st); }
  });
})();
