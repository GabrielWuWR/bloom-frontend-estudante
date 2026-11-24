import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone";
import { obterMusicasBiblioteca } from "../../../js/Rotas_ORGANIZAR/Rotas_MUSICAS.js";

import luaIcone from "../../../img/icones/luaIcone.svg";
import checkIcone from "../../../img/icones/checkIcone.svg";
import setaAvancarBrancaIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import dicaIcone from "../../../img/icones/ideiaIcone.svg";

import "./CardDurmaBem.css";

const CURVA_CALMA = [0.16, 1, 0.3, 1];
const CURVA_NEVOA = [0.4, 0, 0.2, 1];

const ETAPAS_DURMA_BEM = [
  {
    id: 1,
    numeroEtapa: 1,
    badge: "Etapa 1 de 3",
    titulo: "Dormir tá difícil?",
    subtitulo:
      "Vamos te ajudar com isso. Mas antes, precisamos mudar um pouco o seu ambiente.",
    tipo: "checklist",
    rotuloLista: "Olhe ao seu redor:",
    opcoes: [
      { id: "luzes", texto: "Minhas luzes estão apagadas." },
      { id: "tv", texto: "Minha TV está desligada." },
      { id: "barulhos", texto: "Eliminei barulhos incômodos ao meu redor." },
      { id: "despertador", texto: "Meu despertador de amanhã está programado." },
      { id: "temperatura", texto: "A temperatura do meu quarto está agradável." },
    ],
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 2,
    numeroEtapa: 2,
    badge: "Etapa 2 de 3",
    titulo: "Ah, tem mais duas coisas importantes!",
    subtitulo: "Verifique se está tudo certo.",
    tipo: "checklist",
    rotuloLista: "Olhe ao seu redor:",
    opcoes: [
      { id: "silencioso", texto: "Meu celular está no modo silencioso." },
      { id: "cama", texto: "Estou deitado na minha cama." },
    ],
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 3,
    numeroEtapa: 3,
    badge: "Etapa 3 de 3",
    titulo: "Agora é só relaxar",
    subtitulo:
      "Feche os olhos, respire devagar e deixe a música acalmar a sua mente.",
    tipo: "audio",
    dicaTitulo: "Dica para adormecer",
    dicaTexto:
      "Deixe o som em um volume baixo, solte os ombros e acompanhe apenas o ritmo da sua respiração.",
    textoBotaoPrincipal: "Concluir",
  },
];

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
    x: direcao >= 0 ? 12 : -12,
    y: 6,
    filter: "blur(12px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.92,
      delay: 0.14,
      ease: CURVA_CALMA,
    },
  },
  exit: (direcao) => ({
    opacity: 0,
    x: direcao >= 0 ? -12 : 12,
    y: -4,
    filter: "blur(12px)",
    transition: {
      duration: 0.58,
      ease: CURVA_NEVOA,
    },
  }),
};

const formatarTempoSegundos = (segundosTotais) => {
  const segLimpos = Math.max(0, Math.floor(segundosTotais || 0));
  const min = Math.floor(segLimpos / 60);
  const seg = segLimpos % 60;
  return `${min}:${String(seg).padStart(2, "0")}`;
};

