/* Mãe Presente — Casa no Piloto Automático: a semana da casa montada sozinha.
   Liberado por código de ativação (o código vem no e-mail da compra). */
(function (MP) {
'use strict';
const { V, A, IN, U, I, esc, uid, dkey, addDays, D3, DIAS, save, render, go, modal, closeModal, toast } = MP;
const $ = s => document.querySelector(s);
const KEY = 'mp_piloto_v1';
const HASH = '09694923c847eff743c9ece9e499c6e48fed3cb2220d0fb756351aeabebd3e36'; // código atual: PILOTO4816
const CONFIG = { linkComprar: 'https://pay.wiapy.com/Cn9RCiJTKJO', preco: 'R$27,90' }; // linkComprar = checkout pra quem ainda não comprou (deixe vazio enquanto não tiver)

/* ---------- estado próprio do módulo ---------- */
function novoP() { return { lib: false, setup: false, corridos: [], pessoas: 4, feitos: {}, sos: {}, kid: {}, menuTroca: {} }; }
let P = (() => { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) return Object.assign(novoP(), r); } catch (e) {} return novoP(); })();
const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

/* ---------- conteúdo ---------- */
const COMODOS = {
  1: { n: 'Cozinha', e: '🍳', cor: '#FFE4D9', tx: '#B8452B', t: [['Tirar tudo da bancada e passar um pano', 5], ['Fogão e azulejo atrás dele', 5], ['Pia e ralo, com água quente', 5]] },
  2: { n: 'Banheiro', e: '🛁', cor: '#E3EEF8', tx: '#2C5C8A', t: [['Pia, torneira e espelho', 5], ['Vaso por dentro e por fora', 5], ['Box e chão perto do vaso', 5]] },
  3: { n: 'Quartos', e: '🛏️', cor: '#F3E3EE', tx: '#7A3357', t: [['Camas arrumadas e roupa no cesto', 5], ['Criado-mudo e cômoda sem bagunça', 5], ['Chão: varrer ou aspirar', 5]] },
  4: { n: 'Sala', e: '🛋️', cor: '#FBF1DD', tx: '#8A6215', t: [['O que não é da sala volta pro lugar', 5], ['Tirar o pó dos móveis e da TV', 5], ['Almofadas, manta e chão', 5]] },
  5: { n: 'Roupas', e: '👕', cor: '#E1EEE3', tx: '#2F6B45', t: [['Colocar uma máquina de roupa', 5], ['Estender ou pôr pra secar', 5], ['Dobrar e guardar vendo TV', 10]] },
  6: { n: 'Geladeira e mercado', e: '🛒', cor: '#FFF4CC', tx: '#7a5a12', t: [['Tirar da geladeira o que venceu', 5], ['Conferir a lista de compras', 5], ['Mercado com a lista pronta', 30]] },
  0: { n: 'Casa leve', e: '🌿', cor: '#E8F2EC', tx: '#3F6B4F', t: [['Preparo da semana: arroz e feijão', 20], ['Separar as roupas de segunda', 5]] }
};
const ROTINA = [['Louça do café', 5, 0], ['Bancada e fogão depois do almoço', 5, 1], ['Cozinha zerada antes de dormir', 5, 3]];
const SOS = [['Louça do dia', 10], ['Comida simples: ovo, arroz ou sopa', 15]];
const KIDS = [
  [2, 3, ['Guardar os brinquedos no cesto', 'Levar a roupa suja pro cesto', 'Guardar os sapatos', 'Ajudar a pôr os guardanapos']],
  [4, 5, ['Pôr os talheres na mesa', 'Arrumar a própria cama do jeito dele', 'Regar as plantas', 'Guardar os brinquedos antes do banho', 'Separar as meias limpas']],
  [6, 8, ['Pôr a mesa', 'Arrumar a cama', 'Separar a roupa do dia seguinte', 'Levar o prato até a pia', 'Guardar o material da escola']],
  [9, 12, ['Lavar a louça do lanche', 'Arrumar o quarto', 'Ajudar a dobrar a roupa', 'Levar o lixo pra fora', 'Preparar o próprio lanche']]
];
const CAT_ALMOCO = ['Frango', 'Carne', 'Porco', 'Massas'], CAT_JANTA = ['Sopas e caldos', 'Ovos', 'Lanches', 'Legumes'];

