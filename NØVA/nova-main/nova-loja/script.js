/* ==========================================================================
   script.js — LÓGICA DA LOJA NØVA
   --------------------------------------------------------------------------
   Este arquivo faz o site funcionar. Ele usa os dados de products.js.
   O site é uma "página única": cada endereço (#/catalogo, #/carrinho...)
   desenha uma tela diferente dentro de <main id="app">.

   Índice:
     1. Utilitários
     2. Armazenamento (localStorage) e estado
     3. Funções de produto
     4. Mensagens, contadores e renderização
     5. Carrinho
     6. Favoritos
     7. Componentes (cartões, seletores, preços)
     8. Telas: Início
     9. Telas: Catálogo e filtros
    10. Telas: Produto
    11. Telas: Carrinho
    12. Telas: Favoritos
    13. Telas: Checkout e confirmação
    14. Telas: Contato
    15. Validação e máscaras de formulário
    16. Janela rápida (modal)
    17. Menu, rodapé e rotas
    18. Eventos globais
    19. Inicialização
   ========================================================================== */
"use strict";


/* ==========================================================================
   1. UTILITÁRIOS
   ========================================================================== */
const app = document.getElementById("app");

const $  = (seletor, contexto = document) => contexto.querySelector(seletor);
const $$ = (seletor, contexto = document) => Array.from(contexto.querySelectorAll(seletor));

const formatadorMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const moeda = (valor) => formatadorMoeda.format(valor);
const arredondar = (valor) => Math.round(valor * 100) / 100;

// Evita que textos digitados virem código HTML (segurança)
function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

// Remove acentos e deixa minúsculo (para a pesquisa funcionar com "calca" e "calça")
function normalizar(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// Ícones usados dentro dos textos gerados pelo JavaScript
const ICONE = {
  coracao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
  imagem:  '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="9" width="36" height="30" rx="4"/><circle cx="17" cy="20" r="3.5"/><path d="M6 34l11-9 8 7 6-5 11 9"/></svg>',
  sacola:  '<svg class="ico-grande" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  coracaoGrande: '<svg class="ico-grande" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
  lupa:    '<svg class="ico-grande" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  check:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  fechar:  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  caminhao:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  troca:   '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
  cartao:  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></svg>',
  escudo:  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  pin:     '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  relogio: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  email:   '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  telefone:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  insta:   '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".6"/></svg>'
};

// Espaço reservado para imagens (aparece quando você ainda não colocou a foto)
function placeholderHTML(texto = "Sua imagem aqui") {
  return `<div class="ph" role="img" aria-label="${esc(texto)}">${ICONE.imagem}<span>${esc(texto)}</span></div>`;
}

// Se uma imagem não carregar (caminho errado), troca pelo espaço reservado
document.addEventListener("error", (e) => {
  const el = e.target;
  if (el && el.tagName === "IMG" && el.hasAttribute("data-fallback")) {
    const caixa = document.createElement("div");
    caixa.innerHTML = placeholderHTML(el.dataset.fallback || "Imagem");
    el.replaceWith(caixa.firstElementChild);
  }
}, true);


/* ==========================================================================
   2. ARMAZENAMENTO (localStorage) E ESTADO
   ========================================================================== */
const CHAVES = {
  carrinho:  "nova_carrinho",
  favoritos: "nova_favoritos",
  pedido:    "nova_ultimo_pedido"
};

function lerStorage(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : padrao;
  } catch (erro) {
    return padrao;
  }
}

function salvarStorage(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (erro) { /* navegador bloqueou: ignora */ }
}

// Carrinho: lista de { id, tamanho, cor, qtd }
let carrinho = sanitizarCarrinho(lerStorage(CHAVES.carrinho, []));
// Favoritos: lista de ids de produtos
let favoritos = lerStorage(CHAVES.favoritos, []).filter((id) => getProduto(id));

// Garante que itens antigos do carrinho ainda são válidos (caso você edite products.js)
function sanitizarCarrinho(lista) {
  if (!Array.isArray(lista)) return [];
  return lista
    .filter((i) => {
      const p = getProduto(i.id);
      return p && p.estoque > 0 && p.tamanhos.includes(i.tamanho) && p.cores.some((c) => c.nome === i.cor);
    })
    .map((i) => ({ ...i, qtd: Math.max(1, Math.min(Number(i.qtd) || 1, getProduto(i.id).estoque)) }));
}

// Filtros do catálogo
function filtrosPadrao() {
  return { busca: "", categoria: "", tamanhos: [], cores: [], min: "", max: "", promo: false, novo: false, ordem: "popularidade" };
}
let filtros = filtrosPadrao();

let rotaAtual = "";


/* ==========================================================================
   3. FUNÇÕES DE PRODUTO
   ========================================================================== */
function getProduto(id) {
  return PRODUTOS.find((p) => p.id === Number(id));
}

// Preço que o cliente realmente paga
function precoFinal(p) {
  return (p.precoPromocional && p.precoPromocional < p.precoOriginal) ? p.precoPromocional : p.precoOriginal;
}
function emPromocao(p) { return precoFinal(p) < p.precoOriginal; }
function percDesconto(p) { return emPromocao(p) ? Math.round((1 - precoFinal(p) / p.precoOriginal) * 100) : 0; }

function ordenar(lista, ordem) {
  const l = [...lista];
  switch (ordem) {
    case "menor":     l.sort((a, b) => precoFinal(a) - precoFinal(b)); break;
    case "maior":     l.sort((a, b) => precoFinal(b) - precoFinal(a)); break;
    case "recentes":  l.sort((a, b) => new Date(b.lancamento) - new Date(a.lancamento)); break;
    case "desconto":  l.sort((a, b) => percDesconto(b) - percDesconto(a)); break;
    default:          l.sort((a, b) => b.popularidade - a.popularidade); // popularidade
  }
  return l;
}

function coresUnicas() {
  const mapa = new Map();
  PRODUTOS.forEach((p) => p.cores.forEach((c) => { if (!mapa.has(c.nome)) mapa.set(c.nome, c); }));
  return Array.from(mapa.values());
}

function estoqueHTML(p) {
  if (p.estoque <= 0) return '<span class="estoque estoque--zero">Esgotado</span>';
  if (p.estoque <= 5) {
    return `<span class="estoque estoque--baixo">${p.estoque === 1 ? "Última unidade" : `Últimas ${p.estoque} unidades`}</span>`;
  }
  return `<span class="estoque estoque--ok">Em estoque (${p.estoque} unidades)</span>`;
}


/* ==========================================================================
   4. MENSAGENS, CONTADORES E RENDERIZAÇÃO
   ========================================================================== */

// Mensagem rápida no canto da tela. tipo: "ok" ou "erro"
function toast(mensagem, tipo = "ok", acao = null) {
  const el = document.createElement("div");
  el.className = `toast toast--${tipo}`;
  el.setAttribute("role", tipo === "erro" ? "alert" : "status");
  el.innerHTML = `<span class="toast__ico">${tipo === "ok" ? "✓" : "!"}</span><span>${esc(mensagem)}</span>` +
    (acao ? `<a href="${esc(acao.link)}">${esc(acao.texto)}</a>` : "");
  $("#toasts").appendChild(el);
  requestAnimationFrame(() => el.classList.add("visivel"));
  setTimeout(() => {
    el.classList.remove("visivel");
    setTimeout(() => el.remove(), 350);
  }, 3500);
}

function atualizarContadores() {
  const totalItens = carrinho.reduce((soma, i) => soma + i.qtd, 0);
  const cc = $("#cont-carrinho");
  const cf = $("#cont-fav");
  cc.textContent = totalItens;
  cc.hidden = totalItens === 0;
  cf.textContent = favoritos.length;
  cf.hidden = favoritos.length === 0;
}

// Desenha uma tela dentro de <main>
function render(html, titulo) {
  app.innerHTML = `<div class="view">${html}</div>`;
  document.title = titulo ? `${titulo} | ${CONFIG_LOJA.nome}` : `${CONFIG_LOJA.nome} | Moda feminina`;
}

function irPara(hash) {
  if (location.hash === hash) rotear(); else location.hash = hash;
}


/* ==========================================================================
   5. CARRINHO
   ========================================================================== */
function salvarCarrinho() {
  salvarStorage(CHAVES.carrinho, carrinho);
  atualizarContadores();
}

// Quantas unidades (de todas as variações) de um produto já estão no carrinho
function qtdNoCarrinho(idProduto) {
  return carrinho.filter((i) => i.id === Number(idProduto)).reduce((s, i) => s + i.qtd, 0);
}

function adicionarAoCarrinho(id, tamanho, cor, qtd = 1) {
  const p = getProduto(id);
  if (!p || p.estoque <= 0) { toast("Este produto está esgotado.", "erro"); return false; }

  const livre = p.estoque - qtdNoCarrinho(p.id);
  if (livre <= 0) { toast(`Você já adicionou todo o estoque de "${p.nome}".`, "erro"); return false; }

  const quantidade = Math.max(1, Math.min(qtd, livre));
  const existente = carrinho.find((i) => i.id === p.id && i.tamanho === tamanho && i.cor === cor);
  if (existente) existente.qtd += quantidade;
  else carrinho.push({ id: p.id, tamanho, cor, qtd: quantidade });

  salvarCarrinho();
  const aviso = quantidade < qtd
    ? `Adicionamos ${quantidade} un. (limite do estoque).`
    : `${p.nome} foi adicionado ao carrinho!`;
  toast(aviso, "ok", { link: "#/carrinho", texto: "Ver carrinho" });
  return true;
}

