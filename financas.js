/* Mãe Presente — Finanças da Mãe: painel do mês, gastos em 2 toques, meta de guardar e 7 aulas.
   Liberado por código de ativação (o código vem no e-mail da compra). */
(function (MP) {
'use strict';
const { V, A, IN, U, I, esc, uid, dkey, save, render, go, modal, closeModal, toast } = MP;
const $ = s => document.querySelector(s);
const KEY = 'mp_financas_v1';
const HASH = '74d8390afa63119d2775cec90bcc422918d74e6f584116ffcaa152125f6eb217'; // código atual: GRANA7352
const CONFIG = { linkComprar: 'https://pay.wiapy.com/Iqj7unDDco7', preco: 'R$24,90' }; // linkComprar = checkout pra quem ainda não comprou (deixe vazio enquanto não tiver)

function novoF() { return { lib: false, setup: false, renda: [], meta: {}, metaPadrao: 0, mov: [], aulas: {}, contas: [], caixa: { v: 2, f: {} }, mesada: {} }; }
let F = (() => { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) return Object.assign(novoF(), r); } catch (e) {} return novoF(); })();
const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(F)); } catch (e) {} };

/* ---------- categorias ---------- */
const CATS = [
  ['casa', '🏠', 'Moradia', 1], ['mercado', '🛒', 'Mercado', 1], ['contas', '💡', 'Luz, água e gás', 1],
  ['lanche', '🍔', 'Lanche e delivery', 0], ['escola', '🎒', 'Escola', 1], ['saude', '💊', 'Farmácia e saúde', 1],
  ['transp', '🚌', 'Transporte', 1], ['filhos', '🧸', 'Filhos', 1], ['mimos', '🛍️', 'Compras e mimos', 0], ['outros', '📦', 'Outros', 0]
];
const cat = id => CATS.find(c => c[0] === id) || CATS[CATS.length - 1];

