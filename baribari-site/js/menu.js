/* Menu tabs (segmented control) and panels, built from BARI_MENU. */
(function () {
  'use strict';
  var data = window.BARI_MENU || [];
  var tabs = document.getElementById('menuTabs'), panel = document.getElementById('menuPanel');
  if (!tabs || !panel) return;
  var thumb = tabs.querySelector('.tabs__thumb'), jainBox = document.getElementById('jainOnly');
  var current = 0;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  function render(cat) {
    panel.textContent = '';
    var jain = jainBox && jainBox.checked;
    cat.sections.forEach(function (s, k) {
      if (jain && !s.items.some(function (it) { return it[3]; })) return;
      var g = el('section', 'menu__group'); g.style.setProperty('--i', k);
      g.appendChild(el('h3', '', s.title));
      if (s.note) g.appendChild(el('p', 'menu__note', s.note));
      var ul = el('ul', 'dishes');
      s.items.filter(function (it) { return !jain || it[3]; }).forEach(function (it) {
        var li = el('li', 'dish'), name = el('span', 'dish__name', it[0]);
        if (it[3]) { var j = el('b', 'jain', 'J'); j.title = 'Jain version available'; name.appendChild(j); }
        li.appendChild(name); li.appendChild(el('i', 'dish__lead'));
        li.appendChild(el('span', 'dish__price', '\u20B9' + it[1]));
        if (it[2]) li.appendChild(el('span', 'dish__note', it[2]));
        ul.appendChild(li);
      });
      g.appendChild(ul); panel.appendChild(g);
    });
    panel.classList.remove('is-swapping'); void panel.offsetWidth; panel.classList.add('is-swapping');
  }
  function moveThumb() {
    var t = tabs.children[current + 1]; if (!t) return;
    thumb.style.left = t.offsetLeft + 'px'; thumb.style.width = t.offsetWidth + 'px';
  }
  function select(i, focus) {
    current = i;
    Array.prototype.forEach.call(tabs.querySelectorAll('.tab'), function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'tab-' + data[i].id);
    render(data[i]); moveThumb();
    if (focus) tabs.children[i + 1].focus();
  }
  data.forEach(function (c, i) {
    var b = el('button', 'tab', c.label); b.id = 'tab-' + c.id; b.setAttribute('role', 'tab');
    b.addEventListener('click', function () { select(i); });
    b.addEventListener('keydown', function (e) {
      var s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (s) { e.preventDefault(); select((i + s + data.length) % data.length, true); }
    });
    tabs.appendChild(b);
  });
  if (jainBox) jainBox.addEventListener('change', function () { render(data[current]); });
  select(0); addEventListener('resize', moveThumb);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThumb);
})();