function alterarQtdCarrinho(indice, delta) {
  const item = carrinho[indice];
  if (!item) return;
  const p = getProduto(item.id);
  if (delta > 0 && qtdNoCarrinho(p.id) >= p.estoque) {
    toast("Quantidade máxima em estoque atingida.", "erro");
    return;
  }
  if (item.qtd + delta < 1) return; // para remover use o botão "Remover"
  item.qtd += delta;
  salvarCarrinho();
  viewCarrinho();
}

function removerDoCarrinho(indice) {
  const item = carrinho[indice];
  if (!item) return;
  const p = getProduto(item.id);
  carrinho.splice(indice, 1);
  salvarCarrinho();
  toast(`${p.nome} removido do carrinho.`);
  viewCarrinho();
}

// Troca tamanho ou cor de um item já no carrinho (junta com outro igual, se existir)
function alterarVariacao(indice, campo, valor) {
  const item = carrinho[indice];
  if (!item) return;
  item[campo] = valor;
  const duplicado = carrinho.findIndex((o, i) => i !== indice && o.id === item.id && o.tamanho === item.tamanho && o.cor === item.cor);
  if (duplicado >= 0) {
    carrinho[duplicado].qtd += item.qtd;
    carrinho.splice(indice, 1);
  }
  salvarCarrinho();
  viewCarrinho();
}

function esvaziarCarrinho() {
  carrinho = [];
  salvarCarrinho();
}

// Subtotal, descontos, frete e total
function calcularTotais() {
  let bruto = 0, final = 0, itens = 0;
  carrinho.forEach((i) => {
    const p = getProduto(i.id);
    bruto += p.precoOriginal * i.qtd;
    final += precoFinal(p) * i.qtd;
    itens += i.qtd;
  });
  bruto = arredondar(bruto);
  final = arredondar(final);
  const frete = itens === 0 ? 0 : (final >= CONFIG_LOJA.freteGratisAcima ? 0 : CONFIG_LOJA.valorFrete);
  return { itens, bruto, desconto: arredondar(bruto - final), subtotal: final, frete, total: arredondar(final + frete) };
}

function totaisHTML(t) {
  return `
    <dl>
      <div><dt>Subtotal (${t.itens} ${t.itens === 1 ? "item" : "itens"})</dt><dd>${moeda(t.bruto)}</dd></div>
      <div class="desc"><dt>Descontos</dt><dd>− ${moeda(t.desconto)}</dd></div>
      <div><dt>Frete</dt><dd>${t.frete === 0 ? "Grátis" : moeda(t.frete)}</dd></div>
      <div class="total"><dt>Total</dt><dd>${moeda(t.total)}</dd></div>
    </dl>
    <p class="parcelas-info">ou ${CONFIG_LOJA.parcelasMax}x de ${moeda(t.total / CONFIG_LOJA.parcelasMax)} sem juros</p>`;
}

function freteBarraHTML(t) {
  const meta = CONFIG_LOJA.freteGratisAcima;
  if (t.subtotal >= meta) return '<div class="frete-barra frete-ok">🎉 Você ganhou frete grátis!</div>';
  const falta = meta - t.subtotal;
  const pct = Math.min(100, Math.round((t.subtotal / meta) * 100));
  return `<div class="frete-barra">Faltam <strong>${moeda(falta)}</strong> para frete grátis
    <div class="frete-barra__trilho"><div class="frete-barra__preench" style="width:${pct}%"></div></div></div>`;
}


/* ==========================================================================
   6. FAVORITOS
   ========================================================================== */
function alternarFavorito(id) {
  const p = getProduto(id);
  if (!p) return;
  if (favoritos.includes(p.id)) {
    favoritos = favoritos.filter((f) => f !== p.id);
    toast(`${p.nome} saiu dos favoritos.`);
  } else {
    favoritos.push(p.id);
    toast(`${p.nome} foi adicionado aos favoritos!`, "ok", { link: "#/favoritos", texto: "Ver favoritos" });
  }
  salvarStorage(CHAVES.favoritos, favoritos);
  atualizarContadores();
  atualizarBotoesFavorito();
  if (rotaAtual === "favoritos") viewFavoritos();
}

// Deixa todos os corações da tela com o estado correto
function atualizarBotoesFavorito() {
  $$("[data-fav-id]").forEach((btn) => {
    const ativo = favoritos.includes(Number(btn.dataset.favId));
    btn.classList.toggle("ativo", ativo);
    btn.setAttribute("aria-pressed", String(ativo));
    const rotulo = $(".fav-label", btn);
    if (rotulo) rotulo.textContent = ativo ? "Nos favoritos" : "Favoritar";
    else btn.setAttribute("aria-label", ativo ? "Remover dos favoritos" : "Adicionar aos favoritos");
  });
}


/* ==========================================================================
   7. COMPONENTES (cartões, seletores, preços)
   ========================================================================== */
function imagemHTML(p, indice = 0) {
  const src = p.imagens && p.imagens[indice];
  if (!src) return placeholderHTML("Imagem do produto");
  return `<img src="${esc(src)}" alt="${esc(p.nome)}" loading="lazy" data-fallback="Imagem do produto">`;
}

function badgesHTML(p) {
  let html = "";
  if (p.estoque <= 0) html += '<span class="badge badge--esgotado">Esgotado</span>';
  if (p.novo) html += '<span class="badge badge--novo">Novo</span>';
  if (emPromocao(p)) html += `<span class="badge badge--promo">-${percDesconto(p)}%</span>`;
  return html;
}

function precoHTML(p) {
  if (emPromocao(p)) {
    return `<span class="preco__de">${moeda(p.precoOriginal)}</span>
            <span class="preco__por">${moeda(precoFinal(p))}</span>
            <span class="preco__perc">-${percDesconto(p)}%</span>`;
  }
  return `<span class="preco__por">${moeda(p.precoOriginal)}</span>`;
}

function cardProduto(p) {
  const fav = favoritos.includes(p.id);
  const esgotado = p.estoque <= 0;
  const bolinhas = p.cores.map((c) => `<span class="swatch" style="background:${esc(c.hex)}" title="${esc(c.nome)}"></span>`).join("");
  return `
    <article class="card">
      <div class="card__media">
        <a class="card__img" href="#/produto/${p.id}" aria-label="Ver ${esc(p.nome)}">${imagemHTML(p)}</a>
        <div class="badges">${badgesHTML(p)}</div>
        <button type="button" class="fav-btn ${fav ? "ativo" : ""}" data-action="fav" data-fav-id="${p.id}"
                aria-pressed="${fav}" aria-label="${fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${ICONE.coracao}</button>
      </div>
      <div class="card__body">
        <span class="card__cat">${esc(p.categoria)}</span>
        <h3 class="card__nome"><a href="#/produto/${p.id}">${esc(p.nome)}</a></h3>
        <div class="preco">${precoHTML(p)}</div>
        <div class="swatches" aria-label="Cores disponíveis">${bolinhas}</div>
        <button type="button" class="btn btn--primario btn--bloco" data-action="rapido" data-id="${p.id}" ${esgotado ? "disabled" : ""}>
          ${esgotado ? "Esgotado" : "Adicionar ao carrinho"}
        </button>
      </div>
    </article>`;
}

function gradeProdutos(lista, classe = "") {
  return `<div class="grade ${classe}">${lista.map(cardProduto).join("")}</div>`;
}

// Seletores de tamanho e cor (usados na página do produto e na janela rápida).
// "pre" é um prefixo para os ids não se repetirem.
function seletoresHTML(p, pre) {
  const tamanhos = TAMANHOS.map((t) => {
    const ok = p.tamanhos.includes(t);
    return `<label class="chip ${ok ? "" : "chip--off"}"><input type="radio" name="${pre}tamanho" value="${t}" ${ok ? "" : "disabled"}><span>${t}</span></label>`;
  }).join("");

  const cores = p.cores.map((c, i) => `
    <label class="cor-op" title="${esc(c.nome)}">
      <input type="radio" name="${pre}cor" value="${esc(c.nome)}" ${i === 0 ? "checked" : ""}>
      <span class="cor-op__bola" style="background:${esc(c.hex)}"></span>
      <span class="sr-only">${esc(c.nome)}</span>
    </label>`).join("");

  return `
    <div class="opcao">
      <div class="opcao__rotulo"><strong>Tamanho</strong><span class="erro-inline" id="${pre}erro-tamanho" role="alert"></span></div>
      <div class="chips" role="radiogroup" aria-label="Tamanho">${tamanhos}</div>
    </div>
    <div class="opcao">
      <div class="opcao__rotulo"><strong>Cor:</strong><span id="${pre}cor-nome">${esc(p.cores[0].nome)}</span></div>
      <div class="cores" role="radiogroup" aria-label="Cor">${cores}</div>
    </div>`;
}

