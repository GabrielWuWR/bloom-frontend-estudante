import assert from 'node:assert/strict';
const mapa = new Map();
const localStorage = {
  get length() { return mapa.size; },
  getItem(k) { return mapa.get(String(k)) ?? null; },
  setItem(k, v) { mapa.set(String(k), String(v)); },
  removeItem(k) { mapa.delete(String(k)); },
  key(i) { return [...mapa.keys()][i] ?? null; }
};
globalThis.window = {localStorage, dispatchEvent(){},addEventListener(){},removeEventListener(){}};
const prefixo='appEstudos:offline:v1:';
localStorage.setItem(prefixo+'publico:instituicoes',JSON.stringify([{id:900,nome:'Instituição antiga'}]));
localStorage.setItem(prefixo+'usuario:visitante:registrosDiario',JSON.stringify([{id:900,conteudo:'Antes da migração',data:'2026-11-01'}]));
const st=await import('../src/js/_cache/storage.js');
const notas=await import('../src/js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js');
const diario=await import('../src/js/Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js');
const calendario=await import('../src/js/Rotas_ORGANIZAR/Rotas_CALENDARIO.js');
const chats=await import('../src/js/Rotas_HOME/Chatbot/rotas_CHATBOT.js');
const inst=await import('../src/js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js');
const pomodoro=await import('../src/js/Rotas_ORGANIZAR/Rotas_POMODORO.js');
const musica=await import('../src/js/Rotas_ORGANIZAR/Rotas_MUSICAS.js');
const perfil=await import('../src/js/_cache/perfil.js');
const {cadastrarUsuario}=await import('../src/js/Rotas_CADASTRO/rotas_CADASTRO.js');
const {validarCredenciais,criarSessao}=await import('../src/js/_cache/usuarios.js');

st.migrarDadosLegadosParaDemo();
assert.ok(localStorage.getItem(prefixo+'usuario:1:instituicoes'));
assert.ok(localStorage.getItem(prefixo+'usuario:1:registrosDiario'));
assert.equal(st.idContaAtual(),null);
const demo=await validarCredenciais('teste@gmail.com','123');
assert.equal(String(demo?.id),'1');
criarSessao(demo);
assert.equal(st.ehContaDemonstracao(),true);
assert.ok(notas.obterGruposAnotacoes().length>0,'Demo recebe os exemplos de anotação');
assert.ok((await diario.obterRegistrosDiario()).some(r=>r.id===900),'Demo recebeu registro legado');
assert.ok((await inst.obterMinhasInstituicoes()).some(i=>i.id===900),'Demo recebeu instituição legado');
const qtdDemo=(await calendario.obterTodasTarefasCalendario()).length;
assert.ok(qtdDemo>0,'Demo recebe calendário de exemplo');

const dadosNovos={nome:'Ana Clara',email:'ana.clara@example.com',senha:'senha!MuitoSegura'};
assert.equal(await cadastrarUsuario(dadosNovos),true);
const ana=await validarCredenciais(dadosNovos.email,dadosNovos.senha);
assert.ok(ana?.id && ana.id!==demo.id);
criarSessao(ana);
assert.equal(st.ehContaDemonstracao(),false);
assert.deepEqual(notas.obterGruposAnotacoes(),[]);
assert.deepEqual(await diario.obterRegistrosDiario(),[]);
assert.deepEqual(await calendario.obterTodasTarefasCalendario(),[]);
assert.deepEqual(await chats.obterHistoricoChat(),[]);
assert.deepEqual(await inst.obterMinhasInstituicoes(),[]);
assert.deepEqual(await inst.obterFeedNoticias(),[]);
assert.deepEqual(await pomodoro.obterTarefasPomodoro(),[]);
assert.ok((await musica.obterMusicasBiblioteca()).every(m=>m.favorita===false),'Todas as músicas novas sem favoritos herdados');
assert.equal((await pomodoro.obterEstadoAtualPomodoro()).rodando,false);
assert.equal(perfil.iniciaisDoUsuario(ana),'AC');
assert.equal(perfil.iniciaisDoUsuario({nome:'Gabriel'}),'GA');
const grupo=notas.criarGrupoAnotacoes({nome:'Só Ana'});
const entrada=await diario.NovaentradaDiario({conteudo:'Texto da Ana'});
const escola=await inst.salvarInstituicaoLocal({nome:'Instituição Ana'});
const tarefa=await calendario.salvarTarefaCalendario({nome:'Estudar com Ana',data:'2027-01-01'});
st.gravar('ultimaAtividade',{caminho:'/organizar/anotacoes'});
const backupAna=st.exportarBackupLocal();
const json=JSON.parse(backupAna);
assert.equal(json.versao,2);
assert.equal(json.usuarioId,String(ana.id));
assert.ok(Object.keys(json.dados).every(k=>!k.startsWith(prefixo)&&k!=='usuarios'&&k!=='sessao'));

const bruno={nome:'Bruno Castro',email:'bruno@example.com',senha:'Senha!Diferente'};
assert.equal(await cadastrarUsuario(bruno),true);
const brunoAutenticado=await validarCredenciais(bruno.email,bruno.senha);
criarSessao(brunoAutenticado);
assert.equal(perfil.iniciaisDoUsuario(brunoAutenticado),'BC');
assert.equal(notas.obterGruposAnotacoes().length,0);
assert.equal((await diario.obterRegistrosDiario()).length,0);
assert.equal((await calendario.obterTodasTarefasCalendario()).length,0);
assert.equal((await inst.obterMinhasInstituicoes()).length,0);
assert.equal(st.ler('ultimaAtividade',null),null);
assert.throws(()=>st.importarBackupLocal(backupAna,true),/outro usuário/);
assert.equal(notas.obterGruposAnotacoes().length,0);

criarSessao(ana);
assert.ok(notas.obterGruposAnotacoes().some(g=>g.id===grupo.id));
assert.ok((await diario.obterRegistrosDiario()).some(r=>r.id===entrada.id));
assert.ok((await inst.obterMinhasInstituicoes()).some(i=>i.id===escola.id));
assert.ok((await calendario.obterTodasTarefasCalendario()).some(t=>t.id===tarefa.id));
assert.equal(st.ler('ultimaAtividade',null)?.caminho,'/organizar/anotacoes');
st.importarBackupLocal(backupAna,true);
assert.ok(notas.obterGruposAnotacoes().some(g=>g.id===grupo.id));
criarSessao(demo);
assert.ok(notas.obterGruposAnotacoes().length>0);
assert.ok((await calendario.obterTodasTarefasCalendario()).length>=qtdDemo);
console.log('OK: demo com dados; migração legada; 2 novos usuários vazios; login/CRUD isolado; backup restrito à conta; foto com iniciais.');