/* ---------- contas do mês ---------- */
const R$ = v => 'R$ ' + (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const ym = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const nomeMes = k => MESES[+k.slice(5) - 1];
const doMes = (k, t) => F.mov.filter(m => m.d.slice(0, 7) === k && (!t || m.t === t));
const soma = a => a.reduce((s, m) => s + m.v, 0);
const rendaFixa = () => soma(F.renda);
function mes(k) {
  k = k || ym();
  const entrou = rendaFixa() + soma(doMes(k, 'e')), saiu = soma(doMes(k, 'g')), guardado = soma(doMes(k, 's'));
  const meta = F.meta[k] != null ? F.meta[k] : F.metaPadrao;
  const porCat = {}; doMes(k, 'g').forEach(m => porCat[m.c] = (porCat[m.c] || 0) + m.v);
  return { k, entrou, saiu, guardado, economia: entrou - saiu, meta, bateu: meta > 0 && guardado >= meta, porCat };
}
function vazamento(m) {
  const nao = Object.keys(m.porCat).filter(c => !cat(c)[3]).sort((a, b) => m.porCat[b] - m.porCat[a]);
  return nao.length ? { c: cat(nao[0]), v: m.porCat[nao[0]] } : null;
}

/* ---------- 7 aulas ---------- */
const AULAS = [
  ['Pra onde vai o seu dinheiro', 'O mapa do seu mês em 10 minutos', ['Durante 7 dias, anote todo gasto aqui no app, até o cafezinho. Não precisa mudar nada ainda, só anotar.', 'No fim da semana, abra o Painel e veja as 3 categorias que mais levaram dinheiro.', 'Separe o que é obrigatório (aluguel, luz, escola) do que é escolha (lanche, mimos).', 'É no “escolha” que mora a sua sobra. Você não vai cortar tudo, só o excesso.'], 'Anote hoje 3 gastos que você fez desde que acordou.'],
  ['Os 5 vazamentos que comem o salário', 'Onde o dinheiro escapa sem você ver', ['Delivery e lanche: o maior vilão. Um lanche por semana a menos já paga uma conta de luz.', 'Assinaturas esquecidas: streaming, app, clube. Cancele o que não usou no último mês.', 'Mercado picado: ir várias vezes na semana faz você comprar o que não precisa.', 'Taxas do banco e juros do cartão: confira o extrato e peça isenção.', 'Compras por impulso: espere 24 horas antes de comprar qualquer coisa que não estava na lista.'], 'Abra o extrato do cartão e procure 1 assinatura pra cancelar hoje.'],
  ['Mercado mais barato, mesma comida', 'Lista, marca própria e dia certo', ['Vá com a lista pronta (o Piloto monta pra você) e de barriga cheia.', 'Troque 3 itens pela marca própria do mercado. A diferença é de até 30%.', 'Compare o preço por quilo, não o preço da embalagem.', 'Compre carne e frango em maior quantidade e congele em porções.', 'Uma compra grande por semana ou a cada 15 dias. Evite a “passadinha”.'], 'Escolha 3 itens que você vai trocar pela marca própria na próxima compra.'],
  ['Contas da casa mais leves', 'Luz, água e gás sem sofrimento', ['Banho de até 8 minutos. O chuveiro elétrico é o que mais pesa na conta de luz.', 'Junte roupa e só ligue a máquina quando estiver cheia.', 'Tire da tomada o que fica em modo de espera: TV, micro-ondas, carregador.', 'Panela tampada cozinha mais rápido e gasta menos gás.', 'Feche a torneira enquanto ensaboa a louça.'], 'Combine com a família a regra do banho de 8 minutos.'],
  ['Dívidas: por qual começar', 'Sair do vermelho sem desespero', ['Liste todas as dívidas: pra quem, quanto falta e quanto de juros por mês.', 'Comece pela de juros mais altos: cartão rotativo e cheque especial.', 'Ligue e peça desconto pra pagar à vista ou renegociar. Muitas vezes eles aceitam.', 'Nunca pague só o mínimo do cartão. O resto vira uma bola de neve.', 'Enquanto paga as dívidas, não faça parcela nova.'], 'Escreva no papel todas as dívidas e marque a de juros mais alto.'],
  ['Renda extra com o que você já sabe', 'Bolo, unha, costura, revenda', ['Faça uma lista do que você já sabe fazer bem: cozinhar, cuidar, costurar, organizar.', 'Comece vendendo pra quem já te conhece: família, vizinhas, grupo da escola.', 'Encomenda primeiro, produção depois. Assim você não perde dinheiro.', 'Anote aqui no app como entrada extra. Ver o dinheiro entrando motiva.', 'Separe uma parte de cada venda pra comprar o material da próxima.'], 'Mande hoje uma mensagem pra 5 pessoas oferecendo o que você sabe fazer.'],
  ['Caixinha da família', 'Guardar mesmo ganhando pouco', ['Guarde no dia em que o dinheiro entra, não no que sobra. O que sobra nunca sobra.', 'Comece pequeno: 5% do que entra já faz diferença em 6 meses.', 'Deixe esse dinheiro numa conta separada que rende, longe do cartão.', 'Defina pra que é a caixinha: emergência primeiro, depois um sonho da família.', 'Comemore cada meta batida. Aqui no app, o anel fica completo.'], 'Defina a sua meta do mês na aba Meta.']
];

/* ---------- ativação por código ---------- */
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mae-presente:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
A['fn-comprar'] = () => { if (CONFIG.linkComprar) location.href = CONFIG.linkComprar; else toast('O link de compra entra aqui em breve.'); };
A['fn-ativar'] = async () => {
  const inp = $('#fn-cod'), er = $('#fn-er'), c = norm(inp && inp.value);
  if (!c) { er.textContent = 'Digite o código que chegou no seu e-mail.'; return; }
  let ok = false; try { ok = (await hash(c)) === HASH; } catch (e) { er.textContent = 'Seu navegador não conseguiu conferir o código. Tente pelo Chrome.'; return; }
  if (!ok) { er.textContent = 'Esse código não funcionou. Confira se digitou igual ao do e-mail.'; return; }
  F.lib = true; salvar(); toast('Finanças da Mãe liberado! 🎉'); render();
};

/* ---------- telas ---------- */
const topo = (t, sub, back) => `<div class="nx-top"><a class="bk" href="#/${back || 'hoje'}" aria-label="Voltar">${I.back}</a><h1>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</h1></div>`;
const ring = (p, txt, sm, cor) => `<div class="nx-ring ${sm ? 'sm' : ''}" style="--p:${Math.min(100, p)}${cor ? ';--c:' + cor : ''}"><i>${txt}</i></div>`;
const num = v => { const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : Math.round(n * 100) / 100; };

function vTrava() {
  return `<div class="nx">${topo('Finanças da Mãe', 'Extra do seu app', 'hoje')}
  <div class="in-buy fin"><span class="in-lockpill">🔒 Essa área está bloqueada</span><div class="in-em">💰</div>
  <h2>Garanta agora e o dinheiro para de acabar antes do mês.</h2>
  <p>Anote o que entra e o que sai em 2 toques e veja na hora onde o dinheiro está vazando.</p>
  <button class="nx-btn buy" data-a="fn-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button>
  <small class="in-safe">Pagamento único · liberado na hora · garantia de 30 dias</small></div>
  <div class="nx-card"><h3>O que você libera</h3><ul class="in-list"><li>📊 Painel do mês: entrou, saiu e economizou</li><li>🎯 Meta de guardar: bateu ou não</li><li>🚨 Alerta de vazamento</li><li>🎓 7 aulas curtas pra organizar e economizar</li><li>🐷 Caixinha, calendário de contas e mesada dos filhos</li></ul>
  <button class="nx-btn buy" data-a="fn-comprar">QUERO DESBLOQUEAR POR ${CONFIG.preco}</button></div>
  <div class="nx-code in-code"><b>Já comprou? Coloque seu código aqui</b><input id="fn-cod" placeholder="Ex.: GRANA0000" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" enterkeyhint="go"><span class="er" id="fn-er"></span><button class="nx-btn g" data-a="fn-ativar">Liberar com meu código</button><small>O código chegou no seu e-mail logo depois da compra.</small></div></div>`;
}

function vSetup() {
  const st = U.fn || (U.fn = { step: 0, renda: F.renda.length ? F.renda.map(r => Object.assign({}, r)) : [{ n: 'Salário', v: '' }], meta: F.metaPadrao || '' });
  let h = '';
  if (st.step === 0) h = `<div class="nx-q"><span class="step">PASSO 1 DE 2</span><h2>Quanto entra na casa por mês?</h2><p class="sub">Salário, pensão, bolsa, um extra fixo. Pode ser um valor aproximado.</p>
    ${st.renda.map((r, i) => `<div class="nx-row2"><input class="nx-inp" data-i="fn-rn" data-k="${i}" value="${esc(r.n)}" placeholder="De onde vem"><input class="nx-inp" data-i="fn-rv" data-k="${i}" value="${esc(r.v)}" placeholder="R$ 0,00" inputmode="decimal"></div>`).join('')}
    <button class="nx-btn w sm" data-a="fn-radd">${I.plus} Mais uma entrada</button>
    <button class="nx-btn g" data-a="fn-next">Continuar</button></div>`;
  if (st.step === 1) { const tot = st.renda.reduce((s, r) => s + num(r.v), 0), sug = Math.max(20, Math.round(tot * 0.05 / 10) * 10);
    h = `<div class="nx-q"><span class="step">PASSO 2 DE 2</span><h2>Quanto você quer guardar por mês?</h2><p class="sub">Comece pequeno. Uma meta que dá pra bater vale mais que uma meta enorme.</p>
    <div class="nx-pick">${[sug, sug * 2, 50, 100].filter((v, i, a) => a.indexOf(v) === i).map(v => `<button class="${num(st.meta) === v ? 'on' : ''}" data-a="fn-msug" data-v="${v}">${R$(v)}</button>`).join('')}</div>
    <input class="nx-inp" data-i="fn-meta" value="${esc(st.meta)}" placeholder="Ou digite outro valor" inputmode="decimal">
    <p class="nx-note">Sugestão: 5% do que entra (${R$(sug)}).</p>
    <button class="nx-btn g" data-a="fn-fim">▶ Organizar o meu mês</button></div>`; }
  return `<div class="nx">${topo('Organizar o meu mês', 'Leva 1 minuto', 'hoje')}${h}</div>`;
}
IN['fn-rn'] = el => U.fn.renda[+el.dataset.k].n = el.value;
IN['fn-rv'] = el => U.fn.renda[+el.dataset.k].v = el.value;
IN['fn-meta'] = el => U.fn.meta = el.value;
A['fn-radd'] = () => { U.fn.renda.push({ n: '', v: '' }); render(); };
A['fn-msug'] = el => { U.fn.meta = el.dataset.v; render(); };
A['fn-next'] = () => { if (!U.fn.renda.some(r => num(r.v) > 0)) { toast('Coloque pelo menos um valor que entra'); return; } U.fn.step++; render(); window.scrollTo(0, 0); };
A['fn-fim'] = () => {
  F.renda = U.fn.renda.filter(r => num(r.v) > 0).map(r => ({ n: r.n.trim() || 'Entrada', v: num(r.v) }));
  F.metaPadrao = num(U.fn.meta); F.setup = true; salvar(); U.fn = null; render(); toast('Mês organizado! Agora é só ir anotando');
};
A['fn-ajustar'] = () => { U.fn = null; F.setup = false; salvar(); render(); };

function abas(cur) {
  const T = [['painel', '📊', 'Painel'], ['gastos', '🧾', 'Gastos'], ['meta', '🎯', 'Meta'], ['aulas', '📚', 'Aulas'], ['extras', '🎁', 'Extras']];
  return `<div class="nx-seg">${T.map(t => `<a href="#/financas/${t[0]}" class="${cur === t[0] ? 'on' : ''}"><i>${t[1]}</i>${t[2]}</a>`).join('')}</div>`;
}

function vPainel() {
  const m = mes(), vz = vazamento(m), mx = Math.max(1, ...Object.values(m.porCat)), pm = m.meta ? Math.round(m.guardado / m.meta * 100) : 0;
  const cats = Object.keys(m.porCat).sort((a, b) => m.porCat[b] - m.porCat[a]);
  return `<div class="nx">${topo('Finanças da Mãe', nomeMes(m.k) + ' · organizado ✓', 'hoje')}
  <div class="nx-hero fin"><div class="tx"><small>Economia do mês</small><b class="big">${R$(m.economia)}</b><p>Entrou ${R$(m.entrou)} · saiu ${R$(m.saiu)}</p></div>${ring(pm, pm + '%')}</div>
  ${abas('painel')}
  <div class="nx-tri"><div class="e">Entrou<b>${R$(m.entrou)}</b></div><div class="g">Saiu<b>${R$(m.saiu)}</b></div><div class="s">Guardado<b>${R$(m.guardado)}</b></div></div>
  <a class="nx-grp" href="#/financas/meta">${ring(pm, pm + '%', true, m.bateu ? '#C2452B' : '#F2785C')}<span class="tx"><b>Meta de ${nomeMes(m.k).toLowerCase()}: guardar ${R$(m.meta)}</b><small>${m.bateu ? '✓ Meta batida!' : m.meta ? 'Faltam ' + R$(m.meta - m.guardado) : 'Defina a sua meta'}</small></span>${I.chev}</a>
  <div class="nx-sec"><b>Pra onde foi o dinheiro</b><span>${cats.length} ${cats.length === 1 ? "categoria" : "categorias"}</span></div>
  <div class="nx-card">${cats.length ? cats.map(c => `<div class="nx-bar"><span>${cat(c)[1]} ${cat(c)[2]}</span><div><i style="width:${Math.round(m.porCat[c] / mx * 100)}%"></i></div><em>${R$(m.porCat[c])}</em></div>`).join('') : '<p class="nx-note">Nenhum gasto anotado ainda este mês. Toque em Gastos e anote o primeiro.</p>'}</div>
  ${vz && vz.v >= 20 ? `<div class="nx-alert">🚨<span><b>Vazamento:</b> ${esc(vz.c[2].toLowerCase())} já levou ${R$(vz.v)}. Cortando metade, sobram <b>+${R$(vz.v / 2)}</b> no mês.</span></div>` : `<div class="nx-alert ok">🧡<span>Nenhum vazamento grande por enquanto. Continue anotando.</span></div>`}
  <a class="nx-btn g" href="#/financas/gastos">${I.plus} Anotar um gasto</a>
  <button class="nx-btn w" data-a="fn-ajustar">⚙️ Ajustar o que entra e a meta</button></div>`;
}

function vGastos() {
  const m = mes(), lst = F.mov.filter(x => x.d.slice(0, 7) === m.k).sort((a, b) => b.d.localeCompare(a.d) || b.id.localeCompare(a.id));
  const mov = x => { const c = x.t === 'g' ? cat(x.c) : null, dd = x.d.slice(8, 10) + '/' + x.d.slice(5, 7);
    return `<div class="nx-mov ${x.t === 'e' ? 'in' : x.t === 's' ? 'sv' : ''}"><span class="ico">${c ? c[1] : x.t === 'e' ? '💰' : '🐷'}</span><span class="tx"><b>${esc(x.n || (c ? c[2] : x.t === 'e' ? 'Entrada extra' : 'Guardei'))}</b><small>${dd}${c && x.n ? ' · ' + c[2] : ''}</small></span><em>${x.t === 'g' ? '− ' : '+ '}${R$(x.v)}</em><button class="x" data-a="fn-del" data-id="${x.id}" aria-label="Apagar">${I.x}</button></div>`; };
  return `<div class="nx">${topo('Gastos', 'Anote em 2 toques', 'hoje')}
  <div class="nx-hero fin"><div class="tx"><small>Economia do mês</small><b class="big">${R$(m.economia)}</b><p>Toque na categoria e digite o valor.</p></div>${ring(100, '⚡')}</div>
  ${abas('gastos')}
  <div class="nx-cats">${CATS.map(c => `<button data-a="fn-add" data-c="${c[0]}"><i>${c[1]}</i>${c[2]}</button>`).join('')}<button data-a="fn-add" data-t="e"><i>💰</i>Entrada extra</button><button data-a="fn-add" data-t="s"><i>🐷</i>Guardei</button></div>
  <div class="nx-sec"><b>Lançamentos de ${nomeMes(m.k).toLowerCase()}</b><span>${lst.length}</span></div>
  ${lst.length ? lst.map(mov).join('') : '<p class="nx-note">Nada anotado ainda. Comece pelo gasto de hoje.</p>'}
  ${F.renda.map(r => `<div class="nx-mov in"><span class="ico">💼</span><span class="tx"><b>${esc(r.n)}</b><small>todo mês</small></span><em>+ ${R$(r.v)}</em></div>`).join('')}</div>`;
}
A['fn-add'] = el => {
  const t = el.dataset.t || 'g', c = el.dataset.c, C = c ? cat(c) : null;
  U.fnAdd = { t, c, v: '' };
  modal(`<h2 class="h2">${C ? C[1] + ' ' + C[2] : t === 'e' ? '💰 Entrada extra' : '🐷 Dinheiro guardado'}</h2>
  <input class="nx-val" id="fn-v" data-i="fn-v" placeholder="R$ 0,00" inputmode="decimal" autofocus>
  <div class="nx-keys">${(t === 'g' ? [10, 20, 30, 50] : [20, 50, 100, 200]).map(v => `<button data-a="fn-kv" data-v="${v}">${v}</button>`).join('')}</div>
  <input class="nx-inp" data-i="fn-n" placeholder="Descrição (opcional)" maxlength="40">
  <button class="nx-btn g" data-a="fn-ok">Salvar</button>`);
  setTimeout(() => { const i = $('#fn-v'); if (i) i.focus(); }, 80);
};
IN['fn-v'] = el => U.fnAdd.v = el.value;
IN['fn-n'] = el => U.fnAdd.n = el.value;
A['fn-kv'] = el => { U.fnAdd.v = el.dataset.v; const i = $('#fn-v'); if (i) i.value = el.dataset.v; };
A['fn-ok'] = () => {
  const a = U.fnAdd, v = num(a.v); if (!v) { toast('Digite o valor'); return; }
  F.mov.push({ id: Date.now().toString(36) + uid(), d: dkey(), t: a.t, c: a.c || null, v, n: (a.n || '').trim() });
  salvar(); closeModal(); render();
  const m = mes(); toast(a.t === 's' ? (m.bateu ? '🎉 Meta batida! Dinheiro guardado de verdade' : '🐷 Guardado! Faltam ' + R$(Math.max(0, m.meta - m.guardado))) : 'Anotado! Economia do mês: ' + R$(m.economia));
};
A['fn-del'] = el => { F.mov = F.mov.filter(x => x.id !== el.dataset.id); salvar(); render(); toast('Apagado'); };

function vMeta() {
  const m = mes(), pm = m.meta ? Math.round(m.guardado / m.meta * 100) : 0, hoje = new Date();
  const hist = [3, 2, 1, 0].map(i => { const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1), k = ym(d), x = mes(k); return { k, g: x.guardado, ok: x.bateu, meta: x.meta }; });
  const mx = Math.max(1, ...hist.map(h => Math.max(h.g, h.meta)));
  return `<div class="nx">${topo('Meta do mês', nomeMes(m.k), 'hoje')}${abas('meta')}
  <div class="nx-bm ${m.bateu ? 'sim' : 'nao'}">${m.bateu ? '✓ VOCÊ BATEU A META DE ' + nomeMes(m.k).toUpperCase() : m.meta ? '⏳ AINDA NÃO BATEU: FALTAM ' + R$(m.meta - m.guardado) : 'DEFINA A SUA META DO MÊS'}</div>
  <div class="nx-grp"><div class="nx-ring md" style="--p:${Math.min(100, pm)};--c:${m.bateu ? '#C2452B' : '#F2785C'}"><i>${pm}%</i></div><span class="tx"><b>Guardar ${R$(m.meta)} em ${nomeMes(m.k).toLowerCase()}</b><small>Guardado até agora: <b>${R$(m.guardado)}</b></small></span></div>
  <button class="nx-btn g" data-a="fn-add" data-t="s">🐷 Guardei dinheiro agora</button>
  <div class="nx-card"><h3>Mudar a meta deste mês</h3><div class="nx-row2"><input class="nx-inp" id="fn-nm" placeholder="${esc(R$(m.meta))}" inputmode="decimal"><button class="nx-btn sm" data-a="fn-setmeta">Salvar</button></div></div>
  <div class="nx-sec"><b>Últimos meses</b><span>laranja forte = bateu</span></div>
  <div class="nx-card"><div class="nx-hist">${hist.map(h => `<div><i class="${h.ok ? 'ok' : ''}" style="height:${Math.max(4, Math.round(h.g / mx * 80))}px"></i>${nomeMes(h.k).slice(0, 3)}<b style="font-size:11.5px">${R$(h.g)}</b></div>`).join('')}</div></div>
  <p class="nx-note">Dica: guarde no dia em que o dinheiro entra, não no que sobra.</p></div>`;
}
A['fn-setmeta'] = () => { const v = num(($('#fn-nm') || {}).value); if (!v) { toast('Digite o valor da meta'); return; } F.meta[ym()] = v; salvar(); render(); toast('Meta atualizada'); };

