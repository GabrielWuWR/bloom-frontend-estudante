import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone";

import setaAvancarBrancaIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import checkIcone from "../../../img/icones/calmoIcone.svg";
import respiracaoIcone from "../../../img/icones/folhas/varianteTRES.svg";
import dicaIcone from "../../../img/icones/ideiaIcone.svg";
import nadarIcone from "../../../img/icones/nadarIcone.svg";

import etapa1Gif from "../../../img/exercicios/desacelera/respirar.gif";
import etapa2Img from "../../../img/exercicios/desacelera/etapa2.png";
import etapa3Img from "../../../img/exercicios/desacelera/etapa3.png";
import etapa4Img from "../../../img/exercicios/desacelera/etapa4.png";
import etapa5Img from "../../../img/exercicios/desacelera/etapa5.png";
import finalImg from "../../../img/exercicios/desacelera/final.gif";

import "./CardDesacelera.css";

const CURVA_CALMA = [0.16, 1, 0.3, 1];
const CURVA_NEVOA = [0.4, 0, 0.2, 1];

const ETAPAS_DESACELERA = [
  {
    id: 1,
    numeroEtapa: 1,
    badge: "Etapa 1 de 5",
    titulo: "Ansioso? Acelerado?",
    subtitulo: "Tente respirar no ritmo da animação:",
    midia: etapa1Gif,
    altMidia: "Animação de respiração guiada",
    tipoMidia: "gif",
    dicaIcone: respiracaoIcone,
    dicaTitulo: "Como fazer",
    dicaTexto:
      "Inspire e expire em sincronia com a animação, por no mínimo 60 segundos.",
    mostrarEstouCalmo: true,
    textoBotaoPrincipal: "Próximo",
  },
  {
    id: 2,
    numeroEtapa: 2,
    badge: "Etapa 2 de 5",
    titulo: "Vamos chegar lá",
    subtitulo:
      "Observe o ambiente a sua volta. Liste mentalmente 5 coisas que você pode enxergar.",
    midia: etapa2Img,
    altMidia: "5 coisas que você pode enxergar",
    tipoMidia: "ilustracao",
    metaContagem: 5,
    rotuloContagem: "coisas observadas",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(Fale o nome dos objetos em voz alta se puder)",
    mostrarEstouCalmo: true,
    textoBotaoPrincipal: "Próximo",
  },
  {
    id: 3,
    numeroEtapa: 3,
    badge: "Etapa 3 de 5",
    titulo: "Muito bem!",
    subtitulo:
      "Continue olhando em volta. Agora, liste mentalmente 4 coisas que você consegue tocar.",
    midia: etapa3Img,
    altMidia: "4 coisas que você consegue tocar",
    tipoMidia: "ilustracao",
    metaContagem: 4,
    rotuloContagem: "texturas percebidas",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(Enquanto lista, imagine a sensação de tocá-las)",
    mostrarEstouCalmo: true,
    textoBotaoPrincipal: "Próximo",
  },
  {
    id: 4,
    numeroEtapa: 4,
    badge: "Etapa 4 de 5",
    titulo: "Ótimo!",
    subtitulo: "Agora, liste mentalmente 3 sons que você consegue ouvir.",
    midia: etapa4Img,
    altMidia: "3 sons que você consegue ouvir",
    tipoMidia: "ilustracao",
    metaContagem: 3,
    rotuloContagem: "sons identificados",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(Preste atenção em cada som, um por vez)",
    mostrarEstouCalmo: true,
    textoBotaoPrincipal: "Próximo",
  },
  {
    id: 5,
    numeroEtapa: 5,
    badge: "Etapa 5 de 5",
    titulo: "Muito bem",
    subtitulo:
      "Pra terminar, procure em volta de você 1 coisa que tenha gosto.",
    midia: etapa5Img,
    altMidia: "1 coisa que tenha gosto",
    tipoMidia: "ilustracao",
    metaContagem: 1,
    rotuloContagem: "sabor percebido",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto: "(Imagine-se sentindo o gosto desse objeto)",
    mostrarEstouCalmo: false,
    textoBotaoPrincipal: "Próximo",
  },
  {
    id: 6,
    numeroEtapa: 5,
    badge: "Concluído",
    titulo: "Que bom que você está mais tranquilo, aproveite seu dia!",
    subtitulo: "",
    midia: finalImg,
    altMidia: "Aproveite seu dia",
    tipoMidia: "final",
    dicaIcone: nadarIcone,
    dicaTitulo: "",
    dicaTexto: "Continue a nadar",
    mostrarEstouCalmo: false,
    ehFinal: true,
    textoBotaoPrincipal: "Voltar",
  },
];

