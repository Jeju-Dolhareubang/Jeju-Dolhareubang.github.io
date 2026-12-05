/* Design Process: scrolling through the tall .pc__track plays a chat with Claude step by step.
   An opening hands over to the chat first; then each step shows its messages, types the next prompt, updates the editor and moves the "Claude" cursor. */
(function () {
  var root = document.querySelector('[data-pc]');
  if (!root) return;
  var track = root.querySelector('.pc__track');
  var app = root.querySelector('.pc-app');
  var items = [].slice.call(root.querySelectorAll('.pc-chat__log > li'));
  var typeEl = root.querySelector('[data-pc-type]');
  var toast = root.querySelector('.pc-toast');
  var toastText = root.querySelector('[data-pc-toast]');
  var cursor = root.querySelector('.pc-cursor');
  var vals = [].slice.call(root.querySelectorAll('[data-vals]'));
  var title = root.querySelector('[data-pc-title]');
  var sub = root.querySelector('[data-pc-sub]');
  var LAST = 3;
  var prompts = items.filter(function (li) { return li.classList.contains('pc-msg--me'); })
    .map(function (li) { return li.textContent.trim(); });
  var toasts = ['Claude가 “메인 화면”을 만들었어요', 'Claude가 “메인 화면”을 수정했어요: 버튼 간격', 'Claude가 “메인 화면”을 수정했어요: 카드 그림자', 'Claude가 “메인 화면”을 Figma로 내보냈어요'];
  var titles = [['main.home', 'MainScreen.tsx'], ['.btn-primary', 'Button.tsx'], ['.card', 'Card.tsx'], ['main.home', 'MainScreen.tsx → Figma']];
  var thresholds = [0.22, 0.42, 0.62, 0.82];
  var INTRO = 0.17; // first part of the scroll: the opening hands over to the chat
  var current = null, typing = null, toastTimer = null;
  var mobile = window.matchMedia('(max-width: 820px)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function type(text) {
    clearTimeout(typing);
    typeEl.classList.toggle('is-ph', !text);
    if (!text) { typeEl.textContent = 'Try "화면을 모바일로 맞춰 줘"'; return; }
    if (still.matches) { typeEl.textContent = text; return; }
    var i = 0;
    typeEl.textContent = '';
    (function tick() {
      typeEl.textContent = text.slice(0, ++i);
      if (i < text.length) typing = setTimeout(tick, 45);
    })();
  }

  function moveCursor(step) {
    var target = root.querySelector('[data-pc-target="' + step + '"]');
    if (!target || !target.offsetParent) { cursor.classList.remove('is-on'); return; }
    var a = app.getBoundingClientRect(), t = target.getBoundingClientRect();
    var z = a.width / app.offsetWidth || 1; // the panel is drawn scaled; convert screen px back to its own px
    var x = (t.left - a.left + t.width * 0.3) / z;
    var y = (t.top - a.top + t.height - 6) / z;
    cursor.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    cursor.classList.add('is-on');
  }

  function show(step) {
    if (step === current) return;
    current = step;
    root.setAttribute('data-step', String(step));
    items.forEach(function (li) {
      var s = +li.getAttribute('data-s');
      li.classList.toggle('is-in', s <= step);
      li.classList.toggle('is-old', s < step);
    });
    type(prompts[step + 1] || '');
    vals.forEach(function (b) {
      var v = b.getAttribute('data-vals').split(',');
      b.textContent = v[Math.max(0, step)];
      b.parentNode.classList.toggle('is-hot', +b.getAttribute('data-hot') === step);
    });
    var tt = titles[Math.max(0, step)];
    title.textContent = tt[0]; sub.textContent = tt[1];
    clearTimeout(toastTimer);
    toast.classList.remove('is-on');
    if (step >= 0) {
      toastTimer = setTimeout(function () { toastText.textContent = toasts[step]; toast.classList.add('is-on'); }, still.matches ? 0 : 900);
      moveCursor(step);
    } else cursor.classList.remove('is-on');
  }

  function update() {
    if (mobile.matches) { root.style.setProperty('--k', '1'); show(LAST); return; }
    var r = track.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
    var k = Math.min(1, p / INTRO);
    root.style.setProperty('--k', (1 - Math.pow(1 - k, 3)).toFixed(3));
    var step = -1;
    thresholds.forEach(function (t, i) { if (p >= t) step = i; });
    show(step);
  }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { var s = current; current = null; update(); if (current === s) moveCursor(s); });
  update();
})();
