/* About: ON / OFF switch between "at work" and "off the clock". */
(function () {
  var root = document.querySelector('[data-like]');
  if (!root) return;
  var btn = root.querySelector('.like-toggle__btn');
  var toggle = root.querySelector('.like-mode');
  function set(mode) {
    root.setAttribute('data-mode', mode);
    btn.setAttribute('aria-checked', mode === 'on' ? 'true' : 'false');
    Array.prototype.forEach.call(root.querySelectorAll('[data-panel]'), function (p) {
      p.hidden = p.getAttribute('data-panel') !== mode;
    });
    // the toggle travels with the visible title
    var head = root.querySelector('[data-panel="' + mode + '"] .about-like__head');
    head.insertBefore(toggle, head.firstChild);
    // let the parallax pick up the newly shown cards
    window.dispatchEvent(new Event('scroll'));
  }
  /* title rises from below with the scroll and settles in the middle of the screen */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var heads = root.querySelectorAll('.about-like__head');
  var ticking = false;
  var logo = document.querySelector('.gnb__logo');
  function rise() {
    ticking = false;
    var vh = window.innerHeight;
    // the white header logo turns dark while a light panel is behind it
    var dark = Array.prototype.some.call(document.querySelectorAll('.about-chat'), function (s) {
      var box = s.getBoundingClientRect();
      return box.top < 40 && box.bottom > 40;
    });
    if (logo) logo.style.color = dark ? '#111' : '';
    Array.prototype.forEach.call(heads, function (h) {
      var cs = getComputedStyle(h);
      if (cs.position !== 'sticky' || reduce.matches) { h.style.opacity = ''; h.style.translate = ''; return; }
      if (!h.offsetParent) return;
      var stop = parseFloat(cs.top) || vh / 2;
      var p = Math.max(0, Math.min(1, (vh - h.getBoundingClientRect().top) / Math.max(1, vh - stop)));
      var e = p * p * (3 - 2 * p);
      h.style.opacity = e.toFixed(3);
      h.style.translate = '0 ' + ((1 - e) * 80).toFixed(1) + 'px';
    });
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(rise); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  rise();

  btn.addEventListener('click', function () { set(root.getAttribute('data-mode') === 'on' ? 'off' : 'on'); });
  Array.prototype.forEach.call(root.querySelectorAll('.like-toggle__label'), function (l) {
    l.addEventListener('click', function () { set(l.getAttribute('data-for')); });
  });
})();