function seletorQtdHTML(pre, max) {
  return `
    <div class="qtd">
      <button type="button" data-action="qtd-seletor" data-alvo="${pre}qtd" data-delta="-1" aria-label="Diminuir quantidade">−</button>
      <input type="number" id="${pre}qtd" value="1" min="1" max="${max}" data-max="${max}" readonly aria-label="Quantidade">
      <button type="button" data-action="qtd-seletor" data-alvo="${pre}qtd" data-delta="1" aria-label="Aumentar quantidade">+</button>
    </div>`;
}

function lerSelecao(pre) {
  const t = $(`input[name="${pre}tamanho"]:checked`);
  const c = $(`input[name="${pre}cor"]:checked`);
  const q = document.getElementById(`${pre}qtd`);
  return { tamanho: t ? t.value : null, cor: c ? c.value : null, qtd: q ? parseInt(q.value, 10) || 1 : 1 };
}

// Valida a escolha (tamanho obrigatório) e adiciona ao carrinho
function adicionarDaSelecao(id, pre) {
  const s = lerSelecao(pre);
  const erro = document.getElementById(`${pre}erro-tamanho`);
  if (!s.tamanho) {
    if (erro) erro.textContent = "Selecione um tamanho.";
    toast("Selecione um tamanho para continuar.", "erro");
    return false;
  }
  if (erro) erro.textContent = "";
  return adicionarAoCarrinho(id, s.tamanho, s.cor, s.qtd);
}

function secaoProdutos(titulo, subtitulo, lista, linkVerTodos, alt = false) {
  if (!lista.length) return "";
  return `
    <section class="${alt ? "secao secao--alt" : "secao"}">
      <div class="container">
        <div class="secao__cab">
          <div><h2>${esc(titulo)}</h2><p>${esc(subtitulo)}</p></div>
          <a class="ver-todos" href="${esc(linkVerTodos)}">Ver todos</a>
        </div>
        ${gradeProdutos(lista, "grade--4")}
      </div>
    </section>`;
}

function telaVazia(icone, titulo, texto, botoes) {
  return `<section class="container vazio-pagina">${icone}<h2>${esc(titulo)}</h2><p class="muted">${esc(texto)}</p><div class="acoes-fim">${botoes}</div></section>`;
}


/* ==========================================================================
   8. TELA: INÍCIO
   ========================================================================== */
function viewHome() {
  const b = CONFIG_LOJA.banner;
  const destaques   = ordenar(PRODUTOS.filter((p) => p.destaque), "popularidade").slice(0, 4);
  const lancamentos = ordenar(PRODUTOS.filter((p) => p.novo), "recentes").slice(0, 4);
  const ofertas     = ordenar(PRODUTOS.filter(emPromocao), "desconto").slice(0, 4);

  const arteBanner = b.imagem
    ? `<img src="${esc(b.imagem)}" alt="" data-fallback="Imagem do banner">`
    : placeholderHTML("Imagem do banner");

  const categorias = CATEGORIAS.map((c) => {
    const n = PRODUTOS.filter((p) => p.categoria === c.nome).length;
    const img = c.imagem ? `<img src="${esc(c.imagem)}" alt="" loading="lazy" data-fallback="${esc(c.nome)}">` : placeholderHTML(c.nome);
    return `
      <a class="cat-tile" href="#/catalogo?cat=${encodeURIComponent(c.nome)}">
        <div class="cat-tile__img">${img}</div>
        <span class="cat-tile__nome">${esc(c.nome)}</span>
        <span class="cat-tile__qtd">${n} ${n === 1 ? "peça" : "peças"}</span>
      </a>`;
  }).join("");

  render(`
    <section class="hero">
      <div class="container hero__inner">
        <div class="hero__texto">
          <span class="etiqueta">${esc(b.etiqueta)}</span>
          <h1>${esc(b.titulo)}</h1>
          <p>${esc(b.subtitulo)}</p>
          <div class="hero__botoes">
            <a class="btn btn--primario btn--grande" href="${esc(b.link)}">${esc(b.textoBotao)}</a>
            <a class="btn btn--contorno btn--grande" href="#/catalogo">Ver catálogo</a>
          </div>
        </div>
        <div class="hero__arte" aria-hidden="${b.imagem ? "false" : "true"}">${arteBanner}</div>
      </div>
    </section>

    <section class="beneficios" aria-label="Vantagens da loja">
      <div class="container beneficios__grade">
        <div class="beneficio">${ICONE.caminhao}<div><strong>Frete grátis</strong><span>acima de ${moeda(CONFIG_LOJA.freteGratisAcima)}</span></div></div>
        <div class="beneficio">${ICONE.cartao}<div><strong>${CONFIG_LOJA.parcelasMax}x sem juros</strong><span>no cartão de crédito</span></div></div>
        <div class="beneficio">${ICONE.troca}<div><strong>Troca fácil</strong><span>em até 30 dias</span></div></div>
        <div class="beneficio">${ICONE.escudo}<div><strong>Compra segura</strong><span>seus dados protegidos</span></div></div>
      </div>
    </section>

    <section class="secao">
      <div class="container">
        <div class="secao__cab"><div><h2>Compre por categoria</h2><p>Encontre rapidamente o que você procura.</p></div></div>
        <div class="categorias-grade">${categorias}</div>
      </div>
    </section>

    ${secaoProdutos("Em destaque", "As peças mais amadas da NØVA.", destaques, "#/catalogo")}
    ${secaoProdutos("Lançamentos", "Acabou de chegar na loja.", lancamentos, "#/catalogo?novo=1", true)}
    ${secaoProdutos("Ofertas", "Preços especiais por tempo limitado.", ofertas, "#/catalogo?promo=1")}

    <div class="container">
      <section class="newsletter">
        <h2>Receba novidades e ofertas</h2>
        <p>Cadastre seu e-mail e fique por dentro dos lançamentos da NØVA.</p>
        <form id="form-newsletter" novalidate>
          <div class="campo">
            <label class="sr-only" for="newsEmail">Seu e-mail</label>
            <input type="email" id="newsEmail" name="newsEmail" placeholder="seuemail@exemplo.com" autocomplete="email" aria-describedby="erro-newsEmail">
            <small class="erro" id="erro-newsEmail" role="alert"></small>
          </div>
          <button type="submit" class="btn btn--primario">Quero receber</button>
        </form>
      </section>
    </div>
  `);
}


/* ==========================================================================
   9. TELA: CATÁLOGO E FILTROS
   ========================================================================== */
function aplicarParametrosNosFiltros(params) {
  filtros = filtrosPadrao();
  const cat = params.get("cat");
  if (cat && CATEGORIAS.some((c) => c.nome === cat)) filtros.categoria = cat;
  if (params.get("q")) filtros.busca = params.get("q");
  if (params.get("promo") === "1") filtros.promo = true;
  if (params.get("novo") === "1") filtros.novo = true;
  if (["popularidade", "recentes", "menor", "maior"].includes(params.get("ordem"))) filtros.ordem = params.get("ordem");
}

function viewCatalogo(partes, params) {
  aplicarParametrosNosFiltros(params);
  desenharCatalogo();
}

