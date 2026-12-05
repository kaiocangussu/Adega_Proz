// Dados fictícios usados apenas para demonstrar o projeto.
(() => {
    const chave = "Produtos";

    // getItem retorna null só quando a chave não existe.
    // Um catálogo salvo como [] foi esvaziado e deve continuar vazio.
    try {
        if (localStorage.getItem(chave) !== null) return;

        const produtosDemo = [
            { id: "demo-vinho", nome: "Vinho Tinto Serra Clara", preco: 49.90, categoria: "Vinhos", imagem: "assets/img/demo-vinho.svg" },
            { id: "demo-cerveja", nome: "Cerveja Pilsen Brisa", preco: 7.50, categoria: "Cervejas", imagem: "assets/img/demo-cerveja.svg", promocao: true },
            { id: "demo-destilado", nome: "Gin Ipê do Norte", preco: 69.90, categoria: "Destilados", imagem: "assets/img/demo-gin.svg" },
            { id: "demo-suco", nome: "Suco de Uva Flor da Serra", preco: 12.90, categoria: "Outras bebidas", imagem: "assets/img/demo-suco.svg", promocao: true }
        ];

        localStorage.setItem(chave, JSON.stringify(produtosDemo));
    } catch (erro) {
        console.warn("Não foi possível iniciar o catálogo de demonstração.", erro);
    }
})();
