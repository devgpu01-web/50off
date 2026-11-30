/* Gallery lightbox. Only photos that have loaded open; click, arrow keys, swipe. */
(function () {
  'use strict';
  var box = document.getElementById('lightbox'), img = document.getElementById('lbImg');
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  var i = 0, startX = null;
  function loaded() { return items.filter(function (it) { return it.classList.contains('has-img'); }); }
  function show(n) {
    var l = loaded(); if (!l.length) return;
    i = (n + l.length) % l.length; var p = l[i].querySelector('img'); img.src = p.src; img.alt = p.alt;
  }
  items.forEach(function (it) {
    it.addEventListener('click', function () {
      if (!it.classList.contains('has-img')) return;
      show(loaded().indexOf(it)); box.showModal();
    });
  });
  box.querySelector('.lightbox__close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lightbox__prev').addEventListener('click', function () { show(i - 1); });
  box.querySelector('.lightbox__next').addEventListener('click', function () { show(i + 1); });
  box.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  box.addEventListener('pointerup', function (e) {
    if (startX === null) return; var dx = e.clientX - startX; startX = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
  });
})();
