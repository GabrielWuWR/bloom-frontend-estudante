import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone";

import setaAvancarBrancaIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import calmoIcone from "../../../img/icones/calmoIcone.svg";
import checkIcone from "../../../img/icones/checkIcone.svg";
import respiracaoIcone from "../../../img/icones/folhas/varianteTRES.svg";
import dicaIcone from "../../../img/icones/ideiaIcone.svg";
import nadarIcone from "../../../img/icones/nadarIcone.svg";

import poseAntesImg from "../../../img/exercicios/naoEsquenta/poseAntes.jpg";
import poseDepoisImg from "../../../img/exercicios/naoEsquenta/poseDepois.jpg";

import respirarGif from "../../../img/exercicios/desacelera/respirar.gif";
import etapaOlhosImg from "../../../img/exercicios/desacelera/etapa2.png";
import etapaTatoImg from "../../../img/exercicios/desacelera/etapa3.png";
import etapaSonsImg from "../../../img/exercicios/desacelera/etapa4.png";
import etapaGostoImg from "../../../img/exercicios/desacelera/etapa5.png";
import finalImg from "../../../img/exercicios/desacelera/final.gif";

import polichineloGif from "../../../img/exercicios/radiante/polichinelo.gif";
import cadeiraImg from "../../../img/exercicios/radiante/cadeira.png";

import fuiLaEmblemaImg from "../../../img/exercicios/fuiLaEFiz/fuiLaEFizIMG.png";
import etapaCheiroImg from "../../../img/exercicios/fuiLaEFiz/cheiro.png";

import "./CardFuiLaEFiz.css";

const CURVA_CALMA = [0.16, 1, 0.3, 1];
const CURVA_NEVOA = [0.4, 0, 0.2, 1];

const VIDEO_MACARENA_EMBED = "https://www.youtube.com/embed/zWaymcVmJ-A?rel=0";

const OPCOES_MOVIMENTO_FUILA = [
  {
    id: "polichinelos",
    texto: "Fazer 20 Polichinelos",
    proxima: "atividade_polichinelos",
  },
  {
    id: "macarena",
    texto: "Dançar a Macarena",
    proxima: "atividade_macarena",
  },
  {
    id: "cadeira",
    texto: "Nenhuma das Anteriores",
    proxima: "atividade_cadeira",
  },
];

const PERGUNTAS_PROPOSITO = [
  {
    id: "porque",
    rotulo: "Por que você precisa fazer essa tarefa?",
    placeholder: "Escreva o motivo principal...",
  },
  {
    id: "objetivo",
    rotulo:
      "Essa tarefa aproxima você de algum objetivo futuro? Qual objetivo é esse?",
    placeholder: "Descreva o objetivo que ela ajuda a construir...",
  },
  {
    id: "sentimento",
    rotulo:
      "Como você imagina que vai se sentir ao terminar? Descreva com detalhes.",
    placeholder: "Alívio, orgulho, tranquilidade...",
  },
];

const OPCOES_CAMINHO_FAZER = [
  {
    id: "amigo",
    texto:
      "Pedir orientação para alguém que domine melhor o assunto e possa explicar o primeiro passo.",
  },
  {
    id: "tutorial",
    texto:
      "Buscar um vídeo curto ou guia prático na internet mostrando exatamente como começar.",
  },
];

const PERGUNTAS_COMPANHIAS = [
  {
    id: "influencia",
    rotulo:
      "As pessoas ao seu redor hoje facilitam ou atrapalham seu foco? Por quê?",
    placeholder: "Conte como o ambiente social influencia seu ritmo...",
  },
  {
    id: "grupo",
    rotulo:
      "Liste até 3 pessoas que poderiam fazer essa atividade com você. Como falar com elas agora?",
    placeholder: "Ex.: mandar mensagem para estudar ou trabalhar junto...",
  },
];

const PASSOS_POMODORO = [
  {
    numero: 1,
    texto:
      "Dividir o tempo em blocos curtos reduz a resistência inicial e ajuda a manter o ritmo até o fim.",
  },
  {
    numero: 2,
    texto:
      "Afaste distrações do ambiente (celular, TV, notificações) e deixe só o essencial por perto.",
  },
  {
    numero: 3,
    texto:
      "Inicie um ciclo de 25 minutos e dedique-se apenas à tarefa definida até o alarme tocar.",
  },
  {
    numero: 4,
    texto:
      "Ao fim dos 25 min, descanse 5 min. Depois de 4 ciclos completos, faça uma pausa maior de 15 min.",
  },
];

