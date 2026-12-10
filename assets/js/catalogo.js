// Catálogo compartilhado pela loja e pelo painel de administração.
window.Catalogo = (() => {
    const CHAVE = "Produtos";

    // Bebidas fictícias para a primeira visita.
    const produtosDemo = [
        { id: "demo-vinho", nome: "Vinho Tinto Serra Clara", preco: 49.90, categoria: "Vinhos", imagem: "assets/img/demo-vinho.svg" },
        { id: "demo-cerveja", nome: "Cerveja Pilsen Brisa", preco: 7.50, categoria: "Cervejas", imagem: "assets/img/demo-cerveja.svg", promocao: true },
        { id: "demo-destilado", nome: "Gin Ipê do Norte", preco: 69.90, categoria: "Destilados", imagem: "assets/img/demo-gin.svg" },
        { id: "demo-suco", nome: "Suco de Uva Flor da Serra", preco: 12.90, categoria: "Outras bebidas", imagem: "assets/img/demo-suco.svg", promocao: true }
    ];

    function listar() {
        try {
            const produtos = JSON.parse(localStorage.getItem(CHAVE));
            return Array.isArray(produtos) ? produtos : [];
        } catch (erro) {
            console.warn("Não foi possível ler o catálogo.", erro);
            return [];
        }
    }

    function salvar(produtos) {
        localStorage.setItem(CHAVE, JSON.stringify(produtos));
    }

    function iniciar() {
        try {
            // Um catálogo salvo como [] foi esvaziado de propósito.
            if (localStorage.getItem(CHAVE) === null) {
                salvar(produtosDemo);
            }
        } catch (erro) {
            console.warn("Não foi possível iniciar o catálogo de demonstração.", erro);
        }
    }

    return { CHAVE, listar, salvar, iniciar };
})();

window.Catalogo.iniciar();
