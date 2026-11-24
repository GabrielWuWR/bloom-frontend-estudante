import assert from 'node:assert/strict';
// Teste do banco local sem depender de DOM ou rede.
const mapa = new Map();
const localStorage = {
 get length(){return mapa.size},
 getItem(k){return mapa.has(k)? mapa.get(k) : null},
 setItem(k,v){mapa.set(String(k),String(v))},
 removeItem(k){mapa.delete(k)}, key(i){return [...mapa.keys()][i] || null}
};
globalThis.window = {localStorage,dispatchEvent(){},addEventListener(){},removeEventListener(){}};
const base = '../src/js/';
const storage = await import(base+'_cache/storage.js');
const notas = await import(base+'Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js');
const diario = await import(base+'Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js');
const buscar = await import(base+'Rotas_ESTUDAR/Ver_Registros/rotas_VER_REGISTROS.js');
const instituicoes = await import(base+'Rotas_INSTITUICAO/Rotas_INSTITUICAO.js');
const pomodoro = await import(base+'Rotas_ORGANIZAR/Rotas_POMODORO.js');
const calendario = await import(base+'Rotas_ORGANIZAR/Rotas_CALENDARIO.js');
// Isolar dados por usuário
storage.gravar('sessao',{id:'pessoa-teste'},false);
const grupo=notas.criarGrupoAnotacoes({nome:'Provas'});
const anotacao=notas.criarAnotacao(grupo.id,{nome:'Matemática',conteudo:'<p>Conteúdo do teste</p>'});
assert.ok(notas.obterAnotacoesRecentes(20).some(a=>a.id===anotacao.id&&a.grupo==='Provas'));
notas.atualizarAnotacao(grupo.id,anotacao.id,{nome:'Física',conteudo:'<p>Atualizado</p>'});
assert.equal(notas.obterAnotacoesRecentes(20).find(a=>a.id===anotacao.id).nome,'Física');
notas.atualizarGrupoAnotacoes(grupo.id,{nome:'Ciências'});
assert.equal(notas.obterAnotacoesRecentes(20).find(a=>a.id===anotacao.id).grupo,'Ciências');
assert.equal(notas.excluirAnotacao(grupo.id,anotacao.id),true);
assert.equal(notas.obterAnotacoesRecentes(20).some(a=>a.id===anotacao.id),false);
assert.equal(notas.excluirGrupoAnotacoes(grupo.id),true);
assert.equal(notas.obterGruposAnotacoes().some(g=>g.id===grupo.id),false);
const registro=await diario.NovaentradaDiario({humor:'bem',conteudo:'Estudei integração.',impactos:['sono']});
assert.equal((await buscar.buscarRegistrosDiario({texto:'integração'})).some(r=>r.id===registro.id),true);
await diario.atualizarRegistroDiario(registro.id,{conteudo:'Melhorei o código',humor:'normal'});
assert.equal((await buscar.buscarRegistrosDiario({texto:'Melhorei'})).length,1);
assert.equal(await diario.excluirRegistroDiario(registro.id),true);
assert.equal((await buscar.buscarRegistrosDiario({texto:'Melhorei'})).length,0);
const tarefa=await calendario.salvarTarefaCalendario({nome:'Entrega',data:'2027-01-19',etapasTotais:1});
assert.equal((await calendario.obterTodasTarefasCalendario()).some(t=>t.id===tarefa.id),true);
await calendario.excluirTarefaCalendario(tarefa.id);
assert.equal((await calendario.obterTodasTarefasCalendario()).some(t=>t.id===tarefa.id),false);
const inicial=await pomodoro.obterEstadoAtualPomodoro();
assert.equal(inicial.tempoRestante,1500, 'Primeira sessão: 25 minutos completos, 0 transcorridos');
assert.equal(inicial.rodando,false);
assert.equal((await pomodoro.obterTarefasPomodoro()).length,0,'Sem tarefas fictícias');
await pomodoro.salvarConfiguracaoPomodoro({estudo:30,pausaRapida:5,pausaLonga:15});
assert.equal((await pomodoro.obterEstadoAtualPomodoro()).tempoRestante,1800);
await pomodoro.atualizarEstadoAtualPomodoro({rodando:true});
let estado=await pomodoro.obterEstadoAtualPomodoro();
assert.equal(estado.rodando,true);
// Simular abandono da aba: ao reabrir o relógio terá avançado.
storage.gravar('pomodoroEstado',{...estado,tempoRestante:1800,atualizadoEm:Date.now()-120000,rodando:true});
estado=await pomodoro.obterEstadoAtualPomodoro();
assert.ok(estado.tempoRestante<=1681 && estado.tempoRestante>=1678,`Retomada: ${estado.tempoRestante}`);
await pomodoro.atualizarEstadoAtualPomodoro({rodando:false});
assert.equal((await pomodoro.obterEstadoAtualPomodoro()).rodando,false);
let dur=await pomodoro.obterEstadoAtualPomodoro();
storage.gravar('pomodoroEstado',{...dur,tempoRestante:2,atualizadoEm:Date.now()-4000,rodando:true});
const transicao=await pomodoro.obterEstadoAtualPomodoro();
assert.equal(transicao.modoAtual,'pausaRapida','Deve avançar para pausa ao finalizar foco em segundo plano');
// Instituições e notícias compartilham a mesma coleção usada pela Home.
const escola = await instituicoes.salvarInstituicaoLocal({nome:'Instituição de teste',tipo:'Escola'});
assert.ok((await instituicoes.obterMinhasInstituicoes()).some(i=>i.id===escola.id));
const noticia = await instituicoes.salvarNoticiaLocal({instituicaoId:escola.id,titulo:'Notícia de integração',descricao:'Texto de teste'});
assert.ok((await instituicoes.obterFeedNoticias()).some(n=>n.id===noticia.id));
assert.equal(await instituicoes.excluirNoticiaLocal(noticia.id),true);
assert.ok(!(await instituicoes.obterFeedNoticias()).some(n=>n.id===noticia.id));
assert.equal(await instituicoes.excluirInstituicaoLocal(escola.id),true);
assert.ok(!(await instituicoes.obterMinhasInstituicoes()).some(i=>i.id===escola.id));
const backup=storage.exportarBackupLocal();
assert.ok(backup.includes('gruposAnotacoes'));
const json=JSON.parse(backup);for(const k of Object.keys(json.dados))mapa.delete(k);
storage.importarBackupLocal(backup,true);
assert.equal((await pomodoro.obterEstadoAtualPomodoro()).modoAtual,'pausaRapida');
assert.equal(notas.obterGruposAnotacoes().some(g=>g.id===grupo.id),false);
storage.gravar('sessao',{id:'pessoa-nova'},false);
assert.equal(notas.obterGruposAnotacoes().some(g=>g.id===grupo.id),false);
assert.equal((await diario.obterRegistrosDiario()).some(r=>r.id===registro.id),false);
console.log('OK: notas CRUD + visão geral, diário CRUD + busca, calendário compartilhado, instituições/notícias CRUD, cronômetro persistente + transição, backup e escopo por usuário.');