const variacoesMidia = {
  enter: (direcao) => ({
    opacity: 0,
    x: direcao >= 0 ? 10 : -10,
    y: 6,
    scale: 1.03,
    filter: "blur(14px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 1.05,
      delay: 0.18,
      ease: CURVA_CALMA,
    },
  },
  exit: (direcao) => ({
    opacity: 0,
    x: direcao >= 0 ? -10 : 10,
    y: -4,
    scale: 0.96,
    filter: "blur(14px)",
    transition: {
      duration: 0.65,
      ease: CURVA_NEVOA,
    },
  }),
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
      delay: 0.28,
      ease: CURVA_CALMA,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(8px)",
    transition: {
      duration: 0.48,
      ease: CURVA_NEVOA,
    },
  },
};

function CardDesacelera({ onFinalizar }) {
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const [direcao, setDirecao] = useState(1);
  const [transicaoId, setTransicaoId] = useState(0);
  const [itensMarcados, setItensMarcados] = useState({});

  const etapaAtual = ETAPAS_DESACELERA[indiceEtapa];
  const marcadosNaEtapa = itensMarcados[etapaAtual.id] || [];
  const metaAtingida = Boolean(
    etapaAtual.metaContagem &&
      marcadosNaEtapa.length >= etapaAtual.metaContagem,
  );

  const irParaEtapa = (novoIndice) => {
    if (novoIndice === indiceEtapa) return;
    setDirecao(novoIndice >= indiceEtapa ? 1 : -1);
    setIndiceEtapa(novoIndice);
    setTransicaoId((prev) => prev + 1);
  };

  const handleProximo = () => {
    if (etapaAtual.ehFinal) {
      onFinalizar?.();
      return;
    }
    irParaEtapa(Math.min(indiceEtapa + 1, ETAPAS_DESACELERA.length - 1));
  };

  const handleAnterior = () => {
    if (indiceEtapa <= 0) return;
    irParaEtapa(indiceEtapa - 1);
  };

  const handleEstouCalmo = () => {
    irParaEtapa(ETAPAS_DESACELERA.length - 1);
  };

  const handleRefazer = () => {
    setItensMarcados({});
    irParaEtapa(0);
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
      if (e.target.tagName === "BUTTON" && e.key === " ") return;

      if (e.key === "ArrowRight" && !etapaAtual.ehFinal) {
        e.preventDefault();
        irParaEtapa(Math.min(indiceEtapa + 1, ETAPAS_DESACELERA.length - 1));
      } else if (
        e.key === "ArrowLeft" &&
        indiceEtapa > 0 &&
        !etapaAtual.ehFinal
      ) {
        e.preventDefault();
        irParaEtapa(indiceEtapa - 1);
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
  }, [indiceEtapa, etapaAtual, marcadosNaEtapa]);

  const textoContagem = metaAtingida
    ? "Tudo percebido — pronto para avançar"
    : `${marcadosNaEtapa.length} de ${etapaAtual.metaContagem} ${etapaAtual.rotuloContagem}`;

  const mostrarBotaoEsquerdo =
    etapaAtual.mostrarEstouCalmo || etapaAtual.ehFinal;

  return (
    <motion.div
      className="cardDesacelera liquid"
      initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: CURVA_CALMA }}
    >
      {/* Brilho atmosférico suave disparado a cada troca de etapa */}
      {transicaoId > 0 && (
        <motion.div
          key={`aura-${transicaoId}`}
          className="auraTransicaoDesacelera"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.62, 0], scale: [0.9, 1.06, 1.02] }}
          transition={{ duration: 1.55, ease: CURVA_NEVOA }}
          aria-hidden="true"
        />
      )}

      <div className="topoProgressoDesacelera">
        <div className="grupoEsquerdaTopoDesacelera">
          <span className="badgeEtapaDesacelera containerVerde">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.badge}
                className="textoAnimadoInline"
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
                key="btn-anterior"
                type="button"
                className="botaoEtapaAnteriorDesacelera liquid"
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
          className="trilhaEtapasDesacelera"
          aria-label={`Etapa ${etapaAtual.numeroEtapa} de 5`}
        >
          {[1, 2, 3, 4, 5].map((etapaNum) => {
            const concluida =
              etapaAtual.ehFinal || etapaAtual.numeroEtapa > etapaNum;
            const ativa =
              !etapaAtual.ehFinal && etapaAtual.numeroEtapa === etapaNum;

            return (
              <motion.span
                key={etapaNum}
                layout
                className={`segmentoEtapaDesacelera ${
                  ativa ? "segmentoEtapaDesacelera--ativa" : ""
                }`}
                transition={{ duration: 0.8, ease: CURVA_CALMA }}
              >
                <motion.span
                  className={`preenchimentoSegmentoEtapa ${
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

      <div className="cabecalhoEtapaDesacelera">
        <AnimatePresence custom={direcao} initial={false}>
          <motion.div
            key={`cabecalho-${etapaAtual.id}`}
            custom={direcao}
            variants={variacoesBlocoCabecalho}
            initial="enter"
            animate="center"
            exit="exit"
            className="textosCabecalhoDesacelera"
          >
            <motion.h1
              className="tituloEtapaDesacelera"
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
                className="subtituloEtapaDesacelera"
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

      <div className="palcoVisualDesacelera">
        {transicaoId > 0 && (
          <motion.div
            key={`halo-${transicaoId}`}
            className="haloVisualDesacelera"
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: [0, 0.72, 0], scale: [0.86, 1.08, 1.02] }}
            transition={{ duration: 1.5, ease: CURVA_NEVOA }}
            aria-hidden="true"
          />
        )}

        <div className="fundoCaixaVisualDesacelera liquid" aria-hidden="true">
          {transicaoId > 0 && (
            <motion.div
              key={`veo-${transicaoId}`}
              className="veoLuzVisualDesacelera"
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

        <AnimatePresence custom={direcao} initial={false}>
          <motion.div
            key={`midia-${etapaAtual.id}`}
            custom={direcao}
            variants={variacoesMidia}
            initial="enter"
            animate="center"
            exit="exit"
            className="wrapperMidiaDesacelera"
          >
            <img
              src={etapaAtual.midia}
              alt={etapaAtual.altMidia}
              className={`midiaEtapaDesacelera midiaEtapaDesacelera--${etapaAtual.tipoMidia}`}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {etapaAtual.metaContagem && (
          <motion.div
            key="barra-contagem"
            className="wrapperContagemAnimada"
            initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.75, ease: CURVA_CALMA }}
          >
            <div className="espacadorContagemDesacelera">
              <div className="barraContagemDesacelera liquid">
                <div className="palcoFichasContagem">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={`fichas-${etapaAtual.id}`}
                      className="listaFichasContagem"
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
                            className="fichaContagemDesacelera liquid"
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
                                  key={`onda-${numero}`}
                                  className="ondaFichaContagem"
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
                              className="mascaraFundoFicha"
                              aria-hidden="true"
                            >
                              <motion.span
                                className="fundoMarcadoFicha containerVerde"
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

                            <span className="conteudoFichaContagem">
                              <AnimatePresence initial={false}>
                                {marcado ? (
                                  <motion.img
                                    key="check"
                                    src={checkIcone}
                                    alt=""
                                    className="iconeCheckFicha camadaFichaItem"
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
                                    className="camadaFichaItem"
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

                <div className="wrapperTextoContagem">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={`${etapaAtual.id}-${textoContagem}`}
                      className="textoContagemDesacelera"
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

      <div className="caixaDicaDesacelera liquid">
        <AnimatePresence initial={false}>
          <motion.div
            key={`dica-${etapaAtual.id}`}
            variants={variacoesDica}
            initial="enter"
            animate="center"
            exit="exit"
            className="conteudoDicaDesacelera"
          >
            <Icone
              imagem={etapaAtual.dicaIcone}
              largura="2.9rem"
              altura="2.9rem"
              className="iconeDicaDesacelera"
            />
            <div className="textosDicaDesacelera">
              {etapaAtual.dicaTitulo && (
                <span className="tituloDicaDesacelera">
                  {etapaAtual.dicaTitulo}
                </span>
              )}
              <p className="descricaoDicaDesacelera">{etapaAtual.dicaTexto}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="rodapeEtapaDesacelera">
        <AnimatePresence initial={false}>
          {mostrarBotaoEsquerdo && (
            <motion.div
              key="wrapper-botao-secundario"
              className="wrapperBotaoSecundarioDesacelera"
              initial={{ width: 0, marginRight: 0, opacity: 0, filter: "blur(6px)" }}
              animate={{
                width: "16.5rem",
                marginRight: "1.25rem",
                opacity: 1,
                filter: "blur(0px)",
              }}
              exit={{ width: 0, marginRight: 0, opacity: 0, filter: "blur(6px)" }}
              transition={{ duration: 0.72, ease: CURVA_CALMA }}
            >
              <button
                type="button"
                className="botaoEstouCalmoDesacelera liquid"
                onClick={etapaAtual.ehFinal ? handleRefazer : handleEstouCalmo}
              >
                <span className="palcoTextoBotao">
                  <AnimatePresence initial={false}>
                    {etapaAtual.ehFinal ? (
                      <motion.span
                        key="refazer"
                        className="conteudoInternoBotao"
                        initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                        transition={{ duration: 0.5, ease: CURVA_CALMA }}
                      >
                        Refazer
                      </motion.span>
                    ) : (
                      <motion.span
                        key="estou-calmo"
                        className="conteudoInternoBotao"
                        initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                        transition={{ duration: 0.5, ease: CURVA_CALMA }}
                      >
                        <img
                          src={checkIcone}
                          alt=""
                          className="iconeBotaoCalmo"
                          aria-hidden="true"
                        />
                        <span>Estou calmo</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className="botaoProximoDesacelera containerVerde"
          onClick={handleProximo}
        >
          <span className="palcoTextoBotao">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.textoBotaoPrincipal}
                className="conteudoInternoBotao"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: CURVA_CALMA }}
              >
                <span>{etapaAtual.textoBotaoPrincipal}</span>
                {!etapaAtual.ehFinal && (
                  <img
                    src={setaAvancarBrancaIcone}
                    alt=""
                    className="setaProximoDesacelera"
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

export default CardDesacelera;