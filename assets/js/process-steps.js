/* Design Process steps: the step nearest the middle of the screen becomes active,
   which brightens it, moves the editor on the left to that step and slides the ruler highlight next to it. */
(function () {
  var root = document.querySelector('[data-ps]');
  if (!root) return;
  var steps = [].slice.call(root.querySelectorAll('.ps-step'));
  var mark = root.querySelector('[data-ps-mark]');
  var list = root.querySelector('.ps__list');
  var screen = root.querySelector('.ps__screen');
  var current = -1;

  // fit the 1000×640 editor into the sticky panel
  function fit() {
    if (!screen) return;
    var f = Math.min(screen.clientWidth * 0.9 / 1000, screen.clientHeight * 0.82 / 640);
    screen.style.setProperty('--fit', f.toFixed(3));
  }

  function set(i) {
    if (i === current) return;
    current = i;
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    root.setAttribute('data-step', String(i));
    place();
  }
  function place() {
    if (!mark || current < 0) return;
    var s = steps[current], h3 = s.querySelector('h3');
    var y = h3.getBoundingClientRect().top - list.getBoundingClientRect().top + h3.offsetHeight / 2 - mark.offsetHeight / 2;
    mark.style.transform = 'translateY(' + Math.max(0, y) + 'px)';
  }
  function update() {
    var mid = window.innerHeight / 2, best = 0, dist = Infinity;
    steps.forEach(function (s, k) {
      var r = s.getBoundingClientRect();
      var d = Math.abs(r.top + r.height / 2 - mid);
      if (d < dist) { dist = d; best = k; }
    });
    set(best);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener('resize', function () { fit(); place(); update(); });
  if (window.ResizeObserver && screen) new ResizeObserver(fit).observe(screen);
  fit();
  update();
})();
