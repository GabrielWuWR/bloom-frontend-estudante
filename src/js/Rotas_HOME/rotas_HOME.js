import frasesArquivo from "./frases.json";
import { obterTodasTarefasCalendario } from "../Rotas_ORGANIZAR/Rotas_CALENDARIO.js";
import { obterFeedNoticias } from "../Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";
import { obterEstadoAtualPomodoro } from "../Rotas_ORGANIZAR/Rotas_POMODORO.js";
import { obterRotaVisitada } from "./ultimaAtividade.js";
import {
  obterAnotacoesRecentes,
  sincronizarAnotacoes,
} from "../Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";
import { obterHistoricoChat } from "./Chatbot/rotas_CHATBOT.js";
import { obterRegistrosDiario } from "../Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js";

export async function obterFraseAleatoria() {
  const indice = Math.floor(Math.random() * frasesArquivo.length);
  return frasesArquivo[indice];
}

/** Mesmos registros do calendário. Alterações feitas em Organizar aparecem na Home. */
export async function obterTodasAsTarefas() {
  return obterTodasTarefasCalendario();
}

/** Mesmas notícias e curtidas da rota Instituição. */
export async function obterNoticias() {
  const noticias = await obterFeedNoticias();
  return noticias.map((n) => ({
    ...n,
    nome: n.nome || n.titulo,
    imagem: n.imagem || n.capa || n.foto || "",
    instituicao: n.instituicaoNome || "",
    hora: n.dataPublicacao ? String(n.dataPublicacao).slice(11, 16) : "",
    url: n.url || `/instituicao/noticias/detalhesNoticia/${n.id}`,
  }));
}

export async function obterUltimaAtividade() {
  const atividade = obterRotaVisitada();
  if (!atividade) return null;
  const resultado = { ...atividade };
  try {
    if (
      atividade.categoria === "/estudar/pomodoro" ||
      atividade.categoria === "/estudar/modoFoco"
    ) {
      const estado = await obterEstadoAtualPomodoro();
      resultado.textoUm =
        estado.tarefaAtual?.nome ||
        estado.tarefaAtual?.titulo ||
        (estado.rodando ? "Sessão em andamento" : "Pronto para começar");
      const minutos = Math.ceil(
        Math.max(0, Number(estado.tempoRestante) || 0) / 60,
      );
      resultado.textoDois = estado.rodando
        ? `${minutos} min restantes`
        : `Pausado · ${minutos} min disponíveis`;
    } else if (atividade.categoria === "/organizar/anotacoes") {
      await sincronizarAnotacoes();
      const recentes = obterAnotacoesRecentes(1);
      resultado.textoUm = recentes[0]?.nome || "Crie sua primeira anotação";
      resultado.textoDois =
        recentes[0]?.grupo || "Suas ideias ficam salvas aqui";
    } else if (
      atividade.categoria === "/organizar/registroDiario" ||
      atividade.categoria === "/organizar/verRegistrosDiario"
    ) {
      const registros = await obterRegistrosDiario();
      resultado.textoUm = registros.length
        ? `Último registro: ${registros[0].data || "sem data"}`
        : "Seu diário está em branco";
      resultado.textoDois = registros.length
        ? "Continue escrevendo sua história"
        : "Escreva seu primeiro registro";
    } else if (atividade.categoria === "/estudar/calendario") {
      const tarefas = await obterTodasTarefasCalendario();
      const pendentes = tarefas.filter((t) => !t.concluida);
      resultado.textoUm =
        pendentes[0]?.nome || pendentes[0]?.titulo || "Nenhuma tarefa pendente";
      resultado.textoDois = `${pendentes.length} ${pendentes.length === 1 ? "tarefa pendente" : "tarefas pendentes"}`;
    } else if (atividade.categoria === "/home/chatbot") {
      const historico = await obterHistoricoChat();
      resultado.textoUm = historico[0]?.titulo || "Inicie uma conversa";
    }
  } catch (erro) {
    console.warn("Não foi possível obter detalhes da última atividade:", erro);
  }
  return resultado;
}
