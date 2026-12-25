/* Painel da Dra. Isadora: a pérola anda pela página e tudo se muda no lugar. Nesta demonstração, fica guardado só neste navegador. */
(() => {
'use strict';
const $ = s => document.querySelector(s), R = document.documentElement, corpo = document.body, copia = x => JSON.parse(JSON.stringify(x)), lim = (x, a, b) => Math.max(a, Math.min(b, x));
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, largo = matchMedia('(min-width:900px)');
const el = (t, p = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) k in e ? e[k] = v : e.setAttribute(k, v); e.append(...f.filter(x => x != null && x !== false)); return e; };
const tela = $('#tela'), dentro = $('#dentro'), quadro = $('#quadro'), pe = $('#perola'), fio = $('#fio');
let W = null, doc = null, P = null, D = {}, pub = '{}', aberto = null, erros = new Set(), lugar = 0, tocou = false;

/* ---- conteúdo: só guarda o que ficou diferente da página */
const ordena = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
const g = k => k in D ? D[k] : P.orig[k];
const s = (k, v) => { if (JSON.stringify(v) === JSON.stringify(P.orig[k])) delete D[k]; else D[k] = v; };
const mudou = () => ordena(D) !== pub;
const url = v => { v = v.trim(); if (!v) return null; if (!/^https?:\/\//i.test(v)) v = 'https://' + v; try { const u = new URL(v); return /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) ? u.href : null; } catch { return null; } };

/* ---- os lugares e o que há em cada um */
const LUGARES = ['Abertura', 'Frase', 'Consultório', 'Cuidado', 'Instituto', 'Cursos', 'Posts', '2026', 'Contato'];
const T = (k, nome, max, o) => ({ k, nome, max, le: () => g(k), poe: v => s(k, v), ...o });
const A = (k, nome) => T(k, nome, 17, { ass: 1 });
const L = (k, nome) => ({ k, nome, tipo: 'url', le: () => g(k), poe: v => { const u = url(v); if (!u) return 'Confira o endereço do link.'; s(k, u); } });
const Z = (k, nome) => ({ k, nome, tipo: 'tel', le: () => g(k).replace(/^(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3'), poe: v => { const n = v.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); if (!/^\d{10,11}$/.test(n)) return 'Digite o DDD e o número.'; s(k, n); } });
const F = (k, w, h, min) => ({ foto: k, w, h, min, le: () => g(k), poe: v => s(k, v), orig: () => P.orig[k] });
const V = (n, l, nome, w, h) => ({ id: 'v' + n, l, nome, alvo: `[data-l=v${n}-link]`, campos: [F(`v${n}-foto`, w, h, 850), A(`v${n}-tit`, 'Título na foto'), T(`v${n}-sub`, 'Segunda linha', 48), T(`v${n}-leg`, 'Legenda', 70), L(`v${n}-link`, 'Link do vídeo')] });
function ITENS() {
  const posts = g('posts');
  return [
    { id: 'abre', l: 0, nome: 'Abertura', alvo: '.dizer', nota: 'A foto desta cena é trocada por nós.', campos: [T('registro', 'Profissão e registro', 40), T('faz', 'O que você faz e onde', 95), T('convite', 'Convite', 32), Z('zap', 'WhatsApp das consultas, com DDD')] },
    { id: 'retrato', l: 1, nome: 'Retrato', alvo: '.moldura', campos: [F('retrato', 342, 314, 1000)] },
    { id: 'frase', l: 1, nome: 'Frase', alvo: '#ela h2', campos: [A('frase1', 'Começo, na sua letra'), T('frase2', 'Continuação', 58)] },
    V(1, 1, 'Vídeo da frase', 900, 1124),
    { id: 'consultorio', l: 2, nome: 'Consultório', alvo: '#consultorio .texto', campos: [T('consultorio', 'Onde', 40), { k: 'procedimentos', lista: 1, nome: 'Procedimento', max: 34 }] },
    ...[1, 2, 3].map(i => ({ id: 'cuidado' + i, l: 3, i: i - 1, nome: ['Cuidado, começo', 'Cuidado, meio', 'Cuidado, fim'][i - 1], alvo: `.falas p:nth-child(${i})`, campos: [T(`cuidado${i}a`, 'Primeira parte', 54), T(`cuidado${i}b`, 'Parte em destaque', 38)] })),
    { id: 'pele', l: 3, nome: 'Frase no dragão', alvo: '#luxo', campos: [T('pele1', 'Linha de cima', 19), T('pele2', 'Linha de baixo', 20)] },
    { id: 'inst', l: 4, nome: 'Dentista e gestora', alvo: '[data-c=inst-txt]', campos: [T('inst-tit', 'Título', 34), T('inst-txt', 'Texto', 160)] },
    { id: 'placa', l: 4, nome: 'Foto com a placa', alvo: '#instituto .qd', campos: [F('placa', 960, 960, 850)] },
    { id: 'amo', l: 4, nome: 'Frase que cresce', alvo: '.cresce', campos: [T('amo1', 'Primeira linha', 26), T('amo2', 'Segunda linha', 21), T('amo3', 'Terceira linha', 15), T('amo4', 'Quarta linha', 16)] },
    { id: 'cursos', l: 5, nome: 'Cursos', alvo: '#cursos .cursos', campos: [T('cursos-tit', 'Título', 38), { k: 'cursos', lista: 1, nome: 'Curso', max: 50 }, T('cursos-frase', 'Frase', 150), T('cursos-convite', 'Convite', 32), Z('zapcursos', 'WhatsApp dos cursos, com DDD')] },
    V(2, 5, 'Vídeo das turmas', 900, 1123), V(3, 5, 'Vídeo da conversa', 1000, 860),
    { id: 'insta', l: 6, nome: 'Título dos posts', alvo: '.trilho .t', campos: [T('posts-tit', 'Título', 26), T('posts-sub', 'Perfil e seguidores', 40)] },
    ...posts.map((x, i) => { const o = () => g('posts').find(y => y.id === x.id), poe = (k, v) => { const c = copia(g('posts')); c.find(y => y.id === x.id)[k] = v; s('posts', c); };
      return { id: 'post-' + x.id, l: 6, post: x, nome: x.id === 'p0' ? 'Texto do Instagram' : 'Post', alvo: `.trilho .qd[data-id="${x.id}"]`, campos: [
        ...(x.id === 'p0' ? [T('cartao1', 'Texto', 120), T('cartao2', 'Final em destaque', 60)] : [{ foto: 'posts/' + x.id, w: 4, h: 5, min: 700, le: () => o().foto, poe: v => poe('foto', v), orig: () => (P.orig.posts.find(y => y.id === x.id) || {}).foto, solta: 1 }, { k: 'leg/' + x.id, nome: 'Legenda', max: 60, vazio: 1, le: () => o().leg, poe: v => poe('leg', v) }]),
        { k: 'link/' + x.id, nome: 'Link do post', tipo: 'url', le: () => o().link, poe: v => { const u = url(v); if (!u) return 'Confira o endereço do link.'; poe('link', u); } }] }; }),
    { id: 'ano', l: 7, nome: 'Em 2026', alvo: '[data-c=ano-txt]', campos: [T('ano-tit', 'Título', 26), T('ano-txt', 'Texto', 170)] },
    { id: 'fim', l: 7, nome: 'Frase final', alvo: '.nunca', campos: [T('ano-frase', 'Começo', 110), T('ano-fim', 'Final em destaque', 42)] },
    { id: 'links', l: 8, nome: 'Contato', alvo: '.noite ul', campos: [T('convite', 'Convite', 32), Z('zap', 'WhatsApp das consultas, com DDD'), T('registro', 'Profissão e registro', 40), { k: 'links', lista: 3 }] }
  ];
}
const acha = id => ITENS().find(i => i.id === id);

/* ---- onde cada coisa está na página */
const topo = e => { const r = e.getBoundingClientRect(); return { y: r.top + W.scrollY, h: r.height, x: r.left, w: r.width }; };
/* a frase no dragão é mais baixa que a cena: o que conta é a letra */
const letra = e => { const r = [...e.querySelectorAll('text')].map(x => x.getBoundingClientRect()), a = Math.min(...r.map(x => x.top)); return { top: a, height: Math.max(...r.map(x => x.bottom)) - a }; };
let vazio = 0;                                        /* altura coberta pelo quadro aberto */
function paraVer(e, i) {
  const M = W.__p.M(), H = W.innerHeight, livre = H - vazio;
  if (e.closest('.cena')) return 0;
  if (!calmo && e.closest('.falas')) return M.p.y + (M.p.h - H) * (.13 + (i || 0) * .255 + .165);
  if (e.closest('.trilho')) { if (calmo) { const p = doc.querySelector('.trilho-palco'); p.scrollLeft += e.getBoundingClientRect().left - 40; return topo(p).y; }
    const t = doc.querySelector('.trilho').getBoundingClientRect(), r = e.getBoundingClientRect(), q = lim((r.left - t.left + r.width / 2 - M.W / 2) / M.viagem, 0, 1); return M.k.y + q * (M.k.h - H); }
  if (e.id === 'luxo') { const r = letra(e); return r.top + W.scrollY + r.height / 2 - livre / 2; }
  const t = topo(e); return t.y + Math.min(t.h, livre - 30) / 2 - livre / 2;
}
let Y = null;
function marcos() {                                   /* a altura da página em cada nó do fio */
  if (Y) return Y; const M = W.__p.M(), H = W.innerHeight, q = x => doc.querySelector(x), t = (x, f) => topo(q(x)).y - H * f, li = q('.cheio');
  const v = [0, topo(q('.moldura')).y - 24, topo(li).y + topo(li).h / 2 - H * .42, calmo ? topo(q('.falas')).y - H * .3 : M.p.y + (M.p.h - H) * .295, t('[data-c=inst-tit]', .16), t('[data-c=cursos-tit]', .14), M.k.y + 2, t('[data-c=ano-tit]', .2), doc.documentElement.scrollHeight - H];
  for (let i = 1; i < 9; i++) v[i] = Math.max(v[i], v[i - 1] + 1); return Y = v;
}
const passa = (x, a, b) => { let i = 0; while (i < a.length - 2 && x > a[i + 1]) i++; return b[i] + (b[i + 1] - b[i]) * lim((x - a[i]) / (a[i + 1] - a[i]), 0, 1); };

/* ---- o fio e a pérola */
let X = [], larg = 0, dorso = null, xP = 0;
const onda = x => 35 + 8.5 * Math.sin((x - X[0]) / (X[1] - X[0]) * Math.PI * .5 + .4);
LUGARES.forEach((n, i) => $('#nos').append(el('button', { type: 'button', 'aria-label': 'Ir para ' + n, tabIndex: -1, onclick: () => vai(i) })));
function estica() {
  const w = fio.clientWidth; if (w === larg) return; larg = w; X = LUGARES.map((_, i) => 32 + i * (w - 64) / 8);
  let d = ''; for (let x = -10; x <= w + 10; x += 5) d += (d ? 'L' : 'M') + x + ' ' + onda(x).toFixed(1); $('#giz path').setAttribute('d', d);
  [...$('#nos').children].forEach((b, i) => { b.style.left = X[i] + 'px'; b.style.setProperty('--y', onda(X[i]).toFixed(1) + 'px'); });
  $('#dorso').replaceChildren();
  dorso = Bordado($('#dorso'), { traco: .5, sinal: 1, cauda: 0, mapa() { const p = []; for (let x = -40; x <= w + 40; x += 20) p.push([x, onda(x)]); return { W: w, H: 68, r: 11, pontos: p, raio: () => 11, zonas: [{ y0: -1e3, y1: 1e6, corta: c => c.rect(-50, -50, w + 100, 200), cor: '#e2b96a' }] }; } });
  dorso.prepara(); dorso.tudo(); poePerola(X[lugar]);
}
function poePerola(x) {
  xP = x; pe.style.transform = `translate3d(${x.toFixed(1)}px,${onda(x).toFixed(1)}px,0)`; pe.lastElementChild.style.transform = `rotate(${(x / 21).toFixed(3)}rad)`;
  $('#dorso').style.clipPath = `inset(-20px ${(larg - x).toFixed(1)}px -20px 0)`;
  let k = 0; X.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(X[k] - x)) k = i; });
  [...$('#nos').children].forEach((b, i) => b.classList.toggle('ido', X[i] <= x + 1));
  if (k !== lugar || !$('#lugar').textContent) { lugar = k; $('#lugar').textContent = LUGARES[k]; $('#lugar').setAttribute('aria-label', 'Mudar ' + LUGARES[k]); pe.setAttribute('aria-valuenow', k); pe.setAttribute('aria-valuetext', LUGARES[k]); }
}
let andando = 0, puxando = false, eu = 0;
function rola(y, dur, fim) {
  y = lim(y, 0, doc.documentElement.scrollHeight - W.innerHeight); const n = ++eu, l = W.__p.lenis; andando = 1;
  const acaba = () => { if (n !== eu) return; andando = 0; fim && fim(); };
  if (calmo || !l || !dur) { l ? l.scrollTo(y, { immediate: true, force: true }) : W.scrollTo(0, y); return setTimeout(acaba, 60); }
  l.scrollTo(y, { duration: dur, force: true, easing: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2 }); setTimeout(acaba, dur * 1000 + 90);
}
const tempo = y => { const d = Math.abs(y - W.scrollY); return d < 4 ? 0 : Math.min(2.4, .55 + d / 3200); };
function vai(i) { entra(); fecha(); const y = marcos()[i]; rola(y, tempo(y), () => { pisca(); if (!tocou && !mudou()) diz('Toque no que você quer mudar.'); }); }
function entra() { if (!corpo.classList.contains('fora')) return; corpo.classList.remove('fora'); doc.documentElement.classList.remove('entrada'); }
let ax = 0, dx = 0;
pe.addEventListener('pointerdown', e => { if (!W || e.button) return; e.preventDefault(); pe.focus({ preventScroll: true, focusVisible: false }); pe.setPointerCapture(e.pointerId); puxando = true; ax = e.clientX; dx = xP - e.clientX; marcos(); });
pe.addEventListener('pointermove', e => { if (!puxando || Math.abs(e.clientX - ax) < 4 && !andou) return; andou = true; const x = lim(e.clientX + dx, X[0], X[8]); if (x > X[0] + 14) entra(); fecha(); poePerola(x); eu++; andando = 0; const y = passa(x, X, marcos()), l = W.__p.lenis; l ? l.scrollTo(y, { immediate: true, force: true }) : W.scrollTo(0, y); });
let andou = false;
for (const t of ['pointerup', 'pointercancel']) pe.addEventListener(t, () => { if (!puxando) return; puxando = false; const era = corpo.classList.contains('fora'); if (!andou) era ? vai(1) : abreLugar(); else if (!tocou && !era) { pisca(); diz('Toque no que você quer mudar.'); } andou = false; });
pe.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!W) return; if (d || e.key === 'Home' || e.key === 'End') { e.preventDefault(); vai(e.key === 'Home' ? 0 : e.key === 'End' ? 8 : lim(lugar + d, 0, 8)); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); corpo.classList.contains('fora') ? vai(1) : abreLugar(); } });
const abreLugar = () => abre(ITENS().find(i => i.l === lugar && (lugar !== 1 || i.id === 'frase')).id);
$('#lugar').onclick = abreLugar;
function pisca() { if (aberto) return; const c = doc.documentElement.classList; c.remove('pisca'); void doc.body.offsetWidth; ITENS().filter(i => i.l === lugar).forEach(i => { const e = doc.querySelector(i.alvo); if (e) e.classList.add('muda'); }); c.add('pisca'); }

