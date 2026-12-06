// ---------- Dados ----------
const produtos = [
    { id: 1,  nome: "Clássico da Casa",  preco: 24, categoria: "Hambúrgueres", emoji: "🍔" },
    { id: 2,  nome: "Cheddar Bacon",     preco: 29, categoria: "Hambúrgueres", emoji: "🍔" },
    { id: 3,  nome: "Duplo Smash",       preco: 32, categoria: "Hambúrgueres", emoji: "🍔" },
    { id: 4,  nome: "Frango Crocante",   preco: 27, categoria: "Hambúrgueres", emoji: "🍔" },
    { id: 5,  nome: "Vegetariano",   preco: 26, categoria: "Hambúrgueres", emoji: "🥬" },
    { id: 6,  nome: "Picante",  preco: 30, categoria: "Hambúrgueres", emoji: "🌶️" },
    { id: 7,  nome: "Combo Clássico",    preco: 38, categoria: "Combos",       emoji: "🍟" },
    { id: 8,  nome: "Combo Duplo",       preco: 46, categoria: "Combos",       emoji: "🍟" },
    { id: 9,  nome: "Batata Frita",      preco: 16, categoria: "Porções",      emoji: "🍟" },
    { id: 10, nome: "Onion Rings",       preco: 18, categoria: "Porções",      emoji: "🧅" },
    { id: 11, nome: "Refrigerante",      preco: 7,  categoria: "Bebidas",      emoji: "🥤" },
    { id: 12, nome: "Suco Natural",      preco: 9,  categoria: "Bebidas",      emoji: "🍹" },
    { id: 13, nome: "Milkshake",         preco: 15, categoria: "Sobremesas",   emoji: "🥛" },
    { id: 14, nome: "Brownie",           preco: 12, categoria: "Sobremesas",   emoji: "🍫" }
];

const cupons = { BURGER10: 0.10, BURGER20: 0.20 };
const TAXA_ENTREGA = 6;

// ---------- Estado ----------
let categoriaAtual = "Hambúrgueres";
let modo = "Retirada";
let cupomAtivo = null;
let carrinho = carregarCarrinho(); // { idDoProduto: quantidade }

// ---------- Elementos ----------
const elCategorias = document.getElementById("categorias");
const elGrid = document.getElementById("grid");
const elItens = document.getElementById("itens-carrinho");
const elModos = document.getElementById("modos");
const elMsgCupom = document.getElementById("msg-cupom");

// ---------- Utilidades ----------
function formatar(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function carregarCarrinho() {
    try {
        return JSON.parse(localStorage.getItem("carrinho")) || {};
    } catch {
        return {};
    }
}

function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

// ---------- Cardápio ----------
function renderizarCategorias() {
    const nomes = [...new Set(produtos.map(p => p.categoria))];
    elCategorias.innerHTML = nomes
        .map(n => `<button class="chip ${n === categoriaAtual ? "ativo" : ""}" data-categoria="${n}">${n}</button>`)
        .join("");
}

function renderizarProdutos() {
    elGrid.innerHTML = produtos
        .filter(p => p.categoria === categoriaAtual)
        .map(p => `
            <article class="card">
                <div class="emoji">${p.emoji}</div>
                <h3>${p.nome}</h3>
                <span class="preco">${formatar(p.preco)}</span>
                <button data-add="${p.id}">Adicionar</button>
            </article>`)
        .join("");
}

// ---------- Carrinho ----------
function renderizarCarrinho() {
    const ids = Object.keys(carrinho);

    if (ids.length === 0) {
        elItens.innerHTML = `<li class="vazio">Seu carrinho está vazio.</li>`;
    } else {
        elItens.innerHTML = ids.map(id => {
            const p = produtos.find(prod => prod.id === Number(id));
            const qtd = carrinho[id];
            return `
                <li class="item">
                    <span class="item-nome">${p.nome}</span>
                    <span class="qtd">
                        <button data-menos="${id}" aria-label="Diminuir ${p.nome}">−</button>
                        <span>${qtd}</span>
                        <button data-mais="${id}" aria-label="Aumentar ${p.nome}">+</button>
                    </span>
                    <span class="item-preco">${formatar(p.preco * qtd)}</span>
                </li>`;
        }).join("");
    }

    atualizarTotais();
}

function calcularSubtotal() {
    return Object.entries(carrinho).reduce((soma, [id, qtd]) => {
        const p = produtos.find(prod => prod.id === Number(id));
        return soma + p.preco * qtd;
    }, 0);
}

function atualizarTotais() {
    const subtotal = calcularSubtotal();
    const entrega = modo === "Delivery" && subtotal > 0 ? TAXA_ENTREGA : 0;
    const desconto = cupomAtivo ? subtotal * cupons[cupomAtivo] : 0;
    const total = subtotal + entrega - desconto;

    document.getElementById("subtotal").textContent = formatar(subtotal);
    document.getElementById("entrega").textContent = formatar(entrega);
    document.getElementById("desconto").textContent = "− " + formatar(desconto);
    document.getElementById("total").textContent = formatar(total);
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

// ---------- Eventos ----------
elCategorias.addEventListener("click", e => {
    const btn = e.target.closest("[data-categoria]");
    if (!btn) return;
    categoriaAtual = btn.dataset.categoria;
    renderizarCategorias();
    renderizarProdutos();
});

elGrid.addEventListener("click", e => {
    const btn = e.target.closest("[data-add]");
    if (btn) adicionar(btn.dataset.add);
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
    if (cupons[codigo]) {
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

// ---------- Início ----------
renderizarCategorias();
renderizarProdutos();
renderizarCarrinho();