/* ---------- datas da semana (começa na segunda) ---------- */
const segunda = d => { const x = new Date(d || new Date()); x.setHours(12, 0, 0, 0); const w = x.getDay(); return addDays(x, w === 0 ? -6 : 1 - w); };
const semKey = () => dkey(segunda());
const ORDEM = [1, 2, 3, 4, 5, 6, 0];
const diaData = dow => addDays(segunda(), dow === 0 ? 6 : dow - 1);
const seed = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const blocos = () => MP.blocos();
const blocoCasa = () => MP.S.perfil.carga === 'trabalha_fora' ? [1, 1, 3] : [2, 2, 3];

/* tarefas de um dia */
function tarefas(dow) {
  const dk = dkey(diaData(dow));
  if (P.sos[dk]) return SOS.map((t, i) => ({ id: 'sos' + i, t: t[0], min: t[1], c: null, b: -1 }));
  const C = COMODOS[dow], corrido = P.corridos.includes(dow), bc = blocoCasa();
  const casa = (corrido ? C.t.slice(0, 1) : C.t).map((t, i) => ({ id: 'c' + i, t: t[0], min: t[1], c: dow, b: bc[i] }));
  const rot = ROTINA.filter((r, i) => !corrido || i !== 1).map((r, i) => ({ id: 'r' + i, t: r[0], min: r[1], c: null, b: r[2] }));
  return rot.concat(casa).sort((a, b) => a.b - b.b);
}
const fk = (dow, id) => dkey(diaData(dow)) + '/' + id;
const feito = (dow, id) => !!P.feitos[fk(dow, id)];
const progDia = dow => { const ts = tarefas(dow); return { f: ts.filter(t => feito(dow, t.id)).length, n: ts.length }; };
function progSemana() { let f = 0, n = 0; ORDEM.forEach(d => { const p = progDia(d); f += p.f; n += p.n; }); return { f, n, pct: n ? Math.round(f / n * 100) : 0 }; }

/* cardápio da semana (gerado sozinho, muda toda segunda) */
function cardapio() {
  const R = MP.RECEITAS, k = semKey(), s = seed(k);
  const al = R.map((r, i) => i).filter(i => CAT_ALMOCO.includes(R[i].cat)), ja = R.map((r, i) => i).filter(i => CAT_JANTA.includes(R[i].cat) && !/bolo|biscoito|vitamina|panqueca de banana|purê|salada/i.test(R[i].n));
  return ORDEM.map((dow, j) => {
    const tr = P.menuTroca[k + '/' + dow] || 0;
    return { dow, a: R[al[(s + j * 7 + tr * 3) % al.length]], j: R[ja[(s + j * 5 + tr * 2) % ja.length]] };
  });
}
/* tarefas dos filhos pela idade (giram a cada dia) */
function tarefasKid(f, dow) {
  const g = KIDS.find(g => f.idade >= g[0] && f.idade <= g[1]); if (!g) return [];
  const s = seed(semKey() + f.nome) + dow;
  return [0, 1, 2].map(i => g[2][(s + i) % g[2].length]).filter((t, i, a) => a.indexOf(t) === i);
}
const estrelas = f => Object.keys(P.kid).filter(k => k.indexOf(semKey() + '/' + f.id + '/') === 0 && P.kid[k]).length;

/* ---------- ativação por código ---------- */
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mae-presente:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
A['pl-comprar'] = () => { if (CONFIG.linkComprar) location.href = CONFIG.linkComprar; else toast('O link de compra entra aqui em breve.'); };
A['pl-ativar'] = async () => {
  const inp = $('#pl-cod'), er = $('#pl-er'), c = norm(inp && inp.value);
  if (!c) { er.textContent = 'Digite o código que chegou no seu e-mail.'; return; }
  let ok = false; try { ok = (await hash(c)) === HASH; } catch (e) { er.textContent = 'Seu navegador não conseguiu conferir o código. Tente pelo Chrome.'; return; }
  if (!ok) { er.textContent = 'Esse código não funcionou. Confira se digitou igual ao do e-mail.'; return; }
  P.lib = true; salvar(); toast('Casa no Piloto liberada! 🎉'); render();
};

