/* Home project lists: hovering a row that has data-thumb shows that image as a poster
   card following the pointer. data-pos sets which part of the image stays in view. */
(function () {
  var rows = document.querySelectorAll('.plist .prow[data-thumb]');
  if (!rows.length || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var card = document.createElement('img');
  card.className = 'prow-peek';
  card.alt = '';
  card.setAttribute('aria-hidden', 'true');
  document.body.appendChild(card);

  function move(e) {
    var w = card.offsetWidth, h = card.offsetHeight;
    var x = Math.min(e.clientX + 32, window.innerWidth - w - 12);
    var y = Math.max(12, Math.min(e.clientY - h / 2, window.innerHeight - h - 12));
    card.style.translate = x + 'px ' + y + 'px';
  }
  function hide() { card.classList.remove('is-on'); }
  Array.prototype.forEach.call(rows, function (row) {
    // fetch ahead of the first hover
    new Image().src = row.getAttribute('data-thumb');
    row.addEventListener('pointerenter', function (e) {
      card.src = row.getAttribute('data-thumb');
      card.style.objectPosition = row.getAttribute('data-pos') || '';
      move(e);
      card.classList.add('is-on');
    });
    row.addEventListener('pointermove', move);
    row.addEventListener('pointerleave', hide);
  });
  window.addEventListener('scroll', hide, { passive: true });
})();
