// ======================================
// ADEGA DE MOC - LOJA
// Catálogo, favoritos e carrinho
// ======================================

const listaProdutos = document.getElementById("lista-produtos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const ordenarPreco = document.getElementById("ordenarPreco");
const listaFavoritos = document.getElementById("lista-favoritos");
const listaCarrinho = document.getElementById("lista-carrinho");

const CHAVE_PRODUTOS = "Produtos";
const CHAVE_FAVORITOS = "Favoritos";
const CHAVE_CARRINHO = "Carrinho";

let categoriaSelecionada = "Todos";

// ======================================
// FUNÇÕES DE ARMAZENAMENTO
// ======================================

// Lê os dados do localStorage com segurança.
function lerLocalStorage(chave, valorPadrao) {
    try {
        const dados = JSON.parse(localStorage.getItem(chave));
        return dados ?? valorPadrao;
    } catch (erro) {
        console.error(`Não foi possível ler ${chave}:`, erro);
        return valorPadrao;
    }
}

function obterProdutos() {
    const produtos = lerLocalStorage(CHAVE_PRODUTOS, []);
    return Array.isArray(produtos) ? produtos : [];
}

function obterFavoritos() {
    const favoritos = lerLocalStorage(CHAVE_FAVORITOS, []);
    return Array.isArray(favoritos) ? favoritos : [];
}

function obterCarrinho() {
    const carrinho = lerLocalStorage(CHAVE_CARRINHO, []);
    return Array.isArray(carrinho) ? carrinho : [];
}

function salvarDados(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
}

// ======================================
// IDENTIFICAÇÃO DOS PRODUTOS
// ======================================

// Usa o ID/código do cadastro quando existir.
// Caso contrário, cria uma identificação com os dados do produto.
function obterIdProduto(produto) {
    if (produto.id !== undefined && produto.id !== null) {
        return String(produto.id);
    }

    if (produto.codigo !== undefined && produto.codigo !== null) {
        return String(produto.codigo);
    }

    return [
        produto.nome || "",
        produto.categoria || "",
        produto.preco ?? "",
        produto.imagem || ""
    ].join("::");
}

// ======================================
// FORMATAÇÃO
// ======================================

function formatarPreco(preco) {
    return Number(preco || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;

    return elemento;
}

// ======================================
// CARTÕES DE PRODUTO
// ======================================

function criarCartaoProduto(produto) {
    const id = obterIdProduto(produto);
    const favoritos = obterFavoritos();
    const estaFavoritado = favoritos.includes(id);

    const artigo = criarElemento("article", "produto");
    artigo.dataset.idProduto = id;

    // Área da imagem.
    if (produto.imagem) {
        const imagem = criarElemento("img", "imagem-produto");
        imagem.src = produto.imagem;
        imagem.alt = produto.nome || "Imagem do produto";
        imagem.loading = "lazy";
        artigo.appendChild(imagem);
    } else {
        artigo.appendChild(
            criarElemento("div", "imagem-sem-foto", "📷")
        );
    }

    // Botão de favoritos.
    const botaoFavorito = criarElemento(
        "button",
        `btn-favorito ${estaFavoritado ? "favoritado" : ""}`,
        estaFavoritado ? "♥" : "♡"
    );
    botaoFavorito.type = "button";
    botaoFavorito.dataset.acao = "favoritar";
    botaoFavorito.dataset.idProduto = id;
    botaoFavorito.setAttribute(
        "aria-label",
        estaFavoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"
    );
    botaoFavorito.title = botaoFavorito.getAttribute("aria-label");
    artigo.appendChild(botaoFavorito);

    // Nome, categoria e preço.
    artigo.appendChild(criarElemento("h3", "", produto.nome || "Produto sem nome"));
    artigo.appendChild(
        criarElemento("p", "", `Categoria: ${produto.categoria || "Não informada"}`)
    );
    artigo.appendChild(
        criarElemento("div", "preco", formatarPreco(produto.preco))
    );

    // Botão de adicionar ao carrinho.
    const botaoCarrinho = criarElemento(
        "button",
        "btn-comprar",
        "Adicionar ao carrinho"
    );
    botaoCarrinho.type = "button";
    botaoCarrinho.dataset.acao = "adicionar-carrinho";
    botaoCarrinho.dataset.idProduto = id;
    artigo.appendChild(botaoCarrinho);

    return artigo;
}

// ======================================
// EXIBIR CATÁLOGO
// ======================================

function carregarProdutos() {
    if (!listaProdutos) return;

    const produtos = obterProdutos();

    const pesquisa = pesquisaProduto
        ? pesquisaProduto.value.trim().toLowerCase()
        : "";

    // Filtra por pesquisa e categoria.
    const produtosFiltrados = produtos.filter(produto => {
        const nome = (produto.nome || "").toLowerCase();
        const categoria = (produto.categoria || "").toLowerCase();

        const correspondePesquisa =
            nome.includes(pesquisa) || categoria.includes(pesquisa);

        const correspondeCategoria =
            categoriaSelecionada === "Todos" ||
            categoria === categoriaSelecionada.toLowerCase() ||
            (
                categoriaSelecionada === "Outras bebidas" &&
                !["vinhos", "cervejas", "destilados"].includes(categoria)
            );

        return correspondePesquisa && correspondeCategoria;
    });

    // Ordena os produtos por preço.
    let produtosOrdenados = [...produtosFiltrados];

    if (ordenarPreco) {
        switch (ordenarPreco.value) {
            case "menor":
                produtosOrdenados.sort(
                    (a, b) => Number(a.preco) - Number(b.preco)
                );
                break;

            case "maior":
                produtosOrdenados.sort(
                    (a, b) => Number(b.preco) - Number(a.preco)
                );
                break;

            case "promocao":
                produtosOrdenados = produtosOrdenados.filter(
                    produto => produto.promocao === true
                );
                break;
        }
    }

    listaProdutos.innerHTML = "";

    if (produtosOrdenados.length === 0) {
        const mensagem = criarElemento(
            "p",
            "mensagem-vazia",
            produtos.length === 0
                ? "Nenhum produto cadastrado ainda."
                : "Nenhum produto encontrado."
        );
        listaProdutos.appendChild(mensagem);
        atualizarContadores();
        return;
    }

    produtosOrdenados.forEach(produto => {
        listaProdutos.appendChild(criarCartaoProduto(produto));
    });

    atualizarContadores();
}

// ======================================
// FAVORITOS
// ======================================

function alternarFavorito(id) {
    const favoritos = obterFavoritos();
    const indice = favoritos.indexOf(id);

    if (indice >= 0) {
        favoritos.splice(indice, 1);
    } else {
        favoritos.push(id);
    }

    salvarDados(CHAVE_FAVORITOS, favoritos);
    carregarProdutos();
    carregarFavoritos();
    atualizarContadores();
}

function carregarFavoritos() {
    if (!listaFavoritos) return;

    const produtos = obterProdutos();
    const idsFavoritos = obterFavoritos();

    listaFavoritos.innerHTML = "";

    const produtosFavoritos = produtos.filter(produto =>
        idsFavoritos.includes(obterIdProduto(produto))
    );

    if (produtosFavoritos.length === 0) {
        listaFavoritos.appendChild(
            criarElemento(
                "p",
                "mensagem-vazia",
                "Você ainda não adicionou favoritos."
            )
        );
        return;
    }

    produtosFavoritos.forEach(produto => {
        listaFavoritos.appendChild(criarCartaoProduto(produto));
    });
}

// ======================================
// CARRINHO
// ======================================

function adicionarAoCarrinho(id) {
    const produto = obterProdutos().find(
        item => obterIdProduto(item) === id
    );

    if (!produto) return;

    const carrinho = obterCarrinho();
    const itemExistente = carrinho.find(item => item.id === id);

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id,
            produto,
            quantidade: 1
        });
    }

    salvarDados(CHAVE_CARRINHO, carrinho);
    carregarCarrinho();
    atualizarContadores();
}

