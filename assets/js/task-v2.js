/* TASK case study v2: screen picker in "The redesign" and the active item in the sticky contents (one item can cover several sections via data-also). */
(function () {
  var pick = document.querySelector('[data-tv2-pick]');
  if (pick) {
    var btns = pick.querySelectorAll('.tv2-pick__list button');
    var shots = pick.querySelectorAll('.tv2-pick__shots img');
    var count = pick.querySelector('[data-tv2-count]');
    var show = function (i) {
      btns.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      shots.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      if (count) count.textContent = (i + 1) + ' of ' + btns.length;
    };
    btns.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
  }

  var links = document.querySelectorAll('.tv2-toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) {
    byId[a.getAttribute('href').slice(1)] = a;
    (a.getAttribute('data-also') || '').split(' ').forEach(function (id) { if (id) byId[id] = a; });
    a.addEventListener('click', function (e) {
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      if (window.lenis) window.lenis.scrollTo(t, { offset: -100 });
      else t.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', '#' + t.id);
    });
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('is-on'); });
      var a = byId[en.target.id];
      if (a) a.classList.add('is-on');
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();
