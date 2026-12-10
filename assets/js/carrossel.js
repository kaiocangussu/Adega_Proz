// Vitrine do catálogo: uma promoção e até três produtos com imagem.
(() => {
    const vitrine = document.querySelector(".vitrine");
    const palco = document.getElementById("slides-vitrine");
    const controles = document.getElementById("controles-vitrine");
    const pausa = document.getElementById("pausar-vitrine");
    const posicao = document.getElementById("posicao-vitrine");
    const status = document.getElementById("status-vitrine");
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    const catalogo = window.Catalogo;
    const dinheiro = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    let slides = [];
    let indice = 0;
    let rodar = !reduzirMovimento.matches;
    let mouseSobre = false;
    let instanteDaTroca = Date.now();
    let dataAtual = catalogo.dataDeHoje();

    function elemento(tag, classe, texto) {
        const no = document.createElement(tag);
        if (classe) no.className = classe;
        if (texto) no.textContent = texto;
        return no;
    }

    function atualizarControles() {
        controles.hidden = slides.length < 2;
        pausa.textContent = rodar ? "Pausar" : "Reproduzir";
        posicao.textContent = (indice + 1) + " / " + slides.length;
    }

    function montarSlide(anunciar = false) {
        const item = slides[indice];
        const slide = elemento("div", "slide-vitrine");
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "destaque");
        slide.setAttribute("aria-label", (indice + 1) + " de " + slides.length);
        const texto = elemento("div", "texto-vitrine");
        const link = elemento("a", "link-vitrine", item.acao);
        link.href = "#catalogo";
        link.addEventListener("click", () => {
            if (item.tipo === "oferta") {
                document.getElementById("ver-ofertas-do-dia").click();
            } else {
                const busca = document.getElementById("pesquisaProduto");
                busca.value = item.tipo === "produto" ? item.titulo : "";
                document.getElementById("ordenarPreco").value = "padrao";
                document.querySelector(".categoria").click();
            }
        });

        texto.append(
            elemento("p", "selo-vitrine", item.selo),
            elemento("h2", "", item.titulo),
            elemento("p", "detalhe-vitrine", item.detalhe),
            link
        );
        const foto = elemento("img", "imagem-vitrine");
        foto.alt = ""; // O título e a descrição já comunicam o conteúdo da imagem.
        foto.src = item.imagem;
        foto.addEventListener("error", () => {
            if (item.tipo === "oferta") foto.src = "assets/img/banner-oferta.svg";
            else foto.remove();
        }, { once: true });
        slide.append(texto, foto);
        palco.replaceChildren(slide);
        atualizarControles();
        instanteDaTroca = Date.now();
        if (anunciar) status.textContent = item.titulo + ", destaque " + (indice + 1) + " de " + slides.length;
    }

    function atualizarDestaques() {
        const idAnterior = slides[indice]?.id;
        const produtos = catalogo.listar().filter(produto => catalogo.obterEstoque(produto) > 0);
        const oferta = produtos.find(produto => catalogo.ofertaAtiva(produto, dataAtual) && produto.imagem)
            || produtos.find(produto => catalogo.ofertaAtiva(produto, dataAtual));
        const moeda = valor => dinheiro.format(valor);
        const idOferta = oferta ? catalogo.obterIdProduto(oferta) : "";
        const destaque = oferta ? {
            id: "oferta", tipo: "oferta", selo: "OFERTA DE HOJE",
            titulo: "Promoção do Dia",
            detalhe: oferta.nome + " de " + moeda(Number(oferta.preco)) + " por " + moeda(catalogo.precoAtual(oferta, dataAtual)),
            imagem: oferta.imagem || "assets/img/banner-oferta.svg", acao: "Ver ofertas de hoje"
        } : {
            id: "cupom", tipo: "cupom", selo: "CUPOM DA ADEGA",
            titulo: "10% de desconto",
            detalhe: "Use ADEGA10 no checkout simulado.",
            imagem: "assets/img/banner-cupom.svg", acao: "Ver catálogo"
        };

        const produtosEmDestaque = produtos
            .filter(produto => produto.imagem && catalogo.obterIdProduto(produto) !== idOferta)
            .slice(0, 3)
            .map(produto => ({
                id: "produto-" + catalogo.obterIdProduto(produto),
                tipo: "produto", selo: produto.categoria || "DO CATÁLOGO",
                titulo: produto.nome,
                detalhe: moeda(catalogo.precoAtual(produto, dataAtual)),
                imagem: produto.imagem, acao: "Ver no catálogo"
            }));

        const novos = [destaque, ...produtosEmDestaque];
        if (JSON.stringify(novos) === JSON.stringify(slides)) return;
        slides = novos;
        indice = Math.max(0, slides.findIndex(item => item.id === idAnterior));
        montarSlide();
    }

    function mover(direcao, manual = false) {
        if (slides.length < 2) return;
        indice = (indice + direcao + slides.length) % slides.length;
        montarSlide(manual);
    }

    document.getElementById("vitrine-anterior").addEventListener("click", () => mover(-1, true));
    document.getElementById("vitrine-proximo").addEventListener("click", () => mover(1, true));
    pausa.addEventListener("click", () => {
        rodar = pausa.textContent === "Reproduzir";
        instanteDaTroca = Date.now();
        atualizarControles();
    });
    // Pausa ao entrar com o teclado. O usuário pode reativar pelo botão.
    vitrine.addEventListener("focusin", evento => {
        if (vitrine.contains(evento.relatedTarget) || evento.target === pausa) return;
        rodar = false;
        atualizarControles();
    });
    vitrine.addEventListener("mouseenter", () => { mouseSobre = true; });
    vitrine.addEventListener("mouseleave", () => { mouseSobre = false; instanteDaTroca = Date.now(); });
    reduzirMovimento.addEventListener("change", evento => {
        if (evento.matches) { rodar = false; atualizarControles(); }
    });
    window.addEventListener("storage", evento => {
        if (evento.key === catalogo.CHAVE || evento.key === null) atualizarDestaques();
    });
    document.getElementById("form-pedido").addEventListener("submit", atualizarDestaques);
    setInterval(() => {
        const hoje = catalogo.dataDeHoje();
        if (hoje !== dataAtual) { dataAtual = hoje; atualizarDestaques(); }
        if (rodar && !mouseSobre && !document.hidden && Date.now() - instanteDaTroca >= 6500
            && !palco.contains(document.activeElement)) mover(1);
    }, 1000);
    atualizarDestaques();
})();
