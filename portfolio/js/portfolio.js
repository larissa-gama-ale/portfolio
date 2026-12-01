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
