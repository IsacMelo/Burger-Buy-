// ======================================================
// CONFIGURAÇÕES (é aqui que você mexe no dia a dia)
// ======================================================
 
// Produtos em promoção:  "id-do-produto": preço promocional
const PROMOCOES = {
    "classico": 19.90,
    "duplo-smash": 27.90,
    "batata": 12,
    "milkshake": 11
};
 
// Etiquetas: lista de ids que recebem cada uma
// (a etiqueta "Promoção" aparece sozinha nos produtos de PROMOCOES)
const ETIQUETAS = {
    "mais-pedidos": ["classico", "cheddar-bacon", "batata"],
    "novidade": ["jalapeno", "brownie"]
};
 
// Texto que aparece em cada etiqueta
const ROTULOS = {
    "promocao": "Promoção",
    "novidade": "Novidade",
    "mais-pedidos": "Mais pedidos"
};
 
const TAXA_ENTREGA = 6;
const ENTREGA_GRATIS = true; // true = a taxa aparece e é abatida como desconto
 
const CUPONS = { BURGER10: 0.10, BURGER20: 0.20 };
 
// ======================================================
// DADOS
// ======================================================
const produtos = [
    { id: "classico",       nome: "Clássico da Casa", preco: 24, categoria: "Hambúrgueres" },
    { id: "cheddar-bacon",  nome: "Cheddar Bacon",    preco: 29, categoria: "Hambúrgueres" },
    { id: "duplo-smash",    nome: "Duplo Smash",      preco: 32, categoria: "Hambúrgueres" },
    { id: "frango",         nome: "Frango Crocante",  preco: 27, categoria: "Hambúrgueres" },
    { id: "veggie",         nome: "Veggie Grelhado",  preco: 26, categoria: "Hambúrgueres" },
    { id: "jalapeno",       nome: "Picante Jalapeño", preco: 30, categoria: "Hambúrgueres" },
    { id: "combo-classico", nome: "Combo Clássico",   preco: 38, categoria: "Combos" },
    { id: "combo-duplo",    nome: "Combo Duplo",      preco: 46, categoria: "Combos" },
    { id: "batata",         nome: "Batata Frita",     preco: 16, categoria: "Porções" },
    { id: "onion-rings",    nome: "Onion Rings",      preco: 18, categoria: "Porções" },
    { id: "refri",          nome: "Refrigerante",     preco: 7,  categoria: "Bebidas" },
    { id: "suco",           nome: "Suco Natural",     preco: 9,  categoria: "Bebidas" },
    { id: "milkshake",      nome: "Milkshake",        preco: 15, categoria: "Sobremesas" },
    { id: "brownie",        nome: "Brownie",          preco: 12, categoria: "Sobremesas" }
];
 
// ======================================================
// ESTADO
// ======================================================
let categoriaAtual = "Hambúrgueres";
let modo = "Retirada";
let cupomAtivo = null;
let carrinho = carregarCarrinho(); // { idDoProduto: quantidade }
 
// ======================================================
// ELEMENTOS
// ======================================================
const elCategorias = document.getElementById("categorias");
const elGrid = document.getElementById("grid");
const elSecaoPromo = document.getElementById("promocoes");
const elGridPromo = document.getElementById("grid-promocoes");
const elItens = document.getElementById("itens-carrinho");
const elModos = document.getElementById("modos");
const elMsgCupom = document.getElementById("msg-cupom");
 
// ======================================================
// UTILIDADES
// ======================================================
function formatar(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
 
function arredondar(valor) {
    return Math.round(valor * 100) / 100;
}
 
function carregarCarrinho() {
    try {
        const salvo = JSON.parse(localStorage.getItem("carrinho")) || {};
        // descarta ids que não existem mais (ex.: produto removido ou id antigo)
        const limpo = {};
        for (const id in salvo) {
            if (produtos.some(p => p.id === id)) limpo[id] = salvo[id];
        }
        return limpo;
    } catch {
        return {};
    }
}
 
function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
}
 
