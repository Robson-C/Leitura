# WTR-Lab — Iron Dynasty (mapeamento, 2026-12-23)

- Obra: https://wtr-lab.com/en/novel/676/iron-dynasty (id 676)
- Metadados (snippet de busca do próprio site, crawl ~42 dias; página da obra via browser.open só devolveu a sinopse, 12 linhas, sem lista de capítulos — índice dinâmico/JS): Completed, 1204 capítulos, 2.18M caracteres, nota 3.9 (27), adicionada em 18/09/2022, "AI 100%" (cobertura da tradução AI).
- Padrão de URL de capítulo: /en/novel/676/iron-dynasty/chapter-N?service=web (confirmado nos caps. 1 e 423; 1202 veio no link dado). Numeração presumida 1–1204 contínua; ausências NÃO verificáveis sem o índice dinâmico. Último capítulo presumido: 1204 (só pelo total; fetch do 1204 deu timeout, título não obtido).
- TSV (indice-wtrlab.tsv): só 3 entradas verificadas/dadas (1, 423, 1202). Títulos dos demais capítulos não extraíveis via browser.open.

## Serviços de tradução
- Site oferece 3: Web (padrão/standard MTL — Google/Bing/Yandex), Web+ (Web + glossário), AI (LLM, Gemini Flash/Flash-Lite). Parâmetro: ?service=web / ?service=webplus; sem parâmetro = AI (padrão).
- Web/Web+ nunca são bloqueados por ticket; AI pode ser bloqueado por tickets em obras novas (FAQ/notícias do site). Obra antiga (2022), provável AI desbloqueada — NÃO confirmado: fetch do cap. 1 sem parâmetro (AI) e do cap. 2 webplus retornou "sem texto extraível" (leitor JS), sem mensagem de paywall/login.
- Qualidade: MTL, não humana. Sinopse em inglês do site: "technology spar", "the barrenest fief", "In this malicious place" — MTL crua. Título do cap. 423 em inglês minúsculo: "support".
- Atenção: via browser.open, ?service=web do cap. 1 devolveu o RAW em chinês (título e corpo), não o inglês — a tradução Web parece aplicada no cliente/JS; o fetch estático não a captura. Para uso como fonte em inglês, exige navegador real.

## Amostras âncora (service=web, sequencial)
- Cap. 1: título "第1章 殿下，殿下"; início do corpo (raw): "像是睡了一个世纪，迷迷糊糊中醒来，萧铭头痛欲裂…" Corpo integral extraído (134 linhas), sem paywall/login/marcador de truncamento.
- Cap. 423: título "support"; corpo NÃO extraído — página só devolveu aviso "Ad Blocker Detected" (10 linhas).
- Cap. 860: fetch sem texto extraível. Cap. 861: timeout. Cap. 100, 424, 1203: sem texto extraível. Cap. 1202 (link dado): fetch falhou. Cap. 1204: timeout. Sem 429; falhas são de extração/timeout do leitor dinâmico.

## Estatísticas
- Total declarado: 1204 capítulos, Completed. Maior número visto diretamente: 1202 (link dado); 1204 só pelo total declarado.
- Tamanho típico: 2.18M caracteres / 1204 ≈ 1.811 caracteres/capítulo (se caracteres do raw chinês, ≈1.180–1.360 palavras em inglês por capítulo — estimativa, não contagem direta; só o cap. 1 teve corpo extraível e em chinês).
- Ausentes na sequência: não determinável nesta coleta.
