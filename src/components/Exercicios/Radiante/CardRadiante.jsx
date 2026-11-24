import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone";

import checkIcone from "../../../img/icones/checkIcone.svg";
import setaAvancarBrancaIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import dicaIcone from "../../../img/icones/ideiaIcone.svg";
import nadarIcone from "../../../img/icones/nadarIcone.svg";

import poseAntesImg from "../../../img/exercicios/naoEsquenta/poseAntes.jpg";
import poseDepoisImg from "../../../img/exercicios/naoEsquenta/poseDepois.jpg";
import finalImg from "../../../img/exercicios/desacelera/final.gif";

import radianteEmblemaImg from "../../../img/exercicios/radiante/radianteIMG.png";
import polichineloGif from "../../../img/exercicios/radiante/polichinelo.gif";
import cadeiraImg from "../../../img/exercicios/radiante/cadeira.png";

import "./CardRadiante.css";

const CURVA_CALMA = [0.16, 1, 0.3, 1];
const CURVA_NEVOA = [0.4, 0, 0.2, 1];

const VIDEO_MACARENA_EMBED = "https://www.youtube.com/embed/zWaymcVmJ-A?rel=0";

const OPCOES_AMBIENTE = [
  {
    id: "janela",
    texto: "Minha janela está aberta (deixei o ar fresco entrar).",
  },
  {
    id: "luzes",
    texto: "Todas as luzes que podem estar acesas estão acesas.",
  },
  {
    id: "outroAmbiente",
    texto:
      "Saí de onde estou e fui para outro ambiente. (se você tá acessando de um computador, ignore)",
  },
];

const OPCOES_MOVIMENTO = [
  { id: "polichinelos", texto: "Fazer 20 Polichinelos" },
  { id: "macarena", texto: "Dançar a Macarena" },
  { id: "cadeira", texto: "Nenhuma das Anteriores" },
];