/* ---------- telas ---------- */
const topo = (t, sub, back) => `<div class="nx-top"><a class="bk" href="#/${back || 'hoje'}" aria-label="Voltar">${I.back}</a><h1>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</h1></div>`;
const ring = (p, txt, sm, cor) => `<div class="nx-ring ${sm ? 'sm' : ''}" style="--p:${p}${cor ? ';--c:' + cor : ''}"><i>${txt}</i></div>`;
const fmtD = d => d.getDate() + ' ' + ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][d.getMonth()];

function vTrava() {
  return `<div class="nx">${topo('Casa no Piloto Automático', 'Extra do seu app', 'hoje')}
  <div class="in-buy pl"><span class="in-lockpill">🔒 Essa área está bloqueada</span><div class="in-em">🏠</div>
  <h2>Garanta agora e a sua casa se arruma sozinha, todo dia.</h2>
  <p>Você aperta 1 botão e o app monta a sua semana inteira. Você só vai marcando ✓.</p>
  <button class="nx-btn buy" data-a="pl-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button>
  <small class="in-safe">Pagamento único · liberado na hora · garantia de 30 dias</small></div>
  <div class="nx-card"><h3>O que você libera</h3><ul class="in-list"><li>📅 1 cômodo por dia, sem faxinão</li><li>⏰ Tarefas encaixadas nos horários das crianças</li><li>🍲 Cardápio da semana e lista de compras</li><li>🧒 Modo Família: cada filho com a sua tarefa</li><li>🆘 Dia desandou? Refaça em 1 toque</li></ul>
  <button class="nx-btn buy" data-a="pl-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button></div>
  <div class="nx-code in-code"><b>Já comprou? Coloque seu código aqui</b><input id="pl-cod" placeholder="Ex.: PILOTO0000" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" enterkeyhint="go"><span class="er" id="pl-er"></span><button class="nx-btn g" data-a="pl-ativar">Liberar com meu código</button><small>O código chegou no seu e-mail logo depois da compra.</small></div></div>`;
}

