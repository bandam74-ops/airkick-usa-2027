/* 데이터 계층: Firebase(실서비스) 또는 데모 모드(localStorage) */
(function () {
  var CFG = window.AIRKICK_CONFIG || {};
  var DEFAULTS = window.AK_DEFAULTS;
  var FB_VER = "10.12.2";
  var FB_BASE = "https://www.gstatic.com/firebasejs/" + FB_VER + "/";
  var DEMO = !(CFG.firebase && CFG.firebase.apiKey);
  var LS_PUB = "airkick.content.v1";
  var LS_PRIV = "airkick.private.v1";

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function merge(base, over) {
    if (over === undefined || over === null) return clone(base);
    if (Array.isArray(base) || Array.isArray(over)) return clone(over);
    if (typeof base === "object" && base && typeof over === "object") {
      var out = clone(base);
      Object.keys(over).forEach(function (k) {
        out[k] = (k in base) ? merge(base[k], over[k]) : clone(over[k]);
      });
      return out;
    }
    return over;
  }

  var loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = src; s.async = false;
      s.onload = res;
      s.onerror = function () { delete loaded[src]; rej(new Error("스크립트 로드 실패: " + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }

  var appReady = null;
  function fbApp(parts) {
    if (!appReady) {
      appReady = loadScript(FB_BASE + "firebase-app-compat.js").then(function () {
        if (!firebase.apps.length) firebase.initializeApp(CFG.firebase);
        return firebase;
      });
    }
    return appReady.then(function () {
      return Promise.all(parts.map(function (p) { return loadScript(FB_BASE + "firebase-" + p + "-compat.js"); }));
    }).then(function () { return firebase; });
  }

  function lsGet(key) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function lsSet(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); }
    catch (e) { throw new Error("브라우저 저장 공간이 부족합니다. (데모 모드는 사진 용량 제한이 있습니다)"); }
  }

  /* ---------- 공개 콘텐츠 ---------- */
  function loadPublic() {
    if (DEMO) return Promise.resolve(merge(DEFAULTS, lsGet(LS_PUB)));
    return fbApp(["firestore"]).then(function (fb) {
      return fb.firestore().collection("site").doc("content").get();
    }).then(function (snap) {
      return merge(DEFAULTS, snap.exists ? snap.data() : null);
    }).catch(function (e) {
      console.warn("[AIRKICK] 콘텐츠 로드 실패, 기본값 사용", e);
      return clone(DEFAULTS);
    });
  }

  /* ---------- 관리자용 (미공개 우수선수 정보 포함) ---------- */
  function loadAdmin() {
    var pubP, privP;
    if (DEMO) {
      pubP = Promise.resolve(lsGet(LS_PUB));
      privP = Promise.resolve(lsGet(LS_PRIV));
    } else {
      pubP = fbApp(["firestore"]).then(function (fb) { return fb.firestore().collection("site").doc("content").get(); })
        .then(function (s) { return s.exists ? s.data() : null; });
      privP = fbApp(["firestore"]).then(function (fb) { return fb.firestore().collection("private").doc("stars").get(); })
        .then(function (s) { return s.exists ? s.data() : null; });
    }
    return Promise.all([pubP, privP]).then(function (r) {
      var c = merge(DEFAULTS, r[0]);
      if (r[1] && Array.isArray(r[1].stars)) c.stars = r[1].stars;
      return c;
    });
  }

  /* 미공개 우수선수 정보는 공개 문서에 절대 포함하지 않음 */
  function splitForSave(content) {
    var data = clone(content);
    var privStars = data.stars;
    var pubStars = privStars.map(function (s) {
      return (s.revealed && s.consent) ? { revealed: true, consent: true, name: s.name || "", intro: s.intro || "", photo: s.photo || "" } : { revealed: false };
    });
    data.stars = pubStars;
    data.updatedAt = new Date().toISOString();
    return { pub: data, priv: { stars: privStars, updatedAt: data.updatedAt } };
  }

  function save(content) {
    var parts = splitForSave(content);
    if (DEMO) {
      lsSet(LS_PUB, parts.pub);
      lsSet(LS_PRIV, parts.priv);
      return Promise.resolve();
    }
    return fbApp(["firestore"]).then(function (fb) {
      var db = fb.firestore();
      var batch = db.batch();
      batch.set(db.collection("site").doc("content"), parts.pub);
      batch.set(db.collection("private").doc("stars"), parts.priv);
      return batch.commit();
    });
  }

  function resetDemo() { try { localStorage.removeItem(LS_PUB); localStorage.removeItem(LS_PRIV); } catch (e) {} }

  /* ---------- 인증 ---------- */
  function onAuth(cb) {
    if (DEMO) { cb({ email: "demo@local", demo: true }, true); return; }
    fbApp(["auth", "firestore"]).then(function (fb) {
      fb.auth().onAuthStateChanged(function (user) {
        if (!user) return cb(null, false);
        fb.firestore().collection("admins").doc(user.uid).get()
          .then(function (s) { cb(user, s.exists); })
          .catch(function () { cb(user, false); });
      });
    }).catch(function (e) { cb(null, false, e); });
  }
  function login(email, pw) {
    return fbApp(["auth"]).then(function (fb) {
      return fb.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL)
        .then(function () { return fb.auth().signInWithEmailAndPassword(email, pw); });
    });
  }
  function logout() { if (DEMO) return Promise.resolve(); return fbApp(["auth"]).then(function (fb) { return fb.auth().signOut(); }); }
  function resetPassword(email) { return fbApp(["auth"]).then(function (fb) { return fb.auth().sendPasswordResetEmail(email); }); }

  /* ---------- 파일 업로드 ---------- */
  function resizeImage(file, maxSize, quality) {
    return new Promise(function (res, rej) {
      if (!/^image\/(jpeg|png|webp|heic|heif)/i.test(file.type)) return res(file);
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        var scale = Math.min(1, maxSize / Math.max(w, h));
        var c = document.createElement("canvas");
        c.width = Math.round(w * scale); c.height = Math.round(h * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? res(b) : rej(new Error("이미지 변환 실패")); }, "image/jpeg", quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }

  function blobToDataUrl(b) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b);
    });
  }

  /* folder: "uploads/..." (공개) 또는 "private/..." (미공개 우수선수) */
  function upload(file, folder, onProgress) {
    var isVideo = /^video\//.test(file.type);
    var isImage = /^image\//.test(file.type);
    if (!isVideo && !isImage) return Promise.reject(new Error("이미지 또는 영상 파일만 업로드할 수 있습니다."));
    if (DEMO) {
      if (isVideo) return Promise.reject(new Error("데모 모드에서는 영상 업로드가 불가합니다. 유튜브 링크를 사용하거나 Firebase를 연결하세요."));
      return resizeImage(file, 1200, 0.78).then(blobToDataUrl);
    }
    var prep = isImage ? resizeImage(file, 2000, 0.86) : Promise.resolve(file);
    return Promise.all([prep, fbApp(["storage"])]).then(function (r) {
      var blob = r[0], fb = r[1];
      var ext = isImage ? (blob.type === "image/jpeg" ? "jpg" : (file.name.split(".").pop() || "img")) : (file.name.split(".").pop() || "mp4");
      var path = folder.replace(/\/$/, "") + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext.toLowerCase();
      var ref = fb.storage().ref(path);
      var task = ref.put(blob, { contentType: blob.type || file.type, cacheControl: "public,max-age=31536000" });
      return new Promise(function (res, rej) {
        task.on("state_changed", function (s) {
          if (onProgress && s.totalBytes) onProgress(s.bytesTransferred / s.totalBytes);
        }, rej, function () { ref.getDownloadURL().then(res, rej); });
      });
    });
  }

  window.AKStore = {
    DEMO: DEMO,
    config: CFG,
    defaults: DEFAULTS,
    clone: clone,
    loadPublic: loadPublic,
    loadAdmin: loadAdmin,
    save: save,
    resetDemo: resetDemo,
    onAuth: onAuth,
    login: login,
    logout: logout,
    resetPassword: resetPassword,
    upload: upload,
    loadScript: loadScript
  };
})();