/* ---- fotos: recorte na proporção do lugar, sem nunca aumentar */
const carrega = f => new Promise((ok, erro) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => ok(i); i.onerror = () => { URL.revokeObjectURL(u); erro('Não consegui abrir essa imagem.'); }; i.src = u; });
function recorta(i, c, px, py) {
  const r = c.w / c.h, W0 = i.naturalWidth, H0 = i.naturalHeight, w = Math.min(W0, H0 * r), h = w / r;
  if (w < c.min) throw `Essa foto daria ${Math.round(w)} px de largura aqui e perderia nitidez. Envie uma com ${c.min} px ou mais.`;
  const cv = el('canvas'), k = Math.min(1, 1200 / w); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d').drawImage(i, (W0 - w) * px, (H0 - h) * py, w, h, 0, 0, cv.width, cv.height); return { cv, sx: W0 - w, sy: H0 - h, w, h };
}
const vista = v => /^(data:|https?:|blob:)/.test(v) ? v : '../' + v;
let ativa = null;                                     /* a foto que ainda pode ser enquadrada */
function campoFoto(c, it) {
  const em = el('em', { role: 'alert' }), vid = el('div', { className: 'vidro' }), dica = el('p'), inp = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Trocar a foto' });
  const mostra = () => { vid.replaceChildren(el('img', { src: vista(c.le()), alt: '' })); if (!c.solta) vid.firstChild.style.aspectRatio = c.w + '/' + c.h; };
  const arma = () => { const a = ativa; if (!a || a.k !== c.foto) return mostra(); vid.replaceChildren(a.r.cv); const livre = a.r.sx > 2 || a.r.sy > 2; vid.classList.toggle('move', livre); dica.textContent = livre ? 'Arraste a foto para enquadrar.' : ''; };
  let p0 = null; vid.onpointerdown = e => { if (ativa && ativa.k === c.foto) { e.preventDefault(); vid.setPointerCapture(e.pointerId); p0 = [e.clientX, e.clientY, ativa.px, ativa.py]; } };
  vid.onpointermove = e => { if (!p0) return; const a = ativa, k = a.r.w / vid.clientWidth; if (a.r.sx > 0) a.px = lim(p0[2] - (e.clientX - p0[0]) * k / a.r.sx, 0, 1); if (a.r.sy > 0) a.py = lim(p0[3] - (e.clientY - p0[1]) * k / a.r.sy, 0, 1); const n = recorta(a.i, c, a.px, a.py); a.r = n; vid.replaceChildren(n.cv); };
  vid.onpointerup = vid.onpointercancel = () => { if (!p0) return; p0 = null; c.poe(ativa.r.cv.toDataURL('image/jpeg', .87)); leva(); };
  inp.onchange = async () => { if (!inp.files[0]) return; try { const i = await carrega(inp.files[0]), r = recorta(i, c, .5, .35); ativa = { k: c.foto, i, r, px: .5, py: .35 }; c.poe(r.cv.toDataURL('image/jpeg', .87)); leva(); abre(it.id, 1); } catch (e) { em.textContent = typeof e === 'string' ? e : 'Não consegui abrir essa imagem.'; inp.value = ''; } };
  arma(); const o = c.orig(), volta = o && c.le() !== o && el('button', { type: 'button', textContent: 'Voltar à foto anterior', onclick: () => { ativa = null; c.poe(o); leva(); abre(it.id, 1); } });
  return el('div', { className: 'foto' }, vid, el('label', { className: 'troca' }, 'Trocar a foto', inp), el('div', { className: 'acoes' }, dica.textContent && dica, volta), em);
}

