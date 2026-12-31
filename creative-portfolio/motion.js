/*
  Motion layer for the creative portfolio.
  Plain JavaScript, no libraries. It only adds to the page: if it fails to load,
  everything still shows and works (see the safety timer in index.html).

  What it does
  1. Scroll reveals: headings rise out of a mask, cards and photos open like a letterbox.
  2. Colour grade: the background light and accents shift to each section's colour.
  3. Floating nav: a sliding indicator follows the section you're reading.
  4. Parallax: hero and thumbnails drift at different speeds (desktop only).
  5. Custom cursor with VIEW / PLAY / EXPLORE labels (mouse only).
  6. Magnetic buttons, sliding filter indicator, client spotlight, photo viewer transition.
  7. Full-screen menu on tablet and phone.
*/
(function () {
  "use strict";
  window.__cpm = true;

  var doc = document.documentElement;
  var motion = doc.classList.contains("motion");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var isWide = function () { return window.innerWidth > 760; };

  /* ---------- 1. Scroll reveals ---------- */
  var REVEAL = ".head p, .chips, .card, .photo, .clients li, .kit-static li, .contact-copy > p, .contact-links, .form, .tk-static .tk-card, .own-title, .own-list li, .cc-list li, .cc-usp, .cc-reels-title";
  var io = null, lineIo = null;

  if (motion && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      shown.sort(function (a, b) {
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return (Math.round(ra.top / 40) - Math.round(rb.top / 40)) || (ra.left - rb.left);
      });
      shown.forEach(function (el, i) {
        el.style.setProperty("--d", Math.min(i * 0.075, 0.6).toFixed(3) + "s");
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

    lineIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); lineIo.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
  }

  function prep(root) {
    if (!io) return;
    $$(".head h2, .contact-copy h2", root).forEach(function (h) {
      if (h.classList.contains("rv-mask")) return;
      h.innerHTML = '<span class="m-in">' + h.innerHTML + "</span>";
      h.classList.add("rv-mask");
      io.observe(h);
    });
    $$(REVEAL, root).forEach(function (el) {
      if (el.classList.contains("rv") || el.closest(".lightbox, .modal")) return;
      el.classList.add("rv");
      io.observe(el);
    });
  }

  if (io) {
    $$("main > .block").forEach(function (b) { b.classList.add("rv-line"); lineIo.observe(b); });
    prep(document);
    // Filters re-render their grids: reveal the new cards too.
    new MutationObserver(function (list) {
      list.forEach(function (m) { if (m.addedNodes.length) prep(m.target); });
    }).observe($("main"), { childList: true, subtree: true });
  }

  /* ---------- 2 + 3. Colour grade and active section ---------- */
  var sections = $$("main > section");
  var navLinks = $$(".float-nav a");
  var navInd = $(".nav-ind");
  var active;

  function hueOf(sec) { return sec ? getComputedStyle(sec).getPropertyValue("--hue").trim() : ""; }

  function moveIndicator() {
    if (!navInd) return;
    var a = $(".float-nav a[aria-current]");
    if (!a) { navInd.style.opacity = "0"; return; }
    navInd.style.opacity = "1";
    navInd.style.width = a.offsetWidth + "px";
    navInd.style.translate = a.offsetLeft + "px 0";
  }

  function setActive(sec) {
    if (sec === active) return;
    active = sec;
    var hue = hueOf(sec);
    if (hue) doc.style.setProperty("--tint", hue);
    navLinks.forEach(function (a) {
      if (sec && a.getAttribute("href") === "#" + sec.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    moveIndicator();
  }

  function findActive() {
    var mid = window.innerHeight * 0.45, hit = sections[0];
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { hit = sections[i]; break; }
    }
    setActive(hit);
  }

  /* ---------- 4. Parallax ---------- */
  var parallaxOn = motion && finePointer && !reduce;
  var hero = $(".hero"), heroMedia = $("#hero-media"), heroInner = $(".hero-inner");
  var visibleFrames = new Set();

  if (parallaxOn && "IntersectionObserver" in window) {
    doc.classList.add("px");
    var pxIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) visibleFrames.add(e.target); else visibleFrames.delete(e.target); });
    }, { rootMargin: "15% 0px 15% 0px" });
    var watchFrames = function (root) {
      $$(".feat-grid .frame, .films .frame, .masonry .frame, .edit-grid .frame", root).forEach(function (f) {
        if (f.__px) return; f.__px = true; pxIo.observe(f);
      });
    };
    watchFrames(document);
    new MutationObserver(function () {
      visibleFrames.forEach(function (f) { if (!f.isConnected) visibleFrames.delete(f); });
      watchFrames(document);
    }).observe($("main"), { childList: true, subtree: true });
  }

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    findActive();
    if (!parallaxOn || !isWide()) return;
    var hh = hero.offsetHeight;
    if (y < hh) {
      heroMedia.style.translate = "0 " + (y * 0.32).toFixed(1) + "px";
      heroInner.style.translate = "0 " + (y * 0.12).toFixed(1) + "px";
      heroInner.style.opacity = Math.max(0, 1 - y / (hh * 0.85)).toFixed(3);
    }
    visibleFrames.forEach(function (f) {
      var inner = f.firstElementChild; if (!inner) return;
      var r = f.getBoundingClientRect();
      var p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 across the screen
      inner.style.translate = "0 " + (p * r.height * -0.06).toFixed(1) + "px";
    });
  }
  var ticking = false;
  function requestUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", function () { requestUpdate(); moveIndicator(); layoutChips(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveIndicator(); layoutChips(); });
  update();

  /* ---------- 5. Custom cursor ---------- */
  if (finePointer && !reduce) {
    var cur = document.createElement("div");
    cur.className = "cursor"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<span class="c-ring"><b class="c-label"></b></span><span class="c-dot"></span>';
    document.body.appendChild(cur);
    doc.classList.add("has-cursor");
    var ring = $(".c-ring", cur), dot = $(".c-dot", cur), label = $(".c-label", cur);
    var mx = -100, my = -100, rx = -100, ry = -100, running = false;

    var loop = function () {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.translate = rx.toFixed(1) + "px " + ry.toFixed(1) + "px";
      if (Math.abs(mx - rx) > 0.2 || Math.abs(my - ry) > 0.2) requestAnimationFrame(loop); else running = false;
    };
    var labelFor = function (t) {
      if (!t || !t.closest) return null;
      if (t.closest("input, textarea, select")) return "hide";
      if (t.closest('[data-kind="video"]')) return "PLAY";
      if (t.closest('[data-kind="photo"]')) return "VIEW";
      if (t.closest("a.client")) return "EXPLORE";
      if (t.closest("a, button, label")) return "link";
      return null;
    };
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      dot.style.translate = mx + "px " + my + "px";
      var locked = document.body.classList.contains("locked");
      cur.classList.toggle("on", !locked);
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener("pointerover", function (e) {
      var l = labelFor(e.target);
      cur.classList.toggle("is-hide", l === "hide");
      cur.classList.toggle("is-link", l === "link");
      cur.classList.toggle("is-label", !!l && l !== "hide" && l !== "link");
      if (l === "PLAY" || l === "VIEW" || l === "EXPLORE") label.textContent = l;
    });
    document.addEventListener("pointerleave", function () { cur.classList.remove("on"); });
    document.documentElement.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
    document.addEventListener("pointerdown", function () { cur.classList.add("down"); });
    document.addEventListener("pointerup", function () { cur.classList.remove("down"); });
  }

  /* ---------- 6a. Magnetic buttons ---------- */
  if (finePointer && !reduce) {
    document.addEventListener("pointermove", function (e) {
      var b = e.target.closest && e.target.closest(".btn, .pro-link");
      if (!b || b.disabled) return;
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) * 0.2, y = (e.clientY - r.top - r.height / 2) * 0.3;
      b.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
    }, { passive: true });
    document.addEventListener("pointerout", function (e) {
      var b = e.target.closest && e.target.closest(".btn, .pro-link");
      if (b && !b.contains(e.relatedTarget)) b.style.translate = "";
    });
  }

  /* ---------- 6b. Sliding filter indicator ---------- */
  function layoutChips() {
    $$(".chips.has-ind").forEach(function (box) {
      var on = $('.chip[aria-pressed="true"]', box), ind = $(".chip-ind", box);
      if (!on || !ind) return;
      ind.style.width = on.offsetWidth + "px";
      ind.style.height = on.offsetHeight + "px";
      ind.style.translate = on.offsetLeft + "px " + on.offsetTop + "px";
    });
  }
  $$(".chips").forEach(function (box) {
    if (!box.children.length) return;
    var ind = document.createElement("span");
    ind.className = "chip-ind"; ind.setAttribute("aria-hidden", "true");
    box.insertBefore(ind, box.firstChild);
    box.classList.add("has-ind");
    box.addEventListener("click", function () { requestAnimationFrame(layoutChips); });
  });
  layoutChips();

  /* ---------- 6c. Client spotlight follows the pointer ---------- */
  var wall = $("#clients-list");
  if (wall && finePointer) {
    wall.addEventListener("pointermove", function (e) {
      var c = e.target.closest(".client"); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
      c.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
    }, { passive: true });
  }

  /* ---------- 6d. Photo viewer: soft transition between photos ---------- */
  var lbImg = $("#lb-img");
  if (lbImg && !reduce) {
    new MutationObserver(function () {
      lbImg.classList.remove("swap"); void lbImg.offsetWidth; lbImg.classList.add("swap");
    }).observe(lbImg, { childList: true });
  }

  /* ---------- 7. Menu for tablet and phone ---------- */
  var menuBtn = $("#menu-btn"), mnav = $("#mnav");
  if (menuBtn && mnav) {
    var outside = [$("main"), $(".foot")];
    var closeTimer;
    var openMenu = function () {
      clearTimeout(closeTimer);
      mnav.hidden = false;
      void mnav.offsetWidth;
      mnav.classList.add("open");
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Close menu");
      document.body.classList.add("menu-open", "locked");
      outside.forEach(function (el) { if (el) el.inert = true; });
      var first = $("a", mnav); if (first) first.focus();
    };
    var closeMenu = function (restoreFocus) {
      mnav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("menu-open", "locked");
      outside.forEach(function (el) { if (el) el.inert = false; });
      closeTimer = setTimeout(function () { mnav.hidden = true; }, reduce ? 0 : 620);
      if (restoreFocus) menuBtn.focus();
    };
    menuBtn.addEventListener("click", function () {
      if (menuBtn.getAttribute("aria-expanded") === "true") closeMenu(true); else openMenu();
    });
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") closeMenu(true);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1060 && menuBtn.getAttribute("aria-expanded") === "true") closeMenu(false);
    });
  }
})();