function alterarQuantidade(id, variacao) {
    const carrinho = obterCarrinho();
    const item = carrinho.find(produto => produto.id === id);

    if (!item) return;

    item.quantidade += variacao;

    const carrinhoAtualizado = carrinho.filter(
        produto => produto.quantidade > 0
    );

    salvarDados(CHAVE_CARRINHO, carrinhoAtualizado);
    carregarCarrinho();
    atualizarContadores();
}

function removerDoCarrinho(id) {
    const carrinhoAtualizado = obterCarrinho().filter(
        item => item.id !== id
    );

    salvarDados(CHAVE_CARRINHO, carrinhoAtualizado);
    carregarCarrinho();
    atualizarContadores();
}

function carregarCarrinho() {
    if (!listaCarrinho) return;

    const carrinho = obterCarrinho();
    listaCarrinho.innerHTML = "";

    if (carrinho.length === 0) {
        listaCarrinho.appendChild(
            criarElemento("p", "mensagem-vazia", "Seu carrinho está vazio.")
        );

        const resumoVazio = document.getElementById("resumo-carrinho");
        if (resumoVazio) resumoVazio.hidden = true;

        return;
    }

    let total = 0;

    carrinho.forEach(item => {
        const produto = item.produto || {};
        const quantidade = Math.max(1, Number(item.quantidade) || 1);
        const precoUnitario = Number(produto.preco) || 0;
        const subtotal = precoUnitario * quantidade;

        total += subtotal;

        const linha = criarElemento("div", "item-carrinho");
        const informacoes = criarElemento("div", "info-item-carrinho");

        informacoes.appendChild(
            criarElemento("strong", "nome-item-carrinho", produto.nome || "Produto")
        );
        informacoes.appendChild(
            criarElemento(
                "span",
                "preco-item-carrinho",
                `${formatarPreco(precoUnitario)} cada`
            )
        );
        informacoes.appendChild(
            criarElemento("span", "subtotal-item-carrinho", `Subtotal: ${formatarPreco(subtotal)}`)
        );

        const controles = criarElemento("div", "controles-carrinho");

        const diminuir = criarElemento("button", "btn-quantidade", "−");
        diminuir.type = "button";
        diminuir.dataset.acao = "diminuir";
        diminuir.dataset.idProduto = item.id;
        diminuir.setAttribute("aria-label", "Diminuir quantidade");

        const numero = criarElemento("span", "quantidade-item", String(quantidade));

        const aumentar = criarElemento("button", "btn-quantidade", "+");
        aumentar.type = "button";
        aumentar.dataset.acao = "aumentar";
        aumentar.dataset.idProduto = item.id;
        aumentar.setAttribute("aria-label", "Aumentar quantidade");

        const remover = criarElemento("button", "btn-remover", "Remover");
        remover.type = "button";
        remover.dataset.acao = "remover";
        remover.dataset.idProduto = item.id;

        controles.append(diminuir, numero, aumentar, remover);
        linha.append(informacoes, controles);
        listaCarrinho.appendChild(linha);
    });

    const resumo = document.getElementById("resumo-carrinho");
    const totalElemento = document.getElementById("total-carrinho");

    if (resumo) resumo.hidden = false;
    if (totalElemento) totalElemento.textContent = formatarPreco(total);
}