function CardDurmaBem({ onFinalizar }) {
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const [direcao, setDirecao] = useState(1);
  const [transicaoId, setTransicaoId] = useState(0);
  const [marcadosPorEtapa, setMarcadosPorEtapa] = useState({});

  // Estado do player de música calma (Etapa 3)
  const audioRef = useRef(null);
  const [musicas, setMusicas] = useState([]);
  const [musicaAtivaId, setMusicaAtivaId] = useState(null);
  const [tocandoMusica, setTocandoMusica] = useState(false);
  const [segundosAtuais, setSegundosAtuais] = useState(0);

  const etapaAtual = ETAPAS_DURMA_BEM[indiceEtapa];
  const marcadosAtuais = marcadosPorEtapa[etapaAtual.id] || [];
  const totalOpcoes = etapaAtual.opcoes?.length || 0;
  const etapaCompleta =
    etapaAtual.tipo !== "checklist" || marcadosAtuais.length >= totalOpcoes;

  const musicaAtiva = musicas.find((m) => m.id === musicaAtivaId) || null;

  const duracaoTotalSegundos = useMemo(() => {
    if (!musicaAtiva?.duracao) return 180;
    const partes = musicaAtiva.duracao.split(":").map(Number);
    return partes.length === 2 ? partes[0] * 60 + partes[1] : 180;
  }, [musicaAtiva?.duracao]);

  useEffect(() => {
    obterMusicasBiblioteca()
      .then((dados) => {
        if (dados && dados.length > 0) {
          setMusicas(dados);
          setMusicaAtivaId(dados[0].id);
        }
      })
      .catch((erro) => console.error("Erro ao carregar músicas:", erro));
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;

    if (etapaAtual.tipo === "audio" && tocandoMusica) {
      audioRef.current
        .play()
        .catch((e) => console.log("Aguardando interação:", e));
    } else {
      audioRef.current.pause();
    }
  }, [tocandoMusica, musicaAtivaId, etapaAtual.tipo]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const irParaEtapa = (novoIndice) => {
    if (novoIndice === indiceEtapa) return;
    if (ETAPAS_DURMA_BEM[novoIndice].tipo !== "audio") {
      setTocandoMusica(false);
    }
    setDirecao(novoIndice >= indiceEtapa ? 1 : -1);
    setIndiceEtapa(novoIndice);
    setTransicaoId((prev) => prev + 1);
  };

  const alternarOpcao = (idOpcao) => {
    setMarcadosPorEtapa((prev) => {
      const atuais = prev[etapaAtual.id] || [];
      const jaMarcado = atuais.includes(idOpcao);
      const proximos = jaMarcado
        ? atuais.filter((item) => item !== idOpcao)
        : [...atuais, idOpcao];
      return { ...prev, [etapaAtual.id]: proximos };
    });
  };

  const handleProximo = () => {
    if (!etapaCompleta) return;

    if (etapaAtual.tipo === "audio") {
      setTocandoMusica(false);
      onFinalizar?.();
      return;
    }

    irParaEtapa(Math.min(indiceEtapa + 1, ETAPAS_DURMA_BEM.length - 1));
  };

  const handleAnterior = () => {
    if (indiceEtapa <= 0) return;
    irParaEtapa(indiceEtapa - 1);
  };

  const handleRefazer = () => {
    setTocandoMusica(false);
    setSegundosAtuais(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    setMarcadosPorEtapa({});
    irParaEtapa(0);
  };

  const pularParaMusica = (idMusica) => {
    setMusicaAtivaId(idMusica);
    setTocandoMusica(true);
    setSegundosAtuais(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const lidarProximaMusica = () => {
    if (musicas.length === 0) return;
    const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
    const proximoIdx = (idxAtual + 1) % musicas.length;
    pularParaMusica(musicas[proximoIdx].id);
  };

  const lidarMusicaAnterior = () => {
    if (musicas.length === 0) return;
    const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
    const anteriorIdx = (idxAtual - 1 + musicas.length) % musicas.length;
    pularParaMusica(musicas[anteriorIdx].id);
  };

  const lidarAtualizacaoTempo = () => {
    if (audioRef.current && tocandoMusica) {
      setSegundosAtuais(audioRef.current.currentTime);
    }
  };

  const lidarCliqueBarraProgresso = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cliqueX = e.clientX - rect.left;
    const novaFracao = Math.max(0, Math.min(1, cliqueX / rect.width));
    const novoTempo = novaFracao * duracaoTotalSegundos;
    setSegundosAtuais(novoTempo);
    if (audioRef.current) {
      audioRef.current.currentTime = novoTempo;
    }
  };

  const fracaoProgresso =
    duracaoTotalSegundos > 0
      ? Math.min(100, (segundosAtuais / duracaoTotalSegundos) * 100)
      : 0;

  const textoContadorLista = etapaCompleta
    ? "Tudo pronto para avançar"
    : `${marcadosAtuais.length} de ${totalOpcoes} marcados`;

  const mostrarBotaoRefazer = etapaAtual.tipo === "audio";

  return (
    <motion.div
      className="cardDurmaBem liquid"
      initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: CURVA_CALMA }}
    >
      {musicaAtiva && (
        <audio
          ref={audioRef}
          src={musicaAtiva.audio}
          onTimeUpdate={lidarAtualizacaoTempo}
          onEnded={lidarProximaMusica}
          preload="metadata"
        />
      )}

      {transicaoId > 0 && (
        <motion.div
          key={`aura-durma-${transicaoId}`}
          className="auraTransicaoDurmaBem"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.62, 0], scale: [0.9, 1.06, 1.02] }}
          transition={{ duration: 1.55, ease: CURVA_NEVOA }}
          aria-hidden="true"
        />
      )}

      <div className="topoProgressoDurmaBem">
        <div className="grupoEsquerdaTopoDurmaBem">
          <span className="badgeEtapaDurmaBem containerVerde">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.badge}
                className="textoAnimadoInlineDurmaBem"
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
            {indiceEtapa > 0 && (
              <motion.button
                key="btn-anterior-durma"
                type="button"
                className="botaoEtapaAnteriorDurmaBem liquid"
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
          className="trilhaEtapasDurmaBem"
          aria-label={`Etapa ${etapaAtual.numeroEtapa} de 3`}
        >
          {[1, 2, 3].map((etapaNum) => {
            const concluida = etapaAtual.numeroEtapa > etapaNum;
            const ativa = etapaAtual.numeroEtapa === etapaNum;

            return (
              <motion.span
                key={etapaNum}
                layout
                className={`segmentoEtapaDurmaBem ${
                  ativa ? "segmentoEtapaDurmaBem--ativa" : ""
                }`}
                transition={{ duration: 0.8, ease: CURVA_CALMA }}
              >
                <motion.span
                  className={`preenchimentoSegmentoDurmaBem ${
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

      <div className="cabecalhoEtapaDurmaBem">
        <Icone
          imagem={luaIcone}
          largura="3.5rem"
          altura="3.5rem"
          className="iconeLuaCabecalhoDurmaBem"
        />

        <div className="palcoTextosCabecalhoDurmaBem">
          <AnimatePresence custom={direcao} initial={false}>
            <motion.div
              key={`cabecalho-durma-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesBlocoCabecalho}
              initial="enter"
              animate="center"
              exit="exit"
              className="textosCabecalhoDurmaBem"
            >
              <motion.h1
                className="tituloEtapaDurmaBem"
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

              <motion.p
                className="subtituloEtapaDurmaBem"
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
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="areaCentralDurmaBem">
        <AnimatePresence custom={direcao} initial={false}>
          {etapaAtual.tipo === "checklist" ? (
            <motion.div
              key={`checklist-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelChecklistDurmaBem liquid"
            >
              <div className="topoListaDurmaBem">
                <span className="rotuloListaDurmaBem">
                  {etapaAtual.rotuloLista}
                </span>

                <div className="wrapperContadorListaDurmaBem">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={`${etapaAtual.id}-${textoContadorLista}`}
                      className="contadorListaDurmaBem"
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

              <div className="listaOpcoesDurmaBem">
                {etapaAtual.opcoes.map((opcao, idx) => {
                  const marcado = marcadosAtuais.includes(opcao.id);

                  return (
                    <motion.button
                      key={opcao.id}
                      type="button"
                      className={`itemChecklistDurmaBem liquid ${
                        marcado ? "itemChecklistDurmaBem--marcado" : ""
                      }`}
                      onClick={() => alternarOpcao(opcao.id)}
                      aria-pressed={marcado}
                      initial={{
                        opacity: 0,
                        y: 8,
                        filter: "blur(4px)",
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                      }}
                      transition={{
                        duration: 0.58,
                        delay: 0.16 + idx * 0.06,
                        ease: CURVA_CALMA,
                      }}
                    >
                      <span className="caixaCheckDurmaBem liquid" aria-hidden="true">
                        <span className="mascaraFundoCheckDurmaBem">
                          <motion.span
                            className="fundoMarcadoCheckDurmaBem containerVerde"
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
                              className="iconeCheckOpcaoDurmaBem"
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

                      <span className="textoOpcaoDurmaBem">{opcao.texto}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="etapa-audio"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelRelaxamentoAudioDurmaBem"
            >
              <div className="cardPlayerDurmaBem liquid">
                {musicaAtiva ? (
                  <>
                    <div className="topoPlayerDurmaBem">
                      <div className="palcoCapaPlayerDurmaBem">
                        <AnimatePresence initial={false}>
                          <motion.img
                            key={musicaAtiva.id}
                            src={musicaAtiva.capa}
                            alt={musicaAtiva.titulo}
                            className="capaMusicaDurmaBem"
                            initial={{
                              opacity: 0,
                              scale: 0.94,
                              filter: "blur(8px)",
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              filter: "blur(0px)",
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.94,
                              filter: "blur(8px)",
                            }}
                            transition={{ duration: 0.65, ease: CURVA_CALMA }}
                          />
                        </AnimatePresence>
                      </div>

                      <div className="infoPlayerDurmaBem">
                        <div className="palcoInfoMusicaDurmaBem">
                          <AnimatePresence initial={false}>
                            <motion.div
                              key={musicaAtiva.id}
                              className="textosMusicaDurmaBem"
                              initial={{
                                opacity: 0,
                                y: 6,
                                filter: "blur(5px)",
                              }}
                              animate={{
                                opacity: 1,
                                y: 0,
                                filter: "blur(0px)",
                              }}
                              exit={{
                                opacity: 0,
                                y: -6,
                                filter: "blur(5px)",
                              }}
                              transition={{ duration: 0.55, ease: CURVA_CALMA }}
                            >
                              <h2 className="tituloMusicaDurmaBem">
                                {musicaAtiva.titulo}
                              </h2>
                              <p className="artistaMusicaDurmaBem">
                                {musicaAtiva.artista}
                              </p>
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        <div className="controlesMidiaDurmaBem">
                          <button
                            type="button"
                            className="btnControleDurmaBem"
                            onClick={lidarMusicaAnterior}
                            aria-label="Música anterior"
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <rect
                                x="4"
                                y="5"
                                width="3.2"
                                height="14"
                                rx="1.2"
                              />
                              <path d="M19.2 5.4c.9-.6 2.1.1 2.1 1.2v10.8c0 1.1-1.2 1.8-2.1 1.2l-8.4-5.4c-.8-.6-.8-1.8 0-2.4l8.4-5.4z" />
                            </svg>
                          </button>

                          <div className="anelPlayDurmaBem">
                            <button
                              type="button"
                              className="btnPlayDurmaBem containerVerde"
                              onClick={() => setTocandoMusica((prev) => !prev)}
                              aria-label={
                                tocandoMusica ? "Pausar música" : "Tocar música"
                              }
                            >
                              <span className="palcoIconePlayDurmaBem">
                                <AnimatePresence initial={false}>
                                  {tocandoMusica ? (
                                    <motion.svg
                                      key="pause"
                                      className="iconePlayCamadaDurmaBem"
                                      initial={{
                                        opacity: 0,
                                        scale: 0.65,
                                        filter: "blur(3px)",
                                      }}
                                      animate={{
                                        opacity: 1,
                                        scale: 1,
                                        filter: "blur(0px)",
                                      }}
                                      exit={{
                                        opacity: 0,
                                        scale: 0.65,
                                        filter: "blur(3px)",
                                      }}
                                      transition={{
                                        duration: 0.35,
                                        ease: CURVA_CALMA,
                                      }}
                                      width="17"
                                      height="17"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                    >
                                      <rect
                                        x="6"
                                        y="4"
                                        width="4"
                                        height="16"
                                        rx="1"
                                      />
                                      <rect
                                        x="14"
                                        y="4"
                                        width="4"
                                        height="16"
                                        rx="1"
                                      />
                                    </motion.svg>
                                  ) : (
                                    <motion.svg
                                      key="play"
                                      className="iconePlayCamadaDurmaBem iconePlayAjuste"
                                      initial={{
                                        opacity: 0,
                                        scale: 0.65,
                                        filter: "blur(3px)",
                                      }}
                                      animate={{
                                        opacity: 1,
                                        scale: 1,
                                        filter: "blur(0px)",
                                      }}
                                      exit={{
                                        opacity: 0,
                                        scale: 0.65,
                                        filter: "blur(3px)",
                                      }}
                                      transition={{
                                        duration: 0.35,
                                        ease: CURVA_CALMA,
                                      }}
                                      width="18"
                                      height="18"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                    >
                                      <path d="M7.5 5.2c0-1.1 1.2-1.8 2.1-1.2l10.2 6.8c.8.6.8 1.8 0 2.4L9.6 20c-.9.6-2.1-.1-2.1-1.2V5.2z" />
                                    </motion.svg>
                                  )}
                                </AnimatePresence>
                              </span>
                            </button>
                          </div>

                          <button
                            type="button"
                            className="btnControleDurmaBem"
                            onClick={lidarProximaMusica}
                            aria-label="Próxima música"
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <rect
                                x="16.8"
                                y="5"
                                width="3.2"
                                height="14"
                                rx="1.2"
                              />
                              <path d="M4.8 5.4c-.9-.6-2.1.1-2.1 1.2v10.8c0 1.1 1.2 1.8 2.1 1.2l8.4-5.4c.8-.6.8-1.8 0-2.4L4.8 5.4z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="progressoMusicaDurmaBem">
                      <div className="temposMusicaDurmaBem">
                        <span>{formatarTempoSegundos(segundosAtuais)}</span>
                        <span>{musicaAtiva.duracao}</span>
                      </div>
                      <div
                        className="barraProgressoMusicaDurmaBem"
                        onClick={lidarCliqueBarraProgresso}
                      >
                        <div
                          className="preenchimentoMusicaDurmaBem containerVerdeClaro"
                          style={{ width: `${fracaoProgresso}%` }}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="carregandoMusicaDurmaBem">
                    Carregando som relaxante...
                  </p>
                )}
              </div>

              <div className="caixaDicaDurmaBem liquid">
                <Icone
                  imagem={dicaIcone}
                  largura="2.9rem"
                  altura="2.9rem"
                  className="iconeDicaDurmaBem"
                />
                <div className="textosDicaDurmaBem">
                  <span className="tituloDicaDurmaBem">
                    {etapaAtual.dicaTitulo}
                  </span>
                  <p className="descricaoDicaDurmaBem">
                    {etapaAtual.dicaTexto}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="rodapeEtapaDurmaBem">
        <AnimatePresence initial={false}>
          {mostrarBotaoRefazer && (
            <motion.div
              key="wrapper-refazer-durma"
              className="wrapperBotaoSecundarioDurmaBem"
              initial={{
                width: 0,
                marginRight: 0,
                opacity: 0,
                filter: "blur(6px)",
              }}
              animate={{
                width: "15.5rem",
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
                className="botaoSecundarioDurmaBem liquid"
                onClick={handleRefazer}
              >
                Refazer
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className={`botaoProximoDurmaBem containerVerde ${
            !etapaCompleta ? "botaoProximoDurmaBem--bloqueado" : ""
          }`}
          onClick={handleProximo}
          disabled={!etapaCompleta}
        >
          <span className="palcoTextoBotaoDurmaBem">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.textoBotaoPrincipal}
                className="conteudoInternoBotaoDurmaBem"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: CURVA_CALMA }}
              >
                <span>{etapaAtual.textoBotaoPrincipal}</span>
                {etapaAtual.tipo !== "audio" && (
                  <img
                    src={setaAvancarBrancaIcone}
                    alt=""
                    className="setaProximoDurmaBem"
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

export default CardDurmaBem;