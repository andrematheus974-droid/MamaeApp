/* Mãe Presente — Central da Casa: 10 assistentes em conversa guiada, liberados por código de ativação.
   O conteúdo fica criptografado em dados/central.js e só abre com o código certo (CASA4827 = completa, CASA1953 = essencial). */
(function (MP) {
'use strict';
const { V, A, U, I, esc, md, uid, save, render, go, top, modal, closeModal, toast } = MP;
const $ = s => document.querySelector(s);
const C = MP.CENTRAL, KEY = 'mp_central_v1';
const CONFIG = {
  linkComprar: 'https://pay.wiapy.com/MfseyCNCX2P',  // link do checkout da Central (pra quem ainda não tem)
  preco: 'R$19,90'
};
const ST = { tier: null, ag: null, carregando: false, erros: 0, bloqueioAte: 0 };
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const agMeta = id => C.ag.find(a => a.id === id);
const nome = () => (MP.S.perfil.nome || '').trim() || 'mãe';
const fala = s => md(String(s).replace(/\{nome\}/g, nome()));
const liberado = a => ST.tier === 'full' || (ST.tier === 'ess' && a.tier === 'ess');

/* ---------- criptografia (Web Crypto) ---------- */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function abrir(code, pacote) {
  const p = MP.CENTRAL_ENC[pacote];
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(p.s), iterations: C.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const txt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(p.iv) }, k, b64(p.c));
  return JSON.parse(new TextDecoder().decode(txt));
}
async function ativar(raw) {
  const code = norm(raw);
  if (!code) return false;
  if (!(window.crypto && crypto.subtle)) throw new Error('sem-crypto');
  for (const pacote of ['full', 'ess']) {
    try { const d = await abrir(code, pacote); ST.tier = d.tier; ST.ag = d.ag; try { localStorage.setItem(KEY, JSON.stringify({ c: code })); } catch (e) {} return true; } catch (e) {}
  }
  return false;
}
/* ao abrir o app: se já ativou antes, abre o conteúdo de novo com o código guardado */
(function () {
  let g = null; try { g = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!g || !g.c || !(window.crypto && crypto.subtle)) return;
  ST.carregando = true;
  ativar(g.c).catch(() => false).then(() => { ST.carregando = false; if (location.hash.indexOf('#/central') === 0) render(); });
})();

/* ---------- tela: lista dos assistentes ---------- */
V.central = r => {
  if (r[1]) return chat(r[1]);
  const n = C.ag.length, ess = C.ag.filter(a => a.tier === 'ess').length;
  const status = ST.carregando ? `<div class="card peach cz-st"><b>Abrindo a sua Central…</b></div>`
    : ST.tier === 'full' ? `<div class="card sage cz-st"><b>✨ Central da Casa ativada</b><p>Os ${n} assistentes estão liberados. É só tocar em um e contar o que está acontecendo.</p></div>`
    : ST.tier === 'ess' ? `<div class="card sage cz-st"><b>✨ Central Essencial ativada</b><p>${ess} assistentes liberados. Os outros ${n - ess} fazem parte da Central completa.</p><button class="lk" data-a="cz-cod">Tenho outro código</button></div>`
    : `<div class="in-buy cz"><span class="in-lockpill">🔒 Essa área está bloqueada</span><h2>Garanta agora: ${n} assistentes pros apertos do dia.</h2><p>Visita chegando, filho doente, geladeira vazia: você conta o que aconteceu e recebe o passo a passo na hora.</p><button class="nx-btn buy" data-a="cz-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button><small class="in-safe">Pagamento único · liberado na hora · garantia de 30 dias</small></div>`;
  const card = a => { const ok = liberado(a); return `<button class="cz-card ${ok ? '' : 'off'}" data-a="cz-abre" data-id="${a.id}">
    <span class="cz-ph" data-imgbox><em>${a.e}</em>${MP.pic('central/' + a.img)}${ok ? '<i class="cz-on">online</i>' : `<i class="cz-lock">${LOCK}</i>`}</span>
    <span class="cz-tx"><b>${esc(a.n)}</b><small>${esc(a.sub)}</small></span></button>`; };
  return `${top('Central da Casa', n + ' assistentes pra resolver os apertos do dia com você.', 'hoje')}
  ${status}
  <div class="cz-grid">${C.ag.map(card).join('')}</div>
  <p class="mini c">Cada assistente faz uma pergunta, você escolhe a sua situação e recebe o passo a passo na hora.</p>
  ${!ST.tier && !ST.carregando ? `<button class="nx-btn buy" data-a="cz-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button><div class="nx-code in-code"><b>Já comprou? Coloque seu código aqui</b><button class="nx-btn g" data-a="cz-cod">Digitar meu código</button><small>O código chegou no seu e-mail logo depois da compra.</small></div>` : ''}`;
};
A['cz-comprar'] = () => { if (CONFIG.linkComprar) location.href = CONFIG.linkComprar; else toast('O link de compra entra aqui em breve.'); };
const LOCK = '<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';