/* ---- campos */
let n = 0, crescem = [];
function campoTexto(c, chave, aviso) {
  const id = 'c' + n++, em = el('em', { id: id + 'e', role: 'alert' }), area = !c.tipo && !c.ass, i = el(area ? 'textarea' : 'input', { value: c.le(), maxLength: c.max || 300, 'aria-describedby': id + 'e', className: c.ass ? 'ass' : '' });
  if (area) { i.rows = 1; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } }; } else i.type = c.tipo || 'text'; if (c.tipo) i.autocapitalize = 'off';
  const cresce = () => { if (area) { i.style.height = 'auto'; i.style.height = i.scrollHeight + 1 + 'px'; } }; crescem.push(cresce);
  const manda = () => { cresce(); const v = i.value.replace(/\s+/g, ' ').trim(), r = !v && !c.vazio && !c.tipo ? 'Escreva alguma coisa aqui.' : c.poe(v); if (typeof r === 'string') { em.textContent = r; erros.add(chave); return barra(); } em.textContent = ''; erros.delete(chave); leva(); if (aviso) aviso(); };
  c.tipo ? i.onchange = manda : i.oninput = manda; const l = el('label', {}, c.nome, i, em); if (c.k) l.dataset.k = c.k; return l;
}
function campoLista(c, it) {
  const v = () => copia(g(c.k)), box = el('div', { className: 'lista' }), muda = f => () => { const l = v(); f(l); s(c.k, l); limpa(it.id); leva(); abre(it.id, 1); }, b = (t, a, f) => el('button', { type: 'button', textContent: t, 'aria-label': a, onclick: muda(f) }); box.dataset.k = c.k;
  v().forEach((x, i, l) => { const nome = c.lista === 3 ? x.t : c.nome + ' ' + (i + 1), chave = p => `${it.id}/${c.k}/${i}/${p}`;
    const cel = c.lista === 3 ? el('div', { className: 'tres' }, ...[['t', 'Nome do link', 34], ['s', 'Linha de baixo', 40], ['u', 'Endereço', 300]].map(([p, r, m]) => campoTexto({ nome: r, max: m, tipo: p === 'u' ? 'url' : '', le: () => g(c.k)[i][p], poe: t => { if (p === 'u') { t = url(t); if (!t) return 'Confira o endereço do link.'; } const q = v(); q[i][p] = t; s(c.k, q); } }, chave(p))))
      : campoTexto({ nome, max: c.max, le: () => g(c.k)[i], poe: t => { const q = v(); q[i] = t; s(c.k, q); } }, chave('t'));
    box.append(el('div', { className: 'linha' }, cel, i > 0 && b('Subir', 'Subir ' + nome, q => q.splice(i - 1, 2, q[i], q[i - 1])), l.length > 1 && b('Tirar', 'Tirar ' + nome, q => q.splice(i, 1)))); });
  if (v().length < 7) box.append(el('button', { type: 'button', className: 'mais', textContent: c.lista === 3 ? 'Acrescentar um link' : 'Acrescentar', onclick: () => { muda(q => q.push(c.lista === 3 ? { t: 'Novo link', s: 'Escreva aqui', u: 'https://www.instagram.com/isabartz/' } : c.nome + ' novo'))(); const x = [...dentro.querySelectorAll('.lista .linha')].at(-1).querySelector('input,textarea'); x.focus(); x.select(); } }));
  return box;
}
function varal(it) {
  const l = g('posts'), em = el('em', { role: 'alert' }), inp = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Pendurar um post novo' }), c = { w: 4, h: 5, min: 700 };
  inp.onchange = async () => { if (!inp.files[0]) return; try { const i = await carrega(inp.files[0]), r = recorta(i, c, .5, .35), id = 'n' + Date.now(); ativa = { k: 'posts/' + id, i, r, px: .5, py: .35 }; s('posts', [...g('posts'), { id, foto: r.cv.toDataURL('image/jpeg', .87), leg: 'Escreva a legenda', link: 'https://www.instagram.com/isabartz/', on: true }]); leva(); abre('post-' + id); } catch (e) { em.textContent = typeof e === 'string' ? e : 'Não consegui abrir essa imagem.'; inp.value = ''; } };
  const ul = el('ul', { className: 'varal' }, ...[...l.filter(x => x.on), ...l.filter(x => !x.on)].map(x => el('li', {}, el('button', { type: 'button', className: x.on ? '' : 'fora', 'aria-pressed': String(it.post === x || it.post.id === x.id), 'aria-label': (x.leg || 'Texto do Instagram') + (x.on ? '' : ', fora da página'), onclick: () => abre('post-' + x.id) }, x.foto ? el('img', { src: vista(x.foto), alt: '' }) : el('b', { textContent: 'texto' })))), el('li', {}, el('label', { className: 'novo' }, inp)));
  return [ul, em];
}
function acoesPost(it) {
  const x = it.post, l = g('posts'), vis = l.filter(y => y.on), k = vis.findIndex(y => y.id === x.id), ac = el('div', { className: 'acoes' }), muda = f => () => { const c = copia(g('posts')); f(c, c.findIndex(y => y.id === x.id)); s('posts', c); limpa(it.id); leva(); abre(it.id, 1); }, b = (t, f) => ac.append(el('button', { type: 'button', textContent: t, onclick: f }));
  const troca = o => muda((c, i) => { const j = c.findIndex(y => y.id === vis[k + o].id); [c[i], c[j]] = [c[j], c[i]]; });
  if (x.on) { if (k > 0) b('Pôr antes', troca(-1)); if (k < vis.length - 1) b('Pôr depois', troca(1)); if (vis.length > 2) b('Tirar da página', muda((c, i) => { c[i].on = false; })); } else b('Pôr de volta', muda((c, i) => { c[i].on = true; }));
  if (x.id[0] === 'n' && !x.on) { const a = el('button', { type: 'button', textContent: 'Apagar' }); a.onclick = () => { if (!a.dataset.c) { a.dataset.c = 1; a.textContent = 'Apagar mesmo'; return; } const c = g('posts').filter(y => y.id !== x.id); s('posts', c); limpa(it.id); leva(); abre('post-' + c.find(y => y.on).id); }; ac.append(a); }
  return ac;
}
const limpa = id => { for (const k of erros) if (k.startsWith(id + '/')) erros.delete(k); };

