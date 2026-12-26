/*
  Boots Mr. Shots only where it makes sense.
  - Desktop with a mouse, WebGL and motion allowed: the live 3D character,
    loaded after the page has settled (Three.js is ~175 KB compressed).
  - Phones, tablets, reduced motion or no WebGL: a still portrait of him in the
    timeline pill (tap for his line). No 3D is downloaded.
  He reacts to the section in view (cp:section from studio.js), says a line,
  and takes your photo if you click him. He can be hidden; the choice is remembered.
*/
(function () {
  "use strict";
  var LINES = {
    opening: "Hi, I’m Mr. Shots. I’ll be your little guide today.",
    clients: "On location. These are the people I’ve shot for.",
    featured: "Rolling on the favourites.",
    editing: "Action! Then straight into the edit.",
    photography: "Hold still… got it.",
    videography: "Rolling. Quiet on set, please.",
    testimonials: "The best part of the job? The people behind the frames.",
    craft: "Every frame takes a bit of all of this.",
    contact: "That’s a wrap. Let’s make the next one together.",
    visitor: "Got your good side."
  };
  var POSTER = "../assets/creative/mr-shots.png";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  function hasWebGL() {
    try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
  }
  var live = fine && !reduce && !saveData && innerWidth >= 1024 && hasWebGL();
  var section = "opening", api = null, sayTimer = 0;

  /* ---------- Stage (desktop) ---------- */
  var stage = document.createElement("div");
  stage.className = "shotz"; stage.id = "shotz";
  stage.innerHTML =
    '<p class="shotz-say" aria-hidden="true"></p>' +
    (live ? '<canvas aria-hidden="true"></canvas>' : '<img class="shotz-still" src="' + POSTER + '" alt="" width="150" height="190">') +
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
    if (api) {
      api.setState(section);
      var hue = getComputedStyle(document.getElementById(section === "opening" ? "clients" : section) || document.body).getPropertyValue("--hue").trim();
      if (hue) api.setTint(hue);
    }
    if (desktop && !stage.hidden && !said[section]) { said[section] = 1; speak(section); }
  });

  /* ---------- Step aside over content ----------
     If the corner he stands in is over a button, link, thumbnail or card, he fades right
     back and lets clicks pass through, so he never blocks anything. */
  var SOLID = "a, button, input, textarea, select, .card, .photo, .client, .dc-clip, .tm-card, .chip, video, img";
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

  /* ---------- Load the 3D character after the page settles ---------- */
  if (!live || !desktop) return;
  function boot() {
    var opts = { flash: function (s) { if (window.CPStudio) window.CPStudio.flash(s == null ? 0.3 : s); } };
    var GLB = (window.CREATIVE_DATA && window.CREATIVE_DATA.mascotModel) || "";
    import("./shotz.js").then(function (m) {
      return GLB ? m.mountGLB(stage, opts, GLB).catch(function () { return m.mount(stage, opts); }) : m.mount(stage, opts);
    }).then(function (mounted) {
      api = mounted;
      window.__shotz = { get state() { return section; }, api: api };
      stage.classList.add("ready");
      api.setState(section);
      if (stage.hidden) api.pause();
      setTimeout(function () { if (!said.opening && section === "opening") { said.opening = 1; speak("opening"); } }, 2200);
    }).catch(function (err) {
      // No 3D after all: fall back to the still portrait
      stage.querySelector("canvas").outerHTML = '<img class="shotz-still" src="' + POSTER + '" alt="" width="150" height="190">';
      stage.classList.add("ready");
      if (window.console) console.warn("Mr. Shots 3D unavailable:", err && err.message);
    });
  }
  var start = function () { setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(boot, { timeout: 1500 }); else boot(); }, 600); };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