A['cz-abre'] = el => {
  const a = agMeta(el.dataset.id);
  if (ST.carregando) { toast('Só um segundinho, abrindo a sua Central…'); return; }
  if (liberado(a)) { go('central/' + a.id); return; }
  codModal(a);
};
A['cz-cod'] = () => codModal(null);

/* ---------- ativação ---------- */
function codModal(a) {
  const upgrade = ST.tier === 'ess' && a && a.tier === 'full';
  modal(`<div class="cz-mh">${a ? `<span class="cz-mi" data-imgbox><em>${a.e}</em>${MP.pic('central/' + a.img)}</span>` : `<span class="cz-mi lock">${LOCK}</span>`}</div>
    <h2 class="h2 c">${upgrade ? `${esc(a.n)} faz parte da Central completa` : a ? `${esc(a.n)} está bloqueado` : 'Ativar a Central da Casa'}</h2>
    <p class="sub c">${upgrade ? 'A sua Central Essencial libera 7 assistentes. Se você tem o código da Central completa, digite aqui.' : 'Digite o código de ativação que chegou no seu e-mail, junto com a sua compra.'}</p>
    <input class="inp cz-inp" id="cz-in" placeholder="Ex.: CASA0000" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" enterkeyhint="go">
    <p class="cz-err" id="cz-err" role="alert"></p>
    <button class="btn pri" data-a="cz-ok" id="cz-btn">Ativar</button>
    <details class="cz-help"><summary>Onde encontro o meu código?</summary><p>No e-mail da sua compra tem um PDF chamado <b>Código de ativação</b>. O código está no meio dele, em letras grandes. Não achou? Procure também na caixa de spam ou promoções.</p></details>
    <button class="nx-btn buy" data-a="cz-comprar">Ainda não tenho: quero desbloquear por ${CONFIG.preco}</button>
    <button class="btn ghost" data-a="fechar" data-f="1">Agora não</button>`);
  U.czAlvo = a ? a.id : null;
  setTimeout(() => { const i = $('#cz-in'); if (i) { i.focus(); i.addEventListener('keydown', e => { if (e.key === 'Enter') A['cz-ok'](); }); } }, 250);
}
A['cz-ok'] = async () => {
  const inp = $('#cz-in'), err = $('#cz-err'), btn = $('#cz-btn'); if (!inp || btn.disabled) return;
  if (Date.now() < ST.bloqueioAte) { err.textContent = `Muitas tentativas. Espere ${Math.ceil((ST.bloqueioAte - Date.now()) / 1000)} segundos e tente de novo.`; return; }
  if (!norm(inp.value)) { err.textContent = 'Digite o código que chegou no seu e-mail.'; return; }
  const antes = ST.tier;
  btn.disabled = true; btn.textContent = 'Conferindo…'; err.textContent = '';
  let ok = false;
  try { ok = await ativar(inp.value); } catch (e) { err.textContent = 'Seu navegador não conseguiu abrir a Central. Abra o aplicativo pelo link do e-mail, no Chrome ou no Safari, e tente de novo.'; btn.disabled = false; btn.textContent = 'Ativar'; return; }
  if (!ok) {
    ST.erros++; if (ST.erros >= 5) { ST.bloqueioAte = Date.now() + 30000; ST.erros = 0; }
    err.textContent = 'Esse código não funcionou. Confira se digitou igual ao do e-mail (por exemplo: CASA0000).';
    inp.classList.add('bad'); setTimeout(() => inp.classList.remove('bad'), 500);
    btn.disabled = false; btn.textContent = 'Ativar'; return;
  }
  ST.erros = 0;
  const alvo = U.czAlvo && agMeta(U.czAlvo);
  if (antes === 'full' || (antes === 'ess' && ST.tier === 'ess')) { closeModal(); toast('Esse código já está ativado neste celular.'); render(); return; }
  const n = ST.tier === 'full' ? C.ag.length : C.ag.filter(a => a.tier === 'ess').length;
  modal(`<div class="cz-ok"><div class="cz-conf">${Array.from('🎉✨💛⭐🎊').map((x, i) => `<i style="--d:${i * .12}s;--x:${(i - 2) * 38}px">${x}</i>`).join('')}</div>
    <h2 class="h2 c">${ST.tier === 'full' ? 'Central da Casa ativada!' : 'Central Essencial ativada!'}</h2>
    <p class="sub c">${n} assistentes liberados neste celular, ${esc(nome())}. Sempre que a casa apertar, é só chamar.</p>
    <button class="btn pri" data-a="cz-ir" data-id="${alvo && liberado(alvo) ? alvo.id : ''}">${alvo && liberado(alvo) ? 'Falar com ' + esc(alvo.n) : 'Ver meus assistentes'}</button></div>`);
};
A['cz-ir'] = el => { closeModal(); const id = el.dataset.id; go(id ? 'central/' + id : 'central'); };

