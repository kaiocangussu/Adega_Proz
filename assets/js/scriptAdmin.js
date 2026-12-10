
// ======================================
// ADEGA DE MOC - ADMINISTRAÇÃO
// Cadastro, edição, imagens e exclusão
// ======================================

const formCadastro = document.getElementById("formCadastro");
const listaProdutos = document.getElementById("itens");

const campoImagem = document.getElementById("imagemProduto");
const previewImagem = document.getElementById("previewImagem");
const textoPreview = document.getElementById("textoPreview");

let isEditando = null;
let imagemSelecionada = null;

// ======================================
// COMPRIMIR IMAGEM
// ======================================

function comprimirImagem(arquivo) {

    return new Promise((resolve, reject) => {

        if (!arquivo.type.startsWith("image/")) {
            reject(new Error("Selecione um arquivo de imagem."));
            return;
        }

        if (arquivo.size > 8 * 1024 * 1024) {
            reject(new Error("A imagem deve ter no máximo 8 MB."));
            return;
        }

        const leitor = new FileReader();

        leitor.onload = () => {

            const imagem = new Image();

            imagem.onload = () => {

                const tamanhoMaximo = 500;

                let largura = imagem.width;
                let altura = imagem.height;

                if (largura > tamanhoMaximo || altura > tamanhoMaximo) {

                    const proporcao = Math.min(
                        tamanhoMaximo / largura,
                        tamanhoMaximo / altura
                    );

                    largura = Math.round(largura * proporcao);
                    altura = Math.round(altura * proporcao);
                }

                const canvas = document.createElement("canvas");

                canvas.width = largura;
                canvas.height = altura;

                const contexto = canvas.getContext("2d");

                contexto.fillStyle = "#ffffff";
                contexto.fillRect(0, 0, largura, altura);

                contexto.drawImage(
                    imagem,
                    0,
                    0,
                    largura,
                    altura
                );

                const imagemFinal = canvas.toDataURL(
                    "image/jpeg",
                    0.60
                );

                resolve(imagemFinal);
            };

            imagem.onerror = () => {
                reject(new Error("Não foi possível carregar a imagem."));
            };

            imagem.src = leitor.result;
        };

        leitor.onerror = () => {
            reject(new Error("Erro ao ler o arquivo."));
        };

        leitor.readAsDataURL(arquivo);
    });
}

// ======================================
// PRÉ-VISUALIZAÇÃO
// ======================================

campoImagem.addEventListener("change", async () => {

    const arquivo = campoImagem.files[0];

    if (!arquivo) return;

    try {

        imagemSelecionada = await comprimirImagem(arquivo);

        previewImagem.src = imagemSelecionada;
        previewImagem.style.display = "block";

        textoPreview.style.display = "none";

    } catch (erro) {

        alert(erro.message);

        campoImagem.value = "";
        imagemSelecionada = null;
    }
});

// ======================================
// LIMPAR FORMULÁRIO
// ======================================

formCadastro.addEventListener("reset", () => {

    isEditando = null;
    imagemSelecionada = null;

    campoImagem.value = "";

    previewImagem.src = "";
    previewImagem.style.display = "none";

    textoPreview.style.display = "block";
});

// ======================================
// CADASTRAR E EDITAR
// ======================================

formCadastro.addEventListener("submit", async (event) => {

    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();

    const preco = Number(
        document.getElementById("preco").value
            .replace(",", ".")
            .replace(/[^\d.]/g, "")
    );

    const dataOferta = document.getElementById("data-oferta").value;
    const valorOferta = document.getElementById("preco-oferta").value;
    const precoOferta = Number(valorOferta);
    if ((dataOferta || valorOferta) && (!dataOferta || !valorOferta ||
        !Number.isFinite(precoOferta) || precoOferta < 0.01 ||
        Math.round(precoOferta * 100) >= Math.round(preco * 100))) {
        alert("Preencha a data e informe um preço promocional menor que o preço normal.");
        return;
    }

    const categoria = document.getElementById("categoria").value.trim();
    const campoEstoque = document.getElementById("estoque");
    const estoque = Number(campoEstoque.value);

    if (
        !nome ||
        !categoria ||
        campoEstoque.value === "" || !Number.isSafeInteger(estoque) || estoque < 0 ||
        !Number.isFinite(preco) ||
        preco <= 0
    ) {
        alert("Preencha todos os campos corretamente!");
        return;
    }

    const produtos = window.Catalogo.listar();

    const produtoAnterior = isEditando !== null
        ? produtos[isEditando]
        : null;

    // Preservar imagem anterior quando não houver nova seleção
    let imagem = produtoAnterior?.imagem || "";

    // Converter nova imagem, caso tenha sido selecionada
    if (campoImagem.files.length > 0) {

        try {

            imagem = imagemSelecionada ||
                await comprimirImagem(campoImagem.files[0]);

        } catch (erro) {

            alert(erro.message);
            return;
        }
    }

    const produto = {
        ...produtoAnterior,
        id: produtoAnterior ? window.Catalogo.obterIdProduto(produtoAnterior) : crypto.randomUUID(),
        nome,
        preco,
        categoria,
        estoque,
        ofertaDoDia: dataOferta ? { data: dataOferta, preco: precoOferta } : null,
        imagem
    };

    if (isEditando !== null) {

        produtos[isEditando] = produto;

    } else {

        produtos.push(produto);
    }

    try {

        window.Catalogo.salvar(produtos);

        alert("Produto salvo com sucesso!");

        formCadastro.reset();

        carregarProdutos();

    } catch (erro) {

        alert(
            "Não foi possível salvar o produto. " +
            "O armazenamento pode estar cheio. " +
            "Tente utilizar uma imagem menor."
        );
    }
});

