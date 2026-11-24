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
| Instituições | Dados de instituições, participação, aulas, grade, avaliações, redes de apoio, notícias, curtidas, comentários, perguntas, denúncias, mensagens, leitura e encerramento persistidos no navegador. |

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

- Todos os recursos de instituições também são isolados por `usuario:<id>`; nada deles fica na coleção global.
- O único usuário que recebe mocks é o perfil 1 (`teste@gmail.com`, senha local de demonstração `123`). Contas novas recebem listas/coleções vazias e configurações iniciais necessárias, como os 25 minutos do Pomodoro não iniciado.
- As coleções legadas de `publico` e `usuario:visitante` são copiadas sem sobrescrever dados para o usuário de demonstração. Não apague o `localStorage` antes de executar a migração.
- `ultimaAtividade` é isolada por usuário. A rota é registrada pelo layout; a Home usa ícones e títulos específicos da última tela. Arquivos de backup agora são por conta (formato v2), não globais.
- Imagens de avatar inexistentes são substituídas visualmente por iniciais de nome; não é necessário salvar arquivo de foto.
