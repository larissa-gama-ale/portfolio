/* Blog: tela de carregamento e filtro por pasta */
(function () {
  var root = document.documentElement;
  var boot = document.getElementById('boot');

  /* 1. Tela de carregamento: aparece antes de a página abrir e some sozinha */
  function hideBoot() {
    if (!boot) return;
    boot.classList.add('out');
    setTimeout(function () { root.classList.remove('boot-on'); }, 400);
  }
  if (boot && root.classList.contains('boot-on')) setTimeout(hideBoot, 1500);
  window.addEventListener('pageshow', function (e) { if (e.persisted) hideBoot(); });

  /* Ao ir para outra página do blog, mostra a tela antes de trocar */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    if (a.origin !== location.origin || (a.pathname === location.pathname && a.hash)) return;
    if (!boot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    boot.classList.remove('out');
    boot.classList.add('leave');
    root.classList.add('boot-on');
    setTimeout(function () { location.href = a.href; }, 350);
  });

  /* 2. Filtro por pasta: botões e links do início (#pasta-soc, #pasta-ciber, #pasta-n1, #pasta-malware) */
  var chips = [].slice.call(document.querySelectorAll('[data-f]'));
  var posts = [].slice.call(document.querySelectorAll('[data-cat]'));
  var empty = document.getElementById('empty');
  if (!chips.length) return;

  function setFilter(f) {
    var shown = 0;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.f === f); });
    posts.forEach(function (p) {
      var ok = f === 'all' || p.dataset.cat === f;
      p.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { setFilter(c.dataset.f); }); });

  function fromHash() {
    var m = location.hash.match(/^#pasta-(.+)$/);
    if (!m) return;
    setFilter(m[1]);
    document.getElementById('posts').scrollIntoView();
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