// ======================================
// CARREGAR TABELA
// ======================================

function carregarProdutos() {

    const produtos = window.Catalogo.listar();

    listaProdutos.innerHTML = "";

    if (produtos.length === 0) {

        listaProdutos.innerHTML = `
            <tr>
                <td colspan="6">
                    Nenhum produto cadastrado.
                </td>
            </tr>
        `;

        return;
    }

    produtos.forEach((produto, index) => {

        const linha = document.createElement("tr");

        // Foto
        const colunaImagem = document.createElement("td");

        if (produto.imagem) {

            const foto = document.createElement("img");

            foto.src = produto.imagem;
            foto.alt = produto.nome;
            foto.className = "foto-produto-admin";

            colunaImagem.appendChild(foto);

        } else {

            colunaImagem.textContent = "Sem foto";
        }

        // Nome
        const colunaNome = document.createElement("td");
        colunaNome.textContent = produto.nome;

        // Preço
        const colunaPreco = document.createElement("td");

        colunaPreco.textContent = Number(produto.preco).toLocaleString(
            "pt-BR",
            {
                style: "currency",
                currency: "BRL"
            }
        );

        if (produto.ofertaDoDia) {
            const oferta = produto.ofertaDoDia;
            const detalhe = document.createElement("small");
            const dataFormatada = oferta.data.split("-").reverse().join("/");
            detalhe.textContent = "Oferta " + dataFormatada + ": " + oferta.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
            colunaPreco.append(document.createElement("br"), detalhe);
        }

        // Categoria
        const colunaCategoria = document.createElement("td");
        colunaCategoria.textContent = produto.categoria;

        const colunaEstoque = document.createElement("td");
        colunaEstoque.textContent = window.Catalogo.obterEstoque(produto);

        // Ações
        const colunaAcoes = document.createElement("td");

        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.type = "button";
        botaoEditar.className = "btn-editar";

        botaoEditar.onclick = () => editarProduto(index);

        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.type = "button";
        botaoExcluir.className = "btn-excluir";

        botaoExcluir.onclick = () => excluirProduto(index);

        colunaAcoes.appendChild(botaoEditar);
        colunaAcoes.appendChild(botaoExcluir);

        linha.appendChild(colunaImagem);
        linha.appendChild(colunaNome);
        linha.appendChild(colunaPreco);
        linha.appendChild(colunaCategoria);
        linha.appendChild(colunaEstoque);
        linha.appendChild(colunaAcoes);

        listaProdutos.appendChild(linha);
    });
}

// ======================================
// EDITAR PRODUTO
// ======================================

function editarProduto(index) {

    const produtos = window.Catalogo.listar();

    const produto = produtos[index];

    if (!produto) return;

    document.getElementById("nome").value = produto.nome;
    document.getElementById("preco").value = produto.preco;
    document.getElementById("categoria").value = produto.categoria;
    document.getElementById("estoque").value = window.Catalogo.obterEstoque(produto);
    document.getElementById("data-oferta").value = produto.ofertaDoDia?.data || "";
    document.getElementById("preco-oferta").value = produto.ofertaDoDia?.preco ?? "";

    isEditando = index;
    imagemSelecionada = null;

    campoImagem.value = "";

    if (produto.imagem) {

        previewImagem.src = produto.imagem;
        previewImagem.style.display = "block";

        textoPreview.style.display = "none";

    } else {

        previewImagem.style.display = "none";
        textoPreview.style.display = "block";
    }

    formCadastro.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ======================================
// EXCLUIR PRODUTO
// ======================================

function excluirProduto(index) {

    if (!confirm("Tem certeza que deseja excluir este produto?")) {
        return;
    }

    const produtos = window.Catalogo.listar();

    produtos.splice(index, 1);

    window.Catalogo.salvar(produtos);

    if (isEditando === index) {

        formCadastro.reset();

    } else if (isEditando !== null && isEditando > index) {

        isEditando--;
    }

    carregarProdutos();
}

// ======================================
// INICIALIZAR
// ======================================

carregarProdutos();

// Atualiza a tabela quando uma compra em outra aba muda o estoque.
window.addEventListener("storage", event => {
    if (event.key === window.Catalogo.CHAVE) {
        // Cancela uma edição desatualizada antes de redesenhar a tabela.
        if (isEditando !== null) formCadastro.reset();
        carregarProdutos();
    }
});