/* ---------- conversa guiada ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const aqui = id => { const r = MP.route(); return r[0] === 'central' && r[1] === id && !!$('#cz-msgs'); };
function chat(id) {
  const a = agMeta(id);
  if (!a) { setTimeout(() => go('central'), 0); return ''; }
  if (ST.carregando) return `${top(a.n, 'Abrindo a conversa…', 'central')}<div class="card peach"><b>Só um segundinho…</b></div>`;
  if (!liberado(a) || !ST.ag || !ST.ag[id]) { setTimeout(() => { go('central'); if (!ST.carregando) codModal(a); }, 0); return ''; }
  const cv = U.cz || (U.cz = {}), c = cv[id] || (cv[id] = { m: [], fase: 'novo' });
  setTimeout(() => montar(id), 0);
  return `<div class="cz-chat"><header class="cz-hd"><a class="bk" href="#/central" aria-label="Voltar">${I.back}</a>
    <span class="cz-av" data-imgbox><em>${a.e}</em>${MP.pic('central/' + a.img)}</span><span class="cz-nm"><b>${esc(a.n)}</b><small>assistente da Central · online</small></span></header>
    <div class="cz-msgs" id="cz-msgs"></div><div class="cz-ops" id="cz-ops"></div></div>`;
}
function html(m, id) {
  if (m.t === 'eu') return `<div class="cz-b eu">${esc(m.x)}</div>`;
  if (m.t === 'ia') return `<div class="cz-b ia">${fala(m.x)}</div>`;
  if (m.t === 'dica') return `<div class="cz-b ia dica"><b>💡 Dica:</b> ${fala(m.x)}</div>`;
  if (m.t === 'passos') {
    const o = ST.ag[id].ops[m.o];
    return `<div class="cz-b ia passos"><p class="cz-pt">${o.e} Seu passo a passo</p>${o.p.map((p, i) => `<button class="cz-pp ${m.ok && m.ok[i] ? 'ok' : ''}" data-a="cz-pp" data-k="${m.k}" data-i="${i}"><span class="chk">${m.ok && m.ok[i] ? I.check : ''}</span><span>${fala(p)}</span></button>`).join('')}
      ${o.l ? `<button class="btn sm pri cz-lista" data-a="cz-lista" data-o="${m.o}">${I.cart} Mandar ${o.l.length} itens pra minha lista de compras</button>` : ''}</div>`;
  }
  return '';
}
function desenhar(id, rolar) {
  const box = $('#cz-msgs'); if (!box) return;
  const c = U.cz[id]; box.innerHTML = c.m.map(m => html(m, id)).join('');
  opcoes(id); if (rolar !== false) fim();
}
/* rolagem: acompanha a conversa, mas quando chega o passo a passo, para no começo dele pra ela ler com calma */
let travar = false;
const rola = (el, onde) => { if (el) el.scrollIntoView({ behavior: 'smooth', block: onde || 'end' }); };
const fim = () => { if (travar) return; const ops = $('#cz-ops'); rola(ops && ops.innerHTML ? ops : $('#cz-msgs') && $('#cz-msgs').lastElementChild); };
function opcoes(id) {
  const box = $('#cz-ops'); if (!box) return;
  const c = U.cz[id], d = ST.ag[id];
  if (c.ocupado) { box.innerHTML = ''; return; }
  if (c.fase === 'menu') travar = false;
  if (c.fase === 'menu') box.innerHTML = `<div class="cz-q">${d.ops.map((o, i) => `<button class="cz-op" data-a="cz-op" data-id="${id}" data-o="${i}"><span>${o.e}</span>${esc(o.t)}</button>`).join('')}</div>`;
  else if (c.fase === 'resp') box.innerHTML = `<div class="cz-q row"><button class="cz-op ok" data-a="cz-fim" data-id="${id}"><span>✅</span>Resolveu, obrigada!</button><button class="cz-op" data-a="cz-mais" data-id="${id}"><span>💬</span>Tenho outra dúvida</button><a class="cz-op" href="#/central"><span>🏠</span>Ver outros assistentes</a></div>`;
  else if (c.fase === 'tchau') box.innerHTML = `<div class="cz-q row"><button class="cz-op" data-a="cz-mais" data-id="${id}"><span>💬</span>Tenho outra dúvida</button><a class="cz-op" href="#/central"><span>🏠</span>Ver outros assistentes</a></div>`;
  else box.innerHTML = '';
}
async function digita(id, ms) {
  if (!aqui(id)) { await sleep(ms); return; }
  $('#cz-msgs').insertAdjacentHTML('beforeend', '<div class="cz-b ia typing" id="cz-ty"><i></i><i></i><i></i></div>'); fim();
  await sleep(ms); const t = $('#cz-ty'); if (t) t.remove();
}
async function diz(id, m, ms) {
  const c = U.cz[id]; await digita(id, ms || 700);
  c.m.push(m); if (!aqui(id)) return;
  $('#cz-msgs').insertAdjacentHTML('beforeend', html(m, id));
  if (m.t === 'passos') { travar = true; rola($('#cz-msgs').lastElementChild, 'start'); } else fim();
}
async function montar(id) {
  const c = U.cz[id], d = ST.ag[id];
  travar = false; desenhar(id, false);
  if (c.fase !== 'novo') { fim(); return; }
  c.fase = 'abrindo'; c.ocupado = true;
  await diz(id, { t: 'ia', x: d.oi }, 650);
  await diz(id, { t: 'ia', x: d.q }, 800);
  c.ocupado = false; c.fase = 'menu'; if (aqui(id)) { opcoes(id); rola($('#cz-msgs').lastElementChild, 'start'); }
}
A['cz-op'] = async el => {
  const id = el.dataset.id, o = +el.dataset.o, c = U.cz[id], d = ST.ag[id], op = d.ops[o];
  if (c.ocupado) return; c.ocupado = true; travar = false; opcoes(id);
  c.m.push({ t: 'eu', x: op.e + ' ' + op.t }); $('#cz-msgs').insertAdjacentHTML('beforeend', html(c.m[c.m.length - 1], id)); fim();
  try { if (typeof fbq === 'function') fbq('trackCustom', 'central_pergunta', { assistente: id, opcao: op.t }); } catch (e) {}
  await diz(id, { t: 'ia', x: op.i }, 900);
  await diz(id, { t: 'passos', o, k: uid(), ok: {} }, 1100);
  await diz(id, { t: 'dica', x: op.d }, 800);
  c.ocupado = false; c.fase = 'resp'; if (aqui(id)) { opcoes(id); fim(); }
};
A['cz-mais'] = async el => {
  const id = el.dataset.id, c = U.cz[id]; if (c.ocupado) return;
  c.ocupado = true; travar = false; opcoes(id);
  c.m.push({ t: 'eu', x: '💬 Tenho outra dúvida' }); $('#cz-msgs').insertAdjacentHTML('beforeend', html(c.m[c.m.length - 1], id));
  await diz(id, { t: 'ia', x: 'Claro! ' + ST.ag[id].q }, 700);
  c.ocupado = false; c.fase = 'menu'; if (aqui(id)) { opcoes(id); rola($('#cz-msgs').lastElementChild, 'start'); }
};
A['cz-fim'] = async el => {
  const id = el.dataset.id, c = U.cz[id]; if (c.ocupado) return;
  c.ocupado = true; travar = false; opcoes(id);
  c.m.push({ t: 'eu', x: '✅ Resolveu, obrigada!' }); $('#cz-msgs').insertAdjacentHTML('beforeend', html(c.m[c.m.length - 1], id));
  await diz(id, { t: 'ia', x: `Que bom, {nome}! 💛 Fico feliz de ajudar. Sempre que a casa apertar, é só me chamar.` }, 700);
  c.ocupado = false; c.fase = 'tchau'; if (aqui(id)) { opcoes(id); fim(); }
};
A['cz-pp'] = el => {
  const id = MP.route()[1], c = U.cz[id], m = c && c.m.find(x => x.k === el.dataset.k); if (!m) return;
  const i = +el.dataset.i; m.ok[i] = !m.ok[i];
  el.classList.toggle('ok', m.ok[i]); el.querySelector('.chk').innerHTML = m.ok[i] ? I.check : '';
  const o = ST.ag[id].ops[m.o]; if (o.p.every((_, j) => m.ok[j])) toast('Tudo feito! Você é demais. 💛');
};
A['cz-lista'] = el => {
  const id = MP.route()[1], o = ST.ag[id].ops[+el.dataset.o], S = MP.S; let n = 0;
  o.l.forEach(([t, cat]) => { if (!S.compras.some(c => c.t.toLowerCase() === t.toLowerCase() && !c.ok)) { S.compras.push({ id: uid(), t, cat, ok: false }); n++; } });
  save(); el.disabled = true; el.innerHTML = `${I.check} ${n ? n + ' itens na sua lista' : 'Já estava tudo na sua lista'}`;
  toast(n ? `${n} itens adicionados na lista de compras` : 'Esses itens já estavam na sua lista');
};