function vAulas(r) {
  if (r[2] != null && AULAS[+r[2]]) {
    const i = +r[2], a = AULAS[i];
    return `<div class="nx nx-lesson">${topo('Aula ' + (i + 1) + ' de 7', a[1], 'financas/aulas')}<h2>${esc(a[0])}</h2>
    ${a[2].map((s, j) => `<div class="stp"><i>${j + 1}</i><span>${esc(s)}</span></div>`).join('')}
    <div class="nx-alert ok">✅<span><b>Faça hoje:</b> ${esc(a[3])}</span></div>
    <button class="nx-btn g" data-a="fn-aula" data-i="${i}">${F.aulas[i] ? '✓ Aula concluída' : 'Marcar como concluída'}</button>
    ${i < 6 ? `<a class="nx-btn w" href="#/financas/aulas/${i + 1}">Próxima aula ${I.chev}</a>` : ''}</div>`;
  }
  const n = Object.keys(F.aulas).length;
  return `<div class="nx">${topo('Aulas', '7 módulos curtos e práticos', 'hoje')}${abas('aulas')}
  <div class="nx-hero fin"><div class="tx"><small>Seu progresso</small><b>${n === 7 ? 'Você terminou todas as aulas! 🎉' : n + ' de 7 aulas concluídas'}</b><span class="pill">📚 5 minutos cada</span></div>${ring(Math.round(n / 7 * 100), n + '/7')}</div>
  ${AULAS.map((a, i) => `<a class="nx-mod ${F.aulas[i] ? 'ok' : ''}" href="#/financas/aulas/${i}"><span class="n">${F.aulas[i] ? '✓' : i + 1}</span><span class="tx"><b>${esc(a[0])}</b><small>${esc(a[1])}</small></span>${I.chev}</a>`).join('')}</div>`;
}
A['fn-aula'] = el => { const i = el.dataset.i; if (F.aulas[i]) delete F.aulas[i]; else F.aulas[i] = 1; salvar(); render(); if (F.aulas[i]) toast('Aula concluída! 🧡'); };