// ======================================
// CONTADORES DA NAVEGAÇÃO
// ======================================

function atualizarContadores() {
    atualizarFlutuante();
    const contadorFavoritos = document.getElementById("contador-favoritos");
    const contadorCarrinho = document.getElementById("contador-carrinho");

    if (contadorFavoritos) {
        contadorFavoritos.textContent = obterFavoritos().length;
    }

    if (contadorCarrinho) {
        const quantidade = obterCarrinho().reduce(
            (soma, item) => soma + (Number(item.quantidade) || 0),
            0
        );
        contadorCarrinho.textContent = quantidade;
    }
}

// ======================================
// EVENTOS DOS BOTÕES
// ======================================

// Delegação de eventos: funciona tanto no catálogo quanto nos favoritos.
document.addEventListener("click", event => {
    const botao = event.target.closest("button[data-acao]");
    if (!botao) return;

    const acao = botao.dataset.acao;
    const id = botao.dataset.idProduto;

    if (acao === "favoritar") {
        alternarFavorito(id);
    }

    if (acao === "adicionar-carrinho") {
        adicionarAoCarrinho(id);
    }

    if (acao === "aumentar") {
        alterarQuantidade(id, 1);
    }

    if (acao === "diminuir") {
        alterarQuantidade(id, -1);
    }

    if (acao === "remover") {
        removerDoCarrinho(id);
    }
});

