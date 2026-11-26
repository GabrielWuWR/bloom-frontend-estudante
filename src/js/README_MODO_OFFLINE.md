# Modo offline com persistência no navegador

## O que foi alterado

Esta pasta substitui as antigas rotas JS da aplicação. O backend fictício `http://rota.com` / `http://sua-api.com` **não é chamado na rede**: a camada `js/_cache/axiosOffline.js` impede qualquer requisição a esses hosts e permite reutilizar os tratamentos locais da rota extensa de Instituições. As outras rotas foram convertidas para operações diretas no armazenamento local.

Os dados são mantidos no `window.localStorage`, com chaves iniciadas por `appEstudos:offline:v1:`. Cada conjunto de dados tem sua própria chave, sem transformar toda a aplicação em um único objeto monolítico. Os dados particulares são separados pelo ID da sessão local (`usuario:<id>`); usuários sem sessão usam `usuario:visitante`. O banco é lido a cada operação, para que módulos e abas não dependam de arrays desatualizados. A persistência permanece após atualização e reinício do navegador, **desde que os dados do site não sejam apagados**.

## Integrações entre rotas

| Rotas | O que compartilham / mantêm |
| --- | --- |
| Cadastro + Login + Recuperação | Usuários cadastrados localmente e credenciais verificadas por hash SHA-256 com sal. Sessão salva no navegador, com `sairDaConta()`. O código de recuperação é local e devolvido por `enviarEmail`, não enviado por e-mail. |
| Estudar / Registro diário + Ver registros | Um único conjunto `registrosDiario`. Criar, buscar, filtrar, editar e excluir afetam as duas telas. |
| Organizar / Calendário + Home / Tarefas | A Home consulta o mesmo conjunto de tarefas do calendário. Criar, editar, mover de mês, concluir e excluir se refletem nas duas rotas. O resumo da semana considera as tarefas locais. |
| Organizar / Pomodoro + Home / Última atividade | Estado e configuração de Pomodoro podem ser atualizados e persistidos; a Home lê o mesmo estado. A lista própria de tarefas do Pomodoro também é persistida. |
| Organizar / Músicas | Favoritos persistidos por perfil. |
| Home / Notícias + Instituições / Notícias | A Home lê o feed persistido de Instituições, incluindo novas notícias e exclusões feitas pelos métodos locais. |
| Chatbot | Histórico, conversas e mensagens guardados localmente; excluir remove histórico e mensagens. A resposta continua sendo apenas uma simulação, **não uma IA real**. |
| Instituições | Catálogo por turma (aulas, grade, apoio e eventos/notícias); vínculos, avaliações, participação, curtidas individuais, comentários, perguntas, denúncias e mensagens por conta. |

**Compatibilidade:** as exportações antigas foram mantidas, com retornos semelhantes. Adicionamos métodos `atualizarRegistroDiario`, `obterRegistroDiarioPorId`, `excluirTarefaCalendario`, `obterConfiguracaoPomodoro`, `atualizarEstadoAtualPomodoro`, `salvarTarefasPomodoro`, `criarConversaChat`, `salvarConversaChat`, `obterUsuarioLogado`, `sairDaConta`, `salvarInstituicaoLocal`, `excluirInstituicaoLocal`, `salvarNoticiaLocal`, `excluirNoticiaLocal` e `excluirComentarioNoticia` para estender o CRUD.

### Exemplos de uso

```javascript
import { NovaentradaDiario, obterRegistrosDiario, atualizarRegistroDiario, excluirRegistroDiario } from './js/Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js';

const registro = await NovaentradaDiario({ humor: 'bem', relato: 'Hoje consegui estudar.' });
console.log(await obterRegistrosDiario());
await atualizarRegistroDiario(registro.id, { relato: 'Hoje consegui estudar bastante.' });
await excluirRegistroDiario(registro.id);
```

```javascript
import { salvarTarefaCalendario, obterTarefasCalendarioMes, excluirTarefaCalendario } from './js/Rotas_ORGANIZAR/Rotas_CALENDARIO.js';

const tarefa = await salvarTarefaCalendario({ data: '2027-01-15', titulo: 'Prova', etapasTotais: 1 });
console.log(await obterTarefasCalendarioMes(2027, 1));
await excluirTarefaCalendario(tarefa.id);
```