/* ---- o quadro */
function abre(id, mesmo, chave) {
  const it = acha(id); if (!it) return; tocou = true; diz(''); if (aberto !== id) { if (aberto) limpa(aberto); if (!it.campos.some(c => ativa && c.foto === ativa.k)) ativa = null; }
  const nova = !aberto; aberto = id; n = 0; crescem = []; $('#titulo').textContent = it.nome;
  const irmas = ITENS().filter(i => i.l === it.l && i.id !== id && !i.post); if (it.l === 6 && !it.post) irmas.push({ id: 'post-' + g('posts').find(x => x.on).id, nome: 'Posts' });
  const y0 = mesmo ? dentro.scrollTop : 0;
  dentro.replaceChildren(...(it.post ? varal(it) : []), ...(irmas.length ? [el('div', { className: 'irmas' }, ...irmas.map(i => el('button', { type: 'button', textContent: i.nome, onclick: () => abre(i.id) })))] : []), ...it.campos.map(c => c.foto ? campoFoto(c, it) : c.lista ? campoLista(c, it) : campoTexto(c, id + '/' + c.k)), ...(it.post ? [acoesPost(it)] : []), ...(it.nota ? [el('p', { className: 'aviso', textContent: it.nota })] : []));
  quadro.inert = false; corpo.classList.add('aberto'); crescem.forEach(f => f()); dentro.scrollTop = y0;
  if (it.post) { const a = dentro.querySelector('[aria-pressed=true]'); if (a) a.closest('ul').scrollLeft = a.parentNode.offsetLeft - 120; }
  if (chave) { const f = dentro.querySelector(`[data-k="${chave}"]`); if (f && f.offsetTop > 120) dentro.scrollTop = f.offsetTop - dentro.offsetTop - 12; }
  if (nova) $('#titulo').focus({ preventScroll: true }); barra(); escolhe(it); mostra(it, mesmo ? 260 : 0);
}
function escolhe(it) { doc.querySelectorAll('.escolhida').forEach(e => e.classList.remove('escolhida')); doc.documentElement.classList.remove('pisca'); const e = it && doc.querySelector(it.alvo); if (e) e.classList.add('escolhida'); }
let tm = 0, yAbre = 0, dedo = false;               /* dedo: a pessoa rolou a página com o quadro aberto */
function mostra(it, espera) {
  clearTimeout(tm); const faz = () => { if (aberto !== it.id) return; const e = doc.querySelector(it.alvo); vazio = largo.matches ? 0 : quadro.offsetHeight + 46 + tecla - alturaBase(); if (!e) return; dedo = false; const y = paraVer(e, it.i); rola(y, tempo(y), () => { if (aberto !== it.id) return; sobe(it); }); };
  tm = setTimeout(faz, espera || (it.post ? 240 : 0));
}
const alturaBase = () => $('#base').offsetHeight; let tecla = 0;
/* o que não rola (abertura, dentro da pérola, corredor) sobe junto com a página inteira */
function sobe(it) { if (largo.matches) return void (tela.style.transform = ''); const e = doc.querySelector(it.alvo); if (!e) return; const r = e.id === 'luxo' ? letra(e) : e.getBoundingClientRect(), livre = W.innerHeight - vazio, meio = r.height > livre - 24 ? r.top + (livre - 24) / 2 : r.top + r.height / 2; tela.style.transform = `translateY(${lim(livre / 2 - meio, -vazio, 0).toFixed(0)}px)`; }
function fecha() { if (!aberto) return; limpa(aberto); aberto = null; ativa = null; vazio = 0; corpo.classList.remove('aberto'); quadro.inert = true; tela.style.transform = ''; escolhe(null); barra(); }
$('#pronto').onclick = () => { fecha(); $('#lugar').focus({ preventScroll: true }); }; addEventListener('keydown', e => { if (e.key === 'Escape' && aberto) $('#pronto').click(); });
let py = null; for (const h of [$('#gancho'), $('#aro header')]) { h.addEventListener('pointerdown', e => { if (e.target.closest('button') || largo.matches) return; py = e.clientY; h.setPointerCapture(e.pointerId); }); h.addEventListener('pointermove', e => { if (py !== null) { quadro.style.transition = 'none'; quadro.style.transform = `translateY(${Math.max(0, e.clientY - py)}px)`; } }); for (const t of ['pointerup', 'pointercancel']) h.addEventListener(t, e => { if (py === null) return; const d = e.clientY - py; py = null; quadro.style.transition = quadro.style.transform = ''; if (d > 60) fecha(); }); }
if (window.visualViewport) visualViewport.addEventListener('resize', () => { const k = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop); tecla = k > 90 && !largo.matches ? k : 0; R.style.setProperty('--tecla', tecla + 'px'); if (aberto) mostra(acha(aberto), 80); });

