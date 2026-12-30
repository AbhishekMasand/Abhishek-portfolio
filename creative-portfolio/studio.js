/*
  Studio layer: the filmmaker's toolkit around the content.
  - Viewfinder HUD in the hero (REC, a running timecode of this visit, frame guides)
  - Editing timeline dock: section clips, a playhead and timecode that follow your scroll
  - Focus boxes on project thumbnails, a shutter blink when a project opens,
    and a camera flash that Mr. Shots uses
  Plain JavaScript, no libraries. Decorative parts are hidden from screen readers;
  the timeline clips are real buttons that jump to each section.
*/
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var FPS = 24, RUNTIME = 180; // the page plays as a 3-minute "film" at 24 fps

  function tc(sec, fps) {
    var f = Math.floor(sec * fps), ff = f % fps, s = Math.floor(f / fps);
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return p(Math.floor(s / 3600)) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60) + ":" + p(ff);
  }

  /* ---------- Flash and shutter effects (shared) ---------- */
  var fx = document.createElement("div");
  fx.className = "fx"; fx.setAttribute("aria-hidden", "true");
  fx.innerHTML = '<div class="fx-flash"></div><div class="fx-shut top"></div><div class="fx-shut bottom"></div>';
  document.body.appendChild(fx);
  function play(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  var Studio = window.CPStudio = {
    flash: function (strength) {
      if (reduce) return;
      fx.style.setProperty("--flash", String(strength == null ? 0.32 : strength));
      play(fx, "flashing");
    },
    shutter: function () { if (!reduce) play(fx, "shuttering"); },
    tc: tc
  };
  // Shutter blink as a project, photo or the showreel opens.
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-kind], #play-reel")) Studio.shutter();
  }, true);

  /* ---------- Viewfinder HUD in the hero ---------- */
  var hudTc = $("#vf-tc"), hero = $(".hero"), heroOn = true, t0 = performance.now();
  if (hudTc && hero) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { heroOn = en[0].isIntersecting; if (heroOn) tickHud(); }).observe(hero);
    }
    var last = 0;
    var tickHud = function (now) {
      if (!heroOn || document.hidden) return;
      now = now || performance.now();
      if (now - last > 38) { hudTc.textContent = tc((now - t0) / 1000, 25); last = now; }
      requestAnimationFrame(tickHud);
    };
    requestAnimationFrame(tickHud);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) requestAnimationFrame(tickHud); });
  }

  /* ---------- Focus boxes on project thumbnails ---------- */
  function addFocus(root) {
    $$("#featured-grid .frame, #editing-grid .frame, #photo-grid .frame, #vg-list .frame", root).forEach(function (f) {
      if (f.querySelector(".af")) return;
      var s = document.createElement("span"); s.className = "af"; s.setAttribute("aria-hidden", "true");
      f.appendChild(s);
    });
  }
  addFocus(document);
  new MutationObserver(function () { addFocus(document); }).observe($("main"), { childList: true, subtree: true });

  /* ---------- Editing timeline ---------- */
  var NAMES = { clients: "Clients", featured: "Featured", editing: "Motion & Film", chalo: "Chalo Chalein", photography: "Photography", videography: "Videography", testimonials: "Words Behind the Work", craft: "Craft", contact: "Contact" };
  var secs = $$("main > section").map(function (s) { return { el: s, id: s.id || "opening", name: NAMES[s.id] || "Opening" }; });
  var tl = document.createElement("nav");
  tl.className = "tl"; tl.id = "timeline"; tl.setAttribute("aria-label", "Timeline");
  var bars = "";
  for (var i = 0; i < 120; i++) {
    var h = 18 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37)) * 64 + (i * 7919 % 17));
    bars += '<i style="height:' + Math.min(h, 96) + '%"></i>';
  }
  tl.innerHTML =
    '<div class="tl-head">' +
      '<button class="tl-avatar" type="button" id="tl-avatar" hidden aria-label="Mr. Shots, your personal cameraman"></button>' +
      '<span class="tl-now" aria-hidden="true"><i></i>Now playing: <b>My creative journey</b></span>' +
      '<span class="tl-sec" id="tl-sec" aria-hidden="true">Opening</span>' +
      '<span class="tl-tc" id="tl-tc" aria-hidden="true">00:00:00:00</span>' +
    "</div>" +
    '<div class="tl-body">' +
      '<span class="tl-lab" aria-hidden="true">V1<br>A1</span>' +
      '<div class="tl-tracks">' +
        '<div class="tl-v">' + secs.map(function (s, i) {
          return '<button type="button" class="tl-clip" data-i="' + i + '" style="--hue:' + (getComputedStyle(s.el).getPropertyValue("--hue").trim() || "#ec6a2c") + '" aria-label="Jump to ' + s.name + '"><span>' + s.name + "</span></button>";
        }).join("") + "</div>" +
        '<div class="tl-a" aria-hidden="true"><div class="tl-wave">' + bars + '</div><div class="tl-wave tl-wave-on" id="tl-wave-on">' + bars + "</div></div>" +
        '<span class="tl-ph" id="tl-ph" aria-hidden="true"><b></b></span>' +
      "</div>" +
    "</div>" +
    '<div class="tl-mini" aria-hidden="true"><i id="tl-mini"></i></div>';
  document.body.appendChild(tl);
  // lets Mr. Shots stand just above the dock, whatever its height
  if (window.ResizeObserver) new ResizeObserver(function () { document.documentElement.style.setProperty("--tl-h", tl.offsetHeight + "px"); }).observe(tl);

  var clips = $$(".tl-clip", tl), ph = $("#tl-ph"), waveOn = $("#tl-wave-on"), tlTc = $("#tl-tc"), tlSec = $("#tl-sec"), mini = $("#tl-mini");
  var starts = [], activeI = -1;

  function layout() {
    var total = Math.max(1, doc.scrollHeight - innerHeight), vh = innerHeight * 0.45;
    starts = secs.map(function (s, i) {
      if (i === 0) return 0;
      var top = s.el.getBoundingClientRect().top + scrollY;
      return Math.min(1, Math.max(0, (top - vh) / total));
    });
    clips.forEach(function (c, i) {
      var a = starts[i], b = i + 1 < starts.length ? starts[i + 1] : 1;
      c.style.left = (a * 100).toFixed(3) + "%";
      c.style.width = Math.max(0, (b - a) * 100).toFixed(3) + "%";
    });
    update();
  }

  function update() {
    var total = Math.max(1, doc.scrollHeight - innerHeight);
    var p = Math.min(1, Math.max(0, scrollY / total));
    ph.style.left = (p * 100).toFixed(3) + "%";
    waveOn.style.clipPath = "inset(0 " + ((1 - p) * 100).toFixed(3) + "% 0 0)";
    mini.style.transform = "scaleX(" + p.toFixed(4) + ")";
    tlTc.textContent = tc(p * RUNTIME, FPS);
    var a = 0;
    for (var i = 0; i < starts.length; i++) if (p >= starts[i] - 0.0001) a = i;
    if (a !== activeI) {
      if (activeI !== -1 && !reduce) play(ph, "cut");
      activeI = a;
      clips.forEach(function (c, i) { c.classList.toggle("on", i === a); });
      tlSec.textContent = secs[a].name;
      tl.style.setProperty("--hue", clips[a].style.getPropertyValue("--hue"));
      document.dispatchEvent(new CustomEvent("cp:section", { detail: { id: secs[a].id, index: a } }));
    }
    tl.classList.toggle("show", scrollY > innerHeight * 0.3 && !document.body.classList.contains("menu-open"));
  }
  Studio.section = function () { return secs[Math.max(0, activeI)].id; };
  // The Video Editing timeline reports the clip under its playhead: show it in the dock.
  document.addEventListener("cp:clip", function (e) {
    if (secs[activeI] && secs[activeI].id === "editing") tlSec.textContent = "Motion & Film: clip " + e.detail.n;
  });

  tl.addEventListener("click", function (e) {
    var c = e.target.closest(".tl-clip"); if (!c) return;
    var s = secs[+c.getAttribute("data-i")].el;
    s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  var ticking = false;
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }, { passive: true });
  addEventListener("resize", layout);
  addEventListener("load", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  // Grids change height when filtered: re-measure.
  if ("ResizeObserver" in window) new ResizeObserver(function () { layout(); }).observe($("main"));
  layout();
})();
