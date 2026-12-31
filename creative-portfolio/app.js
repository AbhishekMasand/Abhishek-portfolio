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
    if (v.type === "file") return '<video src="' + esc(v.src) + '" controls playsinline preload="metadata"></video>';
    return '<div class="soon"><div><b>Watch on the original site</b><a class="btn btn-play" href="' + esc(v.src) + '" target="_blank" rel="noopener">Open video</a></div></div>';
  }

  /* ---------- Cards ---------- */
  function videoCard(item, aspect, num) {
    var ig = !!(item.instagramUrl || item.videoUrl);
    return '<button class="card" type="button" data-kind="video" data-id="' + esc(item.id) + '" data-orient="' + (item.aspect === "9:16" ? "v" : "h") + '" aria-label="Play ' + esc(item.title) + '">' +
      frame(item, { aspect: aspect, play: true, preview: true, num: num }) +
      '<div class="meta"><div><p class="cat">' + esc((item.tags && item.tags[0]) || item.subcategory || item.category) + "</p><h3>" + esc(item.title) + "</h3>" + (item.description ? "<p>" + esc(item.description) + "</p>" : "") + '</div><span class="view">' + (ig ? "Play reel" : "View project") + "</span></div></button>";
  }

  function photoTile(item) {
    var ar = (item.width && item.height) ? item.width + "/" + item.height : "4/5";
    return '<button class="photo" type="button" data-kind="photo" data-id="' + esc(item.id) + '" aria-label="Open photo: ' + esc(item.title) + '">' +
      frame(item, { aspect: ar }) +
      '<span class="cap"><b>' + esc(item.title) + "</b><span>" + esc(item.subcategory) + "</span></span></button>";
  }

  var IG_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".9" fill="currentColor" stroke="none"/></svg>';
  // Every viewer credits the page the work belongs to.
  function brandLink(item) {
    var cc = item && item.category === "Chalo Chalein";
    var url = cc ? "https://www.instagram.com/chalochaleinyaar/" : "https://www.instagram.com/am_shotz_/";
    var handle = cc ? "@chalochaleinyaar" : "@am_shotz_";
    return '<a class="brand-ig' + (cc ? " is-cc" : "") + '" href="' + url + '" target="_blank" rel="noopener" aria-label="More on Instagram, ' + handle + '">' + IG_SVG + "<span>More on <b>" + handle + "</b></span></a>";
  }

  var byId = {};
  ["videoEditing", "photography", "videography", "chaloReels"].forEach(function (k) {
    (D[k] || []).forEach(function (it) { byId[it.id] = it; });
  });

  /* ---------- Sections ---------- */
  function renderFeatured() {
    var list = [].concat(D.videography || [], D.videoEditing || [], D.photography || []).filter(function (i) { return i.featured; });
    var grid = $("featured-grid");
    if (!list.length) { $("featured").hidden = true; return; }
    var IG_URL = "https://www.instagram.com/am_shotz_/";
    grid.innerHTML = list.map(function (it) {
      var photo = it.category === "Photography";
      var tag = photo ? it.subcategory : ((it.tags && it.tags[0]) || it.subcategory || it.category);
      var opts = photo ? {} : { play: true, preview: true };
      return '<div class="card feat-card">' +
        '<button class="feat-open" type="button" data-kind="' + (photo ? "photo" : "video") + '" data-id="' + esc(it.id) + '"' + (photo ? "" : ' data-orient="' + (it.aspect === "9:16" ? "v" : "h") + '"') +
        ' aria-label="' + (photo ? "Open photo: " : "Play ") + esc(it.title) + '">' + frame(it, opts) +
        '<div class="meta"><div><p class="cat">' + esc(tag) + "</p><h3>" + esc(it.title) + "</h3>" + (it.description ? "<p>" + esc(it.description) + "</p>" : "") + "</div></div></button>" +
        '<div class="feat-links"><a class="view" href="' + (photo ? "#photography" : "#editing") + '">View more ' + (photo ? "photos" : "films") + "</a>" +
        '<a class="feat-ig" href="' + IG_URL + '" target="_blank" rel="noopener" aria-label="AMshotz on Instagram, @am_shotz_">' + IG_SVG + "@am_shotz_</a></div></div>";
    }).join("");
    featSlideshow(grid);
  }

  // The featured photo card cycles through every photo, shuffled, crossfading every few seconds.
  function featSlideshow(grid) {
    var btn = grid.querySelector('.feat-open[data-kind="photo"]'); if (!btn) return;
    var pics = (D.photography || []).filter(function (p) { return p.thumbnail || p.image; }).slice();
    if (pics.length < 2) return;
    for (var i = pics.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pics[i]; pics[i] = pics[j]; pics[j] = t; }
    var fr = btn.querySelector(".frame"), card = btn.closest(".feat-card");
    var cat = card.querySelector(".meta .cat"), title = card.querySelector(".meta h3");
    fr.classList.add("ss");
    fr.innerHTML = pics.map(function (p, k) {
      return '<img src="' + esc(p.thumbnail || p.image) + '" alt="" decoding="async"' + (k ? ' loading="lazy"' : "") + (k ? "" : ' class="on"') + ">";
    }).join("") + '<span class="ss-bar" aria-hidden="true"><i></i></span>';
    var imgs = fr.querySelectorAll("img"), idx = 0, timer = 0, hover = false, seen = false, DELAY = 2800;
    function show(n) {
      imgs[idx].classList.remove("on"); idx = n; imgs[idx].classList.add("on");
      var p = pics[idx]; btn.setAttribute("data-id", p.id); btn.setAttribute("aria-label", "Open photo: " + p.title);
      cat.textContent = p.subcategory || ""; title.textContent = p.title;
      fr.classList.remove("tick"); void fr.offsetWidth; fr.classList.add("tick");
    }
    function run() { clearInterval(timer); if (reduceMotion || hover || !seen || document.hidden) return; timer = setInterval(function () { show((idx + 1) % pics.length); }, DELAY); fr.classList.add("tick"); }
    show(0);
    btn.addEventListener("pointerenter", function () { hover = true; run(); fr.classList.add("paused"); });
    btn.addEventListener("pointerleave", function () { hover = false; fr.classList.remove("paused"); run(); });
    document.addEventListener("visibilitychange", run);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; run(); }).observe(fr);
    else { seen = true; run(); }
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

  /* ---------- Video editing: The Director's Cut (a multi-track timeline) ----------
     V1 primary footage (first three horizontal edits), V2 secondary (the rest),
     V3 vertical reels, A1 a decorative waveform. Order and numbering never change
     with the filters; clip widths vary so the tracks read like a real cut. */
  var DC_W = [1.3, 0.95, 1.12, 0.9, 1.15, 0.82, 1.04, 0.96, 1.2, 0.88, 1.08, 1, 1.16, 0.9, 1.05, 0.94, 1.02, 0.92, 1.1, 0.97];
  var DC_RUNTIME = 120; // the section plays as a 2-minute sequence
  function pad2(x) { return (x < 10 ? "0" : "") + x; }
  function tcode(sec) { var f = Math.floor(sec * 24), s2 = Math.floor(f / 24); return pad2(Math.floor(s2 / 3600)) + ":" + pad2(Math.floor(s2 / 60) % 60) + ":" + pad2(s2 % 60) + ":" + pad2(f % 24); }
  function waveSVG() {
    var b = "", n = 180;
    for (var i = 0; i < n; i++) {
      var h = 0.18 + Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.137)) * 0.62 + ((i * 7919) % 13) / 60;
      h = Math.min(0.96, h); var y = (1 - h) * 20;
      b += '<rect x="' + (i * 4) + '" y="' + y.toFixed(1) + '" width="1.6" height="' + (h * 40).toFixed(1) + '" rx=".8"/>';
    }
    return "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n * 4) + ' 40" preserveAspectRatio="none">' + b + "</svg>") + "\")";
  }
  var WAVE = waveSVG();

  function renderEditing(cat) {
    var all = (D.videoEditing || []).filter(function (i) { return i.inSection !== false; });
    var seq = {}; all.forEach(function (it, i) { seq[it.id] = i + 1; });
    var isV = function (it) { return it.aspect === "9:16"; };
    var hz = all.filter(function (i) { return !isV(i); });
    var primary = (hz.some(function (i) { return i.prominent; }) ? hz.filter(function (i) { return i.prominent; }) : hz.slice(0, 3)).map(function (i) { return i.id; });
    var items = cat === "All" ? all : all.filter(function (i) { return (i.tags || []).indexOf(cat) > -1; });
    var tracks = [
      { k: "v1", name: "V1", sub: "Primary", items: items.filter(function (i) { return !isV(i) && primary.indexOf(i.id) > -1; }) },
      { k: "v2", name: "V2", sub: "Secondary", items: items.filter(function (i) { return !isV(i) && primary.indexOf(i.id) === -1; }) },
      { k: "v3", name: "V3", sub: "Reels", items: items.filter(isV) }
    ].filter(function (t) { return t.items.length; });
    if (!tracks.length) { $("editing-grid").innerHTML = empty("Nothing in this category yet."); return; }
    var ticks = "";
    for (var t = 0; t <= 6; t++) ticks += '<span style="left:' + (t / 6 * 100).toFixed(3) + '%">' + tcode(t / 6 * DC_RUNTIME).slice(3, 8) + "</span>";
    $("editing-grid").innerHTML =
      '<div class="dc">' +
        '<div class="dc-top"><p class="dc-title"><b>The Director’s Cut</b><span>Every frame. Every cut. Every story.</span></p>' +
        '<p class="dc-now" aria-hidden="true"><i></i><span id="dc-now">' + all.length + " clips on " + tracks.length + " tracks</span></p></div>" +
        '<div class="dc-body">' +
          '<div class="dc-row dc-ruler" aria-hidden="true"><span class="dc-lab"></span><div class="dc-lane">' + ticks + "</div></div>" +
          tracks.map(function (tr) {
            return '<div class="dc-row" data-track="' + tr.k + '"><span class="dc-lab" aria-hidden="true"><b>' + tr.name + "</b>" + tr.sub + '</span><div class="dc-lane">' +
              tr.items.map(function (it) {
                var n = seq[it.id];
                return '<div class="dc-clip" style="--w:' + DC_W[(n - 1) % DC_W.length] + '" data-n="' + pad2(n) + '" data-title="' + esc(it.title) + '">' +
                  videoCard(it, ratio(it.aspect), pad2(n)) + "</div>";
              }).join("") + "</div></div>";
          }).join("") +
          '<div class="dc-row dc-a1" aria-hidden="true"><span class="dc-lab"><b>A1</b>Audio</span><div class="dc-lane"><div class="dc-wave" style="--wave:' + WAVE.replace(/"/g, "&quot;") + '"></div></div></div>' +
          '<div class="dc-ph" aria-hidden="true"><b></b><i>00:00:00:00</i></div>' +
        "</div>" +
      "</div>";
    dcSetup();
  }

  /* Playhead: follows your scroll through the section, lights the clips under it */
  var dc = { on: false, ticking: false, last: "" };
  function dcSetup() {
    dc.body = document.querySelector("#editing-grid .dc-body");
    dc.ph = document.querySelector("#editing-grid .dc-ph");
    dc.wave = document.querySelector("#editing-grid .dc-wave");
    dc.now = $("dc-now");
    dc.clips = [].slice.call(document.querySelectorAll("#editing-grid .dc-clip"));
    dc.last = "";
    dcUpdate();
  }
  function dcUpdate() {
    dc.ticking = false;
    if (!dc.body || !dc.body.isConnected) return;
    var r = dc.body.getBoundingClientRect(), vh = innerHeight;
    var p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.35)));
    var lane = dc.body.querySelector(".dc-row:not(.dc-ruler) .dc-lane");
    if (!lane) return;
    if (!dc.ph.offsetParent) { dc.clips.forEach(function (c) { c.classList.remove("is-live"); }); return; } // phones: no playhead
    var x0 = lane.offsetLeft, w = lane.offsetWidth, x = x0 + p * w;
    dc.ph.style.transform = "translateX(" + x.toFixed(1) + "px)";
    dc.ph.classList.toggle("flip", x > x0 + w - 120); // keep the timecode label inside the timeline
    dc.ph.querySelector("i").textContent = tcode(p * DC_RUNTIME);
    dc.wave.style.setProperty("--p", (p * 100).toFixed(2) + "%");
    var live = [], lead = null, best = 1e9;
    dc.clips.forEach(function (c) {
      var a = c.offsetLeft + c.parentNode.offsetLeft, b = a + c.offsetWidth;
      var hit = x >= a - 3 && x <= b + 3;
      c.classList.toggle("is-live", hit);
      var d = Math.abs((a + b) / 2 - x);
      if (d < best) { best = d; lead = c; }
      if (hit) live.push(c);
    });
    if (live.length) lead = live[0]; // the top track's clip under the playhead leads
    var key = lead ? lead.getAttribute("data-n") : "";
    if (key && key !== dc.last && p > 0 && p < 1) {
      dc.last = key;
      dc.now.textContent = "Clip " + key + ": " + lead.getAttribute("data-title");
      document.dispatchEvent(new CustomEvent("cp:clip", { detail: { n: key, title: lead.getAttribute("data-title") } }));
    }
  }
  function dcRequest() { if (!dc.ticking && dc.on) { dc.ticking = true; requestAnimationFrame(dcUpdate); } }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { dc.on = en[0].isIntersecting; if (dc.on) dcRequest(); }).observe($("editing"));
  } else dc.on = true;
  addEventListener("scroll", dcRequest, { passive: true });
  addEventListener("resize", function () { dc.on && dcUpdate(); });

  var photoView = [];
  function renderPhotos(cat) {
    photoView = pick(D.photography, cat);
    $("photo-grid").innerHTML = photoView.length ? photoView.map(photoTile).join("") : empty("No photos in this category yet.");
  }

  function renderFilms(cat) {
    var items = pick(D.videography, cat);
    $("vg-list").innerHTML = items.length ? items.map(function (it) { return videoCard(it); }).join("") : empty("Nothing in this category yet.");
  }

  /* ---------- The Kit: tools on a moving film strip, skills on a ticker ---------- */
  function renderCraft() {
    var tools = D.tools || [], skills = D.skills || [];
    var TONE = { Editing: "#ec6a2c", Motion: "#ec6a2c", Colour: "#e9b04a", Photo: "#3fb3a5", AI: "#e9b04a" };
    function frame(t, clone) {
      return '<li class="kit-frame"' + (clone ? ' aria-hidden="true"' : "") + ' style="--tone:' + (TONE[t.group] || "#ec6a2c") + '">' +
        '<span class="kit-mono" aria-hidden="true">' + esc(t.mono) + "</span>" +
        '<span class="kit-txt"><b>' + esc(t.name) + "</b><small>" + esc(t.use) + "</small></span>" +
        '<span class="kit-grp">' + esc(t.group) + "</span></li>";
    }
    function skill(s2, clone) { return "<li" + (clone ? ' aria-hidden="true"' : "") + ">" + esc(s2) + "</li>"; }
    if (reduceMotion) {
      $("kit-tools").innerHTML = '<ul class="kit-static">' + tools.map(function (t) { return frame(t, false); }).join("") + "</ul>";
      $("kit-skills").innerHTML = '<ul class="kit-static kit-static-skills">' + skills.map(function (x) { return skill(x, false); }).join("") + "</ul>";
      return;
    }
    var set = tools.slice(); while (set.length < 12) set = set.concat(tools);
    $("kit-tools").innerHTML = '<div class="tk-row kit-strip"><ul class="tk-track">' +
      set.map(function (t, i) { return frame(t, i >= tools.length); }).join("") + set.map(function (t) { return frame(t, true); }).join("") + "</ul></div>";
    var ss = skills.slice(); while (ss.length < 14) ss = ss.concat(skills);
    $("kit-skills").innerHTML = '<div class="tk-row kit-ticker"><ul class="tk-track">' +
      ss.map(function (x, i) { return skill(x, i >= skills.length); }).join("") + ss.map(function (x) { return skill(x, true); }).join("") + "</ul></div>";
    ticker($("kit-tools").querySelector(".tk-row"), false, 34);
    ticker($("kit-skills").querySelector(".tk-row"), true, 46);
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

  /* ---------- Words Behind the Work (testimonials) ----------
     Only entries marked approved: true with real text are shown. Until then a short
     note appears instead, so no review is ever invented or implied. */
  /* ---------- Real Stories: a two-row running bulletin ---------- */
  function renderTestimonials() {
    var box = $("tm"); if (!box) return;
    var list = (D.testimonials || []).filter(function (t) { return t && t.approved === true && String(t.text || "").trim(); });
    if (!list.length) { $("testimonials").hidden = true; return; }
    function card(t, clone) {
      return '<li class="tk-card"' + (clone ? ' aria-hidden="true"' : "") + '><figure>' +
        '<span class="tk-q" aria-hidden="true">“</span><blockquote><p>' + esc(t.text) + "</p></blockquote>" +
        '<figcaption><b>' + esc(t.name) + "</b>" + (t.role ? "<span>" + esc(t.role) + "</span>" : "") + "</figcaption></figure></li>";
    }
    var half = Math.ceil(list.length / 2);
    var rows = list.length > 3 ? [list.slice(0, half), list.slice(half)] : [list];
    if (reduceMotion) {
      box.innerHTML = '<ul class="tk-static">' + list.map(function (t) { return card(t, false); }).join("") + "</ul>";
      return;
    }
    box.innerHTML = rows.map(function (r, i) {
      // each set is repeated until it is wider than any screen, then doubled so the loop has no seam
      var set = r.slice(); while (set.length < 6) set = set.concat(r);
      return '<div class="tk-row" data-dir="' + (i % 2 ? "rtl" : "ltr") + '"><span class="tk-tag" aria-hidden="true"><i></i>' + (i % 2 ? "Still rolling" : "Live from the set") + "</span>" +
        '<ul class="tk-track">' + set.map(function (t, k) { return card(t, k >= r.length); }).join("") + set.map(function (t) { return card(t, true); }).join("") + "</ul></div>";
    }).join("");
    [].forEach.call(box.querySelectorAll(".tk-row"), function (row) { ticker(row, row.dataset.dir === "ltr", 38); });
  }

  // A seamless looping strip: the track holds its items twice and slides by half its width.
  // It eases to a stop under the mouse, eases back after, and rests while off screen.
  function ticker(row, ltr, speed) {
    var track = row.querySelector(".tk-track"), anim = null, rate = 1, target = 1, raf = 0;
    function start() {
      var dist = track.scrollWidth / 2; if (!dist) return;
      if (anim) anim.cancel();
      anim = track.animate(ltr ? [{ transform: "translate3d(-50%,0,0)" }, { transform: "translate3d(0,0,0)" }]
                               : [{ transform: "translate3d(0,0,0)" }, { transform: "translate3d(-50%,0,0)" }],
        { duration: dist / speed * 1000, iterations: Infinity });
      anim.playbackRate = rate;
    }
    function ease() {
      rate += (target - rate) * 0.12;
      if (Math.abs(target - rate) < 0.01) rate = target;
      if (anim) anim.playbackRate = rate;
      raf = rate !== target ? requestAnimationFrame(ease) : 0;
    }
    function to(v) { target = v; if (!raf) raf = requestAnimationFrame(ease); }
    row.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") to(0); });
    row.addEventListener("pointerleave", function () { to(1); });
    row.addEventListener("focusin", function () { to(0); });
    row.addEventListener("focusout", function () { to(1); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
    var w = innerWidth; addEventListener("resize", function () { if (Math.abs(innerWidth - w) > 40) { w = innerWidth; start(); } });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
      if (!anim) return; en[0].isIntersecting ? anim.play() : anim.pause();
    }).observe(row);
  }

  /* ---------- The Call Sheet (clients) ---------- */
  var IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  function renderClients() {
    var list = D.clients || [], box = $("clients-list");
    if (!list.length) { $("clients").hidden = true; return; }
    var TONES = ["#ec6a2c", "#3fb3a5", "#e9b04a"];
    box.innerHTML = list.map(function (c, i) {
      var url = safeUrl(c.instagram);
      var handle = url ? "@" + url.replace(/\/+$/, "").split("/").pop() : "";
      var n = ("0" + (i + 1)).slice(-2);
      var brand = c.logo
        ? '<img class="cl-logo" src="' + esc(c.logo) + '" alt="' + esc(c.name) + '" loading="lazy" decoding="async">'
        : '<span class="cl-name">' + esc(c.name) + "</span>";
      var inner = '<span class="slate-clap" aria-hidden="true"></span><span class="slate-hinge" aria-hidden="true"></span>' +
        '<span class="slate-body"><span class="slate-meta"><span>Scene <b>' + n + '</b></span><span>Take <b>1</b></span></span>' +
        brand + '<span class="cl-cat">' + esc(c.category) + "</span>" +
        (url ? '<span class="slate-ig">' + IG + esc(handle) + "</span>" : "") + "</span>";
      var style = ' style="--slate:' + TONES[i % TONES.length] + '"';
      return url
        ? '<li><a class="client slate"' + style + ' href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(c.name) + ", " + esc(c.category) + ', opens Instagram in a new tab">' + inner + "</a></li>"
        : '<li><div class="client slate"' + style + ">" + inner + "</div></li>";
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
    var vEl = $("modal-media").querySelector("video");
    if (vEl && item.framePosition) { vEl.style.objectFit = "cover"; vEl.style.objectPosition = "50% " + item.framePosition; }
    // opened by a tap or click, so the browser allows sound: start unmuted, fall back to muted if it refuses
    if (vEl) { vEl.muted = false; var pr = vEl.play(); if (pr && pr.catch) pr.catch(function () { vEl.muted = true; vEl.play().catch(function () {}); }); }
    $("modal-cat").textContent = [item.category, item.subcategory].filter(Boolean).join(" / ");
    $("modal-title").textContent = item.title;
    $("modal-desc").textContent = item.description || "";
    $("modal-sw").textContent = (item.software && item.software.length) ? "Made with " + item.software.join(", ") : "";
    if (ig && item.videoUrl) $("modal-sw").insertAdjacentHTML("beforeend", '<a class="ig-open" href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer">Watch on Instagram</a>');
    $("modal-sw").insertAdjacentHTML("beforeend", brandLink(item));
    openDialog(modal, modal.querySelector(".modal-x"));
  }
  function closeVideo() { $("modal-media").innerHTML = ""; closeDialog(modal); }
  modal.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeVideo(); });
  modal.addEventListener("keydown", function (e) { if (e.key === "Escape") closeVideo(); trap(modal, e); });

  if ($("play-reel")) $("play-reel").addEventListener("click", function () {
    var s = D.showreel || {};
    openVideo({ title: "Showreel", category: "Showreel", subcategory: "", aspect: "16:9", videoUrl: s.videoUrl, description: s.videoUrl ? "" : "My showreel is being put together. In the meantime, explore the work below." });
  });

  /* ---------- Press and hold a video card to preview it (touch screens) ----------
     Holding pops the video up and plays it with sound; letting go closes it. A normal tap still opens the player. */
  (function () {
    if (!matchMedia("(hover: none)").matches) return;
    var peek = null, timer = 0, sx = 0, sy = 0, held = null, swallow = false;
    function open(item) {
      if (!item || !item.videoUrl) return;
      var v = parseVideo(item.videoUrl); if (!v || v.type !== "file") return;
      peek = document.createElement("div");
      peek.className = "peek" + (item.aspect === "9:16" ? " tall" : "");
      peek.innerHTML = '<div class="peek-card"><video src="' + esc(v.src) + '" playsinline autoplay preload="auto"></video>' +
        '<p class="peek-cap"><b>' + esc(item.title) + "</b><span>Let go to close</span></p></div>";
      document.body.appendChild(peek);
      var vid = peek.querySelector("video");
      vid.muted = false;
      var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { vid.muted = true; vid.play().catch(function () {}); peek && peek.classList.add("silent"); });
      requestAnimationFrame(function () { peek && peek.classList.add("on"); });
      if (navigator.vibrate) navigator.vibrate(12);
    }
    function close() {
      clearTimeout(timer); timer = 0;
      if (!peek) return;
      var p = peek; peek = null; p.classList.remove("on");
      var v = p.querySelector("video"); if (v) v.pause();
      setTimeout(function () { p.remove(); }, 260);
    }
    document.addEventListener("touchstart", function (e) {
      var c = e.target.closest('[data-kind="video"]'); if (!c || e.touches.length > 1) return;
      held = c; sx = e.touches[0].clientX; sy = e.touches[0].clientY; swallow = false;
      timer = setTimeout(function () { timer = 0; swallow = true; open(byId[c.getAttribute("data-id")]); }, 380);
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (!timer || !e.touches[0]) return;
      if (Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10) { clearTimeout(timer); timer = 0; }
    }, { passive: true });
    function end(e) { if (peek) { if (e.cancelable) e.preventDefault(); close(); } else { clearTimeout(timer); timer = 0; } held = null; }
    document.addEventListener("touchend", end);
    document.addEventListener("touchcancel", end);
    // the click that follows a long press must not open the player too
    document.addEventListener("click", function (e) { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } }, true);
    document.addEventListener("contextmenu", function (e) { if (e.target.closest('[data-kind="video"]')) e.preventDefault(); });
  })();

  /* ---------- Photo lightbox ---------- */
  var lb = $("lightbox"), lbList = [], lbIndex = 0;
  function showPhoto() {
    var it = lbList[lbIndex]; if (!it) return;
    var ar = (it.width && it.height) ? it.width + "/" + it.height : "4/5";
    var src = it.image || it.thumbnail;
    $("lb-img").innerHTML = src
      ? '<img src="' + esc(src) + '" alt="' + esc(it.title) + '">'
      : '<div class="frame" style="--ar:' + ar + '">' + placeholder(it) + (it.placeholder ? '<span class="tag-sample">Sample</span>' : "") + "</div>";
    $("lb-cap").innerHTML = "<span><b>" + esc(it.title) + "</b>" + esc(it.subcategory) + " &nbsp; " + (lbIndex + 1) + " of " + lbList.length + "</span>" + brandLink(it);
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

  /* ---------- Contact form ----------
     With a Web3Forms access key in data/projects.js (contactKey), messages go straight to the inbox.
     Without one, Send opens the visitor's email app with the message already written. */
  var form = $("enquiry");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("form-status"), btn = form.querySelector("button[type=submit]");
    var mail = (D.profile && D.profile.email) || "";
    var f = new FormData(form);
    if (f.get("botcheck")) return;
    var name = String(f.get("name") || "").trim(), from = String(f.get("email") || "").trim(),
        service = String(f.get("service") || ""), msg = String(f.get("message") || "").trim();
    var key = String(D.contactKey || "").trim();
    if (!key) {
      var body = msg + "\n\n" + name + (from ? " (" + from + ")" : "");
      location.href = "mailto:" + mail + "?subject=" + encodeURIComponent(service + " enquiry from " + name) + "&body=" + encodeURIComponent(body);
      st.className = "form-status ok"; st.textContent = "Opening your email app with the message ready to send.";
      return;
    }
    btn.disabled = true; st.className = "form-status"; st.textContent = "Sending…";
    fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: key, subject: service + " enquiry from " + name, from_name: "AMshotz portfolio", replyto: from,
        name: name, email: from, service: service, message: msg })
    })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.message || r.status); }); })
      .then(function () { form.reset(); st.className = "form-status ok"; st.textContent = "Thanks, your message is on its way. I’ll get back to you soon."; })
      .catch(function () { st.className = "form-status"; st.textContent = "That didn’t send. Please email me at " + mail + " instead."; })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- Cursor-following glow on cards ---------- */
  if (matchMedia("(pointer:fine)").matches) {
    var GLOW = ".own-card, .slate, .tk-card figure, .kit-frame, .cc-usp, .form";
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(GLOW); if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* ---------- Top bar ---------- */
  var bar = $("bar");
  function onScroll() { bar.classList.toggle("solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- Go ---------- */
  renderHero();
  renderClients();
  renderFeatured();
  (function renderChalo() {
    var box = $("cc-reels"); if (!box || !(D.chaloReels || []).length) return;
    box.innerHTML = D.chaloReels.map(function (it) { return videoCard(it, "9/16"); }).join("");
  })();
  var usedCats = (D.videoEditingCategories || []).filter(function (c) {
    return (D.videoEditing || []).some(function (i) { return i.inSection !== false && (i.tags || []).indexOf(c) > -1; });
  });
  filters("editing-filters", usedCats, renderEditing); renderEditing("All");
  var usedPhotoCats = (D.photographyCategories || []).filter(function (c) { return (D.photography || []).some(function (p) { return p.subcategory === c; }); });
  filters("photo-filters", usedPhotoCats, renderPhotos); renderPhotos("All");
  if ($("vg-filters")) { filters("vg-filters", D.videographyCategories, renderFilms); renderFilms("All"); }
  renderTestimonials();
  renderCraft();
  renderContact();
  bindPreviews();
})();
