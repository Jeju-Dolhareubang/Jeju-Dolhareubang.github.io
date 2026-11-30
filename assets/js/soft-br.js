/* Hard line breaks that stay only when they fit: if any line before a <br>
   wraps on this screen, that element's breaks are dropped and the copy flows
   naturally. Elements (or parents) marked data-keep-br are left alone. */
(function () {
  var targets = [];
  Array.prototype.forEach.call(document.querySelectorAll('main br, section br, footer br, article br, .modal br, dialog br'), function (br) {
    var el = br.closest('p, h1, h2, h3, h4, li, dd, figcaption, small, span, div');
    if (!el || el.closest('[data-keep-br]')) return;
    if (el.tagName === 'SPAN' && el.parentElement.closest('p, h1, h2, h3')) el = el.parentElement.closest('p, h1, h2, h3');
    // a space after the break keeps words apart once the break is dropped
    if (!(br.nextSibling && br.nextSibling.nodeType === 3 && /^\s/.test(br.nextSibling.nodeValue))) {
      br.parentNode.insertBefore(document.createTextNode(' '), br.nextSibling);
    }
    if (targets.indexOf(el) < 0) targets.push(el);
  });

  function wraps(range, size) {
    var tops = [];
    Array.prototype.forEach.call(range.getClientRects(), function (r) {
      if (r.width < 2) return;
      var mid = r.top + r.height / 2;
      if (!tops.some(function (t) { return Math.abs(t - mid) < size * 0.7; })) tops.push(mid);
    });
    return tops.length > 1;
  }

  function run() {
    targets.forEach(function (el) {
      var brs = Array.prototype.slice.call(el.querySelectorAll('br'));
      brs.forEach(function (b) { b.style.removeProperty('display'); });
      if (!el.offsetParent) return;
      var shown = brs.filter(function (b) { return getComputedStyle(b).display !== 'none'; });
      if (!shown.length) return;
      var size = parseFloat(getComputedStyle(el).fontSize) || 15;
      var range = document.createRange(), prev = null;
      var broken = shown.some(function (b) {
        if (prev) range.setStartAfter(prev); else range.setStart(el, 0);
        range.setEndBefore(b);
        prev = b;
        return wraps(range, size);
      });
      if (broken) brs.forEach(function (b) { b.style.setProperty('display', 'none', 'important'); });
    });
  }

  var timer = null;
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(run, 150); });
  run();
  window.addEventListener('load', run);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
})();
