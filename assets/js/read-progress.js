/* Case pages: a thin bar at the top shows how far the page has been scrolled. */
(function () {
  var bar = document.createElement('div');
  bar.className = 'read-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.appendChild(document.createElement('i'));
  document.body.appendChild(bar);
  var fill = bar.firstChild, ticking = false;
  function paint() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  paint();
})();
