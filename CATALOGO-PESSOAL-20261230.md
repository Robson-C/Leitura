# Catálogo pessoal — duas obras e capas

Aplicado por autorização explícita: catálogo mostra somente Almighty Game Designer e Iron Dynasty. Clube da Longevidade arquivado no catálogo; arquivos, progresso e links antigos preservados. Capas originais geradas pela ferramenta integrada de imagem e copiadas para assets/capas/almighty-game-designer.png e assets/capas/iron-dynasty.png. Sem dependência de imagens externas.

Cartões com capa à esquerda, título, descrição, contagem e retomada; duas colunas em telas grandes, uma abaixo de 950px, adaptação compacta abaixo de 480px. Foco visível de teclado. Paleta sépia e fonte serifada existentes mantidas. Descrições específicas das obras, sem spoilers de trama.

books.js usa archived:true para esconder Clube mantendo compatibilidade. catalog.js filtra arquivados e preserva chaves de armazenamento. styles.css altera apenas o catálogo. Workflow copia assets para _site. Pacote offline atualizado com capas e arquivos públicos novos.

Validação: suíte completa reader.test.cjs aprovada, incluindo duas obras visíveis, Clube ausente dos cartões, links antigos, armazenamento bloqueado, capítulos/TXT e progresso isolado. Sintaxe de books.js/catalog.js e git diff --check aprovados; capas locais e cópias offline idênticas. Imagens geradas inspecionadas visualmente no resultado da ferramenta.

Limitação: navegador interno retornou “Local browser access is unavailable for this chat”. Conferência visual real do layout desktop/celular bloqueada; não utilizado navegador externo nem controle do PC. Testes de DOM simulado aprovados, sem alegar validação visual. Necessário conferir visualmente ao abrir index.html. Não executados commit, push ou deploy.

Backup: backups/catalogo-duas-obras-20261230/manifest.json e anterior/. Reverter arquivos listados seletivamente e regenerar _site; capas novas podem permanecer sem referência. Não usar reset global. Nenhum capítulo ou progresso excluído.

Direção das capas (ferramenta image_gen integrada):
- Game Designer: jovem criador chinês à mesa, monitor e rascunhos de onde emergem mundos digitais, ilustração editorial azul/teal com luz âmbar, sem texto.
- Iron Dynasty: príncipe chinês contemplando cidade imperial com oficinas, vapor, locomotiva e porto, ilustração editorial verde/cobre/dourado, sem texto.
