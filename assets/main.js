/* Хімчистка Плюш — мінімальний JS: нижня панель на телефоні і відправка форми */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  /* ---- Нижня панель «Дзвінок / Фото у Viber» ----
     З’являється після першого екрана, ховається, поки в кадрі форма заявки. */
  var bar = document.querySelector('.bar');
  var hero = document.querySelector('.hero');
  var formSec = document.getElementById('zayavka');
  if (bar && 'IntersectionObserver' in window) {
    var pastHero = !hero, formVisible = false;
    var update = function () { bar.classList.toggle('on', pastHero && !formVisible); };
    if (hero) new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(hero);
    if (formSec) new IntersectionObserver(function (e) { formVisible = e[0].isIntersecting; update(); }, { threshold: 0.01 }).observe(formSec);
    update();
  } else if (bar) {
    bar.classList.add('on');
  }

  /* ---- Форма заявки → Web3Forms (лист на пошту власника) ---- */
  var forms = document.querySelectorAll('form[data-ajax]');
  Array.prototype.forEach.call(forms, function (form) {
    form.addEventListener('submit', function (ev) {
      if (!window.fetch || !window.FormData) return; // без fetch форма піде звичайним POST
      ev.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var msg = form.querySelector('.form-msg');
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (data.botcheck) return;
      delete data.botcheck; delete data.redirect; // бот
      data['Сторінка'] = location.href;
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = btn.getAttribute('data-sending') || '…';
      msg.classList.remove('show');
      fetch(form.getAttribute('data-ajax'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && (res.j.success === true || res.j.success === 'true')) {
            location.href = form.getAttribute('data-next');
          } else { throw new Error(res.j && res.j.message || 'error'); }
        })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = label;
          msg.classList.add('show');
        });
    });
  });
})();
