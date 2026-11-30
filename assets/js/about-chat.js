/* About intro: the messages arrive one at a time, with typing dots in between, like a chat.
   The full text is in the HTML, so it stays readable without JS or with reduced motion. */
(function () {
  var box = document.querySelector('[data-chat]');
  if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // plays only the first time in a visit; later views show the finished chat
  var seen = false;
  try { seen = !!sessionStorage.getItem('pd-chat-seen'); sessionStorage.setItem('pd-chat-seen', '1'); } catch (e) {}
  if (seen) { box.classList.add('is-seen'); return; }
  var msgs = box.querySelectorAll('.about-chat__msg');
  var dots = box.querySelector('.about-chat__typing');
  // hold the finished size so the centred block does not jump while messages arrive
  var inner = box.querySelector('.about-chat__inner');
  inner.style.width = Math.ceil(inner.getBoundingClientRect().width) + 'px';
  inner.style.minHeight = inner.offsetHeight + 'px';
  window.addEventListener('resize', function () { inner.style.width = inner.style.minHeight = ''; });
  Array.prototype.forEach.call(msgs, function (m) { m.hidden = true; });
  dots.hidden = false;
  var i = 0;
  function next() {
    msgs[i].hidden = false;
    i += 1;
    if (i === msgs.length) { dots.hidden = true; return; }
    setTimeout(next, 500 + msgs[i].textContent.length * 28);
  }
  setTimeout(next, 1400);
})();