function desenharCatalogo() {
  const f = filtros;
  let titulo = "Catálogo completo";
  if (f.categoria) titulo = f.categoria;
  else if (f.promo && !f.novo) titulo = "Ofertas";
  else if (f.novo && !f.promo) titulo = "Novidades";

  const categoriasHTML = [{ nome: "" }, ...CATEGORIAS].map((c) => {
    const n = c.nome ? PRODUTOS.filter((p) => p.categoria === c.nome).length : PRODUTOS.length;
    return `<label class="radio"><input type="radio" name="categoria" value="${esc(c.nome)}" ${f.categoria === c.nome ? "checked" : ""}>
      <span>${c.nome ? esc(c.nome) : "Todas"}</span><small>${n}</small></label>`;
  }).join("");

  const tamanhosHTML = TAMANHOS.map((t) => `
    <label class="chip"><input type="checkbox" data-filtro="tamanho" value="${t}" ${f.tamanhos.includes(t) ? "checked" : ""}><span>${t}</span></label>`).join("");

  const coresHTML = coresUnicas().map((c) => `
    <label class="cor-filtro"><input type="checkbox" data-filtro="cor" value="${esc(c.nome)}" ${f.cores.includes(c.nome) ? "checked" : ""}>
      <span class="cor-op__bola" style="background:${esc(c.hex)}"></span><span>${esc(c.nome)}</span></label>`).join("");

  const opcoesOrdem = [
    ["popularidade", "Mais populares"], ["recentes", "Mais recentes"], ["menor", "Menor preço"], ["maior", "Maior preço"]
  ].map(([valor, rotulo]) => `<option value="${valor}" ${f.ordem === valor ? "selected" : ""}>${rotulo}</option>`).join("");

  render(`
    <section class="page-topo">
      <div class="container">
        <nav class="migalhas" aria-label="Você está em"><a href="#/">Início</a><span>/</span><span>Catálogo</span></nav>
        <h1>${esc(titulo)}</h1>
        <p class="muted">Use os filtros para encontrar a peça ideal.</p>
      </div>
    </section>

    <div class="container catalogo" id="catalogo">
      <div class="filtros-fundo" data-action="fechar-filtros"></div>

      <aside class="filtros" id="filtros" aria-label="Filtros de produtos">
        <div class="filtros__topo">
          <h2>Filtros</h2>
          <button type="button" class="icone-btn filtros__fechar" data-action="fechar-filtros" aria-label="Fechar filtros">${ICONE.fechar}</button>
        </div>
        <fieldset class="filtro-grupo"><legend>Categoria</legend>${categoriasHTML}</fieldset>
        <fieldset class="filtro-grupo"><legend>Tamanho</legend><div class="chips">${tamanhosHTML}</div></fieldset>
        <fieldset class="filtro-grupo"><legend>Cor</legend>${coresHTML}</fieldset>
        <fieldset class="filtro-grupo"><legend>Faixa de preço</legend>
          <div class="faixa-preco">
            <div><label for="preco-min">De (R$)</label><input type="number" id="preco-min" min="0" step="10" inputmode="numeric" placeholder="0" value="${esc(f.min)}"></div>
            <div><label for="preco-max">Até (R$)</label><input type="number" id="preco-max" min="0" step="10" inputmode="numeric" placeholder="500" value="${esc(f.max)}"></div>
          </div>
        </fieldset>
        <fieldset class="filtro-grupo"><legend>Destaques</legend>
          <label class="check"><input type="checkbox" id="f-promo" ${f.promo ? "checked" : ""}><span>Somente em promoção</span></label>
          <label class="check"><input type="checkbox" id="f-novo" ${f.novo ? "checked" : ""}><span>Somente novidades</span></label>
        </fieldset>
        <button type="button" class="btn btn--contorno btn--bloco" data-action="limpar-filtros">Limpar filtros</button>
      </aside>

      <section class="catalogo__lista">
        <div class="toolbar">
          <button type="button" class="btn btn--contorno btn--sm btn-filtros" data-action="abrir-filtros">☰ Filtros</button>
          <div class="busca-catalogo">
            <label class="sr-only" for="busca-catalogo">Pesquisar por nome</label>
            <input type="search" id="busca-catalogo" class="js-filtro" placeholder="Pesquisar por nome do produto..." value="${esc(f.busca)}" autocomplete="off">
          </div>
          <div class="ordem">
            <label for="ordem-catalogo">Ordenar por</label>
            <select id="ordem-catalogo" class="js-filtro">${opcoesOrdem}</select>
          </div>
        </div>
        <p class="contagem" id="contagem" aria-live="polite"></p>
        <div class="grade" id="grade-produtos"></div>
        <div class="acoes-fim">
          <button type="button" class="btn btn--contorno" data-action="voltar">← Voltar</button>
          <a class="btn btn--primario" href="#/carrinho">Ir para o carrinho</a>
        </div>
      </section>
    </div>
  `, titulo);

  atualizarGrade();
}

// Lê o que está marcado na tela e guarda em "filtros"
function lerFiltrosDoDOM() {
  filtros.busca = $("#busca-catalogo").value;
  filtros.ordem = $("#ordem-catalogo").value;
  const cat = $('input[name="categoria"]:checked');
  filtros.categoria = cat ? cat.value : "";
  filtros.tamanhos = $$('input[data-filtro="tamanho"]:checked').map((i) => i.value);
  filtros.cores = $$('input[data-filtro="cor"]:checked').map((i) => i.value);
  filtros.min = $("#preco-min").value;
  filtros.max = $("#preco-max").value;
  filtros.promo = $("#f-promo").checked;
  filtros.novo = $("#f-novo").checked;
}

// Aplica TODOS os filtros ao mesmo tempo
function filtrarProdutos() {
  const termos = normalizar(filtros.busca).split(/\s+/).filter(Boolean);
  let min = parseFloat(filtros.min);
  let max = parseFloat(filtros.max);
  if (!isNaN(min) && !isNaN(max) && min > max) [min, max] = [max, min];

  const lista = PRODUTOS.filter((p) => {
    const texto = normalizar(`${p.nome} ${p.categoria}`);
    if (termos.length && !termos.every((t) => texto.includes(t))) return false;
    if (filtros.categoria && p.categoria !== filtros.categoria) return false;
    if (filtros.tamanhos.length && !filtros.tamanhos.some((t) => p.tamanhos.includes(t))) return false;
    if (filtros.cores.length && !filtros.cores.some((c) => p.cores.some((pc) => pc.nome === c))) return false;
    const preco = precoFinal(p);
    if (!isNaN(min) && preco < min) return false;
    if (!isNaN(max) && preco > max) return false;
    if (filtros.promo && !emPromocao(p)) return false;
    if (filtros.novo && !p.novo) return false;
    return true;
  });
  return ordenar(lista, filtros.ordem);
}

function atualizarGrade() {
  const grade = $("#grade-produtos");
  if (!grade) return;
  const lista = filtrarProdutos();
  $("#contagem").textContent = `${lista.length} ${lista.length === 1 ? "produto encontrado" : "produtos encontrados"}`;
  grade.innerHTML = lista.length
    ? lista.map(cardProduto).join("")
    : `<div class="vazio">${ICONE.lupa}<h3>Nenhum produto encontrado</h3>
       <p class="muted">Tente remover alguns filtros ou pesquisar por outro nome.</p>
       <button type="button" class="btn btn--primario" data-action="limpar-filtros">Limpar filtros</button></div>`;
}


/* ==========================================================================
   10. TELA: PRODUTO
   ========================================================================== */
function viewProduto(partes) {
  const p = getProduto(partes[0]);
  if (!p) { viewNaoEncontrada(); return; }

  const esgotado = p.estoque <= 0;
  const fav = favoritos.includes(p.id);
  const relacionados = PRODUTOS.filter((x) => x.categoria === p.categoria && x.id !== p.id).slice(0, 4);
  const qtdThumbs = Math.max(p.imagens.length, 4);
  const thumbs = Array.from({ length: qtdThumbs }, (_, i) => `
    <button type="button" class="thumb ${i === 0 ? "ativo" : ""}" data-action="trocar-img" data-id="${p.id}" data-i="${i}" aria-label="Ver imagem ${i + 1}">${imagemHTML(p, i)}</button>`).join("");

  render(`
    <section class="page-topo">
      <div class="container">
        <nav class="migalhas" aria-label="Você está em">
          <a href="#/">Início</a><span>/</span>
          <a href="#/catalogo?cat=${encodeURIComponent(p.categoria)}">${esc(p.categoria)}</a><span>/</span>
          <span>${esc(p.nome)}</span>
        </nav>
      </div>
    </section>

    <div class="container pagina">
      <div class="produto">
        <div class="galeria">
          <div class="galeria__principal" id="pp-principal">${imagemHTML(p, 0)}<div class="badges">${badgesHTML(p)}</div></div>
          <div class="galeria__thumbs">${thumbs}</div>
        </div>

        <div class="produto__info">
          <span class="card__cat">${esc(p.categoria)}</span>
          <h1>${esc(p.nome)}</h1>
          <div class="preco">${precoHTML(p)}</div>
          <p class="parcelamento">ou ${CONFIG_LOJA.parcelasMax}x de ${moeda(precoFinal(p) / CONFIG_LOJA.parcelasMax)} sem juros</p>
          ${estoqueHTML(p)}
          <p class="produto__desc">${esc(p.descricao)}</p>

          ${seletoresHTML(p, "pp-")}

          <div class="opcao">
            <div class="opcao__rotulo"><strong>Quantidade</strong></div>
            ${seletorQtdHTML("pp-", Math.max(p.estoque, 1))}
          </div>

          <div class="pp-acoes">
            <button type="button" class="btn btn--primario btn--grande" data-action="pp-adicionar" data-id="${p.id}" ${esgotado ? "disabled" : ""}>
              ${esgotado ? "Esgotado" : "Adicionar ao carrinho"}
            </button>
            <button type="button" class="btn btn--contorno btn--grande" data-action="pp-comprar" data-id="${p.id}" ${esgotado ? "disabled" : ""}>Comprar agora</button>
            <button type="button" class="btn btn--contorno btn--grande btn-fav ${fav ? "ativo" : ""}" data-action="fav" data-fav-id="${p.id}" aria-pressed="${fav}">
              ${ICONE.coracao}<span class="fav-label">${fav ? "Nos favoritos" : "Favoritar"}</span>
            </button>
          </div>

          <ul class="info-lista">
            <li><span>Referência</span><span>NV-${String(p.id).padStart(4, "0")}</span></li>
            <li><span>Tamanhos disponíveis</span><span>${p.tamanhos.join(", ")}</span></li>
            <li><span>Cores disponíveis</span><span>${p.cores.map((c) => esc(c.nome)).join(", ")}</span></li>
            <li><span>Entrega</span><span>Frete grátis acima de ${moeda(CONFIG_LOJA.freteGratisAcima)}</span></li>
            <li><span>Trocas</span><span>Até 30 dias após o recebimento</span></li>
          </ul>

          <div class="acoes-fim">
            <button type="button" class="btn btn--contorno" data-action="voltar">← Voltar</button>
            <a class="btn btn--contorno" href="#/catalogo">Continuar comprando</a>
          </div>
        </div>
      </div>

      ${relacionados.length ? `
        <section class="secao" style="padding-top:2rem">
          <div class="secao__cab"><div><h2>Você também pode gostar</h2></div></div>
          ${gradeProdutos(relacionados, "grade--4")}
        </section>` : ""}
    </div>
  `, p.nome);
}