function vExtras(r) {
  const s = r[2];
  if (s === 'caixinha') return vCaixinha();
  if (s === 'contas') return vContas();
  if (s === 'mesada') return vMesada();
  const cx = Object.keys(F.caixa.f).length, prox = proximasContas()[0];
  return `<div class="nx">${topo('Extras', 'Seus 3 bônus', 'hoje')}${abas('extras')}
  <a class="nx-grp" href="#/financas/extras/caixinha"><span class="ico" style="background:#FFF4CC">🐷</span><span class="tx"><b>Desafio da Caixinha 30 dias</b><small>${cx} de 30 dias · ${R$(caixaTotal())} guardados</small></span>${ring(Math.round(cx / 30 * 100), cx + '/30', true, '#F2785C')}</a>
  <a class="nx-grp" href="#/financas/extras/contas"><span class="ico" style="background:#E3EEF8">📅</span><span class="tx"><b>Calendário de contas</b><small>${prox ? 'Próxima: ' + esc(prox.n) + ' · dia ' + prox.dia : 'Cadastre as contas da casa'}</small></span>${I.chev}</a>
  <a class="nx-grp" href="#/financas/extras/mesada"><span class="ico" style="background:#F3E3EE">🧒</span><span class="tx"><b>Mesada inteligente dos filhos</b><small>Quanto dar pela idade e os 3 potes</small></span>${I.chev}</a></div>`;
}
const caixaTotal = () => Object.keys(F.caixa.f).reduce((s, d) => s + F.caixa.v * (F.caixa.prog ? +d : 1), 0);
function vCaixinha() {
  const c = F.caixa, n = Object.keys(c.f).length, val = d => c.prog ? c.v * d : c.v;
  return `<div class="nx">${topo('Desafio da Caixinha', '30 dias guardando um pouquinho', 'financas/extras')}
  <div class="nx-hero fin"><div class="tx"><small>Guardado na caixinha</small><b class="big">${R$(caixaTotal())}</b><p>${n} de 30 dias · no fim: ${R$([...Array(30)].reduce((s, _, i) => s + val(i + 1), 0))}</p></div>${ring(Math.round(n / 30 * 100), n + '/30')}</div>
  <div class="nx-card"><h3>Quanto por dia?</h3><div class="nx-pick">${[1, 2, 5, 10].map(v => `<button class="${c.v === v && !c.prog ? 'on' : ''}" data-a="fn-cxv" data-v="${v}">${R$(v)}</button>`).join('')}<button class="${c.prog ? 'on' : ''}" data-a="fn-cxp">Crescente (R$1, R$2, R$3…)</button></div></div>
  <div class="nx-grid30">${[...Array(30)].map((_, i) => { const d = i + 1, ok = c.f[d]; return `<button class="${ok ? 'ok' : ''}" data-a="fn-cxd" data-d="${d}"><small>dia</small><b>${d}</b><small>${R$(val(d))}</small></button>`; }).join('')}</div>
  <p class="nx-note">Guardou o valor do dia? Toque no quadradinho. Pode ser numa caixinha de verdade ou numa conta separada.</p></div>`;
}
A['fn-cxv'] = el => { F.caixa.v = +el.dataset.v; F.caixa.prog = false; salvar(); render(); };
A['fn-cxp'] = () => { F.caixa.v = 1; F.caixa.prog = true; salvar(); render(); };
A['fn-cxd'] = el => { const d = el.dataset.d; if (F.caixa.f[d]) delete F.caixa.f[d]; else F.caixa.f[d] = 1; salvar(); render(); const n = Object.keys(F.caixa.f).length; if (F.caixa.f[d]) toast(n === 30 ? '🎉 Desafio completo! Você conseguiu' : '🐷 Mais um dia guardado'); };

