/** Relógio único do Pomodoro, compartilhado pelo card, Modo Foco e visão geral.
 * O tempo é calculado a partir de timestamps reais (não de intervalos de renderização).
 * Continua contando ao mudar de rota/fechar a guia e retoma ao abrir o app.
 */
import { ler, gravar, gravarSeMudou } from '../_cache/storage.js';
const ESTADO_PADRAO = { modoAtual:'pomodoro', tempoRestante:25*60, tempoTotal:25*60,
  rodando:false, atualizadoEm:null, cicloAtual:1, tarefaAtualId:null };
const CONFIG_PADRAO = { estudo:25, pausaRapida:5, pausaLonga:15 };
const TAREFAS_PADRAO = [];
const MODOS = ['pomodoro','pausaRapida','pausaLonga'];
function config() {return { ...CONFIG_PADRAO, ...ler('pomodoroConfig', CONFIG_PADRAO)};}
function duracao(modo,cfg=config()) {const n = Number(cfg[modo==='pomodoro'?'estudo':modo] || 25); return Math.max(60, Math.round(n*60));}
function normalizar(estado) {
  let e={...ESTADO_PADRAO,...estado};
  // Migração do placeholder 18:25 da versão anterior: não era uma sessão real.
  if (!e.atualizadoEm && !e.rodando && e.tempoRestante===1105 && e.tempoTotal===1500) e={...ESTADO_PADRAO};
  if (!MODOS.includes(e.modoAtual)) e.modoAtual='pomodoro';
  if (!Number.isFinite(Number(e.tempoRestante))) e.tempoRestante=duracao(e.modoAtual);
  e.tempoTotal=Math.max(1, Number(e.tempoTotal)||duracao(e.modoAtual));
  e.tempoRestante=Math.max(0,Math.min(e.tempoTotal,Number(e.tempoRestante)));
  return e;
}
function obterSnapshot() {
  const bruto=ler('pomodoroEstado',ESTADO_PADRAO);
  let e=normalizar(bruto);
  if (!e.rodando || !e.atualizadoEm) return e;
  const agora=Date.now();
  const dt=Math.max(0,(agora - Number(e.atualizadoEm))/1000);
  let restante=e.tempoRestante - dt;
  if (restante>0) return {...e,tempoRestante:Math.ceil(restante)};
  const tarefas=ler('pomodoroTarefas',TAREFAS_PADRAO);
  const lista=tarefas.map(t=>({...t}));
  let eventosFoco=0;
  let ciclos=Number(e.cicloAtual)||1;
  const totalCiclos = Math.max(1,Number(lista.find(t=>String(t.id)===String(e.tarefaAtualId))?.ciclosTotais)||4);
  // Se completar uma etapa com o app fechado, passa para a seguinte normalmente.
  for(let i=0;i<10000 && restante<=0;i++) {
    if(e.modoAtual==='pomodoro') {
      eventosFoco++;
      const terminoDeSequencia=ciclos>=totalCiclos;
      e.modoAtual=terminoDeSequencia?'pausaLonga':'pausaRapida';
    } else {
      if(e.modoAtual==='pausaLonga') ciclos=1;
      else ciclos=Math.min(totalCiclos,ciclos+1);
      e.modoAtual='pomodoro';
    }
    const d=duracao(e.modoAtual);
    e.tempoTotal=d;
    restante+=d;
  }
  e.cicloAtual=ciclos;
  e.tempoRestante=Math.max(0,Math.ceil(restante));
  e.atualizadoEm=agora;
  if(restante<=0) e.rodando=false;
  if(eventosFoco && e.tarefaAtualId!=null) {
    const index=lista.findIndex(t=>String(t.id)===String(e.tarefaAtualId));
    if(index>=0) {
      lista[index].cicloAtual=Math.min(Number(lista[index].ciclosTotais)||4,(Number(lista[index].cicloAtual)||0)+eventosFoco);
      lista[index].concluida=lista[index].cicloAtual>=lista[index].ciclosTotais;
      gravar('pomodoroTarefas',lista);
      if(lista[index].concluida) e.tarefaAtualId=lista.find(t=>!t.concluida)?.id ?? null;
    }
  }
  gravar('pomodoroEstado',e);
  return e;
}
export async function obterEstadoAtualPomodoro() {
  const estado=obterSnapshot();
  const tarefas=ler('pomodoroTarefas',TAREFAS_PADRAO);
  const ativa=tarefas.find(t=>String(t.id)===String(estado.tarefaAtualId)) || tarefas.find(t=>!t.concluida);
  return {...estado,tarefaAtual:ativa ? {...ativa,duracaoMinutos:ativa.duracaoMinutos || config().estudo} : null};
}
export async function atualizarEstadoAtualPomodoro(dados={}) {
  const atual=obterSnapshot();
  const novo={...atual,...dados,atualizadoEm:Date.now()};
  if(dados.modoAtual && dados.modoAtual !== atual.modoAtual && dados.tempoRestante == null) {
    novo.tempoTotal=duracao(dados.modoAtual); novo.tempoRestante=novo.tempoTotal;
  }
  if(dados.tempoTotal!=null && dados.tempoRestante==null) novo.tempoRestante=Number(dados.tempoTotal);
  if(dados.rodando===true && atual.tempoRestante<=0) novo.tempoRestante=novo.tempoTotal;
  novo.tempoTotal=Math.max(1,Number(novo.tempoTotal)||1500);
  novo.tempoRestante=Math.max(0,Math.min(novo.tempoTotal,Number(novo.tempoRestante)||0));
  gravar('pomodoroEstado',novo); return novo;
}
export async function obterTarefasPomodoro() {return ler('pomodoroTarefas',TAREFAS_PADRAO);}
export async function salvarTarefasPomodoro(tarefas) {
  if(!Array.isArray(tarefas)) throw new Error('Tarefas do Pomodoro devem ser uma lista.');
  gravarSeMudou('pomodoroTarefas',tarefas); return tarefas;
}
export async function salvarConfiguracaoPomodoro(novaConfig) {
  const dados={};
  for(const chave of ['estudo','pausaRapida','pausaLonga']) {
    const valor=Number(novaConfig[chave]);
    if (!Number.isFinite(valor)||valor<1||valor>120) throw new Error('Informe durações válidas entre 1 e 120 minutos.');
    dados[chave]=valor;
  }
  const configuracao=gravar('pomodoroConfig',dados);
  const estado=await obterEstadoAtualPomodoro();
  const dur=duracao(estado.modoAtual,dados);
  await atualizarEstadoAtualPomodoro({rodando:false,tempoTotal:dur,tempoRestante:dur});
  return {status:'sucesso',dadosSalvos:configuracao};
}
export async function obterConfiguracaoPomodoro() {return config();}