// Avisa no console se algum id das configurações estiver errado
function validarConfiguracao() {
    const ids = produtos.map(p => p.id);
    const conferir = (id, onde) => {
        if (!ids.includes(id)) console.warn(`Id "${id}" em ${onde} não existe em produtos.`);
    };
    Object.keys(PROMOCOES).forEach(id => conferir(id, "PROMOCOES"));
    Object.entries(ETIQUETAS).forEach(([nome, lista]) => lista.forEach(id => conferir(id, `ETIQUETAS.${nome}`)));
}
 
// ======================================================
// PREÇOS E ETIQUETAS
// ======================================================
function emPromocao(produto) {
    return produto.id in PROMOCOES;
}
 
function precoAtual(produto) {
    return emPromocao(produto) ? PROMOCOES[produto.id] : produto.preco;
}
 
function etiquetasDe(produto) {
    const lista = [];
    if (emPromocao(produto)) lista.push("promocao");
    for (const nome in ETIQUETAS) {
        if (ETIQUETAS[nome].includes(produto.id)) lista.push(nome);
    }
    return lista;
}
 
// ======================================================
// CARDÁPIO
// ======================================================
function criarCard(p) {
    const etiquetas = etiquetasDe(p)
        .map(nome => `<span class="etiqueta ${nome}">${ROTULOS[nome]}</span>`)
        .join("");
 
    const precos = emPromocao(p)
        ? `<span class="preco-antigo">${formatar(p.preco)}</span><span class="preco">${formatar(precoAtual(p))}</span>`
        : `<span class="preco">${formatar(p.preco)}</span>`;
 
    return `
        <article class="card">
            <div class="etiquetas">${etiquetas}</div>
            <div class="icone">${icone(p.id)}</div>
            <h3>${p.nome}</h3>
            <div class="precos">${precos}</div>
            <button data-add="${p.id}">Adicionar</button>
        </article>`;
}
 
function renderizarCategorias() {
    const nomes = [...new Set(produtos.map(p => p.categoria))];
    elCategorias.innerHTML = nomes
        .map(n => `<button class="chip ${n === categoriaAtual ? "ativo" : ""}" data-categoria="${n}">${n}</button>`)
        .join("");
}
 
function renderizarProdutos() {
    elGrid.innerHTML = produtos
        .filter(p => p.categoria === categoriaAtual)
        .map(criarCard)
        .join("");
}
 
function renderizarPromocoes() {
    const lista = produtos.filter(emPromocao);
    elSecaoPromo.hidden = lista.length === 0; // sem promoção, a área some
    elGridPromo.innerHTML = lista.map(criarCard).join("");
}
 
// ======================================================
// CARRINHO
// ======================================================
function renderizarCarrinho() {
    const ids = Object.keys(carrinho);
 
    if (ids.length === 0) {
        elItens.innerHTML = `<li class="vazio">Seu carrinho está vazio.</li>`;
    } else {
        elItens.innerHTML = ids.map(id => {
            const p = produtos.find(prod => prod.id === id);
            const qtd = carrinho[id];
            return `
                <li class="item">
                    <span class="item-nome">${p.nome}</span>
                    <span class="qtd">
                        <button data-menos="${id}" aria-label="Diminuir ${p.nome}">−</button>
                        <span>${qtd}</span>
                        <button data-mais="${id}" aria-label="Aumentar ${p.nome}">+</button>
                    </span>
                    <span class="item-preco">${formatar(precoAtual(p) * qtd)}</span>
                </li>`;
        }).join("");
    }
 
    atualizarTotais();
}
 
function calcularSubtotal() {
    const soma = Object.entries(carrinho).reduce((acc, [id, qtd]) => {
        const p = produtos.find(prod => prod.id === id);
        return acc + precoAtual(p) * qtd;
    }, 0);
    return arredondar(soma);
}
 