function vSetup() {
  const st = U.pl || (U.pl = { step: 0, dias: P.corridos.slice(), pessoas: P.pessoas });
  const filhos = MP.S.perfil.filhos.filter(f => f.idade >= 0);
  let h = '';
  if (st.step === 0) h = `<div class="nx-q"><span class="step">PERGUNTA 1 DE 3</span><h2>Quais dias da semana são mais corridos pra você?</h2><p class="sub">Nesses dias o app deixa menos tarefa da casa.</p>
    <div class="nx-pick">${ORDEM.map(d => `<button class="${st.dias.includes(d) ? 'on' : ''}" data-a="pl-dia" data-d="${d}">${DIAS[d]}</button>`).join('')}</div>
    <button class="nx-btn" data-a="pl-next">Continuar</button></div>`;
  if (st.step === 1) h = `<div class="nx-q"><span class="step">PERGUNTA 2 DE 3</span><h2>Quem vai ajudar na casa?</h2><p class="sub">Cada filho recebe tarefas pela idade, com estrelinhas.</p>
    ${filhos.length ? filhos.map(f => `<div class="nx-grp"><span class="ico" style="background:var(--p2)">🧒</span><span class="tx"><b>${esc(f.nome)}</b><small>${MP.idadeTxt(f.idade)}${f.idade < 2 ? ' · ainda pequeno, fica perto de você' : ''}</small></span></div>`).join('') : '<p class="nx-note">Você ainda não cadastrou filhos. Dá pra cadastrar em Mais › Meu perfil.</p>'}
    <button class="nx-btn" data-a="pl-next">Está certo, continuar</button><a class="nx-note" href="#/mais/perfil">Mudar no meu perfil</a></div>`;
  if (st.step === 2) h = `<div class="nx-q"><span class="step">PERGUNTA 3 DE 3</span><h2>Quantas pessoas comem em casa?</h2><p class="sub">Pra montar o cardápio e a lista de compras.</p>
    <div class="nx-pick">${[2, 3, 4, 5, 6].map(n => `<button class="${st.pessoas === n ? 'on' : ''}" data-a="pl-pes" data-n="${n}">${n}${n === 6 ? ' ou mais' : ''}</button>`).join('')}</div>
    <button class="nx-btn" data-a="pl-montar">▶ Montar minha semana</button></div>`;
  if (st.step === 3) h = `<div class="nx-load"><div class="sp"></div>${['Lendo os horários das crianças', 'Separando 1 cômodo por dia', 'Montando o cardápio dos 7 dias', 'Fazendo a lista de compras', 'Dividindo as tarefas dos filhos'].map(t => `<p>${t}…</p>`).join('')}</div>`;
  return `<div class="nx">${topo('Montar a minha semana', 'Leva 30 segundos', 'hoje')}${h}</div>`;
}
A['pl-dia'] = el => { const d = +el.dataset.d, a = U.pl.dias, i = a.indexOf(d); if (i < 0) a.push(d); else a.splice(i, 1); render(); };
A['pl-pes'] = el => { U.pl.pessoas = +el.dataset.n; render(); };
A['pl-next'] = () => { U.pl.step++; render(); window.scrollTo(0, 0); };
A['pl-montar'] = async () => {
  U.pl.step = 3; render();
  for (const p of document.querySelectorAll('.nx-load p')) { await new Promise(r => setTimeout(r, 420)); p.classList.add('ok'); p.textContent = '✓ ' + p.textContent.replace('…', ''); }
  await new Promise(r => setTimeout(r, 350));
  P.corridos = U.pl.dias; P.pessoas = U.pl.pessoas; P.setup = true; salvar(); U.pl = null; U.plDia = new Date().getDay(); render(); toast('Semana pronta! Agora é só ir marcando ✓');
};
A['pl-refazer'] = () => { U.pl = { step: 0, dias: P.corridos.slice(), pessoas: P.pessoas }; P.setup = false; salvar(); render(); };

function abas(cur) {
  const T = [['semana', '📅', 'Semana'], ['cardapio', '🍲', 'Cardápio'], ['compras', '🛒', 'Compras'], ['familia', '🧒', 'Família']];
  return `<div class="nx-seg">${T.map(t => `<a href="#/piloto/${t[0]}" class="${cur === t[0] ? 'on' : ''}"><i>${t[1]}</i>${t[2]}</a>`).join('')}</div>`;
}