## Backup e atualização da interface

Para exportar todos os dados deste app armazenados nesta origem, importe de `js/_cache/storage.js`:

```javascript
import { exportarBackupLocal, importarBackupLocal, escutarDadosOffline } from './js/_cache/storage.js';
const json = exportarBackupLocal(); // salve este texto como arquivo .json em um local seguro
importarBackupLocal(json, true);  // restaura e substitui dados existentes

const parar = escutarDadosOffline(recurso => {
  console.log('Dados atualizados:', recurso);
  // Refaça a consulta do componente para atualizar os dados na tela.
});
// Ao desmontar o componente: parar();
```

**Atualização do projeto completo:** nesta nova entrega, os componentes React também foram incluídos e adaptados. Diário, Histórico, Anotações, Organização, Pomodoro e Modo Foco estão conectados ao cache. Configurações oferece exportação/importação manual de backup, e Notificações/Conquistas consultam os dados locais. Veja o `README.md` na raiz para detalhes e testes.

## Limitações IMPORTANTES

1. **Não é backend e não é seguro para produção.** Todo o conteúdo do armazenamento do navegador pode ser lido por scripts que executem na mesma origem. Não coloque dados reais sensíveis (incluindo denúncias, relatos de saúde, conversas privadas e credenciais reais) nesse mecanismo sem uma análise de segurança e solução de backend adequada. O hash de senha não constitui autenticação segura; qualquer pessoa com acesso ao navegador pode modificar as informações locais.
2. **Os dados não sincronizam entre dispositivos, perfis de navegador, origens diferentes (domínio/porta/protocolo), nem usuários em navegadores diferentes.** Modo anônimo, limpeza de dados do site e reinstalação podem apagar tudo. Exporte backup regularmente; o JSON de backup contém dados privados.
3. **Espaço limitado.** `localStorage` costuma aceitar apenas alguns MB por origem. Denúncias podem conter provas: arquivos de até **450 KB cada** são convertidos em data URLs; arquivos maiores preservam apenas nome, tipo e tamanho, **não o conteúdo**. Outras mídias grandes/objetos `File` inseridos em campos genéricos não são preservados automaticamente. Para arquivos grandes seria necessário IndexedDB ou backend.
4. **Recuperação de senha:** `enviarEmail(email)` retorna `{ sucesso: true, modoOffline: true, codigoTeste, mensagem }`. Nenhum e-mail é realmente enviado. A tela de recuperação precisa exibir `codigoTeste` durante o modo de demonstração ou oferecer outra forma local de consultá-lo. Código expira após 10 minutos. Para cadastrar e trocar senhas, execute via HTTPS ou `localhost` (Web Crypto).
5. **Login OAuth e mapas:** Google/Facebook só autenticam se os respectivos serviços externos estiverem acessíveis e os tokens forem válidos. Geocodificação e roteamento ainda usam serviços públicos externos (OpenStreetMap Nominatim e OSRM), com `null` como fallback offline.
6. **Mocks de demonstração:** os exemplos originais são carregados somente na primeira leitura de cada recurso/perfil. Remover registros ou limpar uma lista com as funções de CRUD não recria os itens de demonstração no próximo reload. Apagar as chaves de armazenamento reinicia os exemplos.
7. **API futura:** ao voltar o backend, mantenha os contratos de função e substitua o módulo central ou os acessos das rotas por sincronização com o servidor. Não trate o backup local como registro autoritativo multiusuário.

## Implantação (projeto completo)

1. Faça backup do app anterior e extraia **o ZIP do projeto completo**.
2. Instale as dependências na sua máquina (`npm ci`) e execute `npm run dev`.
3. Configure um `.env` local se desejar autenticação Google/Facebook. O `.env` anterior não está incluído.
4. Execute `npm run test:offline`.
5. Veja o `README.md` da raiz para as integrações de tela, limitações e roteiro de testes manuais.


## Perfil independente (atualização)

