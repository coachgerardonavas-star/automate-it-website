/*! Navidad · nieve suave. Solo corre con data-season="navidad"; respeta prefers-reduced-motion. */
(function () {
  "use strict";
  var ROOT = document.documentElement;
  if (ROOT.getAttribute("data-season") !== "navidad") return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (document.getElementById("xmas-snow-layer")) return;
  var narrow = window.matchMedia && window.matchMedia("(max-width:700px)").matches;
  var layer = document.createElement("div");
  layer.id = "xmas-snow-layer";
  layer.className = "xmas-snow-layer";
  layer.setAttribute("aria-hidden", "true");
  function rand(a, b) { return a + Math.random() * (b - a); }
  var n = narrow ? 10 : 18;
  for (var i = 0; i < n; i++) {
    var f = document.createElement("div");
    f.className = "xmas-snow-flake";
    f.style.setProperty("--flake-size", rand(4, 9).toFixed(1) + "px");
    f.style.setProperty("--dur", rand(10, 16).toFixed(1) + "s");
    f.style.setProperty("--delay", (-rand(0, 14)).toFixed(1) + "s");
    f.style.setProperty("--drift", rand(-50, 50).toFixed(0) + "px");
    f.style.setProperty("--rot1", rand(0, 90).toFixed(0) + "deg");
    f.style.setProperty("--op", rand(0.55, 0.95).toFixed(2));
    f.style.left = rand(1, 99).toFixed(1) + "%";
    layer.appendChild(f);
  }
  document.body.appendChild(layer);
})();
