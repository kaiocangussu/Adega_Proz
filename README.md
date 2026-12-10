# Adega de Moc
## Minhas compras

Depois de confirmar uma compra simulada, abra **Minhas compras** pelo menu ou pela tela de confirmação. O painel mostra os pedidos mais recentes primeiro, com data, itens, quantidades, valores e forma de pagamento simulada.

O arquivo `assets/js/historico-compras.js` cria uma cópia dos itens e calcula o total em centavos antes de salvar em `localStorage`, na chave `PedidosAdega`. O checkout registra o pedido antes de esvaziar o carrinho. Nome e endereço do formulário não são gravados. O histórico não sincroniza entre navegadores, perfis ou endereços do site. Pedidos feitos antes desta atualização não têm como aparecer retroativamente.

## Catálogo

`assets/js/catalogo.js` é usado pela loja (`index.html`) e pelo painel (`admin.html`). Na primeira visita, ele cadastra quatro produtos fictícios. As duas páginas usam a chave `Produtos` do `localStorage`: os itens já salvos são preservados, inclusive se você excluir todos. Abra as duas páginas no mesmo endereço e navegador para ver as mudanças do painel na loja.

## Cupom de desconto

No checkout simulado, use `ADEGA10` e clique em **Aplicar** para ganhar 10% de desconto sobre os itens. O mesmo cálculo em centavos é usado no resumo e no histórico. O cupom pode ser removido antes de confirmar e não é reaproveitado no pedido seguinte. Exemplo: 2 vinhos de R$ 49,90 + 1 cerveja de R$ 7,50 = R$ 107,30; com cupom, R$ 96,57. Regra de demonstração que roda no navegador, não adequada para vendas reais sem validação no servidor.

## Estoque e recompra

O painel permite informar o estoque por produto. Produtos antigos sem estoque cadastrado começam com 10 unidades nesta demo. O carrinho respeita a quantidade disponível e confirmar o pedido simulado dá baixa no estoque. Em **Minhas compras**, **Comprar de novo** usa o catálogo e os preços atuais, sem repetir o cupom nem confirmar uma nova compra. Se houver menos unidades disponíveis, adiciona as que couberem e avisa. Pedidos antigos sem ID só são associados quando há um único produto com o mesmo nome. Tudo roda no navegador; não é um controle de estoque para vendas reais.

## Promoção do Dia

No painel, edite um produto e preencha a data da oferta e o preço promocional, menor que o normal. A oferta vale nesse dia, pelo horário de Brasília, e o preço normal volta depois. Na loja, a oferta tem destaque e pode ser filtrada em **Promoção do Dia**. O carrinho e o checkout usam o preço vigente; pedidos antigos preservam o valor pago. O cupom acadêmico `ADEGA10` pode ser usado sobre o preço promocional. A configuração é local ao navegador, como o restante do catálogo.

## Carrossel da página inicial

O carrossel mostra a oferta vigente (ou o banner do cupom ADEGA10) e até três produtos em estoque com imagem cadastrada. O JavaScript fica em `assets/js/carrossel.js`, e o visual em `assets/css/carrossel.css`. Dá para navegar com as setas e pausar; a preferência do dispositivo por movimento reduzido desativa a rotação inicial.
