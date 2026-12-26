(() => {
const H = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* chegada: o sorriso risca, a sombra sai. Nunca trava a rolagem e nunca passa de 2,4 s */
const im = $('.abre img'), minimo = new Promise(r => setTimeout(r, 1000)), foto = im.decode ? im.decode().catch(() => {}) : Promise.resolve();
Promise.race([Promise.all([minimo, foto]), new Promise(r => setTimeout(r, 2400))]).then(() => H.classList.remove('chega'));

/* a segunda foto so vem depois da abertura: no primeiro toque ou rolagem, ou logo que a pagina termina de carregar */
const vem = () => $$('[data-src]').forEach(i => { if (!i.getAttribute('src')) i.src = i.dataset.src; i.removeAttribute('data-src'); });
['scroll', 'pointerdown', 'touchstart', 'keydown'].forEach(e => addEventListener(e, vem, { once: true, passive: true }));
addEventListener('load', () => setTimeout(vem, 900));

/* eu vim pelo */
const T = $('.tres'), R = $('.resp');
function escolhe(i, foco) { [...T.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; R.children[k].classList.toggle('on', k === i); }); if (foco) T.children[i].focus(); }
const qual = e => [...T.children].indexOf(e.target.closest('button'));
T.addEventListener('click', e => { const i = qual(e); if (i >= 0) escolhe(i); });
T.addEventListener('keydown', e => { const i = qual(e), n = T.children.length, d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d && i >= 0) { e.preventDefault(); escolhe((i + d + n) % n, true); } });

/* uma vez so, quando chega na tela */
const ve = (s, t) => { const e = $(s); new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { e.classList.add('on'); o.disconnect(); } }, { threshold: t }).observe(e); };
ve('.guia', .08); ve('.cada', .22); ve('.cresce', .4);

/* as frases acendem com a rolagem */
let V = innerHeight; const fr = $$('.le').map(e => { e.innerHTML = e.textContent.trim().split(/\s+/).map(p => `<span>${p}</span>`).join(' '); return { e, s: [...e.children], n: -1, t: 0, h: 1 }; });
const pic = $('.abre picture');
function mede() { V = innerHeight; fr.forEach(f => { const r = f.e.getBoundingClientRect(); f.t = r.top + scrollY; f.h = r.height; }); passo(); }
function passo() {
  const y = scrollY;
  if (y < V && !calmo) pic.style.transform = `translate3d(0,${(y * .16).toFixed(1)}px,0)`;
  for (const f of fr) { const k = calmo ? f.s.length : Math.round(Math.max(0, Math.min(1, (y + V * .86 - f.t) / (f.h + V * .26))) * f.s.length); if (k !== f.n) { f.s.forEach((s, i) => s.classList.toggle('on', i < k)); f.n = k; } }
}
let ped = 0; addEventListener('scroll', () => { if (!ped) { ped = 1; requestAnimationFrame(() => { ped = 0; passo(); }); } }, { passive: true });
new ResizeObserver(mede).observe(document.body); addEventListener('load', mede);
})();