const ETAPAS_FUI_LA_E_FIZ = {
  intro: {
    id: "intro",
    badge: "Início",
    etapaBarra: 1,
    totalBarra: 9,
    titulo: "Cheio de coisa pra fazer e sem vontade de começar?",
    subtitulo: "Siga os passos e você vai chegar lá.",
    tipo: "emblema",
    midia: fuiLaEmblemaImg,
    altMidia: "Fui lá e fiz",
    dicaIcone: dicaIcone,
    dicaTitulo: "Um passo de cada vez",
    dicaTexto:
      "Primeiro vamos preparar o corpo e a mente para destravar sua energia.",
    botaoPrincipal: {
      texto: "Começar",
      mostrarSeta: true,
      proxima: "postura",
    },
  },
  postura: {
    id: "postura",
    badge: "Etapa 1 de 9",
    etapaBarra: 2,
    totalBarra: 9,
    titulo: "Pra começar, mude sua postura e entre no clima.",
    subtitulo: "Experimente mudar seu corpo de posição.",
    tipo: "postura",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "(assim como o desânimo deixa você cabisbaixo, mudar de posição ajuda a animar você.)",
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "checkAnsiedade",
    },
  },
  checkAnsiedade: {
    id: "checkAnsiedade",
    badge: "Etapa 2 de 9",
    etapaBarra: 3,
    totalBarra: 9,
    titulo: "Trabalhar sem ansiedade é muito mais proveitoso.",
    subtitulo: "Antes de colocar a mão na massa, dê uma olhada na sua ansiedade.",
    tipo: "emblema",
    midia: fuiLaEmblemaImg,
    altMidia: "Verificação de ansiedade",
    dicaIcone: dicaIcone,
    dicaTitulo: "Como você está agora?",
    dicaTexto:
      "Se sentir o peito acelerado, vamos desacelerar por alguns instantes antes de começar.",
    botaoSecundario: {
      texto: "Estou ansioso",
      proxima: "ansiedade_respiracao",
    },
    botaoPrincipal: {
      texto: "Estou tranquilo",
      mostrarSeta: true,
      proxima: "ativarCorpo",
    },
  },

  ansiedade_respiracao: {
    id: "ansiedade_respiracao",
    badge: "Calma 1 de 6",
    etapaBarra: 1,
    totalBarra: 6,
    titulo: "Ansioso? Acelerado?",
    subtitulo: "Tente respirar no ritmo dessa animação:",
    tipo: "gif",
    midia: respirarGif,
    altMidia: "Animação de respiração guiada",
    dicaIcone: respiracaoIcone,
    dicaTitulo: "Como fazer",
    dicaTexto:
      "Inspire e expire em sincronia com a animação, por no mínimo 60 segundos.",
    botaoSecundario: {
      texto: "Estou mais calmo",
      icone: calmoIcone,
      proxima: "ativarCorpo",
    },
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "ansiedade_5",
    },
  },
  ansiedade_5: {
    id: "ansiedade_5",
    badge: "Calma 2 de 6",
    etapaBarra: 2,
    totalBarra: 6,
    titulo: "Continue respirando e vamos chegar lá.",
    subtitulo:
      "Observe o ambiente a sua volta. Liste mentalmente 5 coisas que você consegue enxergar.",
    tipo: "ilustracao",
    midia: etapaOlhosImg,
    altMidia: "5 coisas que você consegue enxergar",
    metaContagem: 5,
    rotuloContagem: "coisas observadas",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(fale o nome dos objetos em voz alta, se puder)",
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "ansiedade_4",
    },
  },
  ansiedade_4: {
    id: "ansiedade_4",
    badge: "Calma 3 de 6",
    etapaBarra: 3,
    totalBarra: 6,
    titulo: "Muito bem!",
    subtitulo:
      "Continue olhando em volta. Agora, liste mentalmente 4 coisas que você consegue tocar.",
    tipo: "ilustracao",
    midia: etapaTatoImg,
    altMidia: "4 coisas que você consegue tocar",
    metaContagem: 4,
    rotuloContagem: "texturas percebidas",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(enquanto lista, imagine a sensação de tocá-las)",
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "ansiedade_3",
    },
  },
  ansiedade_3: {
    id: "ansiedade_3",
    badge: "Calma 4 de 6",
    etapaBarra: 4,
    totalBarra: 6,
    titulo: "Ótimo!",
    subtitulo: "Agora, liste mentalmente 3 sons que você consegue ouvir.",
    tipo: "ilustracao",
    midia: etapaSonsImg,
    altMidia: "3 sons que você consegue ouvir",
    metaContagem: 3,
    rotuloContagem: "sons identificados",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(preste bastante atenção em cada som, um por vez)",
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "ansiedade_2",
    },
  },
  ansiedade_2: {
    id: "ansiedade_2",
    badge: "Calma 5 de 6",
    etapaBarra: 5,
    totalBarra: 6,
    titulo: "Estamos terminando",
    subtitulo: "Faça uma lista mental de 2 coisas que tem cheiro.",
    tipo: "ilustracao",
    midia: etapaCheiroImg,
    altMidia: "2 coisas que tem cheiro",
    metaContagem: 2,
    rotuloContagem: "cheiros percebidos",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(imagine-se sentindo o cheiro dessas coisas)",
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "ansiedade_1",
    },
  },
  ansiedade_1: {
    id: "ansiedade_1",
    badge: "Calma 6 de 6",
    etapaBarra: 6,
    totalBarra: 6,
    titulo: "Muito bem!",
    subtitulo: "Pra terminar, procure em volta de você 1 coisa que tem gosto.",
    tipo: "ilustracao",
    midia: etapaGostoImg,
    altMidia: "1 coisa que tem gosto",
    metaContagem: 1,
    rotuloContagem: "sabor percebido",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(imagine-se sentindo o gosto desse objeto)",
    botaoSecundario: {
      texto: "Estou mais calmo",
      icone: calmoIcone,
      proxima: "ativarCorpo",
    },
    botaoPrincipal: {
      texto: "Próximo exercício",
      mostrarSeta: true,
      proxima: "ativarCorpo",
    },
  },

  ativarCorpo: {
    id: "ativarCorpo",
    badge: "Etapa 3 de 9",
    etapaBarra: 4,
    totalBarra: 9,
    titulo: "Ative seu corpo para aumentar sua disposição.",
    subtitulo:
      "O desânimo deixa seu corpo desativado. Escolha uma tarefa para ativá-lo de volta.",
    tipo: "escolhaMovimento",
    botaoPrincipal: {
      texto: "Escolha uma opção",
      mostrarSeta: true,
    },
  },
  atividade_polichinelos: {
    id: "atividade_polichinelos",
    badge: "Etapa 4 de 9",
    etapaBarra: 5,
    totalBarra: 9,
    titulo: "20 polichinelos, então?",
    subtitulo: "Uma escolha clássica e segura. Bora!",
    tipo: "gif",
    midia: polichineloGif,
    altMidia: "Fazendo 20 polichinelos",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "Faça no seu ritmo e respire fundo ao terminar para sentir o corpo despertar.",
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "proposito",
    },
  },
  atividade_macarena: {
    id: "atividade_macarena",
    badge: "Etapa 4 de 9",
    etapaBarra: 5,
    totalBarra: 9,
    titulo: "Eeeeeey, Macarena!",
    subtitulo:
      "Ótima escolha! Pode dar play no vídeo e mexer o corpo com leveza.",
    tipo: "video",
    videoUrl: VIDEO_MACARENA_EMBED,
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "Não precisa acertar os passos — o importante é sair da inércia.",
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "proposito",
    },
  },
  atividade_cadeira: {
    id: "atividade_cadeira",
    badge: "Etapa 4 de 9",
    etapaBarra: 5,
    totalBarra: 9,
    titulo: "Algo mais simples que a Macarena?",
    subtitulo: "Levante e sente na cadeira 20 vezes.",
    tipo: "ilustracao",
    midia: cadeiraImg,
    altMidia: "Levantar e sentar na cadeira 20 vezes",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "Mantenha a coluna alinhada e faça cada repetição no seu ritmo.",
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "proposito",
    },
  },
  proposito: {
    id: "proposito",
    badge: "Etapa 5 de 9",
    etapaBarra: 6,
    totalBarra: 9,
    titulo: "Uma tarefa com propósito é mais fácil de começar.",
    subtitulo: "Responda às perguntas abaixo com sinceridade.",
    tipo: "formProposito",
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "passos",
    },
  },
  passos: {
    id: "passos",
    badge: "Etapa 6 de 9",
    etapaBarra: 7,
    totalBarra: 9,
    titulo: "No fundo, toda tarefa é uma sequência de passos.",
    subtitulo: "Quebre a tarefa em etapas pequenas e bem concretas.",
    tipo: "formPassos",
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "comoFazer",
    },
  },
  comoFazer: {
    id: "comoFazer",
    badge: "Etapa 7 de 9",
    etapaBarra: 8,
    totalBarra: 9,
    titulo: "Você sabe exatamente como fazer o que precisa?",
    subtitulo:
      "Às vezes adiamos uma tarefa só por falta de clareza no primeiro passo.",
    tipo: "checklistCaminho",
    botaoSecundario: {
      texto: "Estou pronto pra começar",
      proxima: "pomodoro",
    },
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "companhias",
    },
  },
  companhias: {
    id: "companhias",
    badge: "Etapa 8 de 9",
    etapaBarra: 8,
    totalBarra: 9,
    titulo: "Encontre as companhias certas para facilitar.",
    subtitulo:
      "Quem divide o espaço ou a rotina com você influencia muito seu rendimento.",
    tipo: "formCompanhias",
    botaoPrincipal: {
      texto: "Próximo passo",
      mostrarSeta: true,
      proxima: "pomodoro",
    },
  },
  pomodoro: {
    id: "pomodoro",
    badge: "Etapa 9 de 9",
    etapaBarra: 9,
    totalBarra: 9,
    titulo: "Antes de ir, conheça a técnica do Pomodoro",
    subtitulo:
      "Ciclos curtos de foco com pausas programadas para começar sem peso.",
    tipo: "pomodoro",
    botaoSecundario: {
      texto: "Finalizar circuito",
      proxima: "final",
    },
    botaoPrincipal: {
      texto: "Iniciar um Pomodoro",
      mostrarSeta: true,
      acao: "irPomodoro",
    },
  },
  final: {
    id: "final",
    badge: "Concluído",
    etapaBarra: 9,
    totalBarra: 9,
    titulo: "Tudo pronto! Agora é só dar o primeiro passo no seu ritmo.",
    subtitulo: "",
    tipo: "final",
    midia: finalImg,
    altMidia: "Circuito concluído",
    dicaIcone: nadarIcone,
    dicaTitulo: "",
    dicaTexto: "Continue a nadar",
    ehFinal: true,
    botaoSecundario: {
      texto: "Refazer",
      acao: "refazer",
    },
    botaoPrincipal: {
      texto: "Voltar",
      mostrarSeta: false,
      acao: "finalizar",
    },
  },
};