function atualizarTotais() {
    const subtotal = calcularSubtotal();
    const entrega = modo === "Delivery" && subtotal > 0 ? TAXA_ENTREGA : 0;
    const descontoEntrega = ENTREGA_GRATIS ? entrega : 0;
    const descontoCupom = cupomAtivo ? arredondar(subtotal * CUPONS[cupomAtivo]) : 0;
    const total = subtotal + entrega - descontoEntrega - descontoCupom;
 
    document.getElementById("subtotal").textContent = formatar(subtotal);
    document.getElementById("entrega").textContent = formatar(entrega);
    document.getElementById("entrega-gratis").textContent = "− " + formatar(descontoEntrega);
    document.getElementById("desconto").textContent = "− " + formatar(descontoCupom);
    document.getElementById("total").textContent = formatar(total);
 
    // resumo da barra flutuante (mobile)
    const qtdItens = Object.values(carrinho).reduce((soma, q) => soma + q, 0);
    document.getElementById("barra-resumo").textContent =
        `Carrinho · ${qtdItens} ${qtdItens === 1 ? "item" : "itens"} · ${formatar(total)}`;
 
    // só mostra as linhas que têm valor
    document.getElementById("linha-entrega").hidden = entrega === 0;
    document.getElementById("linha-entrega-gratis").hidden = descontoEntrega === 0;
    document.getElementById("linha-cupom").hidden = descontoCupom === 0;
}
 
function adicionar(id) {
    carrinho[id] = (carrinho[id] || 0) + 1;
    salvarCarrinho();
    renderizarCarrinho();
}
 
function remover(id) {
    carrinho[id]--;
    if (carrinho[id] <= 0) delete carrinho[id];
    salvarCarrinho();
    renderizarCarrinho();
}
 
function limparCarrinho() {
    carrinho = {};
    cupomAtivo = null;
    document.getElementById("cupom").value = "";
    mostrarMsgCupom("", "");
    salvarCarrinho();
    renderizarCarrinho();
}
 
function mostrarMsgCupom(texto, tipo) {
    elMsgCupom.textContent = texto;
    elMsgCupom.className = "msg " + tipo;
}
 
// ======================================================
// EVENTOS
// ======================================================
elCategorias.addEventListener("click", e => {
    const btn = e.target.closest("[data-categoria]");
    if (!btn) return;
    categoriaAtual = btn.dataset.categoria;
    renderizarCategorias();
    renderizarProdutos();
});
 
// um listener para as duas grades (cardápio e promoções)
[elGrid, elGridPromo].forEach(grade => {
    grade.addEventListener("click", e => {
        const btn = e.target.closest("[data-add]");
        if (btn) adicionar(btn.dataset.add);
    });
});
 
elItens.addEventListener("click", e => {
    const mais = e.target.closest("[data-mais]");
    const menos = e.target.closest("[data-menos]");
    if (mais) adicionar(mais.dataset.mais);
    if (menos) remover(menos.dataset.menos);
});
 
elModos.addEventListener("click", e => {
    const btn = e.target.closest("[data-modo]");
    if (!btn) return;
    modo = btn.dataset.modo;
    elModos.querySelectorAll(".modo").forEach(b => b.classList.toggle("ativo", b === btn));
    atualizarTotais();
});
 
document.getElementById("aplicar-cupom").addEventListener("click", () => {
    const codigo = document.getElementById("cupom").value.trim().toUpperCase();
    if (CUPONS[codigo]) {
        cupomAtivo = codigo;
        mostrarMsgCupom(`Cupom ${codigo} aplicado!`, "ok");
    } else {
        cupomAtivo = null;
        mostrarMsgCupom("Cupom inválido.", "erro");
    }
    atualizarTotais();
});
 
document.getElementById("limpar").addEventListener("click", limparCarrinho);
 
document.getElementById("finalizar").addEventListener("click", () => {
    if (calcularSubtotal() === 0) {
        alert("Adicione itens ao carrinho antes de finalizar.");
        return;
    }
    alert(`Pedido (${modo}) enviado! Total: ${document.getElementById("total").textContent}`);
    limparCarrinho();
});
 
// ======================================================
// INÍCIO
// ======================================================
validarConfiguracao();
 
// esconde a barra flutuante enquanto o carrinho de verdade está na tela
const barraCarrinho = document.getElementById("barra-carrinho");
new IntersectionObserver(([entrada]) => {
    barraCarrinho.hidden = entrada.isIntersecting;
}).observe(document.getElementById("carrinho"));
 
document.getElementById("hero-icone").innerHTML = icone("classico");
renderizarPromocoes();
renderizarCategorias();
renderizarProdutos();
renderizarCarrinho();
 