/* ---- publicar */
let some = 0;
function diz(t, fica) { clearTimeout(some); $('#nota').textContent = t; if (t && !fica) some = setTimeout(() => { $('#nota').textContent = ''; }, 5000); }
function leva() { P.poe(D); Y = null; barra(); }
function barra() { const m = mudou(), e = erros.size > 0; $('#publicar').hidden = $('#descarta').hidden = !m; $('#publicar').disabled = e; if (e) diz('Falta corrigir um campo.', 1); else if ($('#nota').textContent === 'Falta corrigir um campo.') diz(''); }
$('#descarta').onclick = () => { D = pub === '[]' ? {} : Object.fromEntries(JSON.parse(pub)); erros.clear(); fecha(); leva(); diz('Voltou ao que estava publicado.'); };
$('#publicar').onclick = () => { try { localStorage.setItem(P.CHAVE, JSON.stringify(D)); } catch { return diz('As imagens passaram do espaço deste aparelho. Use imagens menores.', 1); } pub = ordena(D); fecha(); barra(); diz('Publicado às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h') + ', só nesta demonstração.'); };
addEventListener('beforeunload', e => { if (W && mudou()) e.preventDefault(); });

/* ---- a página entra */
const mede = () => { R.style.setProperty('--base', alturaBase() + 'px'); estica(); };
function liga() {
  const w = tela.contentWindow; if (W || !w.PAGINA || !w.__p) return; W = w; doc = w.document; P = w.PAGINA;
  try { D = JSON.parse(localStorage.getItem(P.CHAVE)) || {}; } catch { D = {}; } pub = ordena(D); P.poe(D);
  doc.head.append(Object.assign(doc.createElement('style'), { textContent: `html{scrollbar-width:none}.perola{display:none!important}.ninho,.ninho2{background:url(assets/perola.webp) 50%/52px no-repeat}
.entrada .dizer p,.entrada .dizer .chama,.entrada .tema{opacity:0!important}.mundo-palco,.curva{pointer-events:auto!important}
:is([data-c],[data-f],[data-l],[data-lista],.trilho .qd,.luxo){cursor:pointer}.escolhida{outline:2px dashed #c9861b;outline-offset:7px;border-radius:12px}:is(#luxo,.dizer).escolhida{outline-offset:-2px}
@keyframes vem{0%,100%{outline-color:transparent}30%,55%{outline-color:#d9a441}}.pisca .muda{outline:2px dashed transparent;outline-offset:7px;border-radius:12px;animation:vem 2s ease!important}.pisca :is(#luxo,.dizer).muda{outline-offset:-2px}` }));
  if (corpo.classList.contains('fora')) doc.documentElement.classList.add('entrada');
  const tema = () => { R.dataset.tema = doc.documentElement.dataset.tema || 'claro'; }; tema(); new MutationObserver(tema).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
  new w.ResizeObserver(() => { Y = null; }).observe(doc.querySelector('.corpo')); w.addEventListener('resize', () => { Y = null; });
  w.addEventListener('scroll', () => { if (!puxando) poePerola(passa(w.scrollY, marcos(), X)); if (aberto && dedo && Math.abs(w.scrollY - yAbre) > 110 && !largo.matches) fecha(); }, { passive: true });
  for (const t of ['wheel', 'touchmove']) w.addEventListener(t, () => { if (!dedo) { dedo = true; yAbre = w.scrollY; } if (andando) { eu++; andando = 0; } }, { passive: true });
  doc.addEventListener('click', e => {
    if (e.target.closest('.tema')) return; e.preventDefault(); e.stopPropagation(); const a = e.target.closest('[data-c],[data-f],[data-l],[data-lista],[data-z]'), post = e.target.closest('.trilho .qd'), todos = ITENS(); let k = a && (a.dataset.c || a.dataset.f || a.dataset.lista || a.dataset.l || a.dataset.z), it;
    if (post) it = acha('post-' + post.dataset.id); else if (k) { const q = todos.filter(i => i.campos.some(c => c.k === k || c.foto === k)); it = q.find(i => i.l === lugar) || q[0]; if (a.closest('.noite')) it = acha('links'); }
    else for (const [sel, id] of [['.luxo', 'pele'], ['.dizer', 'abre'], ['.palco', 'abre'], ['.moldura', 'retrato'], ['#instituto .qd', 'placa'], ['.noite', 'links'], ['.trilho .t', 'insta']]) if (e.target.closest(sel)) { it = acha(id); break; }
    if (it) abre(it.id, 0, k); else fecha();
  }, true);
  poePerola(X[0]);
}
new ResizeObserver(mede).observe($('#base')); mede(); tela.addEventListener('load', liga); if (tela.contentDocument && tela.contentDocument.readyState === 'complete') liga();
})();