const variacoesBlocoCabecalho = {
  enter: { opacity: 1 },
  center: { opacity: 1 },
  exit: (direcao) => ({
    opacity: 0,
    x: direcao >= 0 ? -8 : 8,
    y: -4,
    filter: "blur(9px)",
    transition: {
      duration: 0.52,
      ease: CURVA_NEVOA,
    },
  }),
};

const variacoesConteudoCentral = {
  enter: (direcao) => ({
    opacity: 0,
    x: direcao >= 0 ? 10 : -10,
    y: 6,
    scale: 1.02,
    filter: "blur(12px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.95,
      delay: 0.14,
      ease: CURVA_CALMA,
    },
  },
  exit: (direcao) => ({
    opacity: 0,
    x: direcao >= 0 ? -10 : 10,
    y: -4,
    scale: 0.97,
    filter: "blur(12px)",
    transition: {
      duration: 0.58,
      ease: CURVA_NEVOA,
    },
  }),
};

const variacoesDica = {
  enter: {
    opacity: 0,
    y: 8,
    filter: "blur(8px)",
  },
  center: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.85,
      delay: 0.24,
      ease: CURVA_CALMA,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(8px)",
    transition: {
      duration: 0.45,
      ease: CURVA_NEVOA,
    },
  },
};

function CardFuiLaEFiz({ onFinalizar }) {
  const navigate = useNavigate();

  const [historico, setHistorico] = useState(["intro"]);
  const [direcao, setDirecao] = useState(1);
  const [transicaoId, setTransicaoId] = useState(0);
  const [itensMarcados, setItensMarcados] = useState({});
  const [movimentoEscolhido, setMovimentoEscolhido] = useState(null);
  const [respostasProposito, setRespostasProposito] = useState({
    porque: "",
    objetivo: "",
    sentimento: "",
  });
  const [passosTarefa, setPassosTarefa] = useState(["", "", "", "", ""]);
  const [caminhosMarcados, setCaminhosMarcados] = useState([]);
  const [respostasCompanhias, setRespostasCompanhias] = useState({
    influencia: "",
    grupo: "",
  });

  const etapaAtualId = historico[historico.length - 1];
  const etapaAtual = ETAPAS_FUI_LA_E_FIZ[etapaAtualId];

  const marcadosNaEtapa = itensMarcados[etapaAtual.id] || [];
  const metaAtingida = Boolean(
    etapaAtual.metaContagem &&
      marcadosNaEtapa.length >= etapaAtual.metaContagem,
  );

  const etapaCompleta = (() => {
    if (etapaAtual.tipo === "escolhaMovimento") {
      return Boolean(movimentoEscolhido);
    }
    if (etapaAtual.tipo === "formProposito") {
      return Object.values(respostasProposito).every(
        (valor) => valor.trim().length > 0,
      );
    }
    if (etapaAtual.tipo === "formPassos") {
      return passosTarefa.some((valor) => valor.trim().length > 0);
    }
    if (etapaAtual.tipo === "formCompanhias") {
      return Object.values(respostasCompanhias).every(
        (valor) => valor.trim().length > 0,
      );
    }
    return true;
  })();

  const avancarPara = (proximoId) => {
    if (!proximoId || proximoId === etapaAtualId) return;
    setDirecao(1);
    setHistorico((prev) => [...prev, proximoId]);
    setTransicaoId((prev) => prev + 1);
  };

  const voltarEtapa = () => {
    if (historico.length <= 1) return;
    setDirecao(-1);
    setHistorico((prev) => prev.slice(0, -1));
    setTransicaoId((prev) => prev + 1);
  };

  const handleRefazer = () => {
    setItensMarcados({});
    setMovimentoEscolhido(null);
    setRespostasProposito({ porque: "", objetivo: "", sentimento: "" });
    setPassosTarefa(["", "", "", "", ""]);
    setCaminhosMarcados([]);
    setRespostasCompanhias({ influencia: "", grupo: "" });
    setDirecao(-1);
    setHistorico(["intro"]);
    setTransicaoId((prev) => prev + 1);
  };

  const escolherMovimento = (opcao) => {
    setMovimentoEscolhido(opcao.id);
    avancarPara(opcao.proxima);
  };

  const alternarCaminho = (idCaminho) => {
    setCaminhosMarcados((prev) =>
      prev.includes(idCaminho)
        ? prev.filter((item) => item !== idCaminho)
        : [...prev, idCaminho],
    );
  };

  const executarBotao = (configBotao, ehPrincipal = false) => {
    if (!configBotao) return;
    if (ehPrincipal && !etapaCompleta) return;

    if (configBotao.acao === "irPomodoro") {
      navigate("/estudar/pomodoro");
      return;
    }
    if (configBotao.acao === "finalizar") {
      onFinalizar?.();
      return;
    }
    if (configBotao.acao === "refazer") {
      handleRefazer();
      return;
    }

    if (etapaAtual.tipo === "escolhaMovimento" && movimentoEscolhido) {
      const opcao = OPCOES_MOVIMENTO_FUILA.find(
        (o) => o.id === movimentoEscolhido,
      );
      if (opcao) avancarPara(opcao.proxima);
      return;
    }

    if (configBotao.proxima) {
      avancarPara(configBotao.proxima);
    }
  };

  const alternarItemContagem = (numero) => {
    setItensMarcados((prev) => {
      const atuais = prev[etapaAtual.id] || [];
      const jaMarcado = atuais.includes(numero);
      const proximos = jaMarcado
        ? atuais.filter((item) => item !== numero)
        : [...atuais, numero];
      return { ...prev, [etapaAtual.id]: proximos };
    });
  };

  useEffect(() => {
    const aoPressionarTecla = (e) => {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (tag === "BUTTON" && e.key === " ") return;

      const bloqueiaSetaDireita =
        etapaAtual.id === "checkAnsiedade" ||
        etapaAtual.id === "ativarCorpo" ||
        etapaAtual.id === "pomodoro" ||
        etapaAtual.ehFinal;

      if (
        e.key === "ArrowRight" &&
        !bloqueiaSetaDireita &&
        etapaCompleta &&
        etapaAtual.botaoPrincipal?.proxima
      ) {
        e.preventDefault();
        avancarPara(etapaAtual.botaoPrincipal.proxima);
      } else if (
        e.key === "ArrowLeft" &&
        historico.length > 1 &&
        !etapaAtual.ehFinal
      ) {
        e.preventDefault();
        voltarEtapa();
      } else if (e.key === " " && etapaAtual.metaContagem) {
        e.preventDefault();
        const proximoNumero = Array.from(
          { length: etapaAtual.metaContagem },
          (_, i) => i + 1,
        ).find((n) => !marcadosNaEtapa.includes(n));

        if (proximoNumero) {
          alternarItemContagem(proximoNumero);
        }
      }
    };

    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [historico, etapaAtual, marcadosNaEtapa, etapaCompleta]);

  const textoContagem = metaAtingida
    ? "Tudo percebido — pronto para avançar"
    : `${marcadosNaEtapa.length} de ${etapaAtual.metaContagem} ${etapaAtual.rotuloContagem}`;

  const mostrarAnterior = historico.length > 1 && !etapaAtual.ehFinal;
  const temCaixaDica = Boolean(etapaAtual.dicaTexto);

  const textoBotaoPrincipalAtual =
    etapaAtual.tipo === "escolhaMovimento" && movimentoEscolhido
      ? "Próximo passo"
      : etapaAtual.botaoPrincipal.texto;

  const passosPreenchidos = passosTarefa.filter((p) => p.trim().length > 0).length;

  return (
    <motion.div
      className="cardFuiLaEFiz liquid"
      initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: CURVA_CALMA }}
    >
      {transicaoId > 0 && (
        <motion.div
          key={`aura-fuila-${transicaoId}`}
          className="auraTransicaoFuiLaEFiz"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.62, 0], scale: [0.9, 1.06, 1.02] }}
          transition={{ duration: 1.55, ease: CURVA_NEVOA }}
          aria-hidden="true"
        />
      )}

      <div className="topoProgressoFuiLaEFiz">
        <div className="grupoEsquerdaTopoFuiLaEFiz">
          <span className="badgeEtapaFuiLaEFiz containerVerde">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.badge}
                className="textoAnimadoInlineFuiLaEFiz"
                initial={{ opacity: 0, y: 7, filter: "blur(5px)" }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: {
                    duration: 0.65,
                    delay: 0.08,
                    ease: CURVA_CALMA,
                  },
                }}
                exit={{
                  opacity: 0,
                  y: -7,
                  filter: "blur(5px)",
                  transition: { duration: 0.42, ease: CURVA_NEVOA },
                }}
              >
                {etapaAtual.badge}
              </motion.span>
            </AnimatePresence>
          </span>

          <AnimatePresence initial={false}>
            {mostrarAnterior && (
              <motion.button
                key="btn-anterior-fuila"
                type="button"
                className="botaoEtapaAnteriorFuiLaEFiz liquid"
                onClick={voltarEtapa}
                initial={{ opacity: 0, x: -10, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -10, filter: "blur(5px)" }}
                transition={{ duration: 0.6, ease: CURVA_CALMA }}
              >
                Anterior
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div
          className="trilhaEtapasFuiLaEFiz"
          aria-label={`Etapa ${etapaAtual.etapaBarra} de ${etapaAtual.totalBarra}`}
        >
          {Array.from({ length: etapaAtual.totalBarra }, (_, i) => i + 1).map(
            (etapaNum) => {
              const concluida =
                etapaAtual.ehFinal || etapaAtual.etapaBarra > etapaNum;
              const ativa =
                !etapaAtual.ehFinal && etapaAtual.etapaBarra === etapaNum;

              return (
                <motion.span
                  key={`${etapaAtual.totalBarra}-${etapaNum}`}
                  layout
                  className={`segmentoEtapaFuiLaEFiz ${
                    ativa ? "segmentoEtapaFuiLaEFiz--ativa" : ""
                  }`}
                  transition={{ duration: 0.8, ease: CURVA_CALMA }}
                >
                  <motion.span
                    className={`preenchimentoSegmentoFuiLaEFiz ${
                      ativa ? "containerVerde" : "containerVerdeClaro"
                    }`}
                    initial={false}
                    animate={{
                      width: concluida || ativa ? "100%" : "0%",
                      opacity: concluida || ativa ? 1 : 0,
                    }}
                    transition={{ duration: 0.9, ease: CURVA_CALMA }}
                  />
                </motion.span>
              );
            },
          )}
        </div>
      </div>

      <div className="cabecalhoEtapaFuiLaEFiz">
        <AnimatePresence custom={direcao} initial={false}>
          <motion.div
            key={`cabecalho-fuila-${etapaAtual.id}`}
            custom={direcao}
            variants={variacoesBlocoCabecalho}
            initial="enter"
            animate="center"
            exit="exit"
            className="textosCabecalhoFuiLaEFiz"
          >
            <motion.h1
              className="tituloEtapaFuiLaEFiz"
              initial={{
                opacity: 0,
                x: direcao >= 0 ? 10 : -10,
                y: 6,
                filter: "blur(9px)",
              }}
              animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.82, delay: 0.1, ease: CURVA_CALMA }}
            >
              {etapaAtual.titulo}
            </motion.h1>

            {etapaAtual.subtitulo && (
              <motion.p
                className="subtituloEtapaFuiLaEFiz"
                initial={{
                  opacity: 0,
                  x: direcao >= 0 ? 8 : -8,
                  y: 6,
                  filter: "blur(8px)",
                }}
                animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.88, delay: 0.22, ease: CURVA_CALMA }}
              >
                {etapaAtual.subtitulo}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="areaCentralFuiLaEFiz">
        <AnimatePresence custom={direcao} initial={false}>
          {etapaAtual.tipo === "postura" ? (
            <motion.div
              key="postura-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="gradePosturaFuiLaEFiz"
            >
              <div className="cartaoPosturaFuiLaEFiz liquid">
                <span className="rotuloPosturaFuiLaEFiz">Antes:</span>
                <div className="molduraFotoPosturaFuiLaEFiz">
                  <img
                    src={poseAntesImg}
                    alt="Postura cabisbaixa"
                    className="imagemPosturaFuiLaEFiz"
                  />
                </div>
              </div>

              <div className="cartaoPosturaFuiLaEFiz liquid">
                <span className="rotuloPosturaFuiLaEFiz">Depois:</span>
                <div className="molduraFotoPosturaFuiLaEFiz">
                  <img
                    src={poseDepoisImg}
                    alt="Postura animada"
                    className="imagemPosturaFuiLaEFiz"
                  />
                </div>
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "escolhaMovimento" ? (
            <motion.div
              key="escolha-movimento-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelEscolhaFuiLaEFiz liquid"
            >
              <div className="topoEscolhaFuiLaEFiz">
                <img
                  src={fuiLaEmblemaImg}
                  alt="Ative seu corpo"
                  className="emblemaEscolhaFuiLaEFiz"
                />
                <span className="rotuloEscolhaFuiLaEFiz">
                  Escolha uma das opções:
                </span>
              </div>

              <div className="listaEscolhasFuiLaEFiz">
                {OPCOES_MOVIMENTO_FUILA.map((opcao, idx) => {
                  const selecionada = movimentoEscolhido === opcao.id;

                  return (
                    <motion.button
                      key={opcao.id}
                      type="button"
                      className={`botaoOpcaoMovimentoFuiLaEFiz ${
                        selecionada ? "containerVerde" : "liquid"
                      } ${
                        selecionada
                          ? "botaoOpcaoMovimentoFuiLaEFiz--ativa"
                          : ""
                      }`}
                      onClick={() => escolherMovimento(opcao)}
                      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.58,
                        delay: 0.16 + idx * 0.08,
                        ease: CURVA_CALMA,
                      }}
                    >
                      <span>{opcao.texto}</span>
                      <img
                        src={setaAvancarBrancaIcone}
                        alt=""
                        className={`setaOpcaoMovimentoFuiLaEFiz ${
                          !selecionada
                            ? "setaOpcaoMovimentoFuiLaEFiz--escura"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "video" ? (
            <motion.div
              key="video-macarena-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVideoFuiLaEFiz liquid"
            >
              <div className="molduraVideoFuiLaEFiz">
                <iframe
                  src={etapaAtual.videoUrl}
                  title="Los Del Rio - Macarena"
                  className="iframeVideoFuiLaEFiz"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "formProposito" ? (
            <motion.div
              key="form-proposito-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelFormularioFuiLaEFiz liquid"
            >
              {PERGUNTAS_PROPOSITO.map((pergunta, idx) => (
                <motion.div
                  key={pergunta.id}
                  className="grupoCampoFuiLaEFiz"
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.58,
                    delay: 0.14 + idx * 0.07,
                    ease: CURVA_CALMA,
                  }}
                >
                  <label
                    htmlFor={`proposito-${pergunta.id}`}
                    className="rotuloCampoFuiLaEFiz"
                  >
                    {pergunta.rotulo}
                  </label>
                  <input
                    id={`proposito-${pergunta.id}`}
                    type="text"
                    className="inputTextoFuiLaEFiz liquid"
                    placeholder={pergunta.placeholder}
                    value={respostasProposito[pergunta.id]}
                    onChange={(e) =>
                      setRespostasProposito((prev) => ({
                        ...prev,
                        [pergunta.id]: e.target.value,
                      }))
                    }
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : etapaAtual.tipo === "formPassos" ? (
            <motion.div
              key="form-passos-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelFormularioFuiLaEFiz liquid"
            >
              <div className="topoListaFuiLaEFiz">
                <span className="rotuloListaFuiLaEFiz">
                  Monte seu passo a passo:
                </span>
                <span className="contadorListaFuiLaEFiz">
                  {passosPreenchidos} de 5 preenchidos
                </span>
              </div>

              <div className="listaInputsPassosFuiLaEFiz">
                {passosTarefa.map((valor, idx) => (
                  <motion.div
                    key={`passo-${idx}`}
                    className="linhaPassoFuiLaEFiz"
                    initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.55,
                      delay: 0.12 + idx * 0.055,
                      ease: CURVA_CALMA,
                    }}
                  >
                    <span className="etiquetaNumeroPassoFuiLaEFiz containerVerde">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      className="inputTextoFuiLaEFiz liquid"
                      placeholder={`Passo ${idx + 1}...`}
                      value={valor}
                      onChange={(e) => {
                        const novos = [...passosTarefa];
                        novos[idx] = e.target.value;
                        setPassosTarefa(novos);
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "checklistCaminho" ? (
            <motion.div
              key="checklist-caminho-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelChecklistFuiLaEFiz liquid"
            >
              <div className="topoListaFuiLaEFiz">
                <div className="grupoTituloListaFuiLaEFiz">
                  <img
                    src={fuiLaEmblemaImg}
                    alt=""
                    className="miniEmblemaFuiLaEFiz"
                    aria-hidden="true"
                  />
                  <span className="rotuloListaFuiLaEFiz">
                    Escolha um caminho (opcional):
                  </span>
                </div>
              </div>

              <div className="listaOpcoesFuiLaEFiz">
                {OPCOES_CAMINHO_FAZER.map((opcao, idx) => {
                  const marcado = caminhosMarcados.includes(opcao.id);

                  return (
                    <motion.button
                      key={opcao.id}
                      type="button"
                      className={`itemChecklistFuiLaEFiz liquid ${
                        marcado ? "itemChecklistFuiLaEFiz--marcado" : ""
                      }`}
                      onClick={() => alternarCaminho(opcao.id)}
                      aria-pressed={marcado}
                      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.58,
                        delay: 0.16 + idx * 0.08,
                        ease: CURVA_CALMA,
                      }}
                    >
                      <span
                        className="caixaCheckFuiLaEFiz liquid"
                        aria-hidden="true"
                      >
                        <span className="mascaraFundoCheckFuiLaEFiz">
                          <motion.span
                            className="fundoMarcadoCheckFuiLaEFiz containerVerde"
                            initial={false}
                            animate={{
                              scale: marcado ? 1 : 0.25,
                              opacity: marcado ? 1 : 0,
                            }}
                            transition={{ duration: 0.45, ease: CURVA_CALMA }}
                          />
                        </span>

                        <AnimatePresence initial={false}>
                          {marcado && (
                            <motion.img
                              key="icone-check"
                              src={checkIcone}
                              alt=""
                              className="iconeCheckOpcaoFuiLaEFiz"
                              initial={{
                                opacity: 0,
                                scale: 0.45,
                                filter: "blur(3px)",
                              }}
                              animate={{
                                opacity: 1,
                                scale: 1,
                                filter: "blur(0px)",
                              }}
                              exit={{
                                opacity: 0,
                                scale: 0.45,
                                filter: "blur(3px)",
                              }}
                              transition={{ duration: 0.38, ease: CURVA_CALMA }}
                            />
                          )}
                        </AnimatePresence>
                      </span>

                      <span className="textoOpcaoFuiLaEFiz">{opcao.texto}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "formCompanhias" ? (
            <motion.div
              key="form-companhias-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelFormularioFuiLaEFiz liquid"
            >
              {PERGUNTAS_COMPANHIAS.map((pergunta, idx) => (
                <motion.div
                  key={pergunta.id}
                  className="grupoCampoFuiLaEFiz"
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.58,
                    delay: 0.14 + idx * 0.08,
                    ease: CURVA_CALMA,
                  }}
                >
                  <label
                    htmlFor={`companhias-${pergunta.id}`}
                    className="rotuloCampoFuiLaEFiz"
                  >
                    {pergunta.rotulo}
                  </label>
                  <textarea
                    id={`companhias-${pergunta.id}`}
                    rows={3}
                    className="textareaTextoFuiLaEFiz liquid"
                    placeholder={pergunta.placeholder}
                    value={respostasCompanhias[pergunta.id]}
                    onChange={(e) =>
                      setRespostasCompanhias((prev) => ({
                        ...prev,
                        [pergunta.id]: e.target.value,
                      }))
                    }
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : etapaAtual.tipo === "pomodoro" ? (
            <motion.div
              key="pomodoro-fuila"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelPomodoroFuiLaEFiz liquid"
            >
              <div className="topoPomodoroFuiLaEFiz">
                <span className="iconePomodoroFuiLaEFiz" aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="38" height="38">
                    <path
                      d="M32 14 C16 14 8 24 8 38 C8 51 18 58 32 58 C46 58 56 51 56 38 C56 24 48 14 32 14 Z"
                      fill="#c9443c"
                    />
                    <path
                      d="M32 15 C30 10 26 7 22 9 C26 11 28 13 29 16 C25 14 20 14 17 17 C22 17 26 17 30 19 C32 15 36 11 41 9 C38 12 36 14 35 17 C39 15 44 15 47 18 C42 18 37 18 34 20 Z"
                      fill="#2f6f3e"
                    />
                    <path
                      d="M17 30 C16 25 20 21 25 20"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                </span>
                <span className="rotuloPomodoroFuiLaEFiz">
                  Como funciona o método Pomodoro:
                </span>
              </div>

              <div className="gradePassosPomodoroFuiLaEFiz">
                {PASSOS_POMODORO.map((passo, idx) => (
                  <motion.div
                    key={passo.numero}
                    className="cardPassoPomodoroFuiLaEFiz liquid"
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.58,
                      delay: 0.14 + idx * 0.07,
                      ease: CURVA_CALMA,
                    }}
                  >
                    <span className="numeroPassoPomodoroFuiLaEFiz containerVerde">
                      {passo.numero}
                    </span>
                    <p className="textoPassoPomodoroFuiLaEFiz">{passo.texto}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`palco-fuila-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVisualFuiLaEFiz"
            >
              {transicaoId > 0 && (
                <motion.div
                  key={`halo-fuila-${transicaoId}`}
                  className="haloVisualFuiLaEFiz"
                  initial={{ opacity: 0, scale: 0.86 }}
                  animate={{
                    opacity: [0, 0.72, 0],
                    scale: [0.86, 1.08, 1.02],
                  }}
                  transition={{ duration: 1.5, ease: CURVA_NEVOA }}
                  aria-hidden="true"
                />
              )}

              <div
                className="fundoCaixaVisualFuiLaEFiz liquid"
                aria-hidden="true"
              >
                {transicaoId > 0 && (
                  <motion.div
                    key={`veo-fuila-${transicaoId}`}
                    className="veoLuzVisualFuiLaEFiz"
                    initial={{
                      x: direcao >= 0 ? "-60%" : "60%",
                      opacity: 0,
                    }}
                    animate={{
                      x: direcao >= 0 ? "60%" : "-60%",
                      opacity: [0, 0.58, 0],
                    }}
                    transition={{ duration: 1.5, ease: CURVA_NEVOA }}
                  />
                )}
              </div>

              <div className="wrapperMidiaFuiLaEFiz">
                <img
                  src={etapaAtual.midia}
                  alt={etapaAtual.altMidia}
                  className={`midiaEtapaFuiLaEFiz midiaEtapaFuiLaEFiz--${etapaAtual.tipo}`}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {etapaAtual.metaContagem && (
          <motion.div
            key="barra-contagem-fuila"
            className="wrapperContagemAnimadaFuiLaEFiz"
            initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.75, ease: CURVA_CALMA }}
          >
            <div className="espacadorContagemFuiLaEFiz">
              <div className="barraContagemFuiLaEFiz liquid">
                <div className="palcoFichasContagemFuiLaEFiz">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={`fichas-fuila-${etapaAtual.id}`}
                      className="listaFichasContagemFuiLaEFiz"
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: 1,
                        transition: { duration: 0.55, delay: 0.14 },
                      }}
                      exit={{
                        opacity: 0,
                        filter: "blur(6px)",
                        transition: { duration: 0.42, ease: CURVA_NEVOA },
                      }}
                    >
                      {Array.from(
                        { length: etapaAtual.metaContagem },
                        (_, i) => i + 1,
                      ).map((numero, idx) => {
                        const marcado = marcadosNaEtapa.includes(numero);

                        return (
                          <motion.button
                            key={`${etapaAtual.id}-${numero}`}
                            type="button"
                            className="fichaContagemFuiLaEFiz liquid"
                            onClick={() => alternarItemContagem(numero)}
                            aria-pressed={marcado}
                            aria-label={`Marcar item ${numero}`}
                            initial={{
                              opacity: 0,
                              y: 6,
                              scale: 0.9,
                              filter: "blur(4px)",
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              scale: 1,
                              filter: "blur(0px)",
                            }}
                            transition={{
                              duration: 0.62,
                              delay: 0.16 + idx * 0.065,
                              ease: CURVA_CALMA,
                            }}
                          >
                            <AnimatePresence>
                              {marcado && (
                                <motion.span
                                  key={`onda-fuila-${numero}`}
                                  className="ondaFichaContagemFuiLaEFiz"
                                  initial={{ scale: 0.82, opacity: 0.65 }}
                                  animate={{ scale: 1.62, opacity: 0 }}
                                  exit={{ opacity: 0 }}
                                  transition={{
                                    duration: 0.92,
                                    ease: CURVA_CALMA,
                                  }}
                                  aria-hidden="true"
                                />
                              )}
                            </AnimatePresence>

                            <span
                              className="mascaraFundoFichaFuiLaEFiz"
                              aria-hidden="true"
                            >
                              <motion.span
                                className="fundoMarcadoFichaFuiLaEFiz containerVerde"
                                initial={false}
                                animate={{
                                  scale: marcado ? 1 : 0.25,
                                  opacity: marcado ? 1 : 0,
                                }}
                                transition={{
                                  duration: 0.55,
                                  ease: CURVA_CALMA,
                                }}
                              />
                            </span>

                            <span className="conteudoFichaContagemFuiLaEFiz">
                              <AnimatePresence initial={false}>
                                {marcado ? (
                                  <motion.img
                                    key="check"
                                    src={checkIcone}
                                    alt=""
                                    className="iconeCheckFichaFuiLaEFiz camadaFichaItemFuiLaEFiz"
                                    initial={{
                                      opacity: 0,
                                      scale: 0.45,
                                      filter: "blur(4px)",
                                    }}
                                    animate={{
                                      opacity: 1,
                                      scale: 1,
                                      filter: "blur(0px)",
                                    }}
                                    exit={{
                                      opacity: 0,
                                      scale: 0.45,
                                      filter: "blur(4px)",
                                    }}
                                    transition={{
                                      duration: 0.44,
                                      ease: CURVA_CALMA,
                                    }}
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <motion.span
                                    key="numero"
                                    className="camadaFichaItemFuiLaEFiz"
                                    initial={{
                                      opacity: 0,
                                      scale: 0.65,
                                      filter: "blur(4px)",
                                    }}
                                    animate={{
                                      opacity: 1,
                                      scale: 1,
                                      filter: "blur(0px)",
                                    }}
                                    exit={{
                                      opacity: 0,
                                      scale: 0.65,
                                      filter: "blur(4px)",
                                    }}
                                    transition={{
                                      duration: 0.44,
                                      ease: CURVA_CALMA,
                                    }}
                                  >
                                    {numero}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </span>
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="wrapperTextoContagemFuiLaEFiz">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={`${etapaAtual.id}-${textoContagem}`}
                      className="textoContagemFuiLaEFiz"
                      initial={{ opacity: 0, y: 7, filter: "blur(5px)" }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.6, ease: CURVA_CALMA },
                      }}
                      exit={{
                        opacity: 0,
                        y: -7,
                        filter: "blur(5px)",
                        transition: { duration: 0.38, ease: CURVA_NEVOA },
                      }}
                    >
                      {textoContagem}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {temCaixaDica && (
          <motion.div
            key="wrapper-dica-fuila"
            className="wrapperDicaAnimadaFuiLaEFiz"
            initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.72, ease: CURVA_CALMA }}
          >
            <div className="espacadorDicaFuiLaEFiz">
              <div className="caixaDicaFuiLaEFiz liquid">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`dica-fuila-${etapaAtual.id}`}
                    variants={variacoesDica}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="conteudoDicaFuiLaEFiz"
                  >
                    <Icone
                      imagem={etapaAtual.dicaIcone}
                      largura="2.9rem"
                      altura="2.9rem"
                      className="iconeDicaFuiLaEFiz"
                    />
                    <div className="textosDicaFuiLaEFiz">
                      {etapaAtual.dicaTitulo && (
                        <span className="tituloDicaFuiLaEFiz">
                          {etapaAtual.dicaTitulo}
                        </span>
                      )}
                      <p className="descricaoDicaFuiLaEFiz">
                        {etapaAtual.dicaTexto}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rodapeEtapaFuiLaEFiz">
        <AnimatePresence initial={false}>
          {etapaAtual.botaoSecundario && (
            <motion.div
              key="wrapper-secundario-fuila"
              className="wrapperBotaoSecundarioFuiLaEFiz"
              initial={{
                width: 0,
                marginRight: 0,
                opacity: 0,
                filter: "blur(6px)",
              }}
              animate={{
                width: "17.5rem",
                marginRight: "1.25rem",
                opacity: 1,
                filter: "blur(0px)",
              }}
              exit={{
                width: 0,
                marginRight: 0,
                opacity: 0,
                filter: "blur(6px)",
              }}
              transition={{ duration: 0.72, ease: CURVA_CALMA }}
            >
              <button
                type="button"
                className="botaoSecundarioFuiLaEFiz liquid"
                onClick={() => executarBotao(etapaAtual.botaoSecundario)}
              >
                <span className="palcoTextoBotaoFuiLaEFiz">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={etapaAtual.botaoSecundario.texto}
                      className="conteudoInternoBotaoFuiLaEFiz"
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                      transition={{ duration: 0.5, ease: CURVA_CALMA }}
                    >
                      {etapaAtual.botaoSecundario.icone && (
                        <img
                          src={etapaAtual.botaoSecundario.icone}
                          alt=""
                          className="iconeBotaoSecundarioFuiLaEFiz"
                          aria-hidden="true"
                        />
                      )}
                      <span>{etapaAtual.botaoSecundario.texto}</span>
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className={`botaoProximoFuiLaEFiz containerVerde ${
            !etapaCompleta ? "botaoProximoFuiLaEFiz--bloqueado" : ""
          }`}
          onClick={() => executarBotao(etapaAtual.botaoPrincipal, true)}
          disabled={!etapaCompleta}
        >
          <span className="palcoTextoBotaoFuiLaEFiz">
            <AnimatePresence initial={false}>
              <motion.span
                key={textoBotaoPrincipalAtual}
                className="conteudoInternoBotaoFuiLaEFiz"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: CURVA_CALMA }}
              >
                <span>{textoBotaoPrincipalAtual}</span>
                {etapaAtual.botaoPrincipal.mostrarSeta && etapaCompleta && (
                  <img
                    src={setaAvancarBrancaIcone}
                    alt=""
                    className="setaProximoFuiLaEFiz"
                    aria-hidden="true"
                  />
                )}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>
      </div>
    </motion.div>
  );
}

export default CardFuiLaEFiz;