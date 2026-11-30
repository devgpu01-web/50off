/* Reservation form: validate, then hand the request to WhatsApp. */
(function () {
  'use strict';
  var WHATSAPP = '919898856007';
  var form = document.getElementById('reserveForm'), done = document.getElementById('formDone');
  if (!form) return;
  var dateInput = form.elements.date;
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateInput.min = today.toISOString().slice(0, 10);

  var rules = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Enter your name.'; },
    phone: function (v) { return /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a 10-digit mobile number.'; },
    date: function (v) { return v && v >= dateInput.min ? '' : 'Choose today or a later date.'; },
    time: function (v) { return v ? '' : 'Choose a time.'; },
    guests: function (v) { return v ? '' : 'Choose the number of guests.'; }
  };

  function check(name) {
    var f = form.elements[name], msg = rules[name](f.value), wrap = f.closest('.field');
    wrap.classList.toggle('is-invalid', !!msg); wrap.querySelector('small').textContent = msg;
    f.setAttribute('aria-invalid', !!msg); return !msg;
  }
  Object.keys(rules).forEach(function (n) { form.elements[n].addEventListener('blur', function () { check(n); }); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { var bad = form.querySelector('.is-invalid input,.is-invalid select'); if (bad) bad.focus(); return; }
    var f = form.elements;
    var text = 'Hello Bari Bari, I would like to reserve a table.\nName: ' + f.name.value.trim() +
      '\nPhone: ' + f.phone.value.trim() + '\nDate: ' + f.date.value + '\nTime: ' + f.time.value +
      '\nGuests: ' + f.guests.value + (f.note.value.trim() ? '\nNote: ' + f.note.value.trim() : '');
    done.textContent = '';
    var p = document.createElement('p'); p.textContent = 'Your request is ready. Send it on WhatsApp and the team will confirm your table.';
    var a = document.createElement('a'); a.className = 'btn'; a.textContent = 'Send on WhatsApp';
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); a.target = '_blank'; a.rel = 'noopener';
    done.appendChild(p); done.appendChild(a); done.hidden = false; a.focus();
  });
})();
