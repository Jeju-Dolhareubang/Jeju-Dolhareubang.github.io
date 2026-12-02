/* Design Process: the chat bubble types its prompt once when it scrolls into view. */
(function () {
  var el = document.querySelector('[data-type]');
  if (!el) return;
  var full = el.getAttribute('data-type');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  el.textContent = '';
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    var i = 0;
    (function tick() {
      el.textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(tick, 55);
    })();
  }, { threshold: 0.6 });
  io.observe(el);
})();
