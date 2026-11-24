# Bloom ALUNO — Integração offline das telas

Esta entrega preserva a estrutura e os recursos do aplicativo React + Vite e amplia a persistência em `localStorage` na ausência de uma API operacional.

## Mudanças principais nesta entrega

- **Diário:** os registros no histórico à direita abrem o formulário para edição; o botão muda de `Enviar registro` para `Salvar alterações`. Há ações para criar, editar, cancelar edição e excluir. Foto/áudio salvos como data URI (arquivo de até 2 MB por mídia, sujeito ao limite total do armazenamento).
- **Ver registros:** pesquisas usam os mesmos registros do diário e resultados podem abrir um registro específico para edição.
- **Anotações:** grupos e anotações são armazenados juntos e têm ações de criar, editar e excluir. O editor utiliza os mesmos objetos da lista lateral.
- **Organizar:** anotações recentes e “Continue de onde parou” consultam as mesmas anotações do editor; clicar nos cards abre a anotação certa. O botão de nova anotação cria um item real. O registro rápido insere entradas no mesmo diário.
- **Pomodoro:** removido o valor fictício inicial de 18:25. Um cronômetro novo começa com os 25 minutos *inteiros por transcorrer* (00:00 de progresso realizado) e pausado; o tempo passa a ser calculado por timestamp real e segue avançando, mesmo com a guia fechada, enquanto estiver rodando. Modo Foco, timer principal e painel lateral consultam o mesmo estado; tarefas e configuração são locais.
- **Calendário:** sincronizado por eventos de cache; pode ser aberto diretamente com `?data=AAAA-MM-DD`, inclusive a partir das notificações. As tarefas são compartilhadas com a Home.
- **Páginas gerais:** Configurações agora oferece download e importação de backup JSON, consulta de perfil e logout; Notificações mostra compromissos pendentes/próximos do calendário e permite marcar como lidas; Conquistas exibe marcos calculados dos registros reais.
- **Sessão:** o logout limpa também a sessão do cache. O cadastro não coloca mais a senha informada em `usuarioBloom`.
- **Compatibilidade:** 12 referências a ícones corrigidas para o nome real dos arquivos (maiúsculas/minúsculas).
- **Rotas anteriores:** mantida a camada de cache da entrega anterior (`src/js/_cache`), assim como login local, calendário, Home, chatbot, músicas e operações locais de instituições, notícias, interações, perguntas e denúncias.

## Rodando o projeto

1. Faça cópia de segurança do projeto anterior. Copie todos os arquivos deste ZIP para uma pasta de desenvolvimento.
2. Instale as dependências **no seu próprio sistema operacional**, de preferência com `npm ci` (ou `npm install`, se necessário).
3. Se utilizar login Google/Facebook, crie o seu próprio `.env` a partir de `.env.example` e preencha as variáveis; não copie suas chaves em arquivos públicos.
4. Execute `npm run dev`. Abra o endereço local exibido pelo Vite.
5. Para executar os testes dos serviços locais sem abrir o navegador: `npm run test:offline`.

**Atenção:** o ZIP não contém `node_modules`, `.git` ou o `.env` enviado pelo usuário. Não há necessidade de enviá-los ao navegador, e os pacotes precisam ser instalados no computador de destino.

## Validação realizada

- Passaram os testes de integração dos serviços de anotações, diário, buscas, calendário, instituições/notícias, cronômetro, backup e isolamento por usuário.
- Verificados **137 arquivos JavaScript/JSX** e **822 imports relativos** com o parser TypeScript; nenhum erro sintático ou import local ausente.
- **Não foi possível executar o build Vite completo neste ambiente**, pois o ZIP original continha bindings de compilação nativos para outros sistemas operacionais; a instalação do binding compatível não foi concluída. Portanto não foi validada a renderização de cada tela em navegador real. Faça `npm ci && npm run build` em seu ambiente para realizar essa etapa.

## Limitações e segurança

Este modo é **temporário**. `localStorage` não é um backend. Os dados não são compartilhados entre dispositivos nem entre origens diferentes. Limpar dados do site, usar navegação privada ou reinstalar um navegador pode apagá-los.

Há um limite de poucos megabytes de armazenamento por origem. Mídias grandes podem esgotar essa cota. Denúncias, informações pessoais, arquivos, senhas ou outros dados sensíveis não devem ser confiados ao `localStorage` como solução segura de produção. O backup JSON também pode conter dados privados: mantenha-o protegido.

Google/Facebook, geocodificação e rotas de mapas continuam dependendo de serviços externos, caso utilizados; o chatbot permanece simulado e não é uma IA real.