- Os vínculos e registros pessoais continuam isolados por `usuario:<id>`. Aulas, grade, pontos de apoio e notícias/eventos oficiais são compartilhados pela turma (veja a seção abaixo).
- O único usuário que recebe mocks pessoais é o perfil 1 (`teste@gmail.com`, senha local de demonstração `123`). Contas novas recebem listas/coleções pessoais vazias e configurações iniciais necessárias, como os 25 minutos do Pomodoro não iniciado.
- As coleções legadas de `publico` e `usuario:visitante` são copiadas sem sobrescrever dados para o usuário de demonstração. Não apague o `localStorage` antes de executar a migração.
- `ultimaAtividade` é isolada por usuário. A rota é registrada pelo layout; a Home usa ícones e títulos específicos da última tela. Arquivos de backup agora são por conta (formato v2), não globais.
- Imagens de avatar inexistentes são substituídas visualmente por iniciais de nome; não é necessário salvar arquivo de foto.

## Catálogo compartilhado por turma

- A chave institucional agora combina `instituicaoId` + `turmaId`, em um escopo `appEstudos:offline:v1:turma:` separado das contas e das chaves públicas legadas. A mesma turma tem uma única fonte de aulas, grade, redes de apoio e notícias/eventos. As rotas usadas pela Home e pela área da instituição leem esse catálogo.
- Os códigos existentes continuam funcionando: SENAI-2026 (123), ETEC-2026 (456) e FATEC-2026 (789), além dos aliases originais. Cada instituição começa com uma turma `padrao-1`, `padrao-2` ou `padrao-3`. A FATEC sem exemplos de aulas/apoio retorna listas vazias, nunca os dados do SENAI.
- A interface atual admite um vínculo por instituição. Para mudar de turma, saia da instituição e entre com o novo código. Sair não apaga o catálogo; sem vínculo as consultas de aulas, apoio, avaliações e eventos retornam vazio. A grade é comum, mas o estado `avaliada` deriva do histórico individual (por `aulaId` ou, para exemplos antigos, título).
- Curtidas individuais e estado de leitura dos eventos não são compartilhados; a contagem exibida usa o total de exemplo mais a curtida local. Comentários, perguntas, denúncias e histórico pessoal continuam no escopo anterior por conta. Backups pessoais não substituem o catálogo compartilhado.
- Os caches antigos particulares de aulas/grade/apoio permanecem no navegador, sem serem publicados automaticamente. Os exemplos oficiais são inicializados a partir do catálogo original; notícias particulares antigas continuam visíveis somente ao seu proprietário (na turma padrão); curtidas/leitura anteriores são preservadas. Não há importação automática de conteúdo particular para outras contas.

### Simulação da integração futura (somente desenvolvimento)

```js
import { cadastrarConviteTurmaLocal, salvarConteudoTurmaLocal } from './Rotas_INSTITUICAO/Rotas_INSTITUICAO.js';

cadastrarConviteTurmaLocal(1, 'ds-manha', 'SENAI-DS-MANHA');
salvarConteudoTurmaLocal(1, 'ds-manha', {
  aulas: [{ id: 1001, instituicaoId: 1, materia: 'Programação', turno: 'Manhã', horarioInicio: '08:00', horarioFim: '12:00' }],
  grade: { segunda: [{ id: 1001, nome: 'Programação', sigla: 'PROG', inicio: '08:00', fim: '12:00', sala: 'Lab 1', status: 'pendente' }], terca: [], quarta: [], quinta: [], sexta: [] },
  redesApoio: [],
  noticias: [{ id: 1002, titulo: 'Feira tecnológica', data: '2027-02-10', categoria: 'Evento' }]
});
```

Os campos fornecidos substituem a respectiva coleção da turma; os demais são preservados. Use IDs de notícias globalmente únicos, pois as rotas atuais de detalhe usam apenas o ID. `salvarNoticiaLocal` e `excluirNoticiaLocal` também modificam o catálogo da turma vinculada; são auxiliares de desenvolvimento, não permissões de aluno. Não foi criado um painel administrativo. Na API real, o servidor deve validar convites, vínculos e papéis, emitir códigos seguros e autorizar alterações do catálogo exclusivamente à instituição. O armazenamento local só compartilha entre contas na mesma origem/perfil de navegador, não entre dispositivos. A sincronização ocorre na próxima consulta às rotas, não por comunicação de servidor em tempo real.

Teste automatizado: `npm run test:offline` (inclui `tests/turmas-compartilhadas.mjs`).
