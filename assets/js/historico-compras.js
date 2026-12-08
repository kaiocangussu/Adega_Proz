// Um pedido guarda os preços do momento da compra, não referências ao catálogo.
const historicoCompras = (() => {
    const CHAVE = "PedidosAdega";
    const painel = document.getElementById("minhas-compras");
    const lista = document.getElementById("lista-compras");
    const confirmado = document.getElementById("pedido-confirmado");
    const nav = document.getElementById("nav-compras");
    const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

    function ler() {
        const texto = localStorage.getItem(CHAVE);
        if (texto === null) return [];
        const pedidos = JSON.parse(texto);
        if (!Array.isArray(pedidos)) throw new Error("Histórico inválido");
        return pedidos;
    }

    function registrar(carrinho, pagamento) {
        if (!["Pix", "Cartão", "Dinheiro"].includes(pagamento) || !carrinho.length) {
            throw new Error("Pedido inválido");
        }

        const itens = carrinho.map(({ produto, quantidade }) => ({
            nome: produto.nome,
            quantidade: Number(quantidade),
            precoCentavos: Math.round(Number(produto.preco) * 100)
        }));
        if (!itens.every(item =>
            typeof item.nome === "string" &&
            Number.isSafeInteger(item.quantidade) && item.quantidade > 0 &&
            Number.isSafeInteger(item.precoCentavos) && item.precoCentavos >= 0
        )) throw new Error("Item inválido");

        const totalCentavos = itens.reduce(
            (total, item) => total + item.precoCentavos * item.quantidade, 0
        );
        if (!Number.isSafeInteger(totalCentavos)) throw new Error("Total inválido");

        const pedido = { data: new Date().toISOString(), pagamento, itens, totalCentavos };
        localStorage.setItem(CHAVE, JSON.stringify([pedido, ...ler()]));
        return pedido;
    }

    function elemento(tag, conteudo, classe) {
        const no = document.createElement(tag);
        no.textContent = conteudo;
        if (classe) no.className = classe;
        return no;
    }

    function mostrar() {
        const conteudo = document.createDocumentFragment();
        try {
            const pedidos = ler();
            if (!pedidos.length) {
                conteudo.append(elemento("p", "Você ainda não tem compras. Seus pedidos simulados vão aparecer aqui depois da confirmação.", "mensagem-vazia"));
            }

            for (const pedido of pedidos) {
                const cartao = elemento("article", "", "compra-cartao");
                const data = elemento("time", dataHora.format(new Date(pedido.data)));
                data.dateTime = pedido.data;
                const titulo = elemento("h3", "Pedido de ");
                titulo.append(data);
                cartao.append(titulo, elemento("p", "Pagamento simulado: " + pedido.pagamento, "compra-pagamento"));

                const itens = elemento("ul", "", "compra-itens");
                for (const item of pedido.itens) {
                    const linha = elemento("li", "");
                    linha.append(
                        elemento("span", item.quantidade + " × " + item.nome),
                        elemento("strong", moeda.format(item.quantidade * item.precoCentavos / 100))
                    );
                    itens.append(linha);
                }
                cartao.append(itens, elemento("p", "Total: " + moeda.format(pedido.totalCentavos / 100), "compra-total"));
                conteudo.append(cartao);
            }
            lista.replaceChildren(conteudo);
        } catch {
            lista.replaceChildren(elemento("p", "O histórico não pôde ser lido neste navegador.", "mensagem-vazia"));
        }
    }

    function abrir() {
        mostrar();
        if (!painel.open) painel.showModal();
    }

    nav.addEventListener("click", abrir);
    document.getElementById("ver-compras").addEventListener("click", () => {
        confirmado.close();
        abrir();
        painel.addEventListener("close", () => nav.focus(), { once: true });
    });
    document.getElementById("fechar-compras").addEventListener("click", () => painel.close());
    window.addEventListener("storage", event => {
        if (painel.open && (event.key === CHAVE || event.key === null)) mostrar();
    });

    return { registrar };
})();