function viewNaoEncontrada() {
  render(telaVazia(ICONE.lupa, "Página não encontrada", "O endereço que você tentou acessar não existe ou o produto foi removido.",
    '<a class="btn btn--primario" href="#/">Ir para o início</a><a class="btn btn--contorno" href="#/catalogo">Ver catálogo</a>'), "Não encontrada");
}


/* ==========================================================================
   11. TELA: CARRINHO
   ========================================================================== */
function viewCarrinho() {
  if (!carrinho.length) {
    render(`
      <section class="page-topo"><div class="container"><h1>Meu carrinho</h1></div></section>
      ${telaVazia(ICONE.sacola, "Seu carrinho está vazio", "Que tal explorar nossas peças e encontrar algo que você ame?",
        '<a class="btn btn--primario" href="#/catalogo">Continuar comprando</a>')}`, "Carrinho");
    return;
  }

  const t = calcularTotais();
  const linhas = carrinho.map((item, i) => {
    const p = getProduto(item.id);
    const unitario = precoFinal(p);
    const noLimite = qtdNoCarrinho(p.id) >= p.estoque;
    const opcoesTam = p.tamanhos.map((tam) => `<option value="${tam}" ${tam === item.tamanho ? "selected" : ""}>${tam}</option>`).join("");
    const opcoesCor = p.cores.map((c) => `<option value="${esc(c.nome)}" ${c.nome === item.cor ? "selected" : ""}>${esc(c.nome)}</option>`).join("");
    return `
      <article class="cart-item">
        <a class="cart-item__img" href="#/produto/${p.id}">${imagemHTML(p)}</a>
        <div class="cart-item__info">
          <a class="cart-item__nome" href="#/produto/${p.id}">${esc(p.nome)}</a>
          <span class="muted">${esc(p.categoria)}</span>
          <div class="cart-item__selects">
            <label>Tamanho<select data-var="tamanho" data-index="${i}" aria-label="Tamanho de ${esc(p.nome)}">${opcoesTam}</select></label>
            <label>Cor<select data-var="cor" data-index="${i}" aria-label="Cor de ${esc(p.nome)}">${opcoesCor}</select></label>
          </div>
          <div class="preco">${precoHTML(p)}</div>
        </div>
        <div class="cart-item__acoes">
          <div class="qtd">
            <button type="button" data-action="cart-qtd" data-index="${i}" data-delta="-1" aria-label="Diminuir quantidade" ${item.qtd <= 1 ? "disabled" : ""}>−</button>
            <input type="number" value="${item.qtd}" readonly aria-label="Quantidade">
            <button type="button" data-action="cart-qtd" data-index="${i}" data-delta="1" aria-label="Aumentar quantidade" ${noLimite ? "disabled" : ""}>+</button>
          </div>
          <strong class="cart-item__total">${moeda(unitario * item.qtd)}</strong>
          <button type="button" class="link-btn" data-action="cart-remover" data-index="${i}">Remover</button>
        </div>
      </article>`;
  }).join("");

  render(`
    <section class="page-topo">
      <div class="container">
        <nav class="migalhas"><a href="#/">Início</a><span>/</span><span>Carrinho</span></nav>
        <h1>Meu carrinho</h1>
      </div>
    </section>
    <div class="container pagina">
      <div class="carrinho">
        <div>
          ${linhas}
          <div class="acoes-fim">
            <a class="btn btn--contorno" href="#/catalogo">← Continuar comprando</a>
            <button type="button" class="btn btn--contorno" data-action="cart-limpar">Esvaziar carrinho</button>
          </div>
        </div>
        <aside class="resumo" aria-label="Resumo do pedido">
          <h2>Resumo do pedido</h2>
          ${totaisHTML(t)}
          ${freteBarraHTML(t)}
          <a class="btn btn--primario btn--bloco btn--grande" href="#/checkout">Finalizar compra</a>
        </aside>
      </div>
    </div>
  `, "Carrinho");
}


/* ==========================================================================
   12. TELA: FAVORITOS
   ========================================================================== */
function viewFavoritos() {
  const lista = favoritos.map(getProduto).filter(Boolean);
  if (!lista.length) {
    render(`
      <section class="page-topo"><div class="container"><h1>Meus favoritos</h1></div></section>
      ${telaVazia(ICONE.coracaoGrande, "Nenhum favorito por aqui", "Toque no coração das peças que você amou para guardá-las nesta lista.",
        '<a class="btn btn--primario" href="#/catalogo">Explorar catálogo</a>')}`, "Favoritos");
    return;
  }
  render(`
    <section class="page-topo">
      <div class="container">
        <nav class="migalhas"><a href="#/">Início</a><span>/</span><span>Favoritos</span></nav>
        <h1>Meus favoritos</h1>
        <p class="muted">${lista.length} ${lista.length === 1 ? "peça salva" : "peças salvas"}</p>
      </div>
    </section>
    <div class="container pagina">
      ${gradeProdutos(lista)}
      <div class="acoes-fim">
        <button type="button" class="btn btn--contorno" data-action="voltar">← Voltar</button>
        <a class="btn btn--primario" href="#/catalogo">Continuar comprando</a>
      </div>
    </div>
  `, "Favoritos");
}


/* ==========================================================================
   13. TELAS: CHECKOUT E CONFIRMAÇÃO
   ========================================================================== */
const ESTADOS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

// Gera um campo de formulário com mensagem de erro
function campo({ id, rotulo, tipo = "text", placeholder = "", auto = "", modo = "", max = "", classe = "col-6", opcional = false }) {
  return `
    <div class="campo ${classe}">
      <label for="${id}">${rotulo}${opcional ? ' <span class="opcional">(opcional)</span>' : ""}</label>
      <input id="${id}" name="${id}" type="${tipo}" placeholder="${esc(placeholder)}"
        ${auto ? `autocomplete="${auto}"` : ""} ${modo ? `inputmode="${modo}"` : ""} ${max ? `maxlength="${max}"` : ""}
        aria-describedby="erro-${id}">
      <small class="erro" id="erro-${id}" role="alert"></small>
    </div>`;
}

