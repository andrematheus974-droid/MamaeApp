/* Mãe Presente — atalhos dos extras (Casa no Piloto e Finanças) nas telas Hoje e Mais */
(function (MP) {
'use strict';
const { V } = MP;
const bloco = () => `<div class="nx-extras">${MP.indepEntrada ? MP.indepEntrada() : ''}${MP.pilotoEntrada()}${MP.financasEntrada()}</div>`;
const missao = () => MP.indepMissao ? MP.indepMissao() : '';
const vHoje = V.hoje;
V.hoje = r => { const h = vHoje(r), k = h.indexOf('<div class="short">'); if (MP.indepPopup) MP.indepPopup(); return k < 0 ? h + missao() + bloco() : h.slice(0, k) + missao() + bloco() + h.slice(k); };
const vMais = V.mais;
V.mais = r => { const h = vMais(r), k = h.indexOf('<p class="sec-t">'); const s = `<p class="sec-t">Extras do seu app</p>${bloco()}`; return k < 0 ? h + s : h.slice(0, k) + s + h.slice(k); };
})(window.MP);
