import { aluno, post, patch, del } from "../integracao/api.js";
/** Relógio único do Pomodoro, compartilhado pelo card, Modo Foco e visão geral.
 * O tempo é calculado a partir de timestamps reais (não de intervalos de renderização).
 * Continua contando ao mudar de rota/fechar a guia e retoma ao abrir o app.
 */
import { ler, gravar, idContaAtual } from "../_cache/storage.js";
const ESTADO_PADRAO = {
  modoAtual: "pomodoro",
  tempoRestante: 25 * 60,
  tempoTotal: 25 * 60,
  rodando: false,
  atualizadoEm: null,
  cicloAtual: 1,
  tarefaAtualId: null,
};
const CONFIG_PADRAO = { estudo: 25, pausaRapida: 5, pausaLonga: 15 };
const TAREFAS_PADRAO = [];
const MODOS = ["pomodoro", "pausaRapida", "pausaLonga"];
function config() {
  return { ...CONFIG_PADRAO, ...ler("pomodoroConfig", CONFIG_PADRAO) };
}
function duracao(modo, cfg = config()) {
  const n = Number(cfg[modo === "pomodoro" ? "estudo" : modo] || 25);
  return Math.max(60, Math.round(n * 60));
}
function normalizar(estado) {
  let e = { ...ESTADO_PADRAO, ...estado };
  // Migração do placeholder 18:25 da versão anterior: não era uma sessão real.
  if (
    !e.atualizadoEm &&
    !e.rodando &&
    e.tempoRestante === 1105 &&
    e.tempoTotal === 1500
  )
    e = { ...ESTADO_PADRAO };
  if (!MODOS.includes(e.modoAtual)) e.modoAtual = "pomodoro";
  if (!Number.isFinite(Number(e.tempoRestante)))
    e.tempoRestante = duracao(e.modoAtual);
  e.tempoTotal = Math.max(1, Number(e.tempoTotal) || duracao(e.modoAtual));
  e.tempoRestante = Math.max(
    0,
    Math.min(e.tempoTotal, Number(e.tempoRestante)),
  );
  return e;
}
let cicloPendente = null,
  contaTarefas = null,
  tarefasMemoria = [],
  carregamento = null,
  tarefasCarregadas = false;