function viewCheckout() {
  if (!carrinho.length) {
    render(telaVazia(ICONE.sacola, "Seu carrinho está vazio", "Adicione produtos ao carrinho antes de finalizar a compra.",
      '<a class="btn btn--primario" href="#/catalogo">Ir para o catálogo</a>'), "Finalizar compra");
    return;
  }

  const t = calcularTotais();
  const itens = carrinho.map((item) => {
    const p = getProduto(item.id);
    return `<div class="mini-item"><div>${esc(p.nome)}<small>${esc(item.tamanho)} • ${esc(item.cor)} • ${item.qtd} un.</small></div>
      <strong>${moeda(precoFinal(p) * item.qtd)}</strong></div>`;
  }).join("");

  const parcelas = Array.from({ length: CONFIG_LOJA.parcelasMax }, (_, i) => i + 1)
    .map((n) => `<option value="${n}">${n}x de ${moeda(t.total / n)} sem juros</option>`).join("");

  render(`
    <section class="page-topo">
      <div class="container">
        <nav class="migalhas"><a href="#/">Início</a><span>/</span><a href="#/carrinho">Carrinho</a><span>/</span><span>Finalizar compra</span></nav>
        <h1>Finalizar compra</h1>
      </div>
    </section>

    <div class="container pagina">
      <div class="checkout">
        <form id="form-checkout" novalidate>
          <div class="aviso-demo"><strong>Compra demonstrativa:</strong> nenhum pagamento real é feito. Use apenas dados fictícios.</div>

          <section class="bloco">
            <h2><span class="num">1</span> Identificação</h2>
            <div class="campos">
              ${campo({ id: "nome", rotulo: "Nome completo", placeholder: "Maria da Silva", auto: "name" })}
              ${campo({ id: "email", rotulo: "E-mail", tipo: "email", placeholder: "maria@exemplo.com", auto: "email", classe: "col-3" })}
              ${campo({ id: "telefone", rotulo: "Telefone", tipo: "tel", placeholder: "(44) 99999-0000", auto: "tel", modo: "numeric", classe: "col-3" })}
            </div>
          </section>

          <section class="bloco">
            <h2><span class="num">2</span> Endereço de entrega</h2>
            <div class="campos">
              ${campo({ id: "cep", rotulo: "CEP", placeholder: "00000-000", auto: "postal-code", modo: "numeric", classe: "col-2" })}
              ${campo({ id: "endereco", rotulo: "Endereço", placeholder: "Rua, avenida...", auto: "address-line1", classe: "col-4" })}
              ${campo({ id: "numero", rotulo: "Número", placeholder: "123", classe: "col-2" })}
              ${campo({ id: "complemento", rotulo: "Complemento", placeholder: "Apto, bloco...", classe: "col-4", opcional: true })}
              ${campo({ id: "bairro", rotulo: "Bairro", classe: "col-2" })}
              ${campo({ id: "cidade", rotulo: "Cidade", auto: "address-level2", classe: "col-3" })}
              <div class="campo col-3">
                <label for="uf">Estado</label>
                <select id="uf" name="uf" aria-describedby="erro-uf">
                  <option value="">Selecione</option>
                  ${ESTADOS.map((e) => `<option value="${e}">${e}</option>`).join("")}
                </select>
                <small class="erro" id="erro-uf" role="alert"></small>
              </div>
            </div>
          </section>

          <section class="bloco">
            <h2><span class="num">3</span> Pagamento</h2>
            <div class="pagamentos" role="radiogroup" aria-label="Forma de pagamento">
              <label class="pag-op"><input type="radio" name="pagamento" value="pix" checked><span><strong>Pix</strong><small>Aprovação imediata</small></span></label>
              <label class="pag-op"><input type="radio" name="pagamento" value="cartao"><span><strong>Cartão</strong><small>Até ${CONFIG_LOJA.parcelasMax}x sem juros</small></span></label>
              <label class="pag-op"><input type="radio" name="pagamento" value="boleto"><span><strong>Boleto</strong><small>Vence em 3 dias</small></span></label>
            </div>

            <div class="pag-painel" data-painel="pix">
              <p class="muted">Ao finalizar, mostraremos um código Pix <strong>fictício</strong> de demonstração.</p>
            </div>
            <div class="pag-painel" data-painel="cartao" hidden>
              <div class="campos">
                ${campo({ id: "cartaoNumero", rotulo: "Número do cartão", placeholder: "0000 0000 0000 0000", auto: "off", modo: "numeric" })}
                ${campo({ id: "cartaoNome", rotulo: "Nome impresso no cartão", placeholder: "MARIA DA SILVA", auto: "off" })}
                ${campo({ id: "cartaoValidade", rotulo: "Validade", placeholder: "MM/AA", auto: "off", modo: "numeric", classe: "col-3" })}
                ${campo({ id: "cartaoCvv", rotulo: "CVV", placeholder: "123", auto: "off", modo: "numeric", classe: "col-3" })}
                <div class="campo col-6">
                  <label for="parcelas">Parcelas</label>
                  <select id="parcelas" name="parcelas">${parcelas}</select>
                </div>
              </div>
              <p class="muted" style="font-size:.85rem;margin-top:.6rem">Os dados do cartão não são enviados nem salvos em lugar nenhum.</p>
            </div>
            <div class="pag-painel" data-painel="boleto" hidden>
              <p class="muted">Ao finalizar, mostraremos uma linha digitável <strong>fictícia</strong> de demonstração.</p>
            </div>
          </section>

          <div class="acoes-fim">
            <a class="btn btn--contorno" href="#/carrinho">← Voltar ao carrinho</a>
          </div>
        </form>

        <aside class="resumo" aria-label="Resumo do pedido">
          <h2>Seu pedido</h2>
          ${itens}
          ${totaisHTML(t)}
          <button type="submit" form="form-checkout" class="btn btn--primario btn--bloco btn--grande">Confirmar pedido</button>
        </aside>
      </div>
    </div>
  `, "Finalizar compra");
}

function finalizarPedido(form) {
  if (!carrinho.length) { toast("Seu carrinho está vazio.", "erro"); return; }
  if (!validarFormulario(form)) { toast("Confira os campos destacados.", "erro"); return; }

  const v = (nome) => (form.elements[nome] ? form.elements[nome].value.trim() : "");
  const metodo = form.elements["pagamento"].value;
  const t = calcularTotais();

  const pedido = {
    numero: `NV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`,
    data: new Date().toISOString(),
    cliente: { nome: v("nome"), email: v("email"), telefone: v("telefone") },
    entrega: {
      cep: v("cep"), endereco: v("endereco"), numero: v("numero"), complemento: v("complemento"),
      bairro: v("bairro"), cidade: v("cidade"), uf: v("uf")
    },
    // Importante: dados do cartão NUNCA são guardados, só o método escolhido
    pagamento: { metodo, parcelas: metodo === "cartao" ? parseInt(v("parcelas"), 10) || 1 : 1 },
    itens: carrinho.map((i) => {
      const p = getProduto(i.id);
      return { nome: p.nome, tamanho: i.tamanho, cor: i.cor, qtd: i.qtd, precoUnit: precoFinal(p) };
    }),
    totais: t
  };

  salvarStorage(CHAVES.pedido, pedido);
  esvaziarCarrinho();
  irPara("#/confirmacao");
}

function viewConfirmacao() {
  const ped = lerStorage(CHAVES.pedido, null);
  if (!ped) {
    render(telaVazia(ICONE.sacola, "Nenhum pedido recente", "Quando você finalizar uma compra, a confirmação aparecerá aqui.",
      '<a class="btn btn--primario" href="#/catalogo">Ir para o catálogo</a>'), "Pedido");
    return;
  }

  const entregaEstimada = new Date(new Date(ped.data).getTime() + 7 * 86400000).toLocaleDateString("pt-BR");
  const e = ped.entrega;
  const t = ped.totais;
  const codigoPix = `00020126DEMO-NOVA-${ped.numero}-FICTICIO`;
  const linhaBoleto = "00000.00000 00000.000000 00000.000000 0 00000000000000";

  let pagamentoHTML = "";
  if (ped.pagamento.metodo === "pix") {
    pagamentoHTML = `<p><strong>Pix</strong> — aguardando pagamento (simulação)</p>
      <div class="codigo"><code>${esc(codigoPix)}</code>
      <button type="button" class="btn btn--contorno btn--sm" data-action="copiar" data-texto="${esc(codigoPix)}">Copiar</button></div>`;
  } else if (ped.pagamento.metodo === "boleto") {
    pagamentoHTML = `<p><strong>Boleto</strong> — vencimento em 3 dias (simulação)</p>
      <div class="codigo"><code>${linhaBoleto}</code>
      <button type="button" class="btn btn--contorno btn--sm" data-action="copiar" data-texto="${linhaBoleto}">Copiar</button></div>`;
  } else {
    const n = ped.pagamento.parcelas;
    pagamentoHTML = `<p><strong>Cartão de crédito</strong> — aprovado em ${n}x de ${moeda(t.total / n)} (simulação)</p>`;
  }

  const itens = ped.itens.map((i) => `
    <div class="mini-item"><div>${esc(i.nome)}<small>${esc(i.tamanho)} • ${esc(i.cor)} • ${i.qtd} un.</small></div>
    <strong>${moeda(i.precoUnit * i.qtd)}</strong></div>`).join("");

  render(`
    <div class="container pagina">
      <div class="confirmacao">
        <div class="confirmacao__check">${ICONE.check}</div>
        <h1>Pedido confirmado!</h1>
        <span class="pedido-numero">Pedido ${esc(ped.numero)}</span>
        <p class="muted">Obrigada pela compra, ${esc(ped.cliente.nome.split(" ")[0])}! Enviamos os detalhes para <strong>${esc(ped.cliente.email)}</strong> (simulação).<br>
        Previsão de entrega: <strong>${entregaEstimada}</strong>.</p>
        <div class="aviso-demo">Este é um pedido demonstrativo — nenhum pagamento foi realizado e nenhum produto será enviado.</div>

        <section class="bloco"><h2>Resumo</h2>${itens}${totaisHTML(t)}</section>
        <section class="bloco"><h2>Entrega</h2>
          <p style="margin:0">${esc(ped.cliente.nome)}<br>
          ${esc(e.endereco)}, ${esc(e.numero)}${e.complemento ? " — " + esc(e.complemento) : ""}<br>
          ${esc(e.bairro)} — ${esc(e.cidade)}/${esc(e.uf)} — CEP ${esc(e.cep)}<br>
          Tel.: ${esc(ped.cliente.telefone)}</p>
        </section>
        <section class="bloco"><h2>Pagamento</h2>${pagamentoHTML}</section>

        <div class="acoes-fim" style="justify-content:center">
          <a class="btn btn--primario btn--grande" href="#/catalogo">Continuar comprando</a>
          <a class="btn btn--contorno btn--grande" href="#/">Voltar ao início</a>
        </div>
      </div>
    </div>
  `, "Pedido confirmado");
}


/* ==========================================================================
   14. TELA: CONTATO
   ========================================================================== */
