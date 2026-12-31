/*
  Mr. Shots, the little guide on the creative page.
  - Desktop with a mouse: his rendered poses (assets/creative/mr-shots/*.webp, ~75 KB in all).
    He changes pose with the section in view, breathes and sways a little, and takes your
    photo if you click him. These are images with gentle motion, not a 3D model.
  - If a 3D model is set in data/projects.js (mascotModel) and WebGL is available, that is used instead.
  - Phones and tablets: his portrait in the timeline pill (tap for his line).
  He fades back over buttons, links and thumbnails, and can be hidden; the choice is remembered.
*/
(function () {
  "use strict";
  var LINES = {
    chalo: "Bag’s packed. Chalo chalein?",
    opening: "Hi, I’m Mr. Shots. I’ll be your little guide today.",
    clients: "Hi, I’m Mr. Shots! These are the people I’ve shot for.",
    featured: "On location. Start with the favourites.",
    editing: "Action! Then straight into the edit.",
    photography: "Hold still… got it.",
    videography: "Rolling. Quiet on set, please.",
    testimonials: "The best part of the job? The people behind the frames.",
    craft: "My kit. The laptop does most of the magic.",
    contact: "That’s a wrap. Let’s make the next one together.",
    visitor: "Got your good side."
  };
  var POSTER = "../assets/creative/mr-shots.png";
  var POSES = ["welcome", "travel", "location", "action", "shooting", "director", "editing"];
  var SECTION_POSE = { opening: "welcome", clients: "travel", featured: "location", editing: "action", photography: "shooting", testimonials: "director", craft: "editing", contact: "welcome", chalo: "travel" };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  function hasWebGL() {
    try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
  }
  var MODEL = (window.CREATIVE_DATA && window.CREATIVE_DATA.mascotModel) || "";
  var live = !!MODEL && fine && !reduce && !saveData && innerWidth >= 1024 && hasWebGL();
  var section = "opening", api = null, sayTimer = 0;

  /* ---------- Stage (desktop) ---------- */
  var stage = document.createElement("div");
  stage.className = "shotz"; stage.id = "shotz";
  stage.innerHTML =
    '<p class="shotz-say" aria-hidden="true"></p>' +
    (live ? '<canvas aria-hidden="true"></canvas>' : '<div class="shotz-fig" aria-hidden="true">' + POSES.map(function (p) {
      return '<img src="../assets/creative/mr-shots/' + p + '.webp" alt="" width="239" height="328" decoding="async" data-pose="' + p + '">';
    }).join("") + "</div>") +
    '<button class="shotz-hit" type="button" aria-label="Mr. Shots, your personal cameraman. Click and he takes your photo."></button>' +
    '<p class="shotz-tag" aria-hidden="true"><b>Mr. Shots</b><span>Your personal cameraman</span></p>' +
    '<button class="shotz-hide" type="button" aria-label="Hide Mr. Shots"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>';
  var show = document.createElement("button");
  show.type = "button"; show.className = "shotz-show"; show.hidden = true;
  show.innerHTML = '<span class="shotz-show-ic" aria-hidden="true"></span>Mr. Shots';
  show.setAttribute("aria-label", "Show Mr. Shots");

  var desktop = innerWidth >= 1024 && fine;
  if (desktop) { document.body.appendChild(stage); document.body.appendChild(show); document.body.classList.add("has-shotz"); }
  var say = stage.querySelector(".shotz-say");

  function speak(id) {
    var text = LINES[id]; if (!text) return;
    var el = desktop ? say : bubble;
    if (!el) return;
    el.textContent = text; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    clearTimeout(sayTimer); sayTimer = setTimeout(function () { el.classList.remove("on"); }, 4200);
  }

  function setHidden(h) {
    stage.hidden = h; show.hidden = !h; store.set("shotz-hidden", h ? "1" : "");
    document.body.classList.toggle("has-shotz", !h);
    if (api) { if (h) api.pause(); else api.resume(); }
  }
  stage.querySelector(".shotz-hide").addEventListener("click", function () { setHidden(true); show.focus(); });
  show.addEventListener("click", function () { setHidden(false); stage.querySelector(".shotz-hit").focus(); });
  if (desktop && store.get("shotz-hidden") === "1") setHidden(true);

  var backTimer = 0;
  stage.querySelector(".shotz-hit").addEventListener("click", function () {
    speak("visitor");
    if (api) { api.react(); clearTimeout(backTimer); backTimer = setTimeout(function () { api.setState(section); }, 2600); }
    else if (window.CPStudio) window.CPStudio.flash(0.4);
  });

  /* ---------- Phones and tablets: a still portrait in the timeline pill ---------- */
  var bubble = null;
  if (!desktop) {
    var av = document.getElementById("tl-avatar");
    if (av) {
      av.hidden = false; av.style.backgroundImage = "url(" + POSTER + ")";
      bubble = document.createElement("p"); bubble.className = "shotz-bubble"; bubble.setAttribute("aria-live", "polite");
      document.getElementById("timeline").appendChild(bubble);
      av.addEventListener("click", function () { speak(section); if (window.CPStudio) window.CPStudio.flash(0.3); });
    }
  }

  /* ---------- Section changes ---------- */
  var said = {};
  document.addEventListener("cp:section", function (e) {
    section = e.detail.id;
    // the hero banner already shows him, so the mini version waits for the next section
    stage.classList.toggle("off-stage", section === "opening");
    if (api) {
      api.setState(section);
      var hue = getComputedStyle(document.getElementById(section === "opening" ? "clients" : section) || document.body).getPropertyValue("--hue").trim();
      if (hue) api.setTint(hue);
    }
    if (desktop && !stage.hidden && section !== "opening" && !said[section]) { said[section] = 1; speak(section); }
  });

  /* ---------- Step aside over content ----------
     If the corner he stands in is over a button, link, thumbnail or card, he fades right
     back and lets clicks pass through, so he never blocks anything. */
  var SOLID = "a, button, input, textarea, select, .card, .photo, .client, .dc-clip, .tm-card, .tk-card, .chip, video, img";
  var shyTick = false;
  function checkShy() {
    shyTick = false;
    if (!desktop || stage.hidden) return;
    var r = stage.getBoundingClientRect(), hit = false;
    var xs = [0.3, 0.5, 0.7], ys = [0.25, 0.5, 0.75, 0.92];
    for (var i = 0; i < xs.length && !hit; i++) for (var j = 0; j < ys.length && !hit; j++) {
      var els = document.elementsFromPoint(r.left + r.width * xs[i], r.top + r.height * ys[j]);
      for (var k = 0; k < els.length; k++) {
        var el = els[k];
        if (stage.contains(el) || el.closest(".tl, .cursor, .fx, .ambient, .shotz-show")) continue;
        if (el.closest(SOLID)) hit = true;
        break;
      }
    }
    stage.classList.toggle("shy", hit);
  }
  function requestShy() { if (!shyTick) { shyTick = true; requestAnimationFrame(checkShy); } }
  addEventListener("scroll", requestShy, { passive: true });
  addEventListener("resize", requestShy);
  setTimeout(requestShy, 1500);

  /* ---------- Pause when out of sight ---------- */
  function sync() {
    if (!api) return;
    var off = document.hidden || stage.hidden || document.body.classList.contains("locked");
    if (off) api.pause(); else api.resume();
  }
  document.addEventListener("visibilitychange", sync);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* ---------- His rendered poses ---------- */
  function mountSprites() {
    var fig = stage.querySelector(".shotz-fig"), imgs = {}, cur = "";
    [].forEach.call(fig.querySelectorAll("img"), function (im) { imgs[im.dataset.pose] = im; });
    function pose(p) {
      if (!imgs[p] || p === cur) return;
      if (cur) imgs[cur].classList.remove("on");
      imgs[p].classList.add("on"); cur = p;
      fig.classList.remove("hop"); void fig.offsetWidth; fig.classList.add("hop");
    }
    return {
      setState: function (id) { pose(SECTION_POSE[id] || "welcome"); },
      setTint: function () {},
      pause: function () { fig.classList.add("still"); },
      resume: function () { fig.classList.remove("still"); },
      react: function () {
        pose("shooting");
        setTimeout(function () { if (window.CPStudio) window.CPStudio.flash(0.35); }, 450);
      }
    };
  }
  function ready(mounted) {
    api = mounted;
    window.__shotz = { get state() { return section; }, api: api };
    stage.classList.add("ready");
    api.setState(section);
    if (stage.hidden) api.pause();
    sync(); requestShy();
    stage.classList.toggle("off-stage", section === "opening");
  }
  if (desktop && !live) {
    var imgsReady = function () { ready(mountSprites()); };
    if (document.readyState === "complete") setTimeout(imgsReady, 400); else addEventListener("load", function () { setTimeout(imgsReady, 400); });
    return;
  }

  /* ---------- Or a 3D model, if one is set ---------- */
  if (!live || !desktop) return;
  function boot() {
    var opts = { flash: function (s) { if (window.CPStudio) window.CPStudio.flash(s == null ? 0.3 : s); } };
    import("./shotz.js").then(function (m) { return m.mountGLB(stage, opts, MODEL); }).then(ready).catch(function (err) {
      // The model didn't load: use his rendered poses instead
      stage.querySelector("canvas").outerHTML = '<div class="shotz-fig" aria-hidden="true">' + POSES.map(function (p) {
        return '<img src="../assets/creative/mr-shots/' + p + '.webp" alt="" width="239" height="328" data-pose="' + p + '">';
      }).join("") + "</div>";
      ready(mountSprites());
      if (window.console) console.warn("Mr. Shots model unavailable:", err && err.message);
    });
  }
  var start = function () { setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(boot, { timeout: 1500 }); else boot(); }, 600); };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
