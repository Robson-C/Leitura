# Iron Dynasty — publicação offline completa

Integrados ao catálogo **1.184 capítulos e nota 1177,5**, com todas as correções da base revisada e dos 26 capítulos recuperados. Zero lacunas numéricas, zero TXT pendente. Agregado revisado, 1.185 TXT publicados e 12 partes de conteúdo JavaScript alinhados.

O cabeçalho antigo recebido do Muse, que dizia que não havia capítulos faltando e alegava conferência integral do original, foi substituído por informação compatível com a revisão efetivamente realizada. Histórico e ZIP original preservados.

Iron Dynasty é a terceira obra, com chave de progresso própria. Conteúdos, progresso e preferências das outras obras preservados. Itálicos e notas mantidos; 412/413 conservam adaptações técnicas explícitas. Dúvidas anteriores não foram apagadas nem declaradas resolvidas pela integração.

## Validação

- Leitor: suíte completa aprovada, incluindo obras anteriores, navegação recuperada, nota decimal e isolamento de progresso.
- 1.185 TXT revisados comparados ao agregado e às cópias publicadas; conteúdo JS comparado pelo teste do leitor.
- Sintaxe JavaScript aprovada; todos os recursos referidos no HTML copiados para _site e comparados.
- Hashes dos arquivos fora do escopo e dos backups verificados; git diff --check aprovado.
- Nenhuma conferência visual de navegador executada; validação de interação em DOM simulado.

## Entrega e reversão

Abrir index.html e selecionar Iron Dynasty, ou ?obra=iron-dynasty. Pacote local pronto em _site, ignorado no Git. Workflow ajustado para carregar todos os fragmentos da obra nova e os fragmentos já existentes da segunda obra; não houve execução de deploy.

Backup local: backups/iron-dynasty-publicar-20261229. Restaurar somente os dez arquivos do manifest, retirar a pasta nova historias/iron-dynasty e arquivar os dois relatórios PUBLICACAO-20261229. As traduções revisadas ficam preservadas. Sem reset global.

**Commit, push e implantação remota permanecem manuais.** Preparação local concluída; não confundir com GitHub Pages atualizado.
