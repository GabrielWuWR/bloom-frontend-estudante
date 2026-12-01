/** Histórico de navegação útil para o botão "Volte de onde parou".
 * Somente páginas efetivamente visitadas são registradas; a Home não altera o histórico.
 * Os metadados ficam por usuário e os ícones usam recursos já existentes no projeto.
 */
import { ler, gravar } from "../_cache/storage.js";
import iconePomo from "../../img/icones/pomodoroIcone.svg";
import iconeDiario from "../../img/icones/livroIcone.svg";
import iconeAnotacoes from "../../img/icones/iconeLapis.svg";
import iconeCalendario from "../../img/icones/calendarioIcone.svg";
import iconeFoco from "../../img/icones/cerebroIcone.svg";
import iconeChat from "../../img/icones/bolhaMensagemIcone.svg";
import iconeMusica from "../../img/icones/notaMusica.svg";
import iconeOrganizar from "../../img/icones/organizacaoIcone.svg";
import iconeEstudar from "../../img/icones/iconeEstudar.svg";
import iconeExercicios from "../../img/icones/florIcone.svg";
import iconeInstituicao from "../../img/icones/instituicaoIcone.svg";
import iconeNoticias from "../../img/icones/jornalIcone.svg";
import iconeConquistas from "../../img/icones/EstrelaIcone.svg";
import iconeNotificacoes from "../../img/icones/NotificacaoIcone.svg";
import iconeConfiguracoes from "../../img/icones/configuracoesIcone.svg";

const ROTAS = [
  ["/home/chatbot", "Chatbot", iconeChat, "Sua conversa com a Bloom"],
  ["/organizar/registroDiario", "Diário", iconeDiario, "Continue escrevendo"],
  [
    "/organizar/verRegistrosDiario",
    "Registros do diário",
    iconeDiario,
    "Releia seus registros",
  ],
  [
    "/organizar/anotacoes",
    "Anotações",
    iconeAnotacoes,
    "Retome suas anotações",
  ],
  ["/organizar", "Organização", iconeOrganizar, "Seus registros e anotações"],
  ["/estudar/pomodoro", "Pomodoro", iconePomo, "Seu tempo de concentração"],
  ["/estudar/modoFoco", "Modo Foco", iconeFoco, "Sua sessão de foco"],
  ["/estudar/musicas", "Músicas", iconeMusica, "Sua seleção para estudar"],
  ["/estudar/calendario", "Calendário", iconeCalendario, "Seus compromissos"],
  ["/estudar", "Estudar", iconeEstudar, "Continue seus estudos"],
  ["/exercicios", "Exercícios", iconeExercicios, "Cuide de seu bem-estar"],
  [
    "/instituicao/noticias",
    "Notícias",
    iconeNoticias,
    "Atualizações da instituição",
  ],
  ["/instituicao", "Instituições", iconeInstituicao, "Sua comunidade escolar"],
  ["/conquistas", "Conquistas", iconeConquistas, "Seu progresso"],
  ["/notificacoes", "Notificações", iconeNotificacoes, "Seus lembretes"],
  [
    "/configuracoes",
    "Configurações",
    iconeConfiguracoes,
    "Seus dados e preferências",
  ],
];

export function detalhesRotaAtividade(caminho) {
  if (typeof caminho !== "string") return null;
  const rota = caminho.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (rota === "/" || rota === "/home" || rota === "/login") return null;
  const entrada = ROTAS.find(
    ([base]) => rota === base || rota.startsWith(base + "/"),
  );
  if (!entrada) return null;
  const [base, nome, imagem, textoUm] = entrada;
  return {
    nome,
    imagem,
    textoUm,
    textoDois: "Retomar de onde parou",
    vaiPara: rota,
    categoria: base,
  };
}

export function registrarRotaVisitada(caminho) {
  const detalhes = detalhesRotaAtividade(caminho);
  if (!detalhes) return null;
  const anterior = ler("ultimaAtividade", null);
  const registro = {
    caminho: detalhes.vaiPara,
    visitadoEm: new Date().toISOString(),
  };
  if (anterior?.caminho !== registro.caminho)
    gravar("ultimaAtividade", registro);
  return registro;
}

export function obterRotaVisitada() {
  const registro = ler("ultimaAtividade", null);
  if (!registro) return null;
  return detalhesRotaAtividade(registro.caminho);
}