function viewContato() {
  const c = CONFIG_LOJA.contato;
  render(`
    <section class="page-topo">
      <div class="container">
        <nav class="migalhas"><a href="#/">Início</a><span>/</span><span>Contato</span></nav>
        <h1>Fale com a ${esc(CONFIG_LOJA.nome)}</h1>
        <p class="muted">Dúvidas, trocas ou sugestões? Estamos aqui para ajudar.</p>
      </div>
    </section>

    <div class="container pagina">
      <div class="contato-grade">
        <div>
          <div class="info-cards">
            <div class="info-card">${ICONE.pin}<div><strong>Endereço</strong><span>${esc(c.endereco)}</span></div></div>
            <div class="info-card">${ICONE.relogio}<div><strong>Horário de atendimento</strong><span>${esc(c.horario)}</span></div></div>
            <div class="info-card">${ICONE.email}<div><strong>E-mail</strong><span>${esc(c.email)}</span></div></div>
            <div class="info-card">${ICONE.telefone}<div><strong>Telefone / WhatsApp</strong><span>${esc(c.telefone)}</span></div></div>
            <div class="info-card">${ICONE.insta}<div><strong>Instagram</strong><span>${esc(c.instagram)}</span></div></div>
          </div>

          <h2 style="margin-top:2rem">Perguntas frequentes</h2>
          <details><summary>Quanto tempo leva a entrega?</summary><p>Em média de 5 a 8 dias úteis, dependendo da sua região.</p></details>
          <details><summary>Como funciona a troca?</summary><p>Você pode trocar em até 30 dias após o recebimento, com a peça sem uso e com etiqueta.</p></details>
          <details><summary>Quais formas de pagamento são aceitas?</summary><p>Pix, cartão de crédito (até ${CONFIG_LOJA.parcelasMax}x sem juros) e boleto.</p></details>
        </div>

        <form class="bloco" id="form-contato" novalidate>
          <h2>Envie uma mensagem</h2>
          <div class="campos">
            ${campo({ id: "contatoNome", rotulo: "Nome", placeholder: "Seu nome completo", auto: "name" })}
            ${campo({ id: "contatoEmail", rotulo: "E-mail", tipo: "email", placeholder: "seuemail@exemplo.com", auto: "email" })}
            <div class="campo col-6">
              <label for="contatoAssunto">Assunto</label>
              <select id="contatoAssunto" name="contatoAssunto" aria-describedby="erro-contatoAssunto">
                <option value="">Selecione</option>
                <option>Dúvida sobre produto</option>
                <option>Pedido e entrega</option>
                <option>Troca ou devolução</option>
                <option>Outro assunto</option>
              </select>
              <small class="erro" id="erro-contatoAssunto" role="alert"></small>
            </div>
            <div class="campo col-6">
              <label for="contatoMensagem">Mensagem</label>
              <textarea id="contatoMensagem" name="contatoMensagem" placeholder="Escreva sua mensagem..." aria-describedby="erro-contatoMensagem"></textarea>
              <small class="erro" id="erro-contatoMensagem" role="alert"></small>
            </div>
          </div>
          <button type="submit" class="btn btn--primario btn--grande">Enviar mensagem</button>
        </form>
      </div>
    </div>
  `, "Contato");
}


/* ==========================================================================
   15. VALIDAÇÃO E MÁSCARAS DE FORMULÁRIO
   ========================================================================== */
// Cada função devolve "" (tudo certo) ou a mensagem de erro.
// A chave é o atributo "name" do campo.
const validadores = {
  nome: (v) => (v.trim().length >= 5 && v.trim().split(/\s+/).length >= 2) ? "" : "Informe seu nome completo.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Informe um e-mail válido.",
  telefone: (v) => { const d = v.replace(/\D/g, ""); return (d.length === 10 || d.length === 11) ? "" : "Informe um telefone com DDD."; },
  cep: (v) => v.replace(/\D/g, "").length === 8 ? "" : "Informe um CEP com 8 números.",
  endereco: (v) => v.trim().length >= 3 ? "" : "Informe o endereço.",
  numero: (v) => v.trim() ? "" : "Informe o número.",
  bairro: (v) => v.trim().length >= 2 ? "" : "Informe o bairro.",
  cidade: (v) => v.trim().length >= 2 ? "" : "Informe a cidade.",
  uf: (v) => v ? "" : "Selecione o estado.",
  cartaoNumero: (v) => { const n = v.replace(/\D/g, "").length; return (n >= 13 && n <= 19) ? "" : "Informe o número do cartão."; },
  cartaoNome: (v) => v.trim().length >= 3 ? "" : "Informe o nome impresso no cartão.",
  cartaoValidade: (v) => {
    const m = /^(\d{2})\/(\d{2})$/.exec(v);
    if (!m) return "Use o formato MM/AA.";
    const mes = Number(m[1]), ano = 2000 + Number(m[2]);
    if (mes < 1 || mes > 12) return "Mês inválido.";
    return new Date(ano, mes, 1) > new Date() ? "" : "Cartão vencido.";
  },
  cartaoCvv: (v) => /^\d{3,4}$/.test(v) ? "" : "CVV inválido.",
  contatoNome: (v) => (v.trim().length >= 5 && v.trim().split(/\s+/).length >= 2) ? "" : "Informe seu nome completo.",
  contatoEmail: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Informe um e-mail válido.",
  contatoAssunto: (v) => v ? "" : "Selecione um assunto.",
  contatoMensagem: (v) => v.trim().length >= 10 ? "" : "Escreva uma mensagem com pelo menos 10 caracteres.",
  newsEmail: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Informe um e-mail válido."
};

function validarCampo(input) {
  const regra = validadores[input.name];
  if (!regra) return true;
  const mensagem = regra(input.value);
  const alvo = document.getElementById(`erro-${input.id}`);
  if (alvo) alvo.textContent = mensagem;
  input.classList.toggle("invalido", Boolean(mensagem));
  input.setAttribute("aria-invalid", mensagem ? "true" : "false");
  return !mensagem;
}

// Valida todos os campos visíveis do formulário; foca no primeiro com erro
function validarFormulario(form) {
  let primeiroErro = null;
  $$("input, select, textarea", form).forEach((campoEl) => {
    if (campoEl.disabled || campoEl.closest("[hidden]")) return;
    if (!validarCampo(campoEl) && !primeiroErro) primeiroErro = campoEl;
  });
  if (primeiroErro) primeiroErro.focus();
  return !primeiroErro;
}

// Máscaras: formatam o texto enquanto a pessoa digita
const mascaras = {
  telefone: (v) => {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length > 10) return d.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
    if (d.length > 6)  return d.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
    if (d.length > 2)  return d.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
    return d ? `(${d}` : "";
  },
  cep: (v) => { const d = v.replace(/\D/g, "").slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; },
  cartaoNumero: (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim(),
  cartaoValidade: (v) => { const d = v.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; },
  cartaoCvv: (v) => v.replace(/\D/g, "").slice(0, 4),
  cartaoNome: (v) => v.toUpperCase()
};


/* ==========================================================================
   16. JANELA RÁPIDA (MODAL) — escolher tamanho/cor sem sair da lista
   ========================================================================== */
function abrirModalRapido(id) {
  const p = getProduto(id);
  if (!p) return;
  $("#modal").innerHTML = `
    <div class="modal__fundo" data-action="fechar-modal"></div>
    <div class="modal__caixa" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <button type="button" class="icone-btn modal__fechar" data-action="fechar-modal" aria-label="Fechar">${ICONE.fechar}</button>
      <span class="card__cat">${esc(p.categoria)}</span>
      <h2 id="modal-titulo">${esc(p.nome)}</h2>
      <div class="preco">${precoHTML(p)}</div>
      ${seletoresHTML(p, "m-")}
      <div class="opcao"><div class="opcao__rotulo"><strong>Quantidade</strong></div>${seletorQtdHTML("m-", p.estoque)}</div>
      <button type="button" class="btn btn--primario btn--bloco btn--grande" data-action="modal-adicionar" data-id="${p.id}">Adicionar ao carrinho</button>
      <p style="text-align:center;margin:.9rem 0 0"><a class="link-btn" href="#/produto/${p.id}">Ver detalhes do produto</a></p>
    </div>`;
  $("#modal").classList.add("aberto");
  document.body.classList.add("sem-scroll");
  const primeiro = $('#modal input[type="radio"]:not(:disabled)');
  if (primeiro) primeiro.focus();
}

function fecharModal() {
  $("#modal").classList.remove("aberto");
  $("#modal").innerHTML = "";
  document.body.classList.remove("sem-scroll");
}


/* ==========================================================================
   17. MENU, RODAPÉ E ROTAS
   ========================================================================== */
function montarMenuCategorias() {
  $("#menu-categorias").innerHTML =
    `<a href="#/catalogo">Todas as peças</a>` +
    CATEGORIAS.map((c) => `<a href="#/catalogo?cat=${encodeURIComponent(c.nome)}">${esc(c.nome)}</a>`).join("");
}

function montarRodape() {
  const c = CONFIG_LOJA.contato;
  $("#rodape").innerHTML = `
    <div class="container rodape__grade">
      <div>
        <a class="logo logo--rodape" href="#/">${esc(CONFIG_LOJA.nome)}</a>
        <p>${esc(CONFIG_LOJA.slogan)}</p>
        <p class="muted">${esc(c.instagram)}</p>
      </div>
      <div>
        <h3>Loja</h3>
        <ul>
          <li><a href="#/catalogo">Catálogo</a></li>
          <li><a href="#/catalogo?novo=1">Novidades</a></li>
          <li><a href="#/catalogo?promo=1">Ofertas</a></li>
          ${CATEGORIAS.slice(0, 3).map((cat) => `<li><a href="#/catalogo?cat=${encodeURIComponent(cat.nome)}">${esc(cat.nome)}</a></li>`).join("")}
        </ul>
      </div>
      <div>
        <h3>Ajuda</h3>
        <ul>
          <li><a href="#/contato">Fale conosco</a></li>
          <li><a href="#/favoritos">Meus favoritos</a></li>
          <li><a href="#/carrinho">Meu carrinho</a></li>
        </ul>
      </div>
      <div>
        <h3>Contato</h3>
        <ul>
          <li>${esc(c.endereco)}</li>
          <li>${esc(c.email)}</li>
          <li>${esc(c.telefone)}</li>
          <li>${esc(c.horario)}</li>
        </ul>
      </div>
    </div>
    <div class="rodape__fim">
      <div class="container">
        <p>© ${new Date().getFullYear()} ${esc(CONFIG_LOJA.nome)}. Projeto demonstrativo — nenhum pagamento real é processado.</p>
        <p>Pagamento: Pix • Cartão • Boleto (simulação)</p>
      </div>
    </div>`;
}

