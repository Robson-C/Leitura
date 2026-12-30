# Mapeamento de fontes — Iron Dynasty

Data: 23/12/2026. Pedido do Robson: conferir os índices das fontes para saber
quantos e quais capítulos realmente existem e se dá para aproveitar os 832
capítulos já traduzidos localmente. Só mapeamento; nenhuma tradução nova.
Sem cópia integral de originais: índices, contagens e primeiras frases curtas.

Arquivos de apoio em `controle/mapeamento/`:
- `indice-gravitytales.tsv` — índice completo Gravity Tales
- `indice-novellunar.tsv` — índice Novellunar (gerado por padrão de URL + total declarado)
- `indice-wtrlab.tsv` + `notas-wtrlab.md` — WTR-Lab (parcial, índice dinâmico)
- `indice-empirenovel.tsv` + `notas-empirenovel.md` — Empire Novel (bloqueada, 403)
- `local-fingerprints.tsv` — 832 arquivos locais: palavras, hash do corpo, primeira linha
- `alinhamento-gt-local.md` — âncoras GT → local e blocos faltantes delimitados

## 1. Fontes conferidas

### Gravity Tales — https://gravitytales.com/story/iron-dynasty/
- Entradas de capítulo na lista: **1.153** (1.154 posições, 1 posição vazia na ordem 6).
- Faixa exibida: **1–1177** + **1177,5** (nota do tradutor, 103 palavras, não é capítulo).
- Números inteiros únicos: **1.151**. Último capítulo real: **1177** (1.246 palavras).
- Números ausentes na própria lista (**26**): 387–388, 411–420, 658–667, 1062, 1123, 1144, 1157.
  Amostrados 387, 411, 658, 1062: não existem como página; são saltos de numeração
  sem lacuna de conteúdo (386→389, 410→421, 657→668 contínuos no local).
- Repetido na lista: **689** duas vezes (1.330 palavras nas duas). Fora de ordem: 1026 antes de 1025.
- Títulos no índice: **483 entradas, caps. 1–495**; sem título a partir do 496.
- Palavras: soma exibida **1.462.338**; mediana **1.288**/capítulo; média 1.268.
  Capítulos excepcionalmente longos (~2×): 682, 702, 742.
- Acesso: amostras (1, 423, 436, 451, 860, 861, 1177, 1177,5) completas, sem paywall.
  A nota 1177,5 diz que a tradução migrou para Nightjar Reads e a GT recebe
  atualizações mais lentas; mesmo assim a GT já lista até o 1177.
- Qualidade do inglês: fluente na maior parte, com sinais de MTL editado/inconsistente
  (variação Da Yu/Great Yu/Chinese Empire; Prince Qi/Qi King; frases pouco naturais).
  É a mesma tradução reaproveitada pela Novellunar (cabeçalhos GT embutidos lá).

