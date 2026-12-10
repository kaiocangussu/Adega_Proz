// Valores em centavos: R$ 7,50 vira 750.
const resumoPedido = (() => {
    const CUPONS = new Map([["ADEGA10", 10]]);
    const normalizarCupom = codigo => codigo.trim().toUpperCase();

    function calcular(carrinho, codigo = "") {
        const cupom = normalizarCupom(codigo);
        const percentual = CUPONS.get(cupom) ?? 0;
        if (cupom && !percentual) throw new Error("Cupom inválido");

        const itens = carrinho.map(({ id, produto, quantidade }) => ({
            id: String(id ?? window.Catalogo.obterIdProduto(produto)),
            nome: produto.nome,
            quantidade: Number(quantidade),
            precoCentavos: Math.round(Number(produto.preco) * 100)
        }));
        if (!itens.every(item =>
            typeof item.nome === "string" &&
            Number.isSafeInteger(item.quantidade) && item.quantidade > 0 &&
            Number.isSafeInteger(item.precoCentavos) && item.precoCentavos >= 0
        )) throw new Error("Item inválido");

        const subtotalCentavos = itens.reduce(
            (soma, item) => soma + item.precoCentavos * item.quantidade, 0
        );
        if (!Number.isSafeInteger(subtotalCentavos)) throw new Error("Subtotal inválido");

        // Arredonda o desconto uma vez, depois de somar todos os itens.
        const descontoCentavos = Math.round(subtotalCentavos * (percentual / 100));
        const totalCentavos = subtotalCentavos - descontoCentavos;
        return { itens, subtotalCentavos, descontoCentavos, totalCentavos, cupom, percentual };
    }

    return { normalizarCupom, calcular };
})();
