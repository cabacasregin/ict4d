/* Shared behaviour: theme, nav, header/footer, media helpers, entry dialog, lightbox. */
(function () {
  "use strict";
  var D = window.ICT4D || { entries: [], videos: [], project: {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  var ICON = {
    sun: '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    image: '<svg class="ph-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    asc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    desc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>'
  };

  /* ---------- theme ---------- */
  var root = document.documentElement;
  function setTheme(t, persist) {
    root.setAttribute("data-theme", t);
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "dark" ? "#0a1426" : "#fff9f2");
    if (persist) { try { localStorage.setItem("ict4d-theme", t); } catch (e) {} }
    var b = $(".theme-toggle");
    if (b) { b.setAttribute("aria-pressed", String(t === "dark")); b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); b.title = b.getAttribute("aria-label"); }
  }

  /* ---------- header / footer ---------- */
  var PAGES = [["home", "index.html", "Home"], ["timeline", "timeline.html", "Timeline"], ["gallery", "gallery.html", "Gallery"], ["about", "about.html", "About"]];
  var page = document.body.getAttribute("data-page");

  // logo pair: full colour on light theme, white monochrome on dark theme
  function L(name, cls, alt) {
    return '<img class="logo-light ' + cls + '" src="assets/logos/' + name + '.webp" alt="' + alt + '"><img class="logo-dark ' + cls + '" src="assets/logos/' + name + '-white.webp" alt="" aria-hidden="true">';
  }
  function buildChrome() {
    var h = $("#site-header");
    if (h) {
      h.className = "site-header";
      h.innerHTML = '<div class="wrap">' +
        '<div class="brand-wrap"><span class="seals"><img src="assets/logos/cict.webp" alt="WVSU College of Information and Communications Technology seal" width="40" height="40"><img src="assets/logos/wvsu.webp" alt="West Visayas State University seal" width="40" height="40"></span><a class="brand" href="index.html" aria-label="ICT4D home"><img class="brand-mark" src="assets/logos/ict4d-mark.webp" alt="" width="52" height="46">' +
        '<span class="brand-text">ICT4D<small>WVSU · College of ICT</small></span></a></div>' +
        '<nav class="nav" id="nav" aria-label="Main">' + PAGES.map(function (p) { return '<a href="' + p[1] + '"' + (p[0] === page ? ' aria-current="page"' : "") + ">" + p[2] + "</a>"; }).join("") + "</nav>" +
        '<div class="header-actions"><button class="icon-btn theme-toggle" type="button" aria-pressed="false">' + ICON.sun + ICON.moon + "</button>" +
        '<button class="icon-btn menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav">' + ICON.menu + "</button></div></div>";
      $(".theme-toggle", h).addEventListener("click", function () { setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true); });
      var mb = $(".menu-btn", h), nav = $("#nav", h);
      mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", String(o)); });
      nav.addEventListener("click", function (e) { if (e.target.tagName === "A") { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); } });
    }
    var f = $("#site-footer");
    if (f) {
      f.className = "site-footer";
      f.innerHTML = '<div class="wrap"><div class="foot">' +
        '<div><a href="index.html" aria-label="ICT4D home">' + L("ict4d-horizontal-tagline", "foot-logo", 'ICT4D: ICT for Data-Driven Decisions on Disasters') + '</a>' +
        '<p style="margin-top:14px">An extension project of the Information Systems Department, WVSU College of Information and Communications Technology, in partnership with the Local Government of Zarraga, Iloilo.</p></div>' +
        "<div><h4>Explore</h4><ul>" + PAGES.map(function (p) { return '<li><a href="' + p[1] + '">' + p[2] + "</a></li>"; }).join("") + "</ul></div>" +
        '<div><h4>Sources</h4><ul><li><a href="https://www.facebook.com/cictwvsu" target="_blank" rel="noopener">WVSU – College of ICT on Facebook</a></li><li><a href="https://www.facebook.com/weareicon.wvsu" target="_blank" rel="noopener">ICON Publication on Facebook</a></li></ul></div></div>' +
        '<p class="legal">Content is compiled from public Facebook posts by the WVSU College of ICT, ICON Publication and the Zarraga local government. Photos remain the property of their respective authors and pages. Names and roles appear as written in the posts.</p></div>';
    }
  }

  /* ---------- helpers ---------- */
  var PATTERNS = [
    '<svg class="pattern" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.2"><circle cx="150" cy="40" r="26"/><circle cx="150" cy="40" r="46"/><circle cx="150" cy="40" r="68"/><path d="M0 120h60l14-14h40M0 100h40l10-10h30"/><circle cx="114" cy="106" r="4" fill="#fff"/><circle cx="80" cy="90" r="4" fill="#fff"/></svg>',
    '<svg class="pattern" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.2"><path d="M-10 130c40-50 80-50 120 0s60 40 100-20"/><path d="M-10 100c40-50 80-50 120 0s60 40 100-20"/><path d="M-10 70c40-50 80-50 120 0s60 40 100-20"/><circle cx="40" cy="30" r="14"/></svg>',
    '<svg class="pattern" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.2"><path d="M20 20h40v40h40v40h40v40M20 60h20M60 20v-20M100 60V30M140 100V70h40"/><circle cx="20" cy="20" r="5" fill="#fff"/><circle cx="180" cy="70" r="5" fill="#fff"/><circle cx="140" cy="140" r="5" fill="#fff"/></svg>'
  ];

  function placeholder(entry, idx, opts) {
    opts = opts || {};
    var n = entry.facebook_photo_count || 0;
    var cap = opts.caption === false ? "" : '<span class="ph-cap">' + (n ? n + " photos on Facebook" : "Photos coming soon") + "</span>";
    return '<div class="ph v' + ((idx || 0) % 5) + '" role="img" aria-label="Photo placeholder for ' + esc(entry.title) + '">' + PATTERNS[(idx || 0) % 3] +
      '<div class="ph-body">' + ICON.image + cap + "</div></div>";
  }
  function img(src, alt) { return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">'; }
  function cover(entry, idx) { return entry.images && entry.images.length ? img(entry.images[0], entry.title) : placeholder(entry, idx); }
  function idxOf(entry) { return D.entries.indexOf(entry); }
  function byId(id) { return D.entries.filter(function (e) { return e.id === id; })[0]; }
  function ordered(dir) {
    var dated = D.entries.filter(function (e) { return e.date; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (dir === "desc") dated.reverse();
    return { dated: dated, undated: D.entries.filter(function (e) { return !e.date; }) };
  }
  function year(e) { return e.date ? e.date.slice(0, 4) : "Undated"; }

  var SDG = {1:["No Poverty","#E5243B"],2:["Zero Hunger","#DDA63A",1],3:["Good Health and Well-being","#4C9F38"],4:["Quality Education","#C5192D"],5:["Gender Equality","#FF3A21"],6:["Clean Water and Sanitation","#26BDE2",1],7:["Affordable and Clean Energy","#FCC30B",1],8:["Decent Work and Economic Growth","#A21942"],9:["Industry, Innovation and Infrastructure","#FD6925"],10:["Reduced Inequalities","#DD1367"],11:["Sustainable Cities and Communities","#FD9D24",1],12:["Responsible Consumption and Production","#BF8B2E",1],13:["Climate Action","#3F7E44"],14:["Life Below Water","#0A97D9"],15:["Life on Land","#56C02B",1],16:["Peace, Justice and Strong Institutions","#00689D"],17:["Partnerships for the Goals","#19486A"]};
  var SDG_SHORT = {1:"No Poverty",2:"Zero Hunger",3:"Good Health",4:"Quality Education",5:"Gender Equality",6:"Clean Water",7:"Clean Energy",8:"Decent Work",9:"Industry, Innovation",10:"Reduced Inequalities",11:"Sustainable Cities",12:"Responsible Consumption",13:"Climate Action",14:"Life Below Water",15:"Life on Land",16:"Peace and Justice",17:"Partnerships"};
  // Tile in the official SDG colour (not the UN pictogram): number + short name
  // If an official icon exists at assets/sdg/sdg-NN.(png|svg) it is shown on top of the tile; otherwise the tile stays.
  function sdgTile(n, size) {
    var d = SDG[n], nn = n < 10 ? "0" + n : "" + n, mini = size === "mini";
    return '<span class="sdg' + (size ? " " + size : "") + (d[2] ? " dark" : "") + '" style="--c:' + d[1] + '" title="SDG ' + n + ": " + esc(d[0]) + '" role="img" aria-label="SDG ' + n + ": " + esc(d[0]) + '"><b>' + n + "</b>" + (mini ? "" : "<i>" + esc(SDG_SHORT[n]) + "</i>") +
      '<img src="assets/sdg/sdg-' + nn + '.png" alt="" loading="lazy" onerror="this.remove()"></span>';
  }

  /* ---------- lightbox ---------- */
  var lb, lbItems = [], lbI = 0;
  function openLightbox(items, i) {
    lbItems = items; lbI = i;
    if (!lb) {
      lb = document.createElement("dialog");
      lb.className = "lightbox"; lb.setAttribute("aria-label", "Photo viewer");
      lb.innerHTML = '<button class="icon-btn lb-close" aria-label="Close">' + ICON.close + '</button><button class="icon-btn lb-nav lb-prev" aria-label="Previous photo">' + ICON.left + '</button><button class="icon-btn lb-nav lb-next" aria-label="Next photo">' + ICON.right + '</button><img alt=""><div class="lb-cap"></div>';
      document.body.appendChild(lb);
      $(".lb-close", lb).onclick = function () { lb.close(); };
      $(".lb-prev", lb).onclick = function () { step(-1); };
      $(".lb-next", lb).onclick = function () { step(1); };
      lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
      lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    }
    paint();
    if (!lb.open) lb.showModal();
  }
  function step(d) { lbI = (lbI + d + lbItems.length) % lbItems.length; paint(); }
  function paint() {
    var it = lbItems[lbI];
    var im = $("img", lb); im.src = it.src; im.alt = it.alt || "";
    $(".lb-cap", lb).textContent = (it.caption || "") + (lbItems.length > 1 ? "  ·  " + (lbI + 1) + " / " + lbItems.length : "");
    $$(".lb-nav", lb).forEach(function (b) { b.style.display = lbItems.length > 1 ? "" : "none"; });
  }

  /* ---------- entry dialog ---------- */
  var dlg;
  function openEntry(entry) {
    if (!entry) return;
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.setAttribute("aria-labelledby", "entry-title");
      document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    }
    var i = idxOf(entry);
    var body = "";
    if (entry.date_note) body += '<p class="note">' + esc(entry.date_note) + "</p>";
    body += '<h4>Highlights</h4><ul class="hl-list">' + entry.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>";
    if (entry.sdgs && entry.sdgs.length) {
      body += "<h4>Sustainable Development Goals</h4><ul class=\"sdg-list\">" + entry.sdgs.map(function (g) { return "<li>" + sdgTile(g.n) + "<div><b>SDG " + g.n + ": " + esc(SDG[g.n][0]) + "</b><p>" + esc(g.why) + "</p></div></li>"; }).join("") + "</ul>";
    }
    body += '<h4>Photos</h4>';
    if (entry.images.length) {
      body += '<div class="photo-grid">' + entry.images.map(function (s, k) { return '<button class="media" data-lb="' + k + '" aria-label="Open photo ' + (k + 1) + '">' + img(s, entry.title + " photo " + (k + 1)) + "</button>"; }).join("") + "</div>";
    } else {
      body += '<div class="album-note">' + placeholder(entry, i, { caption: false }) + "<p>" + entry.facebook_photo_count + " photos from this activity are published with the original Facebook post(s).</p>" +
        '<a class="btn small ghost" target="_blank" rel="noopener" href="' + esc(entry.post_url) + '">View post ' + ICON.ext + "</a></div>";
    }
    body += "<h4>Full report</h4>";
    entry.sections.forEach(function (s) {
      body += '<span class="src-tag">' + esc(s.source) + "</span>";
      if (entry.sections.length > 1) body += "<h3>" + esc(s.heading) + "</h3>";
      body += s.paragraphs.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    });
    body += "<h4>Original posts</h4><ul class=\"src-list\">" + entry.sources.map(function (s) { return '<li><a target="_blank" rel="noopener" href="' + esc(s.url) + '">' + esc(s.title) + "</a> · " + esc(s.page) + "</li>"; }).join("") + "</ul>";
    dlg.innerHTML = '<div class="modal"><div class="modal-top"><div><span class="kicker">' + esc(entry.kicker) + " · " + esc(entry.label) + '</span><h2 id="entry-title">' + esc(entry.title) + '</h2></div><button class="icon-btn" aria-label="Close" data-close>' + ICON.close + '</button></div><div class="modal-scroll">' + body + "</div></div>";
    $("[data-close]", dlg).onclick = function () { dlg.close(); };
    $$("[data-lb]", dlg).forEach(function (b) {
      b.onclick = function () { openLightbox(entry.images.map(function (s) { return { src: s, alt: entry.title, caption: entry.title }; }), +b.getAttribute("data-lb")); };
    });
    dlg.showModal();
    $(".modal-scroll", dlg).scrollTop = 0;
  }

  /* ---------- reveal ---------- */
  function reveal() {
    var els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  setTheme(root.getAttribute("data-theme") || "light", false);
  document.addEventListener("DOMContentLoaded", function () {
    buildChrome();
    setTheme(root.getAttribute("data-theme") || "light", false);
    reveal();
  });

  window.ICT = { SDG: SDG, sdgTile: sdgTile, D: D, $: $, $$: $$, esc: esc, ICON: ICON, placeholder: placeholder, img: img, cover: cover, idxOf: idxOf, byId: byId, ordered: ordered, year: year, openEntry: openEntry, openLightbox: openLightbox, reveal: reveal };
})();
