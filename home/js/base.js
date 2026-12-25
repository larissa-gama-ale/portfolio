/* Alerta CyberLary: links com data-cyberlary-alert abrem o alerta antes de ir ao blog */
(function () {
  if (typeof HTMLDialogElement === 'undefined') return;
  var links = document.querySelectorAll('[data-cyberlary-alert]');
  if (!links.length) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var dlg = el('dialog', 'cl-alert');
  dlg.setAttribute('aria-labelledby', 'cl-title');

  var bar = el('div', 'cl-bar');
  bar.appendChild(el('span', '', '⚠ ALERTA DE SEGURANÇA'));
  bar.appendChild(el('span', '', 'SEVERIDADE: CURIOSIDADE'));

  var body = el('div', 'cl-body');
  var title = el('h2', 'cl-title', 'Quer conhecer o blog CyberLary?');
  title.id = 'cl-title';
  body.appendChild(title);
  body.appendChild(el('p', 'cl-msg', 'Aqui o clique é seguro, prometo. Cyber sem complicar, de N1 para N1: SOC, cibersegurança e estudos de quem está aprendendo na prática.'));

  var log = el('ol', 'cl-log');
  [['00:00:00', 'SINAL DETECTADO: BLOG CYBERLARY'],
   ['00:00:01', 'TÓPICOS: SOC · CIBERSEGURANÇA · N1'],
   ['00:00:02', 'AÇÃO SUGERIDA: ACESSAR O BLOG']].forEach(function (l) {
    var li = el('li');
    li.appendChild(el('time', '', l[0]));
    li.appendChild(el('b', '', l[1]));
    log.appendChild(li);
  });
  body.appendChild(log);

  var actions = el('div', 'cl-actions');
  var go = el('a', 'cl-btn go', 'ACESSAR O BLOG ›_');
  var stay = el('button', 'cl-btn', 'AGORA NÃO');
  stay.type = 'button';
  stay.addEventListener('click', function () { dlg.close(); });
  actions.appendChild(go);
  actions.appendChild(stay);
  body.appendChild(actions);

  dlg.appendChild(bar);
  dlg.appendChild(body);
  document.body.appendChild(dlg);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

[].forEach.call(links, function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      var targetUrl = a.getAttribute('href') || a.getAttribute('data-url');
      if (!targetUrl) return;
      e.preventDefault();
      go.href = targetUrl;
      dlg.showModal();
    });
  });
})();