(function () {
  "use strict";
  var I = window.ICT, $ = I.$, esc = I.esc, ICON = I.ICON, D = I.D;
  var c = $("[data-count=activities]"); if (c) c.textContent = D.entries.length;

  // gallery reel: one album card per activity (chronological)
  var o = I.ordered("asc"), seq = o.dated.concat(o.undated), reel = $("#reel");
  reel.innerHTML = seq.map(function (e) {
    var n = e.images.length || e.facebook_photo_count;
    return '<button type="button" class="reel-card" data-id="' + esc(e.id) + '"><div class="media" style="aspect-ratio:4/3">' + I.cover(e, I.idxOf(e)) + "</div>" +
      '<div class="meta"><time>' + esc(e.label) + " · " + n + " photos</time><h3>" + esc(e.title) + "</h3></div></button>";
  }).join("");
  reel.addEventListener("click", function (ev) {
    var b = ev.target.closest(".reel-card"); if (b) I.openEntry(I.byId(b.getAttribute("data-id")));
  });
  $("#reel-prev").innerHTML = ICON.left; $("#reel-next").innerHTML = ICON.right;
  function scrollReel(d) { reel.scrollBy({ left: d * Math.min(720, reel.clientWidth * 0.8), behavior: "smooth" }); }
  $("#reel-prev").addEventListener("click", function () { scrollReel(-1); });
  $("#reel-next").addEventListener("click", function () { scrollReel(1); });

  // optional videos (assets/video/*.mp4)
  var slot = $("#video-slot");
  if (D.videos && D.videos.length) {
    slot.innerHTML = '<div class="video-feature"><video controls preload="metadata" playsinline' + (D.videos[0].poster ? ' poster="' + esc(D.videos[0].poster) + '"' : "") + ' src="' + esc(D.videos[0].src) + '" aria-label="' + esc(D.videos[0].title) + '"></video></div>';
  }

  // timeline teaser
  var keep = ["project-launch", "mainstreaming-online-drr", "mobile-digital-literacy", "three-day-extension-launch", "scenario-planning-pledge", "data-informed-drr-workshop", "data-driven-training-2026"];
  $("#teaser").innerHTML = keep.map(function (id) { var e = I.byId(id); return e ? "<li><time>" + esc(e.label) + "</time><h3>" + esc(e.title) + "</h3></li>" : ""; }).join("");
})();
