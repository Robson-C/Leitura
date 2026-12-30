# Iron Dynasty — importação, coerência e revisão

Atualizado em 2026-12-18 a pedido do Robson.

## Fonte e total confirmado
- Fonte: novellunar.com/novel/iron-dynasty
- Página da obra em 2026-12-18: **832 capítulos**, status ongoing.
- Capítulo 832 existe e tem texto; capítulo 833 retorna "Chapter Not Available".
- O total de 1.178 que vinha da fila do Nerd **não** é o total disponível nesta fonte. Não usar 1.178 como meta desta importação.
- Meta de importação: ler os capítulos 1–832 na fonte e extrair nomes, valores, contas e fatos para `controle/` antes de traduzir. Não armazenar cópia integral do texto original em inglês.
- Traduções pt-BR já existentes: capítulos 1–250 em .txt na pasta principal (lote 231–250 em fechamento em 2026-12-18).
- Ordem nova de trabalho: **importar todos os originais primeiro**; só depois retomar/avançar a tradução, revisando também os capítulos já traduzidos contra os originais importados.

## Estrutura de entrega (quando o Robson pedir)
- Um único arquivo compactado `.rar` contendo:
  - `traducao-ptbr/capitulo-XXXX.txt` — tradução pt-BR.
  - `indice-originais.txt` — link da fonte de cada capítulo original (o texto integral em inglês não é copiado para o pacote).
  - `controle/` — contexto/glossário, livro de valores e registro de inconsistências.
- Tudo em .txt (controle pode ir também em .txt na entrega).
- Se a ferramenta de .rar não estiver disponível no ambiente na hora da entrega, gerar .zip com o mesmo conteúdo e avisar explicitamente, sem renomear zip para .rar.

## Regras de coerência (obrigatórias)
1. **Nomes e termos canônicos**: um único nome/termo pt-BR por personagem, lugar, instituição, técnica e item. Variantes do original (grafia, título, tradução oscilante) são normalizadas para a forma canônica registrada em `contexto.md`. Nunca alternar tradução do mesmo termo entre capítulos.
2. **Livro de valores**: todo valor relevante entra em `controle/LIVRO-DE-VALORES.md` com capítulo, contexto, unidade e valor adotado: preços unitários, quantidades, totais, prêmios, salários, impostos, dívidas, tesouro, efetivos militares, distâncias, prazos, produção e estoques.
3. **Conferência aritmética**: sempre que o texto der unitário × quantidade = total, conferir a conta. Ex.: produto a 50, compra de 100 → total coerente é 5.000; se o texto disser 500 ou 50.000, tratar como divergência, não copiar cegamente.
4. **Promessa × pagamento**: prêmio/preço/contrato anunciado num capítulo e pago/recebido depois tem de bater. Ex.: prêmio anunciado de 500 mil e pagamento posterior de 50 mil ou 5 milhões é divergência a resolver e registrar.
5. **Hierarquia para decidir o valor correto** quando o original diverge:
   a. aritmética explícita do próprio trecho (unitário × quantidade);
   b. valor repetido/confirmado em mais de um capítulo posterior (pagamento, saldo, consequência);
   c. valor do anúncio/contrato original;
   d. ordem de grandeza compatível com a economia da obra até ali (tesouro, preços já fixados, escala militar).
   Registrar em `controle/INCONSISTENCIAS.md`: capítulo(s), valor no original, valor adotado na tradução, motivo. Nunca alterar valor em silêncio.
6. **Continuidade factual**: cargos, patentes, parentesco, idade, localização, posse de itens/tecnologias e estado de guerra/paz seguem o registro de contexto; se o original trocar, normalizar ou registrar a divergência conforme o caso.
7. **Revisão por lote**: ao fechar cada lote de tradução, reler o lote contra o original importado procurando: nomes trocados, números divergentes do livro de valores, termos fora do glossário, trechos omitidos/inventados e resíduos do site. Corrigir antes de dar o lote por pronto.
8. **Anotações de auxílio**: permitidas e incentivadas em `controle/`; não poluir o .txt do capítulo com notas, salvo pedido do Robson.

## Estado
- Importação dos originais: a iniciar (1–832).
- Tradução: 1–250 prontos, sujeitos à revisão de coerência contra os originais importados antes da entrega final.
- Próxima obra depois de Iron Dynasty: The Nebula's Civilization (nº 5 do Nerd).
