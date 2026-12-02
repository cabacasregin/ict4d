(function () {
  "use strict";
  var I = window.ICT, esc = I.esc, map = {};
  I.D.entries.forEach(function (e) { (e.sdgs || []).forEach(function (g) { (map[g.n] = map[g.n] || []).push(e); }); });
  var goals = Object.keys(map).map(Number).sort(function (a, b) { return a - b; });
  document.getElementById("sdg-summary").innerHTML = goals.map(function (n) {
    return '<article class="sdg-card">' + I.sdgTile(n) + '<div><h3>SDG ' + n + ": " + esc(I.SDG[n][0]) + "</h3><p class=\"count\">" + map[n].length + " of " + I.D.entries.length + " activities</p><ul>" +
      map[n].map(function (e) { return "<li>" + (e.date ? esc(e.label) + " · " : "") + esc(e.title) + "</li>"; }).join("") + "</ul></div></article>";
  }).join("");
})();