As instituições, tarefas, registros e anotações de exemplo originais continuam disponíveis como *dados de demonstração na primeira abertura* de cada recurso. As ações de exclusão são persistidas, mas novas instalações ou origens podem carregar os exemplos novamente.

## Checklist manual sugerido

- [ ] Criar um registro com humor/impactos, clicar no card do histórico, alterar e salvar; atualizar a página e conferir.
- [ ] Pesquisar o registro em “Ver registros”, abri-lo no formulário, excluir e conferir a exclusão nas duas páginas.
- [ ] Criar grupo e anotação, preencher o editor, salvar, voltar para “Organizar” e abrir o mesmo item pelo card.
- [ ] Fazer registro rápido em “Organizar” e conferir no diário.
- [ ] Iniciar o Pomodoro, mudar de tela e voltar; fechar o navegador, reabrir e comparar o tempo esperado.
- [ ] Conferir o Modo Foco e o painel geral com o mesmo contador; testar pausas, tarefas e configuração.
- [ ] Criar e concluir uma tarefa no calendário; conferir na Home, em Notificações e nas Conquistas.
- [ ] Exportar backup em Configurações, fazer uma alteração local, restaurar e verificar os dados.
- [ ] Sair da conta, entrar com outro usuário e verificar a separação dos dados privados.

Mais detalhes técnicos da camada de rotas em `src/js/README_MODO_OFFLINE.md`.


## Atualização: perfis independentes e continuidade da Home

### Como acessar a conta de demonstração

- **E-mail:** `teste@gmail.com`
- **Senha:** `123`
- Perfil de demonstração existente: **Manoel** (`id = 1`). Somente esta conta recebe os dados ilustrativos preexistentes (diário, anotações, calendário, chat, instituições, notícias etc.). Outros perfis de teste antigos não recebem os exemplos automaticamente.
- **Nunca publique a conta de demonstração como credencial de produção:** a senha é intencionalmente simples e local. Autenticação e proteção de dados locais não substituem uma API com sessões validadas.

### Criar uma nova conta

1. Entre em **Cadastro** e registre um e-mail diferente do da demonstração.
2. Ao fazer login, diário, anotações, instituições, chats, tarefas e favoritos são independentes e iniciam sem itens do perfil de demonstração. O catálogo público de músicas continua disponível, mas nenhuma faixa começa favoritada.
3. Se o usuário não tiver foto (cadastro comum), o avatar mostra duas letras do nome: por exemplo, `Ana Clara` → `AC`; `Gabriel` → `GA`. Uma URL de foto inválida também cai no avatar de letras no cabeçalho.
4. Se você navegar para Diário, Anotações, Calendário, Modo Foco, Chat, Notícias, etc., a Home mostra **a última tela efetivamente visitada**, com o seu título, ícone e botão para voltar. Visitar a Home não sobrescreve a última tela.
5. O Pomodoro segue preservando seu tempo, por perfil.

### Dados existentes / migração

- Os dados que **já estavam associados ao ID de uma conta** (`appEstudos:offline:v1:usuario:<id>:...`) continuam atribuídos a ela.
- Dados da versão anterior guardados nas coleções **globais** (`publico`) ou sem autenticação (`usuario:visitante`) são **copiados sem apagar as origens** para a conta de demonstração (`id = 1`) durante a inicialização do app. Os dados privados já existentes nesta conta são preservados e não são sobrescritos.
- O ZIP contém o **código**, não contém o `localStorage` do navegador de quem está testando. Para migrar dados realmente existentes no navegador, abra a versão atualizada **no mesmo navegador e origem (host/porta/protocolo)**, mantendo o cache do site.
- O sistema de backup agora exporta **somente os dados do perfil conectado**, num JSON versão 2. Ele recusa importação de outro perfil; arquivos antigos v1 ainda podem ser importados com filtragem por perfil. Não restaura credenciais de outros usuários.
- **Antes de atualizar o app em um ambiente real, exporte e guarde um backup**. Nunca limpe o armazenamento do site antes de concluir a migração.

### Verificações

```bash
npm ci
npm run test:offline
npm run dev
```

`test:offline` cobre o CRUD integrado e os testes adicionais de migração, cadastro, conta de demonstração, separação entre duas contas, calendário vazio, favoritos, avatar e backup por perfil.

**Limites:** esta separação é lógica, no `localStorage` do mesmo navegador. Não representa proteção contra alguém com acesso físico ao navegador ou ao DevTools, nem sincronização entre aparelhos. Para dados sensíveis, especialmente denúncias, use backend com autenticação/autorização e armazenamento criptografado em produção.