function vSemana() {
  const hoje = new Date().getDay(), dow = U.plDia == null ? hoje : U.plDia, ps = progSemana(), C = COMODOS[dow];
  const ini = segunda(), fim = addDays(ini, 6), dk = dkey(diaData(dow)), sos = !!P.sos[dk];
  const fil = U.plFil || 'todas', ts = tarefas(dow), bs = blocos();
  const lista = ts.filter(t => fil === 'todas' || (fil === 'fazer' ? !feito(dow, t.id) : feito(dow, t.id)));
  const pd = progDia(dow), bh = bs.find(b => b.k === MP.S && 0);
  const card = t => { const ok = feito(dow, t.id), c = t.c != null ? COMODOS[t.c] : null, b = bs.find(x => x.k === t.b);
    return `<button class="nx-task ${ok ? 'ok' : ''}" data-a="pl-tk" data-d="${dow}" data-id="${t.id}"><span class="tt">${c ? `<span class="tg" style="background:${c.cor};color:${c.tx}">${c.e} ${c.n}</span>` : `<span class="tg" style="background:#F1ECEA;color:#766b66">${sos ? '🆘 Só o essencial' : '🔁 Todo dia'}</span>`}<b>${esc(t.t)}</b><small>${I.clock} ${t.min} min${b ? ' · ' + b.e + ' ' + b.n : ''}</small></span><span class="ck">${ok ? I.check : ''}</span></button>`; };
  const grupos = ORDEM.map(d => { const p = progDia(d), c = COMODOS[d], pc = p.n ? Math.round(p.f / p.n * 100) : 0;
    return `<button class="nx-grp" data-a="pl-vdia" data-d="${d}" style="width:100%;text-align:left"><span class="ico" style="background:${c.cor}">${c.e}</span><span class="tx"><b>${D3[d]} · ${c.n}</b><small>${p.f} de ${p.n} tarefas${P.corridos.includes(d) ? ' · dia corrido' : ''}</small></span>${ring(pc, pc + '%', true, pc === 100 ? '#16A34A' : '#F2785C')}</button>`; }).join('');
  return `<div class="nx">${topo('Casa no Piloto', 'Semana de ' + fmtD(ini) + ' a ' + fmtD(fim), 'hoje')}
  <div class="nx-hero"><div class="tx"><small>Sua semana</small><b>${ps.pct >= 100 ? 'Semana encaixada! Casa em ordem 💛' : ps.pct >= 50 ? 'Já passou da metade. Tá indo lindo!' : 'Um cômodo por dia, sem faxinão.'}</b><span class="pill">Hoje: ${COMODOS[hoje].e} ${COMODOS[hoje].n}</span></div>${ring(ps.pct, ps.pct + '%')}</div>
  ${abas('semana')}
  <div class="nx-days">${ORDEM.map(d => { const p = progDia(d), dd = diaData(d); return `<button class="${d === dow ? 'on' : ''} ${p.n && p.f === p.n ? 'ok' : ''} ${d === hoje ? 'hj' : ''}" data-a="pl-vdia" data-d="${d}"><small>${D3[d]}</small><b>${dd.getDate()}</b></button>`; }).join('')}</div>
  <div class="nx-sec"><b>${sos ? '🆘 Dia refeito' : C.e + ' ' + (dow === hoje ? 'Hoje' : DIAS[dow]) + ': ' + C.n}</b><span>${pd.f} de ${pd.n}</span></div>
  <div class="nx-fil">${[['todas', 'Todas'], ['fazer', 'A fazer'], ['feitas', 'Feitas']].map(f => `<button class="${fil === f[0] ? 'on' : ''}" data-a="pl-fil" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>
  ${lista.length ? lista.map(card).join('') : `<p class="nx-note">${fil === 'feitas' ? 'Nada marcado ainda. Bora pela primeira?' : 'Tudo feito por aqui! 🎉'}</p>`}
  <button class="nx-sos" data-a="pl-sos" data-d="${dow}">${sos ? '↩️ Voltar o dia normal' : '🆘 Meu dia desandou: refazer só com o essencial'}</button>
  <div class="nx-sec"><b>Cômodos da semana</b><span>${ps.f}/${ps.n}</span></div>${grupos}
  <button class="nx-btn w" data-a="pl-refazer">⚙️ Ajustar os dias corridos</button>
  <p class="nx-note">Toda segunda a semana nova chega pronta, sozinha.</p></div>`;
}
A['pl-vdia'] = el => { U.plDia = +el.dataset.d; U.plFil = 'todas'; if (MP.route()[1] && MP.route()[1] !== 'semana') go('piloto/semana'); else render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
A['pl-fil'] = el => { U.plFil = el.dataset.f; render(); };
A['pl-tk'] = el => {
  const k = fk(+el.dataset.d, el.dataset.id); if (P.feitos[k]) delete P.feitos[k]; else P.feitos[k] = 1; salvar(); render();
  const d = +el.dataset.d, p = progDia(d); if (P.feitos[k]) toast(p.f === p.n ? '🎉 Dia encaixado! Agora é com as crianças' : '✓ Feito!');
};
A['pl-sos'] = el => { const dk = dkey(diaData(+el.dataset.d)); if (P.sos[dk]) delete P.sos[dk]; else P.sos[dk] = 1; salvar(); render(); toast(P.sos[dk] ? 'Dia refeito: só o essencial. Sem culpa 💛' : 'Dia normal de volta'); };

function vCardapio() {
  const hoje = new Date().getDay(), M = cardapio();
  return `<div class="nx">${topo('Cardápio da semana', 'Montado sozinho pra ' + P.pessoas + ' pessoas', 'hoje')}${abas('cardapio')}
  <div class="nx-hero"><div class="tx"><small>Bônus</small><b>Almoço e jantar dos 7 dias, prontos.</b><span class="pill">🛒 ${M.length * 2} refeições</span></div>${ring(100, '7 dias')}</div>
  ${M.map(m => { const dd = diaData(m.dow); return `<div class="nx-menu ${m.dow === hoje ? 'hj' : ''}"><div class="d"><small>${D3[m.dow]}</small><b>${dd.getDate()}</b></div><div class="m"><span><em>ALMOÇO</em><a href="#/mais/receitas/${MP.RECEITAS.indexOf(m.a)}">${esc(m.a.n)}</a></span><span><em>JANTAR</em><a href="#/mais/receitas/${MP.RECEITAS.indexOf(m.j)}">${esc(m.j.n)}</a></span></div><button class="x" data-a="pl-troca" data-d="${m.dow}" aria-label="Trocar">🔄</button></div>`; }).join('')}
  <button class="nx-btn g" data-a="pl-lista">🛒 Mandar tudo pra lista de compras</button>
  <p class="nx-note">Toque no nome pra ver a receita. 🔄 troca o prato do dia.</p></div>`;
}
A['pl-troca'] = el => { const k = semKey() + '/' + el.dataset.d; P.menuTroca[k] = (P.menuTroca[k] || 0) + 1; salvar(); render(); };
A['pl-lista'] = () => {
  const S = MP.S; let n = 0;
  const base = {}; cardapio().forEach(m => [m.a, m.j].forEach(r => r.base.forEach(b => base[b] = (base[b] || 0) + 1)));
  const qt = (b, x) => { const p = P.pessoas; if (/frango|carne|porco|linguiça/.test(b)) return (Math.round(p * 0.15 * x * 10) / 10).toString().replace('.', ',') + ' kg'; if (b === 'ovos') { const dz = Math.min(3, Math.max(1, Math.ceil(p * x / 12))); return dz + (dz > 1 ? ' dúzias' : ' dúzia'); } if (/arroz|feijão|macarrão|farinha|fubá|aveia/.test(b)) return '1 pacote'; return ''; };
  Object.keys(base).forEach(b => { const t = b.charAt(0).toUpperCase() + b.slice(1) + (qt(b, base[b]) ? ' (' + qt(b, base[b]) + ')' : ''); if (!S.compras.some(c => !c.ok && c.t.split(' (')[0].toLowerCase() === b)) { S.compras.push({ id: uid(), t, cat: 'Cardápio da semana', ok: false }); n++; } });
  ['Alho', 'Cebola', 'Óleo', 'Sal'].forEach(t => { if (!S.compras.some(c => !c.ok && c.t.toLowerCase() === t.toLowerCase())) { S.compras.push({ id: uid(), t, cat: 'Básicos', ok: false }); n++; } });
  save(); toast(n ? n + ' itens na lista de compras' : 'A lista já tem tudo do cardápio'); go('piloto/compras');
};

function vCompras() {
  const S = MP.S, pend = S.compras.filter(c => !c.ok), ok = S.compras.filter(c => c.ok);
  const cats = pend.map(c => c.cat || 'Outros').filter((c, i, a) => a.indexOf(c) === i);
  const it = c => `<button class="nx-buy ${c.ok ? 'ok' : ''}" data-a="pl-buy" data-id="${c.id}"><span class="ck">${c.ok ? I.check : ''}</span><span>${esc(c.t)}</span></button>`;
  return `<div class="nx">${topo('Lista de compras', pend.length + ' itens pra comprar', 'hoje')}${abas('compras')}
  ${S.compras.length ? cats.map(c => `<div class="nx-sec"><b>${esc(c)}</b><span>${pend.filter(x => (x.cat || 'Outros') === c).length}</span></div>${pend.filter(x => (x.cat || 'Outros') === c).map(it).join('')}`).join('') + (ok.length ? `<div class="nx-sec"><b>✓ No carrinho</b><span>${ok.length}</span></div>${ok.map(it).join('')}<button class="nx-btn w" data-a="pl-limpa">Limpar o que já comprei</button>` : '')
    : `<div class="nx-card"><h3>Sua lista está vazia</h3><p>Vá no Cardápio e toque em “Mandar tudo pra lista de compras”.</p><a class="nx-btn" href="#/piloto/cardapio">Ver o cardápio</a></div>`}
  <a class="nx-btn w" href="#/mais/compras">✏️ Adicionar item à mão</a></div>`;
}
A['pl-buy'] = el => { const c = MP.S.compras.find(x => x.id === el.dataset.id); if (c) c.ok = !c.ok; save(); render(); };
A['pl-limpa'] = () => { MP.S.compras = MP.S.compras.filter(c => !c.ok); save(); render(); toast('Lista limpa'); };

function vFamilia() {
  const fs = MP.S.perfil.filhos.filter(f => f.idade >= 0), dow = new Date().getDay();
  const kidCard = f => { const ts = tarefasKid(f, dow);
    return `<div class="nx-kid"><div class="kh"><span class="av">${esc(f.nome.charAt(0).toUpperCase())}</span><b>${esc(f.nome)}<small style="display:block;font-size:12.5px;color:var(--mut);font-weight:600">${MP.idadeTxt(f.idade)}</small></b><span class="stars">⭐ ${estrelas(f)}</span></div>
    ${ts.length ? ts.map((t, i) => { const k = semKey() + '/' + f.id + '/' + dkey() + '/' + i, ok = !!P.kid[k]; return `<button class="nx-task ${ok ? 'ok' : ''}" data-a="pl-kid" data-k="${k}"><span class="tt"><b>${esc(t)}</b><small>${ok ? '⭐ ganhou uma estrela' : 'vale 1 estrela'}</small></span><span class="ck">${ok ? I.check : ''}</span></button>`; }).join('') : `<p class="nx-note">Ainda pequeno: o trabalho dele hoje é ficar pertinho de você. 💛</p>`}</div>`; };
  return `<div class="nx">${topo('Modo Família', 'Cada filho com a sua tarefa', 'hoje')}${abas('familia')}
  <div class="nx-hero"><div class="tx"><small>Bônus</small><b>Eles ajudam sem você pedir 10 vezes.</b><span class="pill">⭐ Estrelas da semana</span></div>${ring(100, '⭐')}</div>
  ${fs.length ? fs.map(kidCard).join('') : `<div class="nx-card"><h3>Cadastre seus filhos</h3><p>O Modo Família usa a idade de cada filho pra escolher as tarefas.</p><a class="nx-btn" href="#/mais/perfil">Ir pro meu perfil</a></div>`}
  <div class="nx-card"><h3>Como usar as estrelas</h3><p>Combine um prêmio simples pra quem juntar 10 estrelas na semana: escolher o filme de sábado, a sobremesa ou uma brincadeira com você. As estrelas zeram toda segunda.</p></div></div>`;
}
A['pl-kid'] = el => { const k = el.dataset.k; if (P.kid[k]) delete P.kid[k]; else P.kid[k] = 1; salvar(); render(); if (P.kid[k]) toast('⭐ +1 estrela!'); };

V.piloto = r => {
  if (!P.lib) return vTrava();
  if (!P.setup) return vSetup();
  const s = r[1] || 'semana';
  return `<div class="nx-bg"></div>` + (s === 'cardapio' ? vCardapio() : s === 'compras' ? vCompras() : s === 'familia' ? vFamilia() : vSemana());
};

/* ---------- atalho na tela Hoje e em Mais ---------- */
MP.pilotoEntrada = () => {
  const d = new Date().getDay(), C = COMODOS[d];
  let sub = 'Toque pra liberar com o seu código';
  if (P.lib && !P.setup) sub = 'Monte a sua semana em 30 segundos';
  if (P.lib && P.setup) { const p = progDia(d); sub = `Hoje: ${C.e} ${C.n} · ${p.f} de ${p.n} feitas`; }
  return `<a class="nx-entry" href="#/piloto"><span class="e">🏠</span><span class="tx"><b>Casa no Piloto</b><small>${sub}</small></span>${I.chev}</a>`;
};
})(window.MP);
