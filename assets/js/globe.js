/* Home "Based in Jeju" card: globe on a canvas that sways gently.
   The Korean peninsula stays in view; the static SVG stays as the fallback. */
(function () {
  var img = document.querySelector('[data-globe]');
  var data = window.GLOBE_DATA;
  if (!img || !data) return;
  var canvas = document.createElement('canvas');
  var g = canvas.getContext('2d');
  if (!g) return;

  var W = 1000, H = 400, R = 700, CX = 500, CY = 740, RAD = Math.PI / 180;
  var TILT = -5.5 * RAD, ST = Math.sin(TILT), CT = Math.cos(TILT);
  var CENTER = 122, SWING = 12, PERIOD = 24; // sways around the Korean peninsula (degrees, seconds)

  // fixed part of each point: [sin lon, cos lon, sin lat, cos lat]
  function prep(list, scale) {
    var out = new Float32Array(list.length * 2);
    for (var i = 0, j = 0; i < list.length; i += 2, j += 4) {
      var lo = list[i] * scale * RAD, la = list[i + 1] * scale * RAD;
      out[j] = Math.sin(lo); out[j + 1] = Math.cos(lo); out[j + 2] = Math.sin(la); out[j + 3] = Math.cos(la);
    }
    return out;
  }
  var coast = data.coast.map(function (l) { return prep(l, 0.1); });
  var dots = prep(data.dots, 0.1);
  var grid = [];
  var lo, la, line;
  for (lo = -180; lo < 180; lo += 15) { line = []; for (la = 0; la <= 90; la += 3) line.push(lo, la); grid.push(prep(line, 1)); }
  for (la = 15; la <= 75; la += 15) { line = []; for (lo = -180; lo <= 180; lo += 3) line.push(lo, la); grid.push(prep(line, 1)); }
  var jeju = prep([126.5, 33.4], 1);

  var s0 = 0, c0 = 1, x = 0, y = 0;
  function project(p, j) {
    var sl = p[j] * c0 - p[j + 1] * s0, cl = p[j + 1] * c0 + p[j] * s0;
    x = CX + R * p[j + 3] * sl;
    y = CY - R * (CT * p[j + 2] - ST * p[j + 3] * cl);
    return ST * p[j + 2] + CT * p[j + 3] * cl > 0 && y < H + 6 && x > -6 && x < W + 6;
  }
  function stroke(lines, color, width) {
    g.beginPath();
    for (var k = 0; k < lines.length; k++) {
      var p = lines[k], on = false;
      for (var j = 0; j < p.length; j += 4) {
        if (!project(p, j)) { on = false; continue; }
        if (on) g.lineTo(x, y); else g.moveTo(x, y);
        on = true;
      }
    }
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  }
  function draw(seconds) {
    var lon0 = (CENTER + SWING * Math.sin(seconds * 2 * Math.PI / PERIOD)) * RAD;
    s0 = Math.sin(lon0); c0 = Math.cos(lon0);
    var k = canvas.width / W;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2);
    g.fillStyle = '#000'; g.fill(); g.strokeStyle = '#3a3a3a'; g.lineWidth = 1; g.stroke();
    stroke(grid, '#262626', 1);
    g.fillStyle = '#6a6a6a';
    for (var j = 0; j < dots.length; j += 4) if (project(dots, j)) g.fillRect(x - 1.1, y - 1.1, 2.2, 2.2);
    stroke(coast, '#fff', Math.max(0.9, 0.8 / k));
    if (project(jeju, 0)) {
      var pulse = (seconds % 1.8) / 1.8;
      g.beginPath(); g.arc(x, y, 7 + 14 * pulse, 0, Math.PI * 2);
      g.fillStyle = 'rgba(141,248,171,' + (0.55 * (1 - pulse)).toFixed(3) + ')'; g.fill();
      g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fillStyle = '#8df8ab'; g.fill();
    }
  }

  canvas.className = img.className;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', img.alt);
  img.replaceWith(canvas);

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var time = 0, last = 0, raf = 0, visible = true;
  function size() {
    var w = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)) || W;
    canvas.width = w; canvas.height = Math.round(w * H / W);
    draw(time);
  }
  function loop(now) {
    raf = 0;
    if (!visible) return;
    if (!last) last = now;
    if (now - last >= 32) { time += Math.min(0.1, (now - last) / 1000); last = now; draw(time); }
    raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(loop); } }
  size();
  window.addEventListener('resize', size);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; kick(); }).observe(canvas);
  }
  kick();
})();
