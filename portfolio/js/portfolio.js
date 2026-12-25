// Efeito "decrypt" no nome: as letras viram símbolos e são decifradas uma a uma.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const name = document.querySelector('.name');
const GLYPHS = '#%&@$01<>/\\[]{}=+*?▓░▒';
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

// separa cada linha em letras
const letters = [];
name.querySelectorAll('.line').forEach(line => {
  const text = line.textContent.trim();
  line.textContent = '';
  for (const char of text) {
    const span = document.createElement('span');
    span.className = 'ch';
    span.textContent = char === ' ' ? ' ' : char;
    line.append(span);
    if (char !== ' ') letters.push({ el: span, char });
  }
});

// trava a largura de cada letra (em "em") para o nome não "tremer"
function lockWidths() {
  const size = parseFloat(getComputedStyle(name).fontSize);
  letters.forEach(({ el, char }) => {
    el.style.width = '';
    el.textContent = char;
    el.style.width = el.getBoundingClientRect().width / size + 'em';
  });
}

let running = false;
function decrypt() {
  if (running || reduceMotion.matches) return;
  running = true;
  const start = performance.now();
  const plan = letters.map((letter, i) => ({
    ...letter,
    revealAt: 120 + i * 55 + Math.random() * 120,
    nextSwap: 0
  }));
  function frame(now) {
    const t = now - start;
    let pending = 0;
    for (const p of plan) {
      if (t >= p.revealAt) {
        if (p.el.classList.contains('scrambled')) {
          p.el.textContent = p.char;
          p.el.classList.remove('scrambled');
        }
        continue;
      }
      pending++;
      if (t >= p.nextSwap) {
        p.el.textContent = randomGlyph();
        p.el.classList.add('scrambled');
        p.nextSwap = t + 45 + Math.random() * 35;
      }
    }
    if (pending) requestAnimationFrame(frame);
    else running = false;
  }
  requestAnimationFrame(frame);
}

// a função aparece digitada embaixo do nome
function typeRole() {
  const role = document.querySelector('.role-text');
  if (reduceMotion.matches) return;
  const full = role.innerHTML;
  const plain = role.textContent;
  role.textContent = '';
  let i = 0;
  const timer = setInterval(() => {
    i++;
    role.textContent = plain.slice(0, i);
    if (i >= plain.length) {
      clearInterval(timer);
      role.innerHTML = full; // restaura o separador "|" estilizado
    }
  }, 32);
}

document.fonts.ready.then(() => {
  lockWidths();
  decrypt();
  setTimeout(typeRole, 500);
});
window.addEventListener('resize', () => { if (!running) lockWidths(); });
name.addEventListener('pointerenter', decrypt);
name.addEventListener('pointerdown', decrypt);

// Entrada suave das seções durante a rolagem.
// Sem suporte ou com movimento reduzido, o conteúdo aparece direto.
const revealItems = document.querySelectorAll('[data-reveal]');
if (reduceMotion.matches || !('IntersectionObserver' in window)) {
  revealItems.forEach(el => el.classList.add('is-in'));
} else {
  // pequeno atraso em cascata entre itens do mesmo bloco
  document.querySelectorAll('section, footer').forEach(block => {
    block.querySelectorAll('[data-reveal]').forEach((el, i) => {
      el.style.setProperty('--delay', Math.min(i, 4) * 0.08 + 's');
    });
  });
  // Títulos começam recortados (clip-path), e o recorte zera a área usada pelo
  // IntersectionObserver; por isso eles são observados pelo elemento pai.
  const targets = new Map();
  revealItems.forEach(el => {
    const watched = el.matches('.sec-title') ? el.parentElement : el;
    if (!targets.has(watched)) targets.set(watched, []);
    targets.get(watched).push(el);
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      targets.get(entry.target).forEach(el => el.classList.add('is-in'));
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  targets.forEach((_, watched) => observer.observe(watched));
}

/* Alerta CyberLary: links com data-cyberlary-alert abrem o alerta antes de ir ao blog */
(function () {
  if (typeof HTMLDialogElement === 'undefined') return;
  var links = document.querySelectorAll('a[data-cyberlary-alert]');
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
      e.preventDefault();
      go.href = a.href;
      dlg.showModal();
    });
  });
})();