function tarefasAtuais() {
  if (contaTarefas !== idContaAtual()) {
    contaTarefas = idContaAtual();
    tarefasMemoria = [];
    carregamento = null;
    tarefasCarregadas = false;
  }
  return tarefasMemoria;
}
function guardarTarefas(tarefas) {
  tarefasAtuais();
  const mudou = JSON.stringify(tarefasMemoria) !== JSON.stringify(tarefas);
  tarefasMemoria = tarefas;
  tarefasCarregadas = true;
  if (mudou && typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("dadosOfflineAtualizados", {
        detail: { recurso: "pomodoroTarefas" },
      }),
    );
  return tarefas;
}
async function carregarTarefas() {
  tarefasAtuais();
  if (carregamento) return carregamento;
  const id = idContaAtual();
  const p = aluno("/pomodoro/tarefas")
    .then((d) => {
      if (id !== idContaAtual()) throw new Error("Sessão alterada.");
      return guardarTarefas(d.tarefas.map(visual));
    })
    .finally(() => {
      if (carregamento === p) carregamento = null;
    });
  carregamento = p;
  return p;
}
function obterSnapshot() {
  const bruto = ler("pomodoroEstado", ESTADO_PADRAO);
  let e = normalizar(bruto);
  if (!e.rodando || !e.atualizadoEm) return e;
  const agora = Date.now();
  const dt = Math.max(0, (agora - Number(e.atualizadoEm)) / 1000);
  let restante = e.tempoRestante - dt;
  if (restante > 0) return { ...e, tempoRestante: Math.ceil(restante) };
  const tarefas = tarefasAtuais();
  const lista = tarefas.map((t) => ({ ...t }));
  let eventosFoco = 0;
  let ciclos = Number(e.cicloAtual) || 1;
  const totalCiclos = Math.max(
    1,
    Number(
      lista.find((t) => String(t.id) === String(e.tarefaAtualId))?.ciclosTotais,
    ) || 4,
  );
  // Se completar uma etapa com o app fechado, passa para a seguinte normalmente.
  for (let i = 0; i < 10000 && restante <= 0; i++) {
    if (e.modoAtual === "pomodoro") {
      eventosFoco++;
      const terminoDeSequencia = ciclos >= totalCiclos;
      e.modoAtual = terminoDeSequencia ? "pausaLonga" : "pausaRapida";
    } else {
      if (e.modoAtual === "pausaLonga") ciclos = 1;
      else ciclos = Math.min(totalCiclos, ciclos + 1);
      e.modoAtual = "pomodoro";
    }
    const d = duracao(e.modoAtual);
    e.tempoTotal = d;
    restante += d;
  }
  e.cicloAtual = ciclos;
  e.tempoRestante = Math.max(0, Math.ceil(restante));
  e.atualizadoEm = agora;
  if (restante <= 0) e.rodando = false;
  if (eventosFoco && e.tarefaAtualId != null) {
    const index = lista.findIndex(
      (t) => String(t.id) === String(e.tarefaAtualId),
    );
    if (index >= 0) {
      const alvo = lista[index];
      const quantidade = Math.min(
        eventosFoco,
        Math.max(0, alvo.ciclosTotais - alvo.cicloAtual),
      );
      const fila = ler("ciclosPomodoroPendentes", []);
      for (let i = 0; i < quantidade; i++)
        fila.push({ id: alvo.id, chave: crypto.randomUUID() });
      gravar("ciclosPomodoroPendentes", fila);
    }
  }
  gravar("pomodoroEstado", e);
  return e;
}
export async function obterEstadoAtualPomodoro() {
  tarefasAtuais();
  if (!tarefasCarregadas) await carregarTarefas();
  const estado = obterSnapshot();
  if (ler("ciclosPomodoroPendentes", []).length) await enviarCiclos();
  const tarefas = tarefasAtuais();
  const ativa =
    tarefas.find((t) => String(t.id) === String(estado.tarefaAtualId)) ||
    tarefas.find((t) => !t.concluida);
  return {
    ...estado,
    tarefaAtual: ativa
      ? { ...ativa, duracaoMinutos: ativa.duracaoMinutos || config().estudo }
      : null,
  };
}
export async function atualizarEstadoAtualPomodoro(dados = {}) {
  tarefasAtuais();
  if (!tarefasCarregadas) await carregarTarefas();
  const atual = obterSnapshot();
  const novo = { ...atual, ...dados, atualizadoEm: Date.now() };
  if (
    dados.modoAtual &&
    dados.modoAtual !== atual.modoAtual &&
    dados.tempoRestante == null
  ) {
    novo.tempoTotal = duracao(dados.modoAtual);
    novo.tempoRestante = novo.tempoTotal;
  }
  if (dados.tempoTotal != null && dados.tempoRestante == null)
    novo.tempoRestante = Number(dados.tempoTotal);
  if (dados.rodando === true && atual.tempoRestante <= 0)
    novo.tempoRestante = novo.tempoTotal;
  novo.tempoTotal = Math.max(1, Number(novo.tempoTotal) || 1500);
  novo.tempoRestante = Math.max(
    0,
    Math.min(novo.tempoTotal, Number(novo.tempoRestante) || 0),
  );
  gravar("pomodoroEstado", novo);
  return novo;
}
function visual(t) {
  return {
    ...t,
    id: t.id_tarefa,
    nome: t.nome,
    ciclosTotais: Number(t.ciclos_totais),
    cicloAtual: Number(t.ciclos_concluidos),
    concluida: Number(t.ciclos_concluidos) >= Number(t.ciclos_totais),
    duracaoMinutos: t.configuracao?.tempo_de_estudo || config().estudo,
  };
}
async function enviarCiclos() {
  if (cicloPendente) return cicloPendente;
  cicloPendente = (async () => {
    let fila = ler("ciclosPomodoroPendentes", []);
    while (fila.length) {
      const item = fila[0];
      const d = await aluno(`/pomodoro/tarefas/${item.id}/ciclos/concluir`, {
        ...post({}),
        headers: { "Idempotency-Key": item.chave },
      });
      const t = visual(d.tarefa);
      guardarTarefas(tarefasAtuais().map((a) => (a.id === t.id ? t : a)));
      fila = ler("ciclosPomodoroPendentes", []).filter(
        (x) => x.chave !== item.chave,
      );
      gravar("ciclosPomodoroPendentes", fila);
    }
  })().finally(() => {
    cicloPendente = null;
  });
  return cicloPendente;
}
export async function obterTarefasPomodoro() {
  await enviarCiclos();
  return carregarTarefas();
}
export async function criarTarefaPomodoro(d) {
  const configs = (await aluno("/pomodoro/configuracoes")).configuracoes;
  const c = config();
  const cfg = configs.find(
    (x) =>
      Number(x.tempo_de_estudo) === c.estudo &&
      Number(x.pausa_curta) === c.pausaRapida &&
      Number(x.pausa_longa) === c.pausaLonga,
  );
  const body = {
    nome: d.nome,
    ciclos_totais: Number(d.ciclosTotais ?? d.ciclos),
    ...(cfg ? { id_pomodoro: cfg.id_pomodoro } : {}),
  };
  const t = visual((await aluno("/pomodoro/tarefas", post(body))).tarefa);
  await obterTarefasPomodoro();
  return t;
}
export async function excluirTarefaPomodoro(id) {
  await aluno(`/pomodoro/tarefas/${id}`, del);
  await obterTarefasPomodoro();
  return true;
}
export async function concluirTarefaPomodoro(id, total) {
  const t = (await obterTarefasPomodoro()).find(
    (t) => String(t.id) === String(id),
  );
  if (!t) throw new Error("Tarefa não encontrada.");
  const fila = ler("ciclosPomodoroPendentes", []);
  for (
    let i = t.cicloAtual;
    i < Math.min(total ?? t.ciclosTotais, t.ciclosTotais);
    i++
  )
    fila.push({ id: t.id, chave: crypto.randomUUID() });
  gravar("ciclosPomodoroPendentes", fila);
  await enviarCiclos();
  return obterTarefasPomodoro();
}
export async function salvarTarefasPomodoro(tarefas) {
  const antigas = await obterTarefasPomodoro();
  for (const d of tarefas) {
    const t = antigas.find((a) => String(a.id) === String(d.id));
    if (!t) {
      await criarTarefaPomodoro(d);
      continue;
    }
    if (d.ciclosTotais !== t.ciclosTotais || d.nome !== t.nome)
      await aluno(
        `/pomodoro/tarefas/${t.id}`,
        patch({ nome: d.nome, ciclos_totais: Number(d.ciclosTotais) }),
      );
    if (Number(d.cicloAtual) > t.cicloAtual)
      await concluirTarefaPomodoro(t.id, Number(d.cicloAtual));
  }
  return obterTarefasPomodoro();
}
export async function salvarConfiguracaoPomodoro(novaConfig) {
  const dados = {};
  for (const chave of ["estudo", "pausaRapida", "pausaLonga"]) {
    const valor = Number(novaConfig[chave]);
    if (!Number.isFinite(valor) || valor < 1 || valor > 120)
      throw new Error("Informe durações válidas entre 1 e 120 minutos.");
    dados[chave] = valor;
  }
  const configuracao = gravar("pomodoroConfig", dados);
  const estado = await obterEstadoAtualPomodoro();
  const dur = duracao(estado.modoAtual, dados);
  await atualizarEstadoAtualPomodoro({
    rodando: false,
    tempoTotal: dur,
    tempoRestante: dur,
  });
  return { status: "sucesso", dadosSalvos: configuracao };
}
export async function obterConfiguracaoPomodoro() {
  await aluno("/pomodoro/configuracoes");
  return config();
}
