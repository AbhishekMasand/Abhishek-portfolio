/* Creative Portfolio behaviour. Content lives in data/projects.js. */
(function () {
  "use strict";
  var D = window.CREATIVE_DATA;
  if (!D) return;

  var $ = function (id) { return document.getElementById(id); };
  var canHover = window.matchMedia("(hover: hover)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Placeholders and thumbnails ---------- */
  var TONES = [
    ["#4a2414", "#1a0f0a", "rgba(255,170,100,.45)"],
    ["#163b38", "#0c1514", "rgba(120,220,205,.30)"],
    ["#3a2a3f", "#120d14", "rgba(230,160,210,.28)"],
    ["#4a3618", "#15100a", "rgba(255,210,120,.40)"],
    ["#22303f", "#0b0f14", "rgba(150,190,255,.28)"],
    ["#3f1e1e", "#130b0b", "rgba(255,140,120,.35)"]
  ];
  var ICONS = {
    "Video Editing": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M3 15h18M7 5v4M12 5v4M17 5v4M7 15v4M12 15v4M17 15v4"/></svg>',
    "Photography": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',
    "Videography": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3z"/></svg>'
  };
  var PLAY = '<span class="play-dot" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>';

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  function placeholder(item) {
    var t = TONES[hash(item.id) % TONES.length];
    var bg = "radial-gradient(ellipse 70% 60% at " + (30 + hash(item.id + "x") % 40) + "% 35%," + t[2] + ",transparent 65%),linear-gradient(160deg," + t[0] + "," + t[1] + ")";
    return '<div class="ph" style="background:' + bg + '">' + (ICONS[item.category] || "") + "</div>";
  }

  function ratio(a) {
    var m = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(a || "");
    return m ? m[1] + "/" + m[2] : "16/9";
  }

  // A media frame: real thumbnail if given, otherwise a styled placeholder.
  function frame(item, opts) {
    opts = opts || {};
    var src = item.thumbnail || item.image || "";
    var style = opts.aspect ? ' style="aspect-ratio:' + opts.aspect + '"' : "";
    var inner = src
      ? '<img src="' + esc(src) + '" alt="" loading="lazy" decoding="async">'
      : placeholder(item);
    if (opts.preview && item.previewUrl) inner += '<video muted loop playsinline preload="none" data-src="' + esc(item.previewUrl) + '"></video>';
    if (item.placeholder) inner += '<span class="tag-sample">Sample</span>';
    if (opts.num) inner += '<span class="rec-tag" aria-hidden="true"><i></i>REC</span><span class="num" aria-hidden="true">' + opts.num + "</span>";
    if (opts.play) inner += PLAY;
    return '<div class="frame"' + style + ">" + inner + "</div>";
  }

  /* ---------- Video links ---------- */
  function parseVideo(url) {
    if (!url) return null;
    var m;
    if ((m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url))) return { type: "youtube", id: m[1] };
    if ((m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/.exec(url))) return { type: "vimeo", id: m[1], hash: m[2] || "" };
    if ((m = /instagram\.com\/(reel|p|tv)\/([\w-]+)/.exec(url))) return { type: "instagram", kind: m[1], id: m[2], src: "https://www.instagram.com/" + m[1] + "/" + m[2] + "/" };
    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url)) return { type: "file", src: url };
    return { type: "link", src: url };
  }

  function playerHTML(url, title) {
    var v = parseVideo(url);
    if (!v) return '<div class="soon"><div><b>Video coming soon</b>This project will be added here shortly.</div></div>';
    if (v.type === "youtube") return '<iframe src="https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&playsinline=1" title="' + esc(title) + '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    if (v.type === "vimeo") return '<iframe src="https://player.vimeo.com/video/' + v.id + "?autoplay=1" + (v.hash ? "&h=" + v.hash : "") + '" title="' + esc(title) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    if (v.type === "file") return '<video src="' + esc(v.src) + '" controls playsinline autoplay muted preload="metadata"></video>';
    return '<div class="soon"><div><b>Watch on the original site</b><a class="btn btn-play" href="' + esc(v.src) + '" target="_blank" rel="noopener">Open video</a></div></div>';
  }

  /* ---------- Cards ---------- */
  function videoCard(item, aspect, num) {
    var ig = !!item.instagramUrl;
    return '<button class="card" type="button" data-kind="video" data-id="' + esc(item.id) + '" data-orient="' + (item.aspect === "9:16" ? "v" : "h") + '" aria-label="Play ' + esc(item.title) + '">' +
      frame(item, { aspect: aspect, play: true, preview: true, num: num }) +
      '<div class="meta"><div><p class="cat">' + esc(item.subcategory || item.category) + "</p><h3>" + esc(item.title) + "</h3>" + (item.description ? "<p>" + esc(item.description) + "</p>" : "") + '</div><span class="view">' + (ig ? "Play reel" : "View project") + "</span></div></button>";
  }

  function photoTile(item) {
    var ar = (item.width && item.height) ? item.width + "/" + item.height : "4/5";
    return '<button class="photo" type="button" data-kind="photo" data-id="' + esc(item.id) + '" aria-label="Open photo: ' + esc(item.title) + '">' +
      frame(item, { aspect: ar }) +
      '<span class="cap"><b>' + esc(item.title) + "</b><span>" + esc(item.subcategory) + "</span></span></button>";
  }

  var byId = {};
  ["videoEditing", "photography", "videography"].forEach(function (k) {
    (D[k] || []).forEach(function (it) { byId[it.id] = it; });
  });

  /* ---------- Sections ---------- */
  function renderFeatured() {
    var list = [].concat(D.videography || [], D.videoEditing || [], D.photography || []).filter(function (i) { return i.featured; });
    var grid = $("featured-grid");
    if (!list.length) { $("featured").hidden = true; return; }
    grid.innerHTML = list.map(function (it) {
      if (it.category === "Photography") {
        return '<button class="card" type="button" data-kind="photo" data-id="' + esc(it.id) + '" aria-label="Open photo: ' + esc(it.title) + '">' + frame(it) +
          '<div class="meta"><div><p class="cat">' + esc(it.subcategory) + "</p><h3>" + esc(it.title) + "</h3><p>" + esc(it.description) + '</p></div><span class="view">View photo</span></div></button>';
      }
      return videoCard(it);
    }).join("");
  }

  function filters(boxId, cats, onPick) {
    var box = $(boxId), all = ["All"].concat(cats || []);
    box.innerHTML = all.map(function (c, i) {
      return '<button class="chip" type="button" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c === "All" ? "All" : c) + "</button>";
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      [].forEach.call(box.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      onPick(b.getAttribute("data-cat"));
    });
  }

  function pick(list, cat) { return (list || []).filter(function (i) { return cat === "All" || i.subcategory === cat; }); }
  function empty(txt) { return '<p class="empty">' + txt + "</p>"; }

  function renderEditing(cat) {
    var items = pick((D.videoEditing || []).filter(function (i) { return i.inSection !== false; }), cat);
    var count = { h: 0, v: 0 }, totals = { h: 0, v: 0 };
    items.forEach(function (it) { totals[it.aspect === "9:16" ? "v" : "h"]++; });
    var odd = totals.h % 2 === 1;
    $("editing-grid").innerHTML = items.length ? items.map(function (it) {
      var o = it.aspect === "9:16" ? "v" : "h", n = ++count[o];
      var pad = function (x) { return (x < 10 ? "0" : "") + x; };
      var html = videoCard(it, ratio(it.aspect), pad(n) + '<small> / ' + pad(totals[o]) + "</small>");
      return o === "h" && odd && n === totals.h ? html.replace('class="card"', 'class="card wide"') : html;
    }).join("") : empty("Nothing in this category yet.");
  }

  var photoView = [];
  function renderPhotos(cat) {
    photoView = pick(D.photography, cat);
    $("photo-grid").innerHTML = photoView.length ? photoView.map(photoTile).join("") : empty("No photos in this category yet.");
  }

  function renderFilms(cat) {
    var items = pick(D.videography, cat);
    $("vg-list").innerHTML = items.length ? items.map(function (it) { return videoCard(it); }).join("") : empty("Nothing in this category yet.");
  }

  function renderCraft() {
    $("craft-list").innerHTML = (D.skills || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    var tools = (D.tools || []).filter(function (t) { return t.show; });
    if (tools.length) {
      $("tools-list").innerHTML = tools.map(function (t) { return "<li>" + esc(t.name) + "</li>"; }).join("");
      $("tools").hidden = false;
    }
  }

  function renderContact() {
    var p = D.profile || {}, out = [];
    if (p.email) out.push('<a class="mail" href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a>");
    if (p.instagramUrl) out.push('<a class="soc" href="' + esc(p.instagramUrl) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>Instagram ' + esc(p.instagramHandle || "") + "</a>");
    if (p.linkedinUrl) out.push('<a class="soc" href="' + esc(p.linkedinUrl) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4z"/></svg>LinkedIn</a>');
    if (p.phone) out.push('<a class="soc" href="tel:' + esc(p.phone.replace(/\s/g, "")) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>' + esc(p.phone) + "</a>");
    $("contact-links").innerHTML = out.join("");
  }

  function renderHero() {
    var s = D.showreel || {}, box = $("hero-media");
    if (s.poster) box.insertAdjacentHTML("afterbegin", '<img src="' + esc(s.poster) + '" alt="" fetchpriority="high">');
    if (s.previewUrl && !reduceMotion) {
      var v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute("playsinline", "");
      v.preload = "metadata"; if (s.poster) v.poster = s.poster; v.src = s.previewUrl;
      box.insertBefore(v, box.querySelector(".grain"));
      v.play && v.play().catch(function () {});
    }
  }

  /* ---------- Selected clients ---------- */
  var IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  function renderClients() {
    var list = D.clients || [], box = $("clients-list");
    if (!list.length) { $("clients").hidden = true; return; }
    box.innerHTML = list.map(function (c) {
      var url = safeUrl(c.instagram);
      var brand = c.logo
        ? '<img class="cl-logo" src="' + esc(c.logo) + '" alt="' + esc(c.name) + '" loading="lazy" decoding="async">'
        : '<span class="cl-name">' + esc(c.name) + "</span>";
      var inner = brand + '<span class="cl-cat">' + esc(c.category) + "</span>" + (url ? '<span class="cl-ig">' + IG + "</span>" : "");
      return url
        ? '<li><a class="client" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(c.name) + ", " + esc(c.category) + ', opens Instagram in a new tab">' + inner + "</a></li>"
        : '<li><div class="client">' + inner + "</div></li>";
    }).join("");
  }

  /* ---------- Hover previews ---------- */
  function bindPreviews() {
    if (!canHover) return;
    document.addEventListener("pointerover", function (e) {
      var card = e.target.closest && e.target.closest(".card"); if (!card) return;
      var v = card.querySelector("video[data-src]"); if (!v) return;
      if (!v.src) v.src = v.getAttribute("data-src");
      if (card.contains(e.relatedTarget)) return; // still inside the same card
      try { v.currentTime = 0; } catch (err) {} // every hover starts from 0:00
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      card.querySelector(".frame").classList.add("previewing");
    });
    document.addEventListener("pointerout", function (e) {
      var card = e.target.closest && e.target.closest(".card"); if (!card || card.contains(e.relatedTarget)) return;
      var v = card.querySelector("video[data-src]"); if (!v) return;
      v.pause(); card.querySelector(".frame").classList.remove("previewing");
    });
  }

  /* ---------- Dialog helpers (focus trap, Esc, restore focus) ---------- */
  var lastFocus = null;
  function trap(el, e) {
    if (e.key !== "Tab") return;
    var f = el.querySelectorAll('button,[href],iframe,video,input,select,textarea,[tabindex]:not([tabindex="-1"])');
    f = [].filter.call(f, function (x) { return x.offsetParent !== null || x.tagName === "IFRAME"; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function openDialog(el, focusEl) {
    lastFocus = document.activeElement; el.hidden = false; document.body.classList.add("locked");
    (focusEl || el.querySelector("button")).focus();
  }
  function closeDialog(el) {
    el.hidden = true; document.body.classList.remove("locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- Video modal ---------- */
  var modal = $("modal");
  function openVideo(item) {
    var a = item.aspect || "16:9";
    var cls = a === "9:16" || a === "4:5" ? "vid tall" : a === "1:1" ? "vid square" : "vid";
    var ig = item.instagramUrl && /^https:\/\/(www\.)?instagram\.com\//.test(item.instagramUrl) ? item.instagramUrl : "";
    var media = item.videoUrl ? playerHTML(item.videoUrl, item.title)
      : ig ? '<div class="soon">' + (item.thumbnail ? '<img class="soon-bg" src="' + esc(item.thumbnail) + '" alt="">' : "") + '<div><b>' + esc(item.title) + '</b>This one plays on Instagram.<br><a class="btn btn-play" href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer">Watch on Instagram</a></div></div>'
      : playerHTML("", item.title);
    $("modal-media").innerHTML = '<div class="' + cls + '">' + media + "</div>";
    $("modal-cat").textContent = [item.category, item.subcategory].filter(Boolean).join(" / ");
    $("modal-title").textContent = item.title;
    $("modal-desc").textContent = item.description || "";
    $("modal-sw").textContent = (item.software && item.software.length) ? "Made with " + item.software.join(", ") : "";
    if (ig && item.videoUrl) $("modal-sw").insertAdjacentHTML("beforeend", '<a class="ig-open" href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer">Watch on Instagram</a>');
    openDialog(modal, modal.querySelector(".modal-x"));
  }
  function closeVideo() { $("modal-media").innerHTML = ""; closeDialog(modal); }
  modal.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeVideo(); });
  modal.addEventListener("keydown", function (e) { if (e.key === "Escape") closeVideo(); trap(modal, e); });

  $("play-reel").addEventListener("click", function () {
    var s = D.showreel || {};
    openVideo({ title: "Showreel", category: "Showreel", subcategory: "", aspect: "16:9", videoUrl: s.videoUrl, description: s.videoUrl ? "" : "My showreel is being put together. In the meantime, explore the work below." });
  });

  /* ---------- Photo lightbox ---------- */
  var lb = $("lightbox"), lbList = [], lbIndex = 0;
  function showPhoto() {
    var it = lbList[lbIndex]; if (!it) return;
    var ar = (it.width && it.height) ? it.width + "/" + it.height : "4/5";
    var src = it.image || it.thumbnail;
    $("lb-img").innerHTML = src
      ? '<img src="' + esc(src) + '" alt="' + esc(it.title) + '">'
      : '<div class="frame" style="--ar:' + ar + '">' + placeholder(it) + (it.placeholder ? '<span class="tag-sample">Sample</span>' : "") + "</div>";
    $("lb-cap").innerHTML = "<b>" + esc(it.title) + "</b>" + esc(it.subcategory) + " &nbsp; " + (lbIndex + 1) + " of " + lbList.length;
    var many = lbList.length > 1;
    lb.querySelector(".lb-prev").hidden = !many; lb.querySelector(".lb-next").hidden = !many;
  }
  function openPhoto(id) {
    lbList = photoView.length && photoView.some(function (p) { return p.id === id; }) ? photoView : (D.photography || []);
    lbIndex = Math.max(0, lbList.findIndex(function (p) { return p.id === id; }));
    showPhoto(); openDialog(lb, lb.querySelector(".lb-x"));
  }
  function step(d) { lbIndex = (lbIndex + d + lbList.length) % lbList.length; showPhoto(); }
  lb.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lb]");
    if (b) { var a = b.getAttribute("data-lb"); if (a === "close") closeDialog(lb); else step(a === "next" ? 1 : -1); }
    else if (e.target === lb || e.target.classList.contains("lb-fig")) closeDialog(lb);
  });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDialog(lb);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    trap(lb, e);
  });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50 && lbList.length > 1) step(dx < 0 ? 1 : -1);
  });

  /* ---------- Card clicks ---------- */
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-kind]"); if (!c) return;
    var it = byId[c.getAttribute("data-id")]; if (!it) return;
    if (c.getAttribute("data-kind") === "photo") openPhoto(it.id); else openVideo(it);
  });

  /* ---------- Contact form (Netlify Forms) ---------- */
  var form = $("enquiry");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("form-status"), btn = form.querySelector("button[type=submit]");
    var mail = (D.profile && D.profile.email) || "";
    if (location.protocol === "file:") { st.textContent = "The form works once the site is live. For now, email " + mail + "."; return; }
    btn.disabled = true; st.className = "form-status"; st.textContent = "Sending…";
    var body = new URLSearchParams(new FormData(form)).toString();
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset(); st.className = "form-status ok"; st.textContent = "Thanks, your message is on its way. I’ll get back to you soon.";
      })
      .catch(function () { st.textContent = "That didn’t send. Please email me at " + mail + " instead."; })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- Top bar ---------- */
  var bar = $("bar");
  function onScroll() { bar.classList.toggle("solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- Go ---------- */
  renderHero();
  renderClients();
  renderFeatured();
  filters("editing-filters", D.videoEditingCategories, renderEditing); renderEditing("All");
  filters("photo-filters", D.photographyCategories, renderPhotos); renderPhotos("All");
  filters("vg-filters", D.videographyCategories, renderFilms); renderFilms("All");
  renderCraft();
  renderContact();
  bindPreviews();
})();