### Novellunar — https://novellunar.com/novel/iron-dynasty (fonte da tradução atual)
- Total listado: **832**, faixa 1–832, status **ongoing**, sem títulos próprios.
- Caps. **423–424 vazios** ("content is being processed"), reconfirmados em 23/12/2026.
- Cap. 833: inexistente ("Chapter Not Available").
- Inglês fluente reaproveitado da tradução Gravity Tales, com artefatos de scrape
  (cabeçalhos de outras fontes, marca d'água no meio do texto do 832).
- Tamanho típico amostrado: ~900–1.200 palavras/capítulo.

### WTR-Lab — https://wtr-lab.com/en/novel/676/iron-dynasty
- Total declarado pelo site: **1.204 capítulos, Completed**, 2,18M caracteres,
  cobertura "AI 100%". Maior número visto diretamente: 1202 (link do Robson).
- Tradução **MTL/AI, não humana**: serviços Web (MTL clássica), Web+ (MTL+glossário),
  AI (LLM). `service=web` é MTL; via fetch estático devolve o raw em chinês
  (tradução aplicada no cliente/JS) — como fonte em inglês exige navegador real.
- Índice dinâmico não extraível por fetch estático: títulos e ausências não verificáveis.
- Tamanho típico estimado: ~1.811 caracteres/capítulo (≈1.180–1.360 palavras EN).

### Empire Novel — https://www.empirenovel.com/novel/iron-dynasty/1173
- **Bloqueada**: HTTP 403 na página-índice; capítulo 1173 não extraível; 0 resultados
  do domínio em busca. Total, títulos, qualidade: **não confirmáveis** sem navegador ao vivo.
  Maior número visto: **1173** (do link, não confirmado na página).

### Referência adicional: espelhos com total 974
- Sites que listam "Chapter 974" como último/completo compartilham a numeração da
  Gravity Tales nos pontos conferidos (títulos iniciais idênticos; cap. 970 com o
  mesmo início nas duas). Param no 974: **incompletos**, apesar do status "Completed".

## 2. O que os totais significam

Totais brutos: 832 (Novellunar) × 974 (espelhos) × 1177,5 (Gravity Tales) ×
1204 (WTR-Lab) × 1173 (Empire, só o link).

Decisão pelas âncoras, não pelo total:
- Tamanho típico de capítulo é o mesmo na Novellunar, na Gravity Tales e no local
  (~1.200–1.300 palavras). Logo, a diferença **não é divisão/fusão**: são capítulos
  realmente ausentes na Novellunar.
- A numeração da Gravity Tales é a mesma dos espelhos 974 e da faixa conhecida
  (435 = cena do sal, 451 = acordo/fuzileiros). A Novellunar renumera por cima das
  lacunas e insere duplicatas, por isso o número local não corresponde ao canônico.
- WTR-Lab (1.204, raw chinês/MTL) tem 53 a mais que os 1.151 únicos da GT.
  Não foi possível verificar se são capítulos que a GT fundiu/pulou ou divisão
  diferente do raw; fica como incerteza registrada. A GT é a melhor fonte canônica
  acessível: inglês editado, índice completo, acesso gratuito até o 1177.
- A fila antiga do Nerd (1.178) estava próxima do total da Gravity Tales.

## 3. Mapa local → Gravity Tales (canônica recomendada)

Local: 832 arquivos = **813 capítulos únicos com conteúdo** + 17 duplicatas
integrais + 2 vazios (423–424). Mediana local: ~1.258 palavras/capítulo.

Alinhamento por âncoras de conteúdo (detalhe em `mapeamento/alinhamento-gt-local.md`):
- GT listados até o 860: **838 números únicos**. Com correspondente local: **813**
  (confere exato com os únicos locais). **Faltantes internos: 25 capítulos.**
- **Cauda após o local 832 (= GT860): GT861–1177 = 313 capítulos** listados,
  + nota 1177,5.
- **Total faltante para completar pela GT: 338 capítulos** (~438.972 palavras em inglês:
  26.431 internas + 412.541 da cauda).

Blocos internos faltantes (faixa GT, tamanho, onde entra no local):
| GT faltante | caps. | entre locais |
|---|---:|---|
| 31 | 1 | 30–31 |
| 210 | 1 | 208–209 |
| 216 | 1 | 213–214 |
| 269–270 | 2 | 265–266 |
| 395 | 1 | 390–391 |
| 400 | 1 | 394–395 |
| 431–432 | 2 | antes do bloco 419–422 |
| 437–450 | 14 | 422–425 |
| 751 | 1 | 724–725 |
| 800 | 1 | 772–773 |

Correções de entendimento em relação ao registro anterior:
- A lacuna entre local 422 e 425 é **GT437–450 (14 capítulos)**, não 436–450:
  o GT436 existe localmente como local 421. O bloco local 419–422 está fora de
  ordem: GT433, 434, 436, 435.
- Outro bloco fora de ordem, sem falta: local 383–386 = GT389, 390, 385, 386.
- As 17 duplicatas locais (360–362, 411–414, 437–446) são cópias de capítulos
  já presentes; no mapa canônico elas somem.

Âncoras principais (GT → local): 1→1, 50→49, 100→99, 200→199, 300→295,
350→345, 410→404, 421→405, 423→407, 430→418, 451→425, 500→484, 600→584,
700→674, 750→724, 850→822, 860→832.

## 4. Veredito de reaproveitamento

**Sim, dá para aproveitar os 813 capítulos únicos locais.** Eles correspondem
1:1 a capítulos da Gravity Tales, já passaram por auditoria comparativa e usam
o glossário canônico. Não há motivo para retraduzir o que existe.

Opções (custo em capítulos a traduzir):
- **(a) Manter numeração local + inserir faltantes com sufixo** (ex.: 30A, 422A–422N)
  e continuar 833 em diante para a cauda: traduzir **338 capítulos**. Custo mecânico
  baixo, mas a numeração fica permanentemente desalinhada da fonte (10 pontos de
  sufixo + cauda inteira com número diferente do original), o que atrapalha qualquer
  conferência futura contra o original.
- **(b) Renumerar tudo para a numeração canônica GT** e inserir os faltantes nos
  números certos: traduzir os mesmos **338 capítulos**; custo extra é mecânico
  (renomear/reordenar 813 arquivos, remover 17 duplicatas e 2 vazios, corrigir os
  2 blocos fora de ordem, atualizar contexto/controle). Resultado: 1.151 capítulos
  alinhados 1:1 com a fonte, conferência futura direta pelo número.
- **(c) Retraduzir do zero de uma fonte só**: **1.151 capítulos** (~1,46 milhão de
  palavras EN). Descarta 813 capítulos traduzidos e auditados sem ganho de qualidade
  correspondente, já que a fonte seria a mesma tradução inglesa.

**Recomendação: opção (b).** Mesmo custo de tradução da (a) — 338 capítulos,
~439 mil palavras em inglês — e elimina o desalinhamento permanente. Manter backup
da numeração local atual antes de renumerar. A nota 1177,5 pode virar apêndice
opcional, fora da contagem de capítulos.

Incertezas que restam (não bloqueiam a decisão):
- WTR-Lab declara 1.204 capítulos no raw; se os 53 a mais forem conteúdo que a GT
  fundiu/pulou, nem a GT é 100% completa. Verificar isso exigiria navegador real
  no WTR-Lab/Empire Novel ou amostragem do raw — decisão separada.
- Empire Novel não foi conferida (403); o 1173 do link sugere numeração próxima
  da GT, sem confirmação.
