/* Horizontal scroll timeline: vertical scroll drives sideways travel (pinned, sticky section). */
(function () {
  "use strict";
  var I = window.ICT, $ = I.$, $$ = I.$$, esc = I.esc, ICON = I.ICON;
  var sec = $("#tl"), stick = $(".tl-stick", sec), viewport = $("#tl-viewport"), track = $("#tl-track");
  var fill = $("#tl-fill"), progress = $("#tl-progress"), yearEl = $("#tl-year"), countEl = $("#tl-count");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var dir = "asc", nodes = [], centers = [], dist = 0, active = -1, native = reduce.matches, ticking = false, total = I.D.entries.length;

  $("#ord-asc").innerHTML = ICON.asc + "<span>Past → Present</span>";
  $("#ord-desc").innerHTML = ICON.desc + "<span>Present → Past</span>";
  $("#tl-prev").innerHTML = ICON.left; $("#tl-next").innerHTML = ICON.right;

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function itemHTML(e, n) {
    var idx = I.idxOf(e), imgs = e.images, media;
    function btn(s, k) { return '<button type="button" class="media" data-lb="' + k + '" aria-label="Open photo ' + (k + 1) + " of " + esc(e.title) + '">' + I.img(s, e.title + " photo " + (k + 1)) + "</button>"; }
    if (imgs.length >= 3) media = '<div class="tl-media has-3">' + imgs.slice(0, 3).map(btn).join("") + "</div>";
    else if (imgs.length) media = '<div class="tl-media">' + imgs.slice(0, 1).map(btn).join("") + "</div>";
    else media = '<div class="tl-media"><div class="media">' + I.placeholder(e, idx) + "</div></div>";
    return '<article class="tl-item" data-id="' + esc(e.id) + '" aria-label="' + esc(e.label + ": " + e.title) + '">' +
      '<div class="tl-head"><span class="tl-dot"></span><span class="tl-date">' + esc(e.label) + '</span><span class="tl-idx" aria-hidden="true">' + pad(n) + "</span></div>" +
      '<div class="tl-card">' + media + '<div class="tl-body"><span class="kicker">' + esc(e.kicker) + "</span><h3>" + esc(e.title) + "</h3>" +
      '<div class="place">' + ICON.pin + "<span>" + esc(e.place) + "</span></div>" +
      '<p class="sum">' + esc(e.summary) + "</p>" +
      '<ul class="hl">' + e.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>" +
      '<div class="sdg-row" aria-label="Sustainable Development Goals">' + (e.sdgs || []).map(function (g) { return I.sdgTile(g.n, "md"); }).join("") + "</div>" +
      '<ul class="chips">' + e.chips.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" +
      '<button type="button" class="btn small" data-open>Read the full report ' + ICON.arrow + "</button></div></div></article>";
  }

  function render() {
    var o = I.ordered(dir), n = 0, html = "";
    html += '<div class="tl-axis" aria-hidden="true"></div>';
    html += '<div class="tl-intro"><span class="eyebrow">' + (dir === "asc" ? "Past → Present" : "Present → Past") + "</span><h2>" +
      (dir === "asc" ? "From the 2021 launch to today" : "From today back to the 2021 launch") + '</h2><p class="lede">' + total + ' activities with the Local Government of Zarraga.</p><span class="hint">Keep scrolling ' + ICON.arrow + "</span></div>";
    o.dated.forEach(function (e) { html += itemHTML(e, ++n); });
    if (o.undated.length) {
      html += '<div class="tl-divider"><span class="eyebrow">Undated</span><h3>Posts without a stated date</h3><p>These activities are documented, but their posts do not say when they took place.</p></div>';
      o.undated.forEach(function (e) { html += itemHTML(e, ++n); });
    }
    html += '<div class="tl-end"><a class="btn ghost" href="gallery.html">See the photo gallery</a></div>';
    track.innerHTML = html;
    nodes = $$(".tl-item", track);
    nodes.forEach(function (node) {
      var e = I.byId(node.getAttribute("data-id"));
      $("[data-open]", node).addEventListener("click", function () { I.openEntry(e); });
      $$("[data-lb]", node).forEach(function (b) {
        b.addEventListener("click", function () { I.openLightbox(e.images.map(function (s) { return { src: s, alt: e.title, caption: e.title }; }), +b.getAttribute("data-lb")); });
      });
    });
    active = -1;
    layout();
  }

  function secTop() { return sec.getBoundingClientRect().top + window.pageYOffset; }
  function headerH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 68; }
  function y0() { return secTop() - headerH(); }

  function layout() {
    native = reduce.matches;
    sec.classList.toggle("native", native);
    var vw = viewport.clientWidth;
    track.style.transform = "";
    dist = Math.max(0, track.scrollWidth - vw);
    if (!native) sec.style.height = (stick.offsetHeight + dist) + "px"; else sec.style.height = "";
    centers = nodes.map(function (n) { return n.offsetLeft + n.offsetWidth / 2; });
    progress.querySelectorAll(".tick").forEach(function (t) { t.remove(); });
    var o = I.ordered(dir), seq = o.dated.concat(o.undated);
    nodes.forEach(function (n, i) {
      var t = document.createElement("button");
      t.type = "button"; t.className = "tick" + (seq[i] && !seq[i].date ? " undated" : "");
      var f = dist ? Math.min(1, Math.max(0, (centers[i] - vw / 2) / dist)) : 0;
      t.style.left = (f * 100) + "%";
      t.setAttribute("aria-label", "Go to " + seq[i].label + ": " + seq[i].title);
      t.title = seq[i].label;
      t.addEventListener("click", function () { goTo(i); });
      progress.appendChild(t);
    });
    update();
  }

  function currentTx() {
    if (native) return viewport.scrollLeft;
    var p = dist ? Math.min(1, Math.max(0, (window.pageYOffset - y0()) / dist)) : 0;
    return p * dist;
  }

  function update() {
    ticking = false;
    var tx = currentTx(), vw = viewport.clientWidth;
    if (!native) track.style.transform = "translate3d(" + (-tx) + "px,0,0)";
    var p = dist ? tx / dist : 0;
    fill.style.width = (p * 100) + "%";
    var best = 0, bd = 1e9;
    centers.forEach(function (c, i) { var d = Math.abs(c - tx - vw / 2); if (d < bd) { bd = d; best = i; } });
    $$(".tick", progress).forEach(function (t, i) { t.classList.toggle("on", i <= best); });
    if (best !== active) {
      active = best;
      nodes.forEach(function (n, i) { n.classList.toggle("is-active", i === best); });
      var o = I.ordered(dir), seq = o.dated.concat(o.undated), e = seq[best];
      yearEl.textContent = I.year(e);
      countEl.textContent = pad(best + 1) + " / " + pad(nodes.length);
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function goTo(i) {
    i = Math.max(0, Math.min(nodes.length - 1, i));
    var vw = viewport.clientWidth, t = Math.min(dist, Math.max(0, centers[i] - vw / 2));
    if (native) viewport.scrollTo({ left: t, behavior: "smooth" });
    else window.scrollTo({ top: y0() + t, behavior: "smooth" });
  }

  function setDir(d) {
    if (d === dir) return;
    dir = d;
    $("#ord-asc").setAttribute("aria-pressed", String(d === "asc"));
    $("#ord-desc").setAttribute("aria-pressed", String(d === "desc"));
    track.classList.add("swap");
    setTimeout(function () {
      render();
      if (!native && window.pageYOffset > y0()) window.scrollTo({ top: y0(), behavior: "auto" });
      if (native) viewport.scrollLeft = 0;
      update();
      track.classList.remove("swap");
    }, 280);
  }

  $("#ord-asc").addEventListener("click", function () { setDir("asc"); });
  $("#ord-desc").addEventListener("click", function () { setDir("desc"); });
  $("#tl-prev").addEventListener("click", function () { goTo(active - 1); });
  $("#tl-next").addEventListener("click", function () { goTo(active + 1); });
  window.addEventListener("scroll", onScroll, { passive: true });
  viewport.addEventListener("scroll", function () { if (native) onScroll(); }, { passive: true });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
  reduce.addEventListener && reduce.addEventListener("change", layout);
  // trackpad / shift-wheel horizontal gestures travel the timeline too
  viewport.addEventListener("wheel", function (e) {
    if (native || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); window.scrollBy(0, e.deltaX);
  }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input,textarea,select,dialog")) return;
    if (document.querySelector("dialog[open]")) return;
    var r = sec.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
  });
  window.addEventListener("load", layout);

  render();
})();