const ATIVIDADES_RADIANTE = {
  polichinelos: {
    titulo: "20 polichinelos, então?",
    subtitulo: "Uma escolha clássica e segura. Bora!",
    tipoAtividade: "gif",
    midia: polichineloGif,
    altMidia: "Fazendo 20 polichinelos",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "Faça no seu ritmo e respire fundo ao terminar para sentir o corpo despertar.",
  },
  macarena: {
    titulo: "Eeeeeey, Macarena!",
    subtitulo:
      "Ótima escolha, muchacho. Pode dar play no vídeo e começar a bailar.",
    tipoAtividade: "video",
    videoUrl: VIDEO_MACARENA_EMBED,
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "Não precisa acertar os passos — mexer o corpo com leveza já muda o astral.",
  },
  cadeira: {
    titulo: "Algo mais simples que a Macarena?",
    subtitulo: "Levante e sente na cadeira 20 vezes.",
    tipoAtividade: "ilustracao",
    midia: cadeiraImg,
    altMidia: "Levantar e sentar na cadeira 20 vezes",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "Mantenha a coluna alinhada e faça cada repetição sem pressa.",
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

function CardRadiante({ onFinalizar }) {
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const [direcao, setDirecao] = useState(1);
  const [transicaoId, setTransicaoId] = useState(0);
  const [marcadosAmbiente, setMarcadosAmbiente] = useState([]);
  const [atividadeId, setAtividadeId] = useState(null);

  const atividadeAtual = ATIVIDADES_RADIANTE[atividadeId || "polichinelos"];

  const etapas = [
    {
      id: "postura",
      numeroEtapa: 1,
      badge: "Etapa 1 de 4",
      titulo: "Triste? Desanimado?",
      subtitulo: "Primeiro, tente mudar a posição do seu corpo.",
      tipo: "postura",
      dicaIcone: dicaIcone,
      dicaTitulo: "Dica",
      dicaTexto:
        "(assim como o desânimo deixa você cabisbaixo, mudar de posição ajuda a animar você.)",
      textoBotaoPrincipal: "Próximo exercício",
    },
    {
      id: "ambiente",
      numeroEtapa: 2,
      badge: "Etapa 2 de 4",
      titulo: "Seu ambiente também mexe com seu humor.",
      subtitulo: "Por isso, precisamos dar uma mexida nele.",
      tipo: "checklist",
      rotuloLista: "Olhe ao seu redor:",
      textoBotaoPrincipal: "Próximo passo",
    },
    {
      id: "escolha",
      numeroEtapa: 3,
      badge: "Etapa 3 de 4",
      titulo: "Pronto! Agora é pra valer.",
      subtitulo:
        "Experimente o efeito do movimento corporal sobre a sua disposição.",
      tipo: "escolha",
      textoBotaoPrincipal: atividadeId ? "Próximo passo" : "Escolha uma opção",
    },
    {
      id: `atividade-${atividadeId || "polichinelos"}`,
      numeroEtapa: 4,
      badge: "Etapa 4 de 4",
      titulo: atividadeAtual.titulo,
      subtitulo: atividadeAtual.subtitulo,
      tipo: "atividade",
      dicaIcone: atividadeAtual.dicaIcone,
      dicaTitulo: atividadeAtual.dicaTitulo,
      dicaTexto: atividadeAtual.dicaTexto,
      textoBotaoPrincipal: "Próximo passo",
    },
    {
      id: "conclusao",
      numeroEtapa: 4,
      badge: "Concluído",
      titulo: "Que bom que você está mais animado, aproveite seu dia!",
      subtitulo: "",
      tipo: "final",
      dicaIcone: nadarIcone,
      dicaTitulo: "",
      dicaTexto: "Continue a nadar",
      ehFinal: true,
      textoBotaoPrincipal: "Voltar",
    },
  ];

  const etapaAtual = etapas[indiceEtapa];

  const etapaCompleta =
    etapaAtual.tipo === "checklist"
      ? marcadosAmbiente.length >= OPCOES_AMBIENTE.length
      : etapaAtual.tipo === "escolha"
        ? Boolean(atividadeId)
        : true;

  const irParaEtapa = (novoIndice) => {
    if (novoIndice === indiceEtapa) return;
    setDirecao(novoIndice >= indiceEtapa ? 1 : -1);
    setIndiceEtapa(novoIndice);
    setTransicaoId((prev) => prev + 1);
  };

  const alternarOpcaoAmbiente = (idOpcao) => {
    setMarcadosAmbiente((prev) =>
      prev.includes(idOpcao)
        ? prev.filter((item) => item !== idOpcao)
        : [...prev, idOpcao],
    );
  };

  const escolherAtividade = (idEscolhido) => {
    setAtividadeId(idEscolhido);
    irParaEtapa(3);
  };

  const handleProximo = () => {
    if (!etapaCompleta) return;
    if (etapaAtual.ehFinal) {
      onFinalizar?.();
      return;
    }
    irParaEtapa(Math.min(indiceEtapa + 1, etapas.length - 1));
  };

  const handleAnterior = () => {
    if (indiceEtapa <= 0) return;
    irParaEtapa(indiceEtapa - 1);
  };

  const handleRefazer = () => {
    setMarcadosAmbiente([]);
    setAtividadeId(null);
    irParaEtapa(0);
  };

  useEffect(() => {
    const aoPressionarTecla = (e) => {
      if (e.key === "ArrowRight" && !etapaAtual.ehFinal && etapaCompleta) {
        e.preventDefault();
        irParaEtapa(Math.min(indiceEtapa + 1, etapas.length - 1));
      } else if (
        e.key === "ArrowLeft" &&
        indiceEtapa > 0 &&
        !etapaAtual.ehFinal
      ) {
        e.preventDefault();
        irParaEtapa(indiceEtapa - 1);
      }
    };

    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [indiceEtapa, etapaAtual, etapaCompleta]);

  const textoContadorLista =
    marcadosAmbiente.length >= OPCOES_AMBIENTE.length
      ? "Tudo pronto para avançar"
      : `${marcadosAmbiente.length} de ${OPCOES_AMBIENTE.length} marcados`;

  const temCaixaDica = Boolean(etapaAtual.dicaTexto);
  const mostrarBotaoRefazer = Boolean(etapaAtual.ehFinal);

  return (
    <motion.div
      className="cardRadiante liquid"
      initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: CURVA_CALMA }}
    >
      {transicaoId > 0 && (
        <motion.div
          key={`aura-radiante-${transicaoId}`}
          className="auraTransicaoRadiante"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.62, 0], scale: [0.9, 1.06, 1.02] }}
          transition={{ duration: 1.55, ease: CURVA_NEVOA }}
          aria-hidden="true"
        />
      )}

      <div className="topoProgressoRadiante">
        <div className="grupoEsquerdaTopoRadiante">
          <span className="badgeEtapaRadiante containerVerde">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.badge}
                className="textoAnimadoInlineRadiante"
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
            {indiceEtapa > 0 && !etapaAtual.ehFinal && (
              <motion.button
                key="btn-anterior-radiante"
                type="button"
                className="botaoEtapaAnteriorRadiante liquid"
                onClick={handleAnterior}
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
          className="trilhaEtapasRadiante"
          aria-label={`Etapa ${etapaAtual.numeroEtapa} de 4`}
        >
          {[1, 2, 3, 4].map((etapaNum) => {
            const concluida =
              etapaAtual.ehFinal || etapaAtual.numeroEtapa > etapaNum;
            const ativa =
              !etapaAtual.ehFinal && etapaAtual.numeroEtapa === etapaNum;

            return (
              <motion.span
                key={etapaNum}
                layout
                className={`segmentoEtapaRadiante ${
                  ativa ? "segmentoEtapaRadiante--ativa" : ""
                }`}
                transition={{ duration: 0.8, ease: CURVA_CALMA }}
              >
                <motion.span
                  className={`preenchimentoSegmentoRadiante ${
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
          })}
        </div>
      </div>

      <div className="cabecalhoEtapaRadiante">
        <AnimatePresence custom={direcao} initial={false}>
          <motion.div
            key={`cabecalho-radiante-${etapaAtual.id}`}
            custom={direcao}
            variants={variacoesBlocoCabecalho}
            initial="enter"
            animate="center"
            exit="exit"
            className="textosCabecalhoRadiante"
          >
            <motion.h1
              className="tituloEtapaRadiante"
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
                className="subtituloEtapaRadiante"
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

      <div className="areaCentralRadiante">
        <AnimatePresence custom={direcao} initial={false}>
          {etapaAtual.tipo === "postura" ? (
            <motion.div
              key="postura-radiante"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="gradePosturaRadiante"
            >
              <div className="cartaoPosturaRadiante liquid">
                <span className="rotuloPosturaRadiante">Antes:</span>
                <div className="molduraFotoPosturaRadiante">
                  <img
                    src={poseAntesImg}
                    alt="Postura cabisbaixa"
                    className="imagemPosturaRadiante"
                  />
                </div>
              </div>

              <div className="cartaoPosturaRadiante liquid">
                <span className="rotuloPosturaRadiante">Depois:</span>
                <div className="molduraFotoPosturaRadiante">
                  <img
                    src={poseDepoisImg}
                    alt="Postura animada"
                    className="imagemPosturaRadiante"
                  />
                </div>
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "checklist" ? (
            <motion.div
              key="checklist-radiante"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelChecklistRadiante liquid"
            >
              <div className="topoListaRadiante">
                <div className="grupoTituloListaRadiante">
                  <img
                    src={radianteEmblemaImg}
                    alt=""
                    className="miniEmblemaRadiante"
                    aria-hidden="true"
                  />
                  <span className="rotuloListaRadiante">
                    {etapaAtual.rotuloLista}
                  </span>
                </div>

                <div className="wrapperContadorListaRadiante">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={textoContadorLista}
                      className="contadorListaRadiante"
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.55, ease: CURVA_CALMA },
                      }}
                      exit={{
                        opacity: 0,
                        y: -6,
                        filter: "blur(4px)",
                        transition: { duration: 0.35, ease: CURVA_NEVOA },
                      }}
                    >
                      {textoContadorLista}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              <div className="listaOpcoesRadiante">
                {OPCOES_AMBIENTE.map((opcao, idx) => {
                  const marcado = marcadosAmbiente.includes(opcao.id);

                  return (
                    <motion.button
                      key={opcao.id}
                      type="button"
                      className={`itemChecklistRadiante liquid ${
                        marcado ? "itemChecklistRadiante--marcado" : ""
                      }`}
                      onClick={() => alternarOpcaoAmbiente(opcao.id)}
                      aria-pressed={marcado}
                      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.58,
                        delay: 0.16 + idx * 0.06,
                        ease: CURVA_CALMA,
                      }}
                    >
                      <span
                        className="caixaCheckRadiante liquid"
                        aria-hidden="true"
                      >
                        <span className="mascaraFundoCheckRadiante">
                          <motion.span
                            className="fundoMarcadoCheckRadiante containerVerde"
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
                              className="iconeCheckOpcaoRadiante"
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

                      <span className="textoOpcaoRadiante">{opcao.texto}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "escolha" ? (
            <motion.div
              key="escolha-radiante"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelEscolhaRadiante liquid"
            >
              <div className="topoEscolhaRadiante">
                <img
                  src={radianteEmblemaImg}
                  alt="Radiante"
                  className="emblemaEscolhaRadiante"
                />
                <span className="rotuloEscolhaRadiante">
                  Escolha uma das opções:
                </span>
              </div>

              <div className="listaEscolhasRadiante">
                {OPCOES_MOVIMENTO.map((opcao, idx) => {
                  const selecionada = atividadeId === opcao.id;

                  return (
                    <motion.button
                      key={opcao.id}
                      type="button"
                      className={`botaoOpcaoMovimentoRadiante ${
                        selecionada ? "containerVerde" : "liquid"
                      } ${
                        selecionada ? "botaoOpcaoMovimentoRadiante--ativa" : ""
                      }`}
                      onClick={() => escolherAtividade(opcao.id)}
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
                        className={`setaOpcaoMovimentoRadiante ${
                          !selecionada
                            ? "setaOpcaoMovimentoRadiante--escura"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "atividade" &&
            atividadeAtual.tipoAtividade === "video" ? (
            <motion.div
              key="atividade-macarena"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVideoRadiante liquid"
            >
              <div className="molduraVideoRadiante">
                <iframe
                  src={atividadeAtual.videoUrl}
                  title="Los Del Rio - Macarena (Bayside Boys Remix)"
                  className="iframeVideoRadiante"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`visual-radiante-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVisualRadiante"
            >
              {transicaoId > 0 && (
                <motion.div
                  key={`halo-radiante-${transicaoId}`}
                  className="haloVisualRadiante"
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
                className="fundoCaixaVisualRadiante liquid"
                aria-hidden="true"
              >
                {transicaoId > 0 && (
                  <motion.div
                    key={`veo-radiante-${transicaoId}`}
                    className="veoLuzVisualRadiante"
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

              <div className="wrapperMidiaRadiante">
                {etapaAtual.tipo === "final" ? (
                  <img
                    src={finalImg}
                    alt="Aproveite seu dia"
                    className="midiaEtapaRadiante midiaEtapaRadiante--final"
                  />
                ) : atividadeAtual.tipoAtividade === "gif" ? (
                  <img
                    src={atividadeAtual.midia}
                    alt={atividadeAtual.altMidia}
                    className="midiaEtapaRadiante midiaEtapaRadiante--gif"
                  />
                ) : (
                  <img
                    src={atividadeAtual.midia}
                    alt={atividadeAtual.altMidia}
                    className="midiaEtapaRadiante midiaEtapaRadiante--ilustracao"
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {temCaixaDica && (
          <motion.div
            key="wrapper-dica-radiante"
            className="wrapperDicaAnimadaRadiante"
            initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.72, ease: CURVA_CALMA }}
          >
            <div className="espacadorDicaRadiante">
              <div className="caixaDicaRadiante liquid">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`dica-radiante-${etapaAtual.id}`}
                    variants={variacoesDica}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="conteudoDicaRadiante"
                  >
                    <Icone
                      imagem={etapaAtual.dicaIcone}
                      largura="2.9rem"
                      altura="2.9rem"
                      className="iconeDicaRadiante"
                    />
                    <div className="textosDicaRadiante">
                      {etapaAtual.dicaTitulo && (
                        <span className="tituloDicaRadiante">
                          {etapaAtual.dicaTitulo}
                        </span>
                      )}
                      <p className="descricaoDicaRadiante">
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

      <div className="rodapeEtapaRadiante">
        <AnimatePresence initial={false}>
          {mostrarBotaoRefazer && (
            <motion.div
              key="wrapper-refazer-radiante"
              className="wrapperBotaoSecundarioRadiante"
              initial={{
                width: 0,
                marginRight: 0,
                opacity: 0,
                filter: "blur(6px)",
              }}
              animate={{
                width: "16.5rem",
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
                className="botaoSecundarioRadiante liquid"
                onClick={handleRefazer}
              >
                Refazer
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className={`botaoProximoRadiante containerVerde ${
            !etapaCompleta ? "botaoProximoRadiante--bloqueado" : ""
          }`}
          onClick={handleProximo}
          disabled={!etapaCompleta}
        >
          <span className="palcoTextoBotaoRadiante">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.textoBotaoPrincipal}
                className="conteudoInternoBotaoRadiante"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: CURVA_CALMA }}
              >
                <span>{etapaAtual.textoBotaoPrincipal}</span>
                {!etapaAtual.ehFinal && etapaCompleta && (
                  <img
                    src={setaAvancarBrancaIcone}
                    alt=""
                    className="setaProximoRadiante"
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

export default CardRadiante;
