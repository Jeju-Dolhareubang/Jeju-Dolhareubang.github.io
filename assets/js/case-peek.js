/* Case pages: hovering the close button shows the previous / next project.
   Data comes from the page's own .task-project-nav links. */
(function () {
  var close = document.querySelector('.task-case__close');
  var links = Array.prototype.slice.call(document.querySelectorAll('.task-project-nav a'));
  if (!close || !links.length || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var THUMB = { 'task': 'task', 'neople-developers': 'nd', 'dnf-cms': 'dfu', 'media-insight': 'mi', 'cyphers': 'cy' };

  var pop = document.createElement('nav');
  pop.className = 'case-peek';
  pop.setAttribute('aria-label', '이전 · 다음 프로젝트');
  pop.innerHTML = links.map(function (a, i) {
    var key = (a.getAttribute('href').match(/([\w-]+)\.html/) || [])[1];
    var text = function (sel) { var n = a.querySelector(sel); return n ? n.textContent.trim() : ''; };
    return '<a class="case-peek__item" href="' + a.getAttribute('href') + '">' +
      (THUMB[key] ? '<img src="../assets/img/showcase/' + THUMB[key] + '.jpg" alt="">' : '') +
      '<span><small>' + (i === 0 ? '이전 프로젝트' : '다음 프로젝트') + '</small><b>' + text('strong') + '</b><em>' + text('span') + '</em></span></a>';
  }).join('');
  close.insertAdjacentElement('afterend', pop);

  var timer = null;
  function open() {
    clearTimeout(timer);
    // sit just under the button, right edges aligned (offsetTop ignores the hover scale)
    pop.style.top = (close.offsetTop + close.offsetHeight + 12) + 'px';
    pop.style.right = Math.max(12, window.innerWidth - document.documentElement.clientWidth + parseFloat(getComputedStyle(close).right)) + 'px';
    pop.classList.add('is-open');
  }
  function shut() { clearTimeout(timer); timer = setTimeout(function () { pop.classList.remove('is-open'); }, 220); }
  [close, pop].forEach(function (el) {
    el.addEventListener('pointerenter', open);
    el.addEventListener('pointerleave', shut);
    el.addEventListener('focusin', open);
    el.addEventListener('focusout', shut);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pop.classList.remove('is-open'); });
})();