function fecharMenus() {
  $("#nav").classList.remove("aberto");
  $('[data-action="menu-toggle"]').setAttribute("aria-expanded", "false");
  $$(".nav__drop").forEach((d) => d.classList.remove("aberto"));
  fecharModal();
}

// Tabela de rotas: o primeiro pedaço do endereço decide qual tela aparece
const rotas = {
  "":          viewHome,
  catalogo:    viewCatalogo,
  produto:     viewProduto,
  carrinho:    viewCarrinho,
  favoritos:   viewFavoritos,
  checkout:    viewCheckout,
  confirmacao: viewConfirmacao,
  contato:     viewContato
};

function rotear() {
  const hash = location.hash.replace(/^#\/?/, "");          // "catalogo?cat=Vestidos"
  const [caminho, consulta = ""] = hash.split("?");
  const partes = caminho.split("/").filter(Boolean);        // ["catalogo"]
  const params = new URLSearchParams(consulta);

  rotaAtual = partes[0] || "";
  fecharMenus();
  (rotas[rotaAtual] || viewNaoEncontrada)(partes.slice(1), params);

  // Destaca o link ativo do menu
  $$(".nav a[data-nav]").forEach((a) => a.classList.toggle("ativo", a.dataset.nav === rotaAtual));
  atualizarBotoesFavorito();
  window.scrollTo(0, 0);
}


/* ==========================================================================
   18. EVENTOS GLOBAIS (um "ouvinte" único para o site todo)
   ========================================================================== */

/* ---- Cliques em qualquer elemento com data-action ---- */
document.addEventListener("click", (e) => {
  // Fecha o submenu de categorias ao clicar fora dele
  if (!e.target.closest(".nav__drop")) $$(".nav__drop").forEach((d) => d.classList.remove("aberto"));

  const el = e.target.closest("[data-action]");
  if (!el) return;
  const acao = el.dataset.action;
  const id = el.dataset.id;
  const indice = Number(el.dataset.index);

  switch (acao) {
    case "menu-toggle": {
      const aberto = $("#nav").classList.toggle("aberto");
      el.setAttribute("aria-expanded", String(aberto));
      break;
    }
    case "drop-toggle": {
      const caixa = el.closest(".nav__drop");
      const aberto = caixa.classList.toggle("aberto");
      el.setAttribute("aria-expanded", String(aberto));
      break;
    }
    case "voltar":
      if (history.length > 1) history.back(); else irPara("#/catalogo");
      break;

    // Favoritos e carrinho
    case "fav":            alternarFavorito(el.dataset.favId); break;
    case "rapido":         abrirModalRapido(id); break;
    case "fechar-modal":   fecharModal(); break;
    case "modal-adicionar": if (adicionarDaSelecao(id, "m-")) fecharModal(); break;
    case "pp-adicionar":   adicionarDaSelecao(id, "pp-"); break;
    case "pp-comprar":     if (adicionarDaSelecao(id, "pp-")) irPara("#/carrinho"); break;
    case "cart-qtd":       alterarQtdCarrinho(indice, Number(el.dataset.delta)); break;
    case "cart-remover":   removerDoCarrinho(indice); break;
    case "cart-limpar":
      if (confirm("Deseja remover todos os itens do carrinho?")) { esvaziarCarrinho(); viewCarrinho(); toast("Carrinho esvaziado."); }
      break;

    // Seletor de quantidade (página do produto e modal)
    case "qtd-seletor": {
      const input = document.getElementById(el.dataset.alvo);
      const max = Number(input.dataset.max) || 1;
      const novo = (parseInt(input.value, 10) || 1) + Number(el.dataset.delta);
      input.value = Math.min(Math.max(novo, 1), max);
      break;
    }

    // Galeria do produto
    case "trocar-img": {
      const p = getProduto(id);
      $("#pp-principal").innerHTML = imagemHTML(p, Number(el.dataset.i)) + `<div class="badges">${badgesHTML(p)}</div>`;
      $$(".thumb").forEach((t) => t.classList.toggle("ativo", t === el));
      break;
    }

    // Filtros
    case "limpar-filtros":  filtros = filtrosPadrao(); desenharCatalogo(); break;
    case "abrir-filtros":   $("#catalogo").classList.add("filtros-abertos"); break;
    case "fechar-filtros":  $("#catalogo").classList.remove("filtros-abertos"); break;

    // Copiar código Pix / boleto (demonstrativo)
    case "copiar": {
      const texto = el.dataset.texto;
      const ok = () => toast("Código copiado!");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(ok, ok);
      } else {
        const t = document.createElement("textarea");
        t.value = texto; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch (erro) { /* ignora */ }
        t.remove(); ok();
      }
      break;
    }
  }
});

/* ---- Digitação: filtros, máscaras e validação ao vivo ---- */
document.addEventListener("input", (e) => {
  const alvo = e.target;

  // Filtros do catálogo
  if (alvo.closest("#filtros") || alvo.classList.contains("js-filtro")) {
    lerFiltrosDoDOM();
    atualizarGrade();
    return;
  }

  // Máscaras
  if (mascaras[alvo.name]) alvo.value = mascaras[alvo.name](alvo.value);

  // Se o campo já estava com erro, revalida enquanto a pessoa corrige
  if (alvo.classList && alvo.classList.contains("invalido")) validarCampo(alvo);
});

/* ---- Mudanças em selects, rádios e checkboxes ---- */
document.addEventListener("change", (e) => {
  const alvo = e.target;

  // Filtros (checkboxes, rádios e selects)
  if (alvo.closest("#filtros") || alvo.classList.contains("js-filtro")) {
    lerFiltrosDoDOM();
    atualizarGrade();
    return;
  }

  // Trocar tamanho/cor de um item no carrinho
  if (alvo.matches("select[data-var]")) {
    alterarVariacao(Number(alvo.dataset.index), alvo.dataset.var, alvo.value);
    return;
  }

  // Cor escolhida: mostra o nome ao lado do título "Cor:"
  if (alvo.matches('input[type="radio"][name$="cor"]')) {
    const prefixo = alvo.name.slice(0, -3);
    const saida = document.getElementById(`${prefixo}cor-nome`);
    if (saida) saida.textContent = alvo.value;
  }

  // Tamanho escolhido: apaga a mensagem de erro
  if (alvo.matches('input[type="radio"][name$="tamanho"]')) {
    const prefixo = alvo.name.slice(0, -7);
    const erro = document.getElementById(`${prefixo}erro-tamanho`);
    if (erro) erro.textContent = "";
  }

  // Forma de pagamento: mostra o painel correto
  if (alvo.name === "pagamento") {
    $$(".pag-painel").forEach((painel) => { painel.hidden = painel.dataset.painel !== alvo.value; });
  }

  // Selects de formulário: valida ao escolher
  if (alvo.tagName === "SELECT" && validadores[alvo.name]) validarCampo(alvo);
});

/* ---- Validar ao sair de um campo ---- */
document.addEventListener("focusout", (e) => {
  const alvo = e.target;
  if (alvo.form && alvo.form.hasAttribute("novalidate") && validadores[alvo.name]) validarCampo(alvo);
});

/* ---- Envio de formulários ---- */
document.addEventListener("submit", (e) => {
  const form = e.target;
  switch (form.id) {
    case "form-busca": {
      e.preventDefault();
      const termo = form.elements["busca"].value.trim();
      form.reset();
      irPara(termo ? `#/catalogo?q=${encodeURIComponent(termo)}` : "#/catalogo");
      break;
    }
    case "form-checkout":
      e.preventDefault();
      finalizarPedido(form);
      break;
    case "form-contato":
      e.preventDefault();
      if (validarFormulario(form)) {
        form.reset();
        toast("Mensagem enviada! Responderemos em breve. (simulação)");
      } else {
        toast("Confira os campos destacados.", "erro");
      }
      break;
    case "form-newsletter":
      e.preventDefault();
      if (validarFormulario(form)) {
        form.reset();
        toast("Cadastro realizado! Obrigada por se inscrever.");
      }
      break;
  }
});

/* ---- Tecla ESC fecha a janela rápida e os filtros ---- */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if ($("#modal").classList.contains("aberto")) fecharModal();
  const cat = $("#catalogo");
  if (cat) cat.classList.remove("filtros-abertos");
  $("#nav").classList.remove("aberto");
});


/* ==========================================================================
   19. INICIALIZAÇÃO
   ========================================================================== */
function iniciar() {
  $("#topbar").textContent = CONFIG_LOJA.topo;
  montarMenuCategorias();
  montarRodape();
  atualizarContadores();
  rotear();
}

window.addEventListener("hashchange", rotear);
iniciar();