// ======================================
// PESQUISA, CATEGORIAS E ORDENAÇÃO
// ======================================

if (pesquisaProduto) {
    pesquisaProduto.addEventListener("input", carregarProdutos);
}

document.querySelectorAll(".categoria").forEach(botao => {
    botao.addEventListener("click", () => {
        categoriaSelecionada = botao.textContent.trim();

        document.querySelectorAll(".categoria").forEach(item => {
            item.classList.remove("ativo");
        });

        botao.classList.add("ativo");
        carregarProdutos();
    });
});

if (ordenarPreco) {
    ordenarPreco.addEventListener("change", carregarProdutos);
}

// ======================================
// ATUALIZAÇÃO ENTRE ABAS
// ======================================

window.addEventListener("storage", event => {
    if ([CHAVE_PRODUTOS, CHAVE_FAVORITOS, CHAVE_CARRINHO].includes(event.key)) {
        carregarProdutos();
        carregarFavoritos();
        carregarCarrinho();
        atualizarContadores();
    }
});

// ======================================
// INICIALIZAÇÃO
// ======================================

carregarProdutos();
carregarFavoritos();
carregarCarrinho();
atualizarContadores();

// ======================================
// CARRINHO FLUTUANTE E CHECKOUT SIMULADO
// ======================================
const painel = document.getElementById("carrinho");
const checkout = document.getElementById("checkout");
const confirmado = document.getElementById("pedido-confirmado");
const finalizar = document.getElementById("finalizar-compra");
function abrirCarrinho() { if (!painel.open) painel.showModal(); }
document.getElementById("carrinho-flutuante").addEventListener("click", abrirCarrinho);
document.getElementById("nav-carrinho").addEventListener("click", event => { event.preventDefault(); abrirCarrinho(); });
document.getElementById("fechar-carrinho").addEventListener("click", () => painel.close());
function atualizarFlutuante() {
    const itens = obterCarrinho();
    document.getElementById("contador-flutuante").textContent = itens.reduce((s,i) => s + Number(i.quantidade),0);
    document.getElementById("finalizar-compra").disabled = !itens.length;
    document.getElementById("total-checkout").textContent = formatarPreco(itens.reduce((s,i) => s + Number(i.produto.preco)*Number(i.quantidade),0));
}
const erroPedido = document.getElementById("erro-pedido");
finalizar.addEventListener("click", () => {
    if (!obterCarrinho().length) return;
    erroPedido.hidden = true;
    atualizarFlutuante();
    painel.close();
    checkout.showModal();
});
document.getElementById("voltar-carrinho").addEventListener("click", () => { checkout.close(); abrirCarrinho(); });
document.getElementById("form-pedido").addEventListener("submit", event => {
    event.preventDefault();
    const carrinho = obterCarrinho();
    if (!carrinho.length) { checkout.close(); abrirCarrinho(); return; }
    erroPedido.hidden = true;

    const pagamento = event.currentTarget.elements.pagamento.value;
    let pedido;
    try {
        // Salva uma cópia dos itens antes de limpar o carrinho.
        pedido = historicoCompras.registrar(carrinho, pagamento);
    } catch {
        erroPedido.textContent = "Não foi possível salvar o pedido. O carrinho foi mantido. Confira se o navegador permite salvar dados deste site e tente novamente.";
        erroPedido.hidden = false;
        return;
    }

    document.getElementById("resumo-pedido").textContent = "Total simulado: " + formatarPreco(pedido.totalCentavos / 100);
    salvarDados(CHAVE_CARRINHO, []);
    carregarCarrinho();
    atualizarContadores();
    event.currentTarget.reset();
    checkout.close();
    confirmado.showModal();
});
document.getElementById("continuar-comprando").addEventListener("click", () => confirmado.close());
atualizarFlutuante();
