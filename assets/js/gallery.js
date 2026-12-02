(function () {
  "use strict";
  var I = window.ICT, $ = I.$, $$ = I.$$, esc = I.esc, ICON = I.ICON, D = I.D;
  var o = I.ordered("asc"), seq = o.dated.concat(o.undated), filter = "All";

  // videos (only when files exist in assets/video/)
  if (D.videos && D.videos.length) {
    $("#videos").innerHTML = '<div class="album"><div class="album-head"><div><time class="kicker">Video</time><h2>Project videos</h2></div></div><div class="video-list">' +
      D.videos.map(function (v) { return '<figure style="margin:0"><video controls preload="metadata" playsinline' + (v.poster ? ' poster="' + esc(v.poster) + '"' : "") + ' src="' + esc(v.src) + '"></video><figcaption style="font-size:.85rem;color:var(--ink-soft);margin-top:6px">' + esc(v.title) + "</figcaption></figure>"; }).join("") + "</div></div>";
  }

  var years = []; seq.forEach(function (e) { var y = I.year(e); if (years.indexOf(y) < 0) years.push(y); });
  var f = $("#filters");
  f.innerHTML = ["All"].concat(years).map(function (y) { return '<button type="button" class="chip-btn" aria-pressed="' + (y === "All") + '" data-y="' + y + '">' + y + "</button>"; }).join("");
  f.addEventListener("click", function (ev) {
    var b = ev.target.closest(".chip-btn"); if (!b) return;
    filter = b.getAttribute("data-y");
    $$(".chip-btn", f).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    render();
  });

  function render() {
    var list = seq.filter(function (e) { return filter === "All" || I.year(e) === filter; });
    $("#albums").innerHTML = list.map(function (e) {
      var head = '<div class="album-head"><div><time>' + esc(e.label) + " · " + esc(e.kicker) + "</time><h2>" + esc(e.title) + '</h2></div><button type="button" class="btn ghost small" data-open="' + esc(e.id) + '">Read the story ' + ICON.arrow + "</button></div>";
      var body;
      if (e.images.length) {
        body = '<div class="masonry">' + e.images.map(function (s, k) { return '<button type="button" class="media" data-id="' + esc(e.id) + '" data-k="' + k + '" aria-label="Open photo ' + (k + 1) + '">' + I.img(s, e.title + " photo " + (k + 1)) + "</button>"; }).join("") + "</div>";
      } else {
        body = '<div class="album-card"><div class="media">' + I.placeholder(e, I.idxOf(e)) + '</div><div class="txt"><h3>' + e.facebook_photo_count + ' photos on Facebook</h3><p>This album is published with the original Facebook post(s) below.</p><div class="links">' +
          e.sources.map(function (s, i) { return '<a class="btn small ghost" target="_blank" rel="noopener" href="' + esc(s.url) + '">' + esc(s.page) + (e.sources.length > 1 ? " · post " + (i + 1) : "") + " " + ICON.ext + "</a>"; }).join("") + "</div></div></div>";
      }
      return '<section class="album" aria-label="' + esc(e.title) + '">' + head + body + "</section>";
    }).join("");
  }
  $("#albums").addEventListener("click", function (ev) {
    var m = ev.target.closest(".media[data-k]");
    if (m) { var e = I.byId(m.getAttribute("data-id")); I.openLightbox(e.images.map(function (s) { return { src: s, alt: e.title, caption: e.label + " · " + e.title }; }), +m.getAttribute("data-k")); return; }
    var b = ev.target.closest("[data-open]"); if (b) I.openEntry(I.byId(b.getAttribute("data-open")));
  });
  render();
})();
