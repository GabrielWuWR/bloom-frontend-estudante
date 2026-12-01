import { aluno, post, usuarioAtual } from "../../integracao/api.js";

let conta = null;
let conversas = new Map();
let sequencia = 0;
let geracao = 0;
const CHAVE = "bloom:chat:historico:v2:";
const LIMITE_CONVERSAS = 50;
const LIMITE_MENSAGENS = 100;
const armazenamento = () =>
  typeof window === "undefined" ? null : window.sessionStorage;
function persistir() {
  if (!conta) return;
  try {
    armazenamento()?.setItem(
      CHAVE + conta,
      JSON.stringify([...conversas.values()]),
    );
  } catch {
    /* quota ou storage indisponível: conserva memória */
  }
}
function apagarHistoricos() {
  try {
    const s = armazenamento();
    if (s)
      for (let i = s.length - 1; i >= 0; i--) {
        const k = s.key(i);
        if (k?.startsWith(CHAVE)) s.removeItem(k);
      }
  } catch {
    /* storage indisponível */
  }
}
const limpar = () => {
  conversas.clear();
  conta = null;
  geracao++;
  apagarHistoricos();
};
if (typeof window !== "undefined")
  window.addEventListener("bloom:sessao", limpar);
function sincronizarConta() {
  const id = usuarioAtual()?.id;
  const atual = id == null ? null : String(id);
  if (atual !== conta) {
    if (conta !== null) limpar();
    conta = atual;
    conversas = new Map();
    if (atual)
      try {
        const dados = JSON.parse(
          armazenamento()?.getItem(CHAVE + atual) || "[]",
        );
        if (Array.isArray(dados))
          for (const c of dados.slice(-LIMITE_CONVERSAS)) {
            if (
              typeof c?.id === "string" &&
              typeof c.titulo === "string" &&
              Array.isArray(c.mensagens)
            )
              conversas.set(c.id, {
                ...c,
                mensagens: c.mensagens.slice(-LIMITE_MENSAGENS),
              });
          }
      } catch {
        /* histórico inválido não impede conversar */
      }
  }
  return conta;
}
const TITULOS = new Set([
  "Conversa cotidiana",
  "Rotina de estudos",
  "Organização de tarefas",
  "Preparação para provas",
  "Reflexões do dia",
  "Amizades e convivência",
  "Sentimentos e emoções",
  "Motivação e objetivos",
  "Descanso e rotina",
  "Pequenas conquistas",
  "Dúvidas e decisões",
  "Conversas sobre família",
]);
const novoId = () => `${Date.now()}-${++sequencia}`;
export async function obterHistoricoChat() {
  if (!sincronizarConta()) return [];
  return [...conversas.values()]
    .reverse()
    .map(({ id, titulo }) => ({ id, titulo }));
}
export async function deletarHistoricoChat(id) {
  if (!sincronizarConta()) return false;
  const removida = conversas.delete(String(id));
  persistir();
  return removida;
}
export async function obterConversaChat(id) {
  if (!sincronizarConta()) return [];
  return (conversas.get(String(id))?.mensagens || []).map((m) => ({ ...m }));
}
export async function criarConversaChat() {
  if (!sincronizarConta()) throw new Error("Entre na sua conta.");
  const id = novoId(),
    titulo = `Nova conversa`;
  conversas.set(id, { id, titulo, mensagens: [] });
  while (conversas.size > LIMITE_CONVERSAS)
    conversas.delete(conversas.keys().next().value);
  persistir();
  return { id, titulo };
}
export async function salvarConversaChat(id, mensagens) {
  if (!sincronizarConta()) throw new Error("Entre na sua conta.");
  if (!Array.isArray(mensagens)) throw new Error("Histórico inválido.");
  const conversa = conversas.get(String(id));
  if (!conversa) throw new Error("Conversa não encontrada.");
  conversa.mensagens = mensagens
    .slice(-LIMITE_MENSAGENS)
    .map((m) => ({ ...m, isNew: false }));
  persistir();
  return mensagens;
}
export async function enviarMensagemChat(
  arrayConversaInteira,
  conversaId = null,
) {
  const usuario = sincronizarConta();
  if (!usuario) throw new Error("Entre na sua conta.");
  if (
    conversaId != null &&
    conversas
      .get(String(conversaId))
      ?.mensagens.some((m) => m.bloqueado === true)
  )
    throw new Error("Esta conversa foi encerrada.");
  const ultima = Array.isArray(arrayConversaInteira)
    ? arrayConversaInteira.at(-1)
    : null;
  const mensagem =
    ultima?.remetente === "user" && typeof ultima.texto === "string"
      ? ultima.texto.trim()
      : "";
  if (!mensagem || mensagem.length > 2000)
    throw new Error("Envie uma mensagem de 1 a 2000 caracteres.");
  const g = geracao;
  const historico = [];
  for (
    let i = arrayConversaInteira.length - 2;
    i >= 1 && historico.length < 4;
    i -= 2
  ) {
    const bot = arrayConversaInteira[i],
      user = arrayConversaInteira[i - 1];
    if (
      bot?.remetente !== "bot" ||
      bot.provedor !== "GEMINI_DEMO" ||
      bot.geracao_livre_bloqueada !== false ||
      user?.remetente !== "user"
    )
      break;
    if (typeof user.texto !== "string" || typeof bot.texto !== "string") break;
    historico.unshift(
      { papel: "user", texto: user.texto },
      { papel: "model", texto: bot.texto },
    );
  }
  const dados = await aluno("/chatbot/mensagem", {
    ...post({ mensagem, ...(historico.length ? { historico } : {}) }),
    semHidratacao: true,
  });
  if (sincronizarConta() !== usuario || g !== geracao)
    throw new Error("Sessão alterada.");
  if (typeof dados?.resposta !== "string" || !dados.resposta.trim())
    throw new Error("Resposta inválida do chatbot.");
  const id =
    conversaId == null ? (await criarConversaChat()).id : String(conversaId);
  if (g !== geracao || !conversas.has(id))
    throw new Error("Conversa encerrada.");
  const resposta = {
    id: novoId(),
    conversaId: id,
    remetente: "bot",
    texto: dados.resposta,
    hora: new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    bloqueado:
      dados.chat_bloqueado === true && dados.geracao_livre_bloqueada === true,
    modo: dados.modo,
    nivel_risco: dados.nivel_risco,
    motivo_bloqueio: dados.motivo_bloqueio,
    geracao_livre_bloqueada: dados.geracao_livre_bloqueada === true,
    exibir_sos: dados.exibir_sos === true,
    recursos_apoio: Array.isArray(dados.recursos_apoio)
      ? dados.recursos_apoio
          .filter(
            (r) =>
              r &&
              typeof r.nome === "string" &&
              /^\d{3}$/.test(r.telefone) &&
              typeof r.finalidade === "string",
          )
          .map((r) => ({
            nome: r.nome,
            telefone: r.telefone,
            finalidade: r.finalidade,
          }))
      : [],
    provedor: dados.provedor,
    prototipo: dados.prototipo === true,
  };
  const conversa = conversas.get(id);
  if (
    dados.provedor === "GEMINI_DEMO" &&
    dados.geracao_livre_bloqueada === false &&
    !resposta.bloqueado &&
    TITULOS.has(dados.titulo)
  )
    conversa.titulo = dados.titulo;
  await salvarConversaChat(id, [...arrayConversaInteira, resposta]);
  return resposta;
}
