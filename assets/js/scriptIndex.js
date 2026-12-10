// ======================================
// ADEGA DE MOC - LOJA
// Catálogo, favoritos e carrinho
// ======================================

const listaProdutos = document.getElementById("lista-produtos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const ordenarPreco = document.getElementById("ordenarPreco");
const listaFavoritos = document.getElementById("lista-favoritos");
const listaCarrinho = document.getElementById("lista-carrinho");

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

const { obterIdProduto, obterEstoque, dataDeHoje, ofertaAtiva, precoAtual } = window.Catalogo;
const destaqueOfertas = document.getElementById("destaque-ofertas");
const verOfertasDoDia = document.getElementById("ver-ofertas-do-dia");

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
    const preco = criarElemento("div", "preco");
    if (ofertaAtiva(produto)) {
        artigo.appendChild(criarElemento("span", "selo-oferta", "Promoção do Dia"));
        preco.appendChild(criarElemento("del", "preco-anterior", formatarPreco(produto.preco)));
    }
    preco.appendChild(criarElemento("span", "", formatarPreco(precoAtual(produto))));
    artigo.appendChild(preco);

    const estoque = obterEstoque(produto);
    if (!estoque) artigo.appendChild(criarElemento("p", "estoque-esgotado", "Esgotado"));
    // Botão de adicionar ao carrinho.
    const botaoCarrinho = criarElemento(
        "button",
        "btn-comprar",
        estoque ? "Adicionar ao carrinho" : "Indisponível"
    );
    botaoCarrinho.type = "button";
    botaoCarrinho.disabled = estoque === 0;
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

    const produtos = window.Catalogo.listar();
    const hoje = dataDeHoje();
    const temOfertas = produtos.some(produto => ofertaAtiva(produto, hoje) && obterEstoque(produto) > 0);
    destaqueOfertas.hidden = !temOfertas;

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
                    (a, b) => precoAtual(a, hoje) - precoAtual(b, hoje)
                );
                break;

            case "maior":
                produtosOrdenados.sort(
                    (a, b) => precoAtual(b, hoje) - precoAtual(a, hoje)
                );
                break;

            case "promocao":
                produtosOrdenados = produtosOrdenados.filter(
                    produto => produto.promocao === true || ofertaAtiva(produto, hoje)
                );
                break;

            case "oferta-do-dia":
                produtosOrdenados = produtosOrdenados.filter(
                    produto => ofertaAtiva(produto, hoje) && obterEstoque(produto) > 0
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
                : ordenarPreco.value === "oferta-do-dia" && !temOfertas
                    ? "Nenhuma oferta disponível hoje."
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

    const produtos = window.Catalogo.listar();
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

function mensagemCarrinho(texto) {
    document.getElementById("mensagem-carrinho").textContent = texto;
}

function incluirNoCarrinho(carrinho, produto, quantidade) {
    const id = obterIdProduto(produto);
    const existente = carrinho.find(item => item.id === id);
    const atual = Number(existente?.quantidade) || 0;
    const disponivel = Math.max(0, obterEstoque(produto) - atual);
    const adicionar = Math.min(disponivel, quantidade);
    if (adicionar > 0) {
        if (existente) Object.assign(existente, { produto, quantidade: atual + adicionar });
        else carrinho.push({ id, produto, quantidade: adicionar });
    }
    return adicionar;
}

function adicionarAoCarrinho(id) {
    const produto = window.Catalogo.listar().find(item => obterIdProduto(item) === id);
    if (!produto) return;
    const carrinho = obterCarrinho();
    if (!incluirNoCarrinho(carrinho, produto, 1)) {
        mensagemCarrinho("Você já atingiu o limite de estoque de " + produto.nome + ".");
        abrirCarrinho();
        return;
    }
    mensagemCarrinho("");
    salvarDados(CHAVE_CARRINHO, carrinho);
    carregarCarrinho();
    atualizarContadores();
}

function alterarQuantidade(id, variacao) {
    if (variacao > 0) return adicionarAoCarrinho(id);
    const carrinho = obterCarrinho();
    const item = carrinho.find(produto => produto.id === id);
    if (!item) return;
    item.quantidade = Number(item.quantidade) + variacao;
    mensagemCarrinho("");
    salvarDados(CHAVE_CARRINHO, carrinho.filter(produto => produto.quantidade > 0));
    carregarCarrinho();
    atualizarContadores();
}

function removerDoCarrinho(id) {
    mensagemCarrinho("");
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
    const catalogo = window.Catalogo.listar();

    carrinho.forEach(item => {
        const produtoAtual = catalogo.find(produto => obterIdProduto(produto) === String(item.id));
        const produto = produtoAtual || item.produto || {};
        const quantidade = Math.max(1, Number(item.quantidade) || 1);
        const precoUnitario = (produtoAtual ? precoAtual(produtoAtual) : Number(produto.preco)) || 0;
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
        aumentar.disabled = !produtoAtual || quantidade >= obterEstoque(produtoAtual);
        if (!produtoAtual || quantidade > obterEstoque(produtoAtual)) {
            informacoes.appendChild(criarElemento("span", "", produtoAtual
                ? "Disponível agora: " + obterEstoque(produtoAtual)
                : "Produto indisponível. Remova para continuar."));
        }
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
    if ([window.Catalogo.CHAVE, CHAVE_FAVORITOS, CHAVE_CARRINHO].includes(event.key)) {
        const anterior = totalCheckoutExibido;
        carregarProdutos();
        carregarFavoritos();
        carregarCarrinho();
        atualizarContadores();
        if (checkout.open && anterior !== totalCheckoutExibido) avisarMudancaDeTotal();
    }
});

// ======================================
// CARRINHO FLUTUANTE E CHECKOUT SIMULADO
// ======================================
const painel = document.getElementById("carrinho");
const checkout = document.getElementById("checkout");
const confirmado = document.getElementById("pedido-confirmado");
const painelCompras = document.getElementById("minhas-compras");

function prepararCarrinho(carrinho, catalogo) {
    const quantidades = new Map();
    const hoje = dataDeHoje();
    return carrinho.map(item => {
        const id = String(item.id);
        const produto = catalogo.find(atual => obterIdProduto(atual) === id);
        const quantidade = Number(item.quantidade);
        const acumulado = (quantidades.get(id) || 0) + quantidade;
        if (!produto || !Number.isSafeInteger(quantidade) || quantidade < 1 || acumulado > obterEstoque(produto)) {
            throw new Error("Revise a disponibilidade de " + (produto?.nome || item.produto?.nome || "um item") + " no carrinho.");
        }
        quantidades.set(id, acumulado);
        return { id, produto: { ...produto, preco: precoAtual(produto, hoje) }, quantidade };
    });
}

window.addEventListener("repetir-pedido", event => {
    const catalogo = window.Catalogo.listar();
    const carrinho = obterCarrinho();
    const avisos = [];
    let adicionados = 0;
    for (const item of event.detail) {
        if (!Number.isSafeInteger(item.quantidade) || item.quantidade < 1) continue;
        const porNome = () => catalogo.filter(produto => produto.nome === item.nome);
        const procurarAntigo = () => {
            const encontrados = porNome();
            return encontrados.length === 1 ? encontrados[0] : null;
        };
        // Pedidos anteriores a esta versão não têm ID; só usamos um nome sem duplicatas.
        const produto = item.id
            ? catalogo.find(produto => obterIdProduto(produto) === item.id)
            : procurarAntigo();
        const nome = produto?.nome || item.nome;
        const adicionado = produto ? incluirNoCarrinho(carrinho, produto, item.quantidade) : 0;
        adicionados += adicionado;
        if (adicionado < item.quantidade) {
            avisos.push(nome + ": " + (adicionado
                ? adicionado + " de " + item.quantidade + " unidade(s) adicionada(s)."
                : "nenhuma unidade disponível para adicionar."));
        }
    }
    if (!adicionados) {
        document.getElementById("mensagem-recompra").textContent = avisos.join("\n") || "Não foi possível repetir este pedido.";
        return;
    }
    try {
        salvarDados(CHAVE_CARRINHO, carrinho);
    } catch {
        document.getElementById("mensagem-recompra").textContent = "Não foi possível salvar o carrinho.";
        return;
    }
    painelCompras.close();
    mensagemCarrinho(["Itens adicionados com os preços atuais.", ...avisos].join("\n"));
    carregarCarrinho();
    atualizarContadores();
    abrirCarrinho();
});
const finalizar = document.getElementById("finalizar-compra");
const campoCupom = document.getElementById("codigo-cupom");
const mensagemCupom = document.getElementById("mensagem-cupom");
const botaoAplicarCupom = document.getElementById("aplicar-cupom");
const botaoRemoverCupom = document.getElementById("remover-cupom");
let cupomAplicado = "";
let totalCheckoutExibido = null;

function mostrarMensagemCupom(mensagem, erro = false) {
    mensagemCupom.textContent = mensagem;
    mensagemCupom.dataset.erro = String(erro);
    if (erro) campoCupom.setAttribute("aria-invalid", "true");
    else campoCupom.removeAttribute("aria-invalid");
}

function limparCupom() {
    cupomAplicado = "";
    campoCupom.value = "";
    campoCupom.readOnly = false;
    botaoAplicarCupom.hidden = false;
    botaoRemoverCupom.hidden = true;
    mostrarMensagemCupom("");
}

function aplicarCupom() {
    if (cupomAplicado) return;
    const codigo = resumoPedido.normalizarCupom(campoCupom.value);
    if (!codigo) {
        mostrarMensagemCupom("Digite um cupom.", true);
        return;
    }
    const itens = obterCarrinho();
    if (!itens.length) {
        mostrarMensagemCupom("Adicione um item antes de aplicar o cupom.", true);
        return;
    }
    try {
        const resumo = resumoPedido.calcular(itens, codigo);
        cupomAplicado = resumo.cupom;
        campoCupom.value = cupomAplicado;
        campoCupom.readOnly = true;
        botaoAplicarCupom.hidden = true;
        botaoRemoverCupom.hidden = false;
        mostrarMensagemCupom("Cupom aplicado: " + resumo.percentual + "% de desconto.");
        atualizarFlutuante();
        botaoRemoverCupom.focus();
    } catch {
        mostrarMensagemCupom("Cupom inválido ou carrinho indisponível.", true);
        campoCupom.focus();
    }
}

botaoAplicarCupom.addEventListener("click", aplicarCupom);
botaoRemoverCupom.addEventListener("click", () => {
    limparCupom();
    atualizarFlutuante();
    campoCupom.focus();
});
campoCupom.addEventListener("input", () => mostrarMensagemCupom(""));
campoCupom.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        aplicarCupom();
    }
});