function proximasContas() {
  const hoje = new Date().getDate(), k = ym();
  return F.contas.filter(c => !(c.pagas || {})[k]).map(c => Object.assign({}, c, { falta: c.dia >= hoje ? c.dia - hoje : c.dia + 30 - hoje })).sort((a, b) => a.falta - b.falta);
}
function vContas() {
  const k = ym(), hoje = new Date().getDate(), ls = F.contas.slice().sort((a, b) => a.dia - b.dia);
  return `<div class="nx">${topo('Calendário de contas', 'Nunca mais pagar juros por esquecer', 'financas/extras')}
  ${ls.length ? ls.map(c => { const pg = (c.pagas || {})[k], falta = c.dia - hoje; return `<div class="nx-mov ${pg ? 'in' : ''}"><span class="ico">${pg ? '✅' : falta >= 0 && falta <= 3 ? '⏰' : falta < 0 ? '⚠️' : '📅'}</span><span class="tx"><b>${esc(c.n)}</b><small>Vence dia ${c.dia}${pg ? ' · paga ✓' : falta === 0 ? ' · vence HOJE' : falta > 0 && falta <= 3 ? ' · faltam ' + falta + ' dias' : falta < 0 ? ' · atrasada' : ''}</small></span><em>${R$(c.v)}</em><button class="nx-btn sm ${pg ? 'w' : 'g'}" data-a="fn-cpg" data-id="${c.id}">${pg ? 'Desfazer' : 'Paguei'}</button></div>`; }).join('')
    : '<div class="nx-card"><h3>Cadastre as contas da casa</h3><p>Luz, água, internet, escola, cartão. O app mostra o que vence primeiro.</p></div>'}
  <div class="nx-card"><h3>Nova conta</h3><input class="nx-inp" id="fn-cn" placeholder="Nome (ex.: Conta de luz)" maxlength="30"><div class="nx-row2"><input class="nx-inp" id="fn-cd" placeholder="Dia que vence" inputmode="numeric" maxlength="2"><input class="nx-inp" id="fn-cv" placeholder="Valor R$" inputmode="decimal"></div><button class="nx-btn" data-a="fn-cadd">${I.plus} Adicionar conta</button></div>
  ${ls.length ? `<button class="nx-btn w" data-a="fn-cclr">Apagar todas as contas</button>` : ''}</div>`;
}
A['fn-cadd'] = () => { const n = ($('#fn-cn').value || '').trim(), d = parseInt($('#fn-cd').value, 10), v = num($('#fn-cv').value); if (!n || !(d >= 1 && d <= 31)) { toast('Escreva o nome e o dia (1 a 31)'); return; } F.contas.push({ id: uid(), n, dia: d, v, pagas: {} }); salvar(); render(); toast('Conta adicionada'); };
A['fn-cpg'] = el => { const c = F.contas.find(x => x.id === el.dataset.id), k = ym(); c.pagas = c.pagas || {}; if (c.pagas[k]) delete c.pagas[k]; else c.pagas[k] = 1; salvar(); render(); };
A['fn-cclr'] = () => modal(`<h2 class="h2">Apagar todas as contas?</h2><p class="sub">Isso não tem como desfazer.</p><button class="nx-btn" data-a="fn-cclr-ok">Sim, apagar</button><button class="btn ghost" data-a="fechar" data-f="1">Cancelar</button>`);
A['fn-cclr-ok'] = () => { F.contas = []; salvar(); closeModal(); render(); };

