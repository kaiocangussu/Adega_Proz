# MerceariaProz
## Minhas compras

Depois de confirmar uma compra simulada, abra **Minhas compras** pelo menu ou pela tela de confirmação. O painel mostra os pedidos mais recentes primeiro, com data, itens, quantidades, valores e forma de pagamento simulada.

O arquivo `assets/js/historico-compras.js` cria uma cópia dos itens e calcula o total em centavos antes de salvar em `localStorage`, na chave `PedidosAdega`. O checkout registra o pedido antes de esvaziar o carrinho. Nome e endereço do formulário não são gravados. O histórico não sincroniza entre navegadores, perfis ou endereços do site. Pedidos feitos antes desta atualização não têm como aparecer retroativamente.
