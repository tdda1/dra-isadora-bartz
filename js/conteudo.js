/* Põe na página o que foi trocado no painel. Sem troca nenhuma, a página fica como nasceu. */
(() => {
const CHAVE = 'demo-isadora-bartz', $$ = s => [...document.querySelectorAll(s)], limpo = s => s.replace(/\s+/g, ' ').trim();
const orig = {}, casa = {}, guardado = new Map(), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lugar = (id, e, v) => { (casa[id] = casa[id] || []).push(e); if (orig[id] === undefined) orig[id] = v; };
const texto = e => { const c = e.cloneNode(true); c.querySelectorAll('br').forEach(b => b.replaceWith(' ')); return limpo(c.textContent); };
$$('[data-c]').forEach(e => { guardado.set(e, e.innerHTML); lugar(e.dataset.c, e, texto(e)); });
$$('[data-f]').forEach(e => lugar(e.dataset.f, e, e.getAttribute('src')));
$$('[data-l]').forEach(e => lugar(e.dataset.l, e, e.getAttribute('href')));
$$('[data-z]').forEach(e => lugar(e.dataset.z, e, e.getAttribute('href').match(/wa\.me\/55(\d+)/)[1]));
$$('[data-lista]').forEach(e => lugar(e.dataset.lista, e, [...e.children].map(li => { const a = li.querySelector('a'); return a ? { t: limpo(a.firstChild.data), s: a.querySelector('small').textContent, u: a.getAttribute('href') } : limpo(li.textContent); })));
const trilho = document.querySelector('.trilho'), cartoes = new Map();
orig.posts = $$('.trilho .qd').map((e, i) => { const id = 'p' + i, im = e.querySelector('.aro>img'), l = e.querySelector('.leg'); e.dataset.id = id; cartoes.set(id, e); return { id, foto: im ? im.getAttribute('src') : '', leg: l ? limpo(l.textContent) : '', link: e.getAttribute('href'), on: true }; });

const foto = (im, v, o) => { if (im.getAttribute('src') === v) return; if (im.getAttribute('width') && !im.style.aspectRatio) im.style.aspectRatio = im.getAttribute('width') + '/' + im.getAttribute('height'); im.src = v;
  if (im.dataset.f === 'retrato') im.style.cssText = v === o || /^data:image\/png/.test(v) ? '' : 'left:0;top:0;width:100%;height:100%;object-fit:cover'; };
function escreve(e, v, o) {
  if (e._v === undefined) e._v = o; if (e._v === v) return; e._v = v;
  const p = [...e.querySelectorAll('.p')];          /* as palavras novas entram nos mesmos lugares animados */
  if (p.length) { const w = v.split(' '), n = Math.min(p.length, w.length); p.forEach((s, i) => s.textContent = i < n ? w.slice(Math.round(i * w.length / n), Math.round((i + 1) * w.length / n)).join(' ') : ''); }
  else if (v === o) e.innerHTML = guardado.get(e); else e.textContent = v;
}
function lista(ul, v, o) {
  if (igual(ul._v === undefined ? o : ul._v, v)) return; ul._v = v;
  while (ul.children.length > v.length) ul.lastElementChild.remove(); while (ul.children.length < v.length) ul.append(ul.firstElementChild.cloneNode(true));
  v.forEach((x, i) => { const li = ul.children[i]; if (typeof x === 'string') li.textContent = x; else { const a = li.firstElementChild; a.firstChild.data = x.t + ' '; a.querySelector('small').textContent = x.s; a.href = x.u; } });
}
let antes = JSON.stringify(orig.posts);
function posts(v) {
  const j = JSON.stringify(v); if (j === antes) return; antes = j;
  const vis = v.filter(x => x.on);
  cartoes.forEach((e, id) => { if (!vis.some(x => x.id === id)) e.remove(); });
  vis.forEach((x, i) => {
    let e = cartoes.get(x.id);
    if (!e) { e = cartoes.get('p1').cloneNode(true); e.dataset.id = x.id; e.style.setProperty('--w', '250px'); e.querySelector('img').alt = ''; cartoes.set(x.id, e); }
    const im = e.querySelector('.aro>img'), l = e.querySelector('.leg'); if (im) { im.loading = 'eager'; if (x.id[0] === 'n') { im.removeAttribute('width'); im.removeAttribute('height'); im.style.aspectRatio = ''; } foto(im, x.foto); }
    if (l) { if (limpo(l.textContent) !== x.leg) l.textContent = x.leg; l.style.display = x.leg ? '' : 'none'; } e.href = x.link;
    e.classList.toggle('sobe', i % 2 === 0); e.classList.toggle('desce', i % 2 === 1); if (trilho.children[i + 2] !== e) trilho.insertBefore(e, trilho.children[i + 2] || null);
  });
  if (window.__p) { const f = () => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; document.querySelector('.corredor').style.height = (innerHeight + (trilho.scrollWidth - innerWidth) * .92) + 'px'; window.__p.bord2.refaz(); }; f(); $$('.trilho .qd img').forEach(i => i.complete || i.addEventListener('load', f, { once: true })); }
}
function poe(D) {
  for (const id in casa) { const o = orig[id], v = D[id] === undefined ? o : D[id]; casa[id].forEach(e => {
    const d = e.dataset; if (d.lista === id) lista(e, v, o); else if (d.f === id) foto(e, v, o); else if (d.l === id) { if (e.getAttribute('href') !== v) e.href = v; } else if (d.z === id) { const h = e.getAttribute('href').replace(/wa\.me\/\d+/, 'wa.me/55' + v); if (h !== e.getAttribute('href')) e.href = h; } else escreve(e, v, o); }); }
  posts(D.posts || orig.posts);
}
window.PAGINA = { orig, poe, CHAVE };
if (!new URLSearchParams(location.search).has('painel')) try { const d = JSON.parse(localStorage.getItem(CHAVE)); if (d) poe(d); } catch (e) {}
})();