/* ---------- atalhos na tela Hoje e em Mais ---------- */
const promo = () => {
  const on = !!ST.tier;
  return `<a class="card cz-promo" href="#/central"><span class="cz-pi">${C.ag.slice(0, 3).map(a => `<i data-imgbox><em>${a.e}</em>${MP.pic('central/' + a.img)}</i>`).join('')}</span>
    <span class="cz-pt2"><b>Central da Casa</b><small>${on ? 'Seus assistentes estão online. Precisa de ajuda?' : 'Ative seus assistentes com o código do e-mail.'}</small></span>${I.chev}</a>`;
};
const vHoje = V.hoje;
V.hoje = r => { const h = vHoje(r), k = h.indexOf('<div class="short">'), e = k < 0 ? -1 : h.indexOf('</div>', k); return e < 0 ? h + promo() : h.slice(0, e + 6) + promo() + h.slice(e + 6); };
const vMais = V.mais;
V.mais = r => { const h = vMais(r), k = h.indexOf('<p class="sec-t">'); const row = `<p class="sec-t">Central da Casa</p><a class="frow" href="#/central"><i class="th" data-imgbox>${I.chat}${MP.pic('central/' + C.ag[0].img)}</i><span><b>Central da Casa</b><small>${C.ag.length} assistentes pros apertos do dia.</small></span>${I.chev}</a>`; return k < 0 ? h + row : h.slice(0, k) + row + h.slice(k); };

})(window.MP);