const mesadaSug = i => i < 4 ? 0 : i <= 6 ? 5 : i <= 9 ? 10 : 15;
function vMesada() {
  const fs = MP.S.perfil.filhos.filter(f => f.idade >= 0);
  return `<div class="nx">${topo('Mesada inteligente', 'Ensinar a guardar, sem briga', 'financas/extras')}
  <div class="nx-card"><h3>A regra dos 3 potes</h3><p>Toda mesada se divide em 3: <b>gastar</b> (metade), <b>guardar</b> (um pouco menos da metade) e <b>ajudar alguém</b> (um pouquinho). A criança decide o que faz com o pote de gastar. Os outros dois não se mexem.</p></div>
  ${fs.length ? fs.map(f => { const sug = mesadaSug(f.idade), m = F.mesada[f.id] || { v: sug, g: 0 }, v = m.v || 0;
    return `<div class="nx-kid"><div class="kh"><span class="av">${esc(f.nome.charAt(0).toUpperCase())}</span><b>${esc(f.nome)}<small style="display:block;font-size:12.5px;color:var(--mut);font-weight:600">${MP.idadeTxt(f.idade)}</small></b><span class="stars">${R$(v)}/sem</span></div>
    ${f.idade < 4 ? '<p class="nx-note">Antes dos 4 anos, troque dinheiro por estrelinhas no Modo Família.</p>' : `<div class="nx-pote"><div style="background:#FFF4EF">🍭 Gastar<b>${R$(v * 0.5)}</b></div><div style="background:#FDE3D9">🐷 Guardar<b>${R$(v * 0.4)}</b></div><div style="background:#F3E3EE">💛 Ajudar<b>${R$(v * 0.1)}</b></div></div>
    <div class="nx-grp" style="box-shadow:none;padding:4px 0"><span class="tx"><b>Pote de guardar</b><small>Somando todas as semanas</small></span><b style="color:#C2452B">${R$(m.g || 0)}</b></div>
    <div class="nx-row2"><button class="nx-btn sm g" data-a="fn-msem" data-id="${f.id}">+1 semana de mesada</button><button class="nx-btn sm w" data-a="fn-mval" data-id="${f.id}">Mudar valor</button></div>`}
    <p class="nx-note">Sugestão pra ${MP.idadeTxt(f.idade)}: ${sug ? R$(sug) + ' por semana' : 'ainda sem dinheiro'}.</p></div>`; }).join('')
    : '<div class="nx-card"><h3>Cadastre seus filhos</h3><p>A mesada usa a idade de cada filho.</p><a class="nx-btn" href="#/mais/perfil">Ir pro meu perfil</a></div>'}</div>`;
}
A['fn-msem'] = el => { const id = el.dataset.id, f = MP.S.perfil.filhos.find(x => x.id === id), m = F.mesada[id] || (F.mesada[id] = { v: mesadaSug(f.idade), g: 0 }); m.g = Math.round(((m.g || 0) + m.v * 0.4) * 100) / 100; salvar(); render(); toast('🐷 Pote de guardar: ' + R$(m.g)); };
A['fn-mval'] = el => { U.fnM = el.dataset.id; modal(`<h2 class="h2">Mesada por semana</h2><input class="nx-val" id="fn-mv" placeholder="R$ 0,00" inputmode="decimal"><button class="nx-btn g" data-a="fn-mval-ok">Salvar</button>`); };
A['fn-mval-ok'] = () => { const id = U.fnM, f = MP.S.perfil.filhos.find(x => x.id === id), m = F.mesada[id] || (F.mesada[id] = { v: mesadaSug(f.idade), g: 0 }); m.v = num($('#fn-mv').value); salvar(); closeModal(); render(); };

V.financas = r => {
  if (!F.lib) return vTrava();
  if (!F.setup) return vSetup();
  const s = r[1] || 'painel';
  return `<div class="nx-bg"></div>` + (s === 'gastos' ? vGastos() : s === 'meta' ? vMeta() : s === 'aulas' ? vAulas(r) : s === 'extras' ? vExtras(r) : vPainel());
};

MP.financasEntrada = () => {
  let sub = 'Toque pra liberar com o seu código';
  if (F.lib && !F.setup) sub = 'Organize o seu mês em 1 minuto';
  if (F.lib && F.setup) { const m = mes(); sub = 'Economia do mês: ' + R$(m.economia) + (m.bateu ? ' · meta batida ✓' : ''); }
  return `<a class="nx-entry fin" href="#/financas"><span class="e">💰</span><span class="tx"><b>Finanças da Mãe</b><small>${sub}</small></span>${I.chev}</a>`;
};
})(window.MP);