function abrirCarrinho() {
    carregarCarrinho();
    if (!painel.open) painel.showModal();
}
document.getElementById("carrinho-flutuante").addEventListener("click", abrirCarrinho);
document.getElementById("nav-carrinho").addEventListener("click", event => { event.preventDefault(); abrirCarrinho(); });
document.getElementById("fechar-carrinho").addEventListener("click", () => painel.close());
function atualizarFlutuante() {
    const itens = obterCarrinho();
    document.getElementById("contador-flutuante").textContent = itens.reduce((s,i) => s + Number(i.quantidade),0);
    document.getElementById("finalizar-compra").disabled = !itens.length;
    if (!itens.length && cupomAplicado) limparCupom();
    const subtotal = document.getElementById("subtotal-checkout");
    const desconto = document.getElementById("desconto-checkout");
    const linhaDesconto = document.getElementById("linha-desconto");
    const total = document.getElementById("total-checkout");
    try {
        const resumo = resumoPedido.calcular(prepararCarrinho(itens, window.Catalogo.listar()), cupomAplicado);
        subtotal.textContent = formatarPreco(resumo.subtotalCentavos / 100);
        desconto.textContent = "−" + formatarPreco(resumo.descontoCentavos / 100);
        linhaDesconto.hidden = !resumo.cupom;
        total.textContent = formatarPreco(resumo.totalCentavos / 100);
        totalCheckoutExibido = resumo.totalCentavos;
    } catch {
        subtotal.textContent = total.textContent = "Indisponível";
        totalCheckoutExibido = null;
        linhaDesconto.hidden = true;
    }
}
const erroPedido = document.getElementById("erro-pedido");
function avisarMudancaDeTotal() {
    erroPedido.textContent = "O total mudou. Confira o novo valor antes de confirmar.";
    erroPedido.hidden = false;
}
finalizar.addEventListener("click", () => {
    const itens = obterCarrinho();
    if (!itens.length) return;
    try {
        prepararCarrinho(itens, window.Catalogo.listar());
    } catch (erro) {
        mensagemCarrinho(erro.message);
        return;
    }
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
    const produtosAnteriores = window.Catalogo.listar();
    let itens;
    let totalAtual;
    try {
        itens = prepararCarrinho(carrinho, produtosAnteriores);
        totalAtual = resumoPedido.calcular(itens, cupomAplicado).totalCentavos;
    } catch (erro) {
        erroPedido.textContent = erro.message;
        erroPedido.hidden = false;
        return;
    }
    if (totalAtual !== totalCheckoutExibido) {
        atualizarFlutuante();
        avisarMudancaDeTotal();
        return;
    }
    let pedido;
    let estoqueSalvo = false;
    try {
        const comprado = new Map();
        for (const item of itens) comprado.set(item.id, (comprado.get(item.id) || 0) + item.quantidade);
        const atualizado = produtosAnteriores.map(produto => {
            const quantidade = comprado.get(obterIdProduto(produto));
            return quantidade ? { ...produto, estoque: obterEstoque(produto) - quantidade } : produto;
        });
        window.Catalogo.salvar(atualizado);
        estoqueSalvo = true;
        pedido = historicoCompras.registrar(itens, pagamento, cupomAplicado);
    } catch {
        let aviso = "Não foi possível salvar o pedido. O carrinho foi mantido.";
        if (estoqueSalvo) {
            try { window.Catalogo.salvar(produtosAnteriores); }
            catch { aviso += " Confira o estoque no painel antes de tentar novamente."; }
        }
        erroPedido.textContent = aviso;
        erroPedido.hidden = false;
        return;
    }

    document.getElementById("resumo-pedido").textContent = "Total simulado: " + formatarPreco(pedido.totalCentavos / 100);
    salvarDados(CHAVE_CARRINHO, []);
    mensagemCarrinho("");
    carregarProdutos();
    carregarFavoritos();
    carregarCarrinho();
    atualizarContadores();
    event.currentTarget.reset();
    limparCupom();
    checkout.close();
    confirmado.showModal();
});
document.getElementById("continuar-comprando").addEventListener("click", () => confirmado.close());
carregarProdutos();
carregarFavoritos();
carregarCarrinho();
atualizarContadores();

verOfertasDoDia.addEventListener("click", () => {
    pesquisaProduto.value = "";
    document.querySelector(".categoria").click(); // A primeira categoria é Todos.
    ordenarPreco.value = "oferta-do-dia";
    carregarProdutos();
});

let dataDaVitrine = dataDeHoje();
function atualizarNaViradaDoDia() {
    const hoje = dataDeHoje();
    if (hoje === dataDaVitrine) return;
    dataDaVitrine = hoje;
    const anterior = totalCheckoutExibido;
    carregarProdutos();
    carregarFavoritos();
    carregarCarrinho();
    atualizarContadores();
    if (checkout.open && anterior !== totalCheckoutExibido) avisarMudancaDeTotal();
}
document.addEventListener("visibilitychange", atualizarNaViradaDoDia);
setInterval(atualizarNaViradaDoDia, 5000);
