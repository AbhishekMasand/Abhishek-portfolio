/*
  Boots Mr. Shotz only where it makes sense.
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
    opening: "Hi, I’m Mr. Shotz, your personal cameraman. Shall we roll?",
    clients: "Say cheese. These are the people I’ve shot for.",
    featured: "Start here. These are the favourites.",
    editing: "Into the edit suite. This is where it all comes together.",
    photography: "Hold still… got it.",
    videography: "Rolling. Quiet on set, please.",
    testimonials: "The best part of the job? The people behind the frames.",
    craft: "Every frame takes a bit of all of this.",
    contact: "That’s a wrap. Let’s make the next one together.",
    visitor: "Got your good side."
  };
  var POSTER = "../assets/creative/mr-shotz.png";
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
    (live ? '<canvas aria-hidden="true"></canvas>' : '<img class="shotz-still" src="' + POSTER + '" alt="" width="250" height="330">') +
    '<button class="shotz-hit" type="button" aria-label="Mr. Shotz, your personal cameraman. Click and he takes your photo."></button>' +
    '<p class="shotz-tag" aria-hidden="true"><b>Mr. Shotz</b><span>Your personal cameraman</span></p>' +
    '<button class="shotz-hide" type="button" aria-label="Hide Mr. Shotz"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>';
  var show = document.createElement("button");
  show.type = "button"; show.className = "shotz-show"; show.hidden = true;
  show.innerHTML = '<span class="shotz-show-ic" aria-hidden="true"></span>Mr. Shotz';
  show.setAttribute("aria-label", "Show Mr. Shotz");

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
    import("./shotz.js").then(function (m) {
      api = m.mount(stage, { flash: function () { if (window.CPStudio) window.CPStudio.flash(0.3); } });
      window.__shotz = { get state() { return section; }, api: api };
      stage.classList.add("ready");
      api.setState(section);
      if (stage.hidden) api.pause();
      setTimeout(function () { if (!said.opening && section === "opening") { said.opening = 1; speak("opening"); } }, 2200);
    }).catch(function (err) {
      // No 3D after all: fall back to the still portrait
      stage.querySelector("canvas").outerHTML = '<img class="shotz-still" src="' + POSTER + '" alt="" width="250" height="330">';
      stage.classList.add("ready");
      if (window.console) console.warn("Mr. Shotz 3D unavailable:", err && err.message);
    });
  }
  var start = function () { setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(boot, { timeout: 1500 }); else boot(); }, 600); };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
