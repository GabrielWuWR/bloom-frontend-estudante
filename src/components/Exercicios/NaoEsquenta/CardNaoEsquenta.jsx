import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone";

import fogoIcone from "../../../img/icones/fogoIcone.svg";
import checkIcone from "../../../img/icones/checkIcone.svg";
import calmoIcone from "../../../img/icones/calmoIcone.svg";
import respiracaoIcone from "../../../img/icones/folhas/varianteTRES.svg";
import dicaIcone from "../../../img/icones/ideiaIcone.svg";
import setaAvancarBrancaIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import nadarIcone from "../../../img/icones/nadarIcone.svg";

import respirarGif from "../../../img/exercicios/desacelera/respirar.gif";
import finalImg from "../../../img/exercicios/desacelera/final.gif";
import poseAntesImg from "../../../img/exercicios/naoEsquenta/poseAntes.jpg";
import poseDepoisImg from "../../../img/exercicios/naoEsquenta/poseDepois.jpg";
import fotoAguaImg from "../../../img/exercicios/naoEsquenta/fotoAgua.png";
import naoEsquentaIntroImg from "../../../img/exercicios/naoEsquenta/naoEsquenta.png";

import "./CardNaoEsquenta.css";

const CURVA_CALMA = [0.16, 1, 0.3, 1];
const CURVA_NEVOA = [0.4, 0, 0.2, 1];

const ETAPAS_NAO_ESQUENTA = [
  {
    id: 1,
    numeroEtapa: 0,
    badge: "Início",
    titulo: "Irritado? A raiva tá pegando?",
    subtitulo: "Experimente os exercícios e se acalme sempre que precisar.",
    tipo: "intro",
    dicaIcone: dicaIcone,
    dicaTitulo: "No seu ritmo",
    dicaTexto:
      "Siga passo a passo. Quando sentir que já se acalmou, você pode encerrar a qualquer momento.",
    textoBotaoPrincipal: "Começar",
  },
  {
    id: 2,
    numeroEtapa: 1,
    badge: "Etapa 1 de 8",
    titulo: "A calma começa pela respiração.",
    subtitulo: "Tente respirar no ritmo dessa animação:",
    tipo: "respiracao",
    dicaIcone: respiracaoIcone,
    dicaTitulo: "Como fazer",
    dicaTexto:
      "Inspire e expire em sincronia com a animação, por no mínimo 60 segundos.",
    mostrarEstouCalmo: true,
    textoBotaoSecundario: "Estou mais calmo",
    textoBotaoPrincipal: "Próximo exercício",
  },
  {
    id: 3,
    numeroEtapa: 2,
    badge: "Etapa 2 de 8",
    titulo: "Sua postura faz toda a diferença.",
    subtitulo: "Experimente mudar seu corpo de posição.",
    tipo: "postura",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "(como a irritação deixa você todo contraído, relaxar um pouco e mudar sua postura ajuda a melhorar)",
    textoBotaoPrincipal: "Próximo exercício",
  },
  {
    id: 4,
    numeroEtapa: 3,
    badge: "Etapa 3 de 8",
    titulo: "Seu ambiente também afeta seu humor.",
    subtitulo: "Se o lugar onde você está dificulta sua calma, mude de lugar.",
    tipo: "checklist",
    rotuloLista: "Complete a lista:",
    opcoes: [
      {
        id: "janela",
        texto: "Minha janela está aberta (deixei o ar fresco entrar!)",
      },
      {
        id: "lugar",
        texto:
          "Saí do lugar onde eu estava (se você está usando o site do computador, ignore)",
      },
      { id: "luzes", texto: "Liguei todas as luzes de onde estou." },
    ],
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 5,
    numeroEtapa: 4,
    badge: "Etapa 4 de 8",
    titulo: "Você sabia?",
    subtitulo: "Entender o gatilho ajuda a reduzir o peso da irritação.",
    tipo: "pontos",
    topicos: [
      "A maior parte da raiva que a gente sente por algo que outra pessoa fez surge por causa de mal-entendidos.",
      "Só muito raramente é por sacanagem mesmo.",
    ],
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 6,
    numeroEtapa: 5,
    badge: "Etapa 5 de 8",
    titulo: "E não esqueça:",
    subtitulo: "Acolha o que você está sentindo sem se culpar.",
    tipo: "pontos",
    topicos: [
      "Todo mundo sente raiva ou irritação de vez em quando (isso é natural e humano).",
      "Você não é anormal ou defeituoso. Você só talvez não tenha aprendido ainda a lidar com essa sensação do melhor jeito.",
    ],
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 7,
    numeroEtapa: 6,
    badge: "Etapa 6 de 8",
    titulo: "Ah, outra coisa:",
    subtitulo: "O pico da emoção passa mais rápido do que parece.",
    tipo: "pontos",
    topicos: [
      "A maioria dos efeitos da raiva passa naturalmente em 10 minutos, se você se afastar da situação irritante.",
      "Mantenha posturas confortáveis, dê o benefício da dúvida para a outra pessoa e use os exercícios para se acalmar.",
    ],
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 8,
    numeroEtapa: 7,
    badge: "Etapa 7 de 8",
    titulo: "Imagine que você é um detetive da sua realidade",
    subtitulo:
      "Crie três hipóteses diferentes para explicar a situação que deixou você irritado.",
    tipo: "inputs",
    instrucaoInputs:
      "Investigue hipóteses que expliquem a situação – quanto mais possibilidades você criar, mais chances você tem de compreender o que aconteceu.",
    mostrarEstouCalmo: true,
    textoBotaoSecundario: "Estou calmo agora",
    textoBotaoPrincipal: "Próximo passo",
  },
  {
    id: 9,
    numeroEtapa: 8,
    badge: "Etapa 8 de 8",
    titulo: "Jogue um pouco de água no rosto.",
    subtitulo: "Um estímulo físico rápido ajuda o corpo a desacelerar.",
    tipo: "agua",
    dicaIcone: dicaIcone,
    dicaTitulo: "Dica",
    dicaTexto:
      "Se puder, lave o rosto com água fresca e respire fundo algumas vezes.",
    mostrarEstouCalmo: true,
    textoBotaoSecundario: "Estou calmo agora",
    textoBotaoPrincipal: "Finalizar",
  },
  {
    id: 10,
    numeroEtapa: 8,
    badge: "Concluído",
    titulo: "Que bom que você está mais tranquilo, aproveite seu dia!",
    subtitulo: "",
    tipo: "final",
    dicaIcone: nadarIcone,
    dicaTitulo: "",
    dicaTexto: "Continue a nadar",
    ehFinal: true,
    textoBotaoSecundario: "Refazer",
    textoBotaoPrincipal: "Voltar",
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

function CardNaoEsquenta({ onFinalizar }) {
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const [direcao, setDirecao] = useState(1);
  const [transicaoId, setTransicaoId] = useState(0);
  const [marcadosPorEtapa, setMarcadosPorEtapa] = useState({});
  const [hipoteses, setHipoteses] = useState(["", "", ""]);

  const etapaAtual = ETAPAS_NAO_ESQUENTA[indiceEtapa];
  const marcadosAtuais = marcadosPorEtapa[etapaAtual.id] || [];
  const totalOpcoes = etapaAtual.opcoes?.length || 0;
  const etapaCompleta =
    etapaAtual.tipo !== "checklist" || marcadosAtuais.length >= totalOpcoes;

  const irParaEtapa = (novoIndice) => {
    if (novoIndice === indiceEtapa) return;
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
    if (etapaAtual.ehFinal) {
      onFinalizar?.();
      return;
    }
    irParaEtapa(Math.min(indiceEtapa + 1, ETAPAS_NAO_ESQUENTA.length - 1));
  };

  const handleAnterior = () => {
    if (indiceEtapa <= 0) return;
    irParaEtapa(indiceEtapa - 1);
  };

  const handleEstouCalmo = () => {
    irParaEtapa(ETAPAS_NAO_ESQUENTA.length - 1);
  };

  const handleRefazer = () => {
    setMarcadosPorEtapa({});
    setHipoteses(["", "", ""]);
    irParaEtapa(0);
  };

  useEffect(() => {
    const aoPressionarTecla = (e) => {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight" && !etapaAtual.ehFinal && etapaCompleta) {
        e.preventDefault();
        irParaEtapa(Math.min(indiceEtapa + 1, ETAPAS_NAO_ESQUENTA.length - 1));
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

  const textoContadorLista = etapaCompleta
    ? "Tudo pronto para avançar"
    : `${marcadosAtuais.length} de ${totalOpcoes} marcados`;

  const mostrarBotaoEsquerdo =
    Boolean(etapaAtual.mostrarEstouCalmo) || Boolean(etapaAtual.ehFinal);

  const temCaixaDica = Boolean(etapaAtual.dicaTexto);

  return (
    <motion.div
      className="cardNaoEsquenta liquid"
      initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: CURVA_CALMA }}
    >
      {transicaoId > 0 && (
        <motion.div
          key={`aura-esquenta-${transicaoId}`}
          className="auraTransicaoNaoEsquenta"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.62, 0], scale: [0.9, 1.06, 1.02] }}
          transition={{ duration: 1.55, ease: CURVA_NEVOA }}
          aria-hidden="true"
        />
      )}

      <div className="topoProgressoNaoEsquenta">
        <div className="grupoEsquerdaTopoNaoEsquenta">
          <span className="badgeEtapaNaoEsquenta containerVerde">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.badge}
                className="textoAnimadoInlineNaoEsquenta"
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
                key="btn-anterior-esquenta"
                type="button"
                className="botaoEtapaAnteriorNaoEsquenta liquid"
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
          className="trilhaEtapasNaoEsquenta"
          aria-label={`Etapa ${etapaAtual.numeroEtapa} de 8`}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((etapaNum) => {
            const concluida =
              etapaAtual.ehFinal || etapaAtual.numeroEtapa > etapaNum;
            const ativa =
              !etapaAtual.ehFinal && etapaAtual.numeroEtapa === etapaNum;

            return (
              <motion.span
                key={etapaNum}
                layout
                className={`segmentoEtapaNaoEsquenta ${
                  ativa ? "segmentoEtapaNaoEsquenta--ativa" : ""
                }`}
                transition={{ duration: 0.8, ease: CURVA_CALMA }}
              >
                <motion.span
                  className={`preenchimentoSegmentoNaoEsquenta ${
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

      <div className="cabecalhoEtapaNaoEsquenta">
        <AnimatePresence custom={direcao} initial={false}>
          <motion.div
            key={`cabecalho-esquenta-${etapaAtual.id}`}
            custom={direcao}
            variants={variacoesBlocoCabecalho}
            initial="enter"
            animate="center"
            exit="exit"
            className="textosCabecalhoNaoEsquenta"
          >
            <motion.h1
              className="tituloEtapaNaoEsquenta"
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
                className="subtituloEtapaNaoEsquenta"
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

      <div className="areaCentralNaoEsquenta">
        <AnimatePresence custom={direcao} initial={false}>
          {etapaAtual.tipo === "intro" ||
          etapaAtual.tipo === "respiracao" ||
          etapaAtual.tipo === "agua" ||
          etapaAtual.tipo === "final" ? (
            <motion.div
              key={`visual-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVisualNaoEsquenta"
            >
              {transicaoId > 0 && (
                <motion.div
                  key={`halo-esquenta-${transicaoId}`}
                  className="haloVisualNaoEsquenta"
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
                className="fundoCaixaVisualNaoEsquenta liquid"
                aria-hidden="true"
              >
                {transicaoId > 0 && (
                  <motion.div
                    key={`veo-esquenta-${transicaoId}`}
                    className="veoLuzVisualNaoEsquenta"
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

              <div className="wrapperMidiaNaoEsquenta">
                {etapaAtual.tipo === "intro" && (
                  <img
                    src={naoEsquentaIntroImg}
                    alt="Não esquenta"
                    className="midiaEtapaNaoEsquenta midiaEtapaNaoEsquenta--intro"
                  />
                )}

                {etapaAtual.tipo === "respiracao" && (
                  <img
                    src={respirarGif}
                    alt="Animação de respiração guiada"
                    className="midiaEtapaNaoEsquenta midiaEtapaNaoEsquenta--gif"
                  />
                )}

                {etapaAtual.tipo === "agua" && (
                  <img
                    src={fotoAguaImg}
                    alt="Jogando água no rosto"
                    className="midiaEtapaNaoEsquenta midiaEtapaNaoEsquenta--agua"
                  />
                )}

                {etapaAtual.tipo === "final" && (
                  <img
                    src={finalImg}
                    alt="Aproveite seu dia"
                    className="midiaEtapaNaoEsquenta midiaEtapaNaoEsquenta--final"
                  />
                )}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "postura" ? (
            <motion.div
              key="postura"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="gradePosturaNaoEsquenta"
            >
              <div className="cartaoPosturaNaoEsquenta liquid">
                <span className="rotuloPosturaNaoEsquenta">Antes:</span>
                <div className="molduraFotoPostura">
                  <img
                    src={poseAntesImg}
                    alt="Postura contraída"
                    className="imagemPosturaIndividual"
                  />
                </div>
              </div>

              <div className="cartaoPosturaNaoEsquenta liquid">
                <span className="rotuloPosturaNaoEsquenta">Depois:</span>
                <div className="molduraFotoPostura">
                  <img
                    src={poseDepoisImg}
                    alt="Postura relaxada"
                    className="imagemPosturaIndividual"
                  />
                </div>
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "checklist" ? (
            <motion.div
              key={`checklist-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelChecklistNaoEsquenta liquid"
            >
              <div className="topoListaNaoEsquenta">
                <span className="rotuloListaNaoEsquenta">
                  {etapaAtual.rotuloLista}
                </span>

                <div className="wrapperContadorListaNaoEsquenta">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={`${etapaAtual.id}-${textoContadorLista}`}
                      className="contadorListaNaoEsquenta"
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

              <div className="listaOpcoesNaoEsquenta">
                {etapaAtual.opcoes.map((opcao, idx) => {
                  const marcado = marcadosAtuais.includes(opcao.id);

                  return (
                    <motion.button
                      key={opcao.id}
                      type="button"
                      className={`itemChecklistNaoEsquenta liquid ${
                        marcado ? "itemChecklistNaoEsquenta--marcado" : ""
                      }`}
                      onClick={() => alternarOpcao(opcao.id)}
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
                        className="caixaCheckNaoEsquenta liquid"
                        aria-hidden="true"
                      >
                        <span className="mascaraFundoCheckNaoEsquenta">
                          <motion.span
                            className="fundoMarcadoCheckNaoEsquenta containerVerde"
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
                              className="iconeCheckOpcaoNaoEsquenta"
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

                      <span className="textoOpcaoNaoEsquenta">
                        {opcao.texto}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : etapaAtual.tipo === "pontos" ? (
            <motion.div
              key={`pontos-${etapaAtual.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelPontosNaoEsquenta liquid"
            >
              <div className="cabecalhoPontosNaoEsquenta">
                <Icone imagem={fogoIcone} largura="3.4rem" altura="3.4rem" />
                <span className="rotuloPontosNaoEsquenta">
                  Para lembrar agora
                </span>
              </div>

              <div className="listaTopicosNaoEsquenta">
                {etapaAtual.topicos.map((topico, idx) => (
                  <motion.div
                    key={idx}
                    className="itemTopicoNaoEsquenta liquid"
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.62,
                      delay: 0.18 + idx * 0.1,
                      ease: CURVA_CALMA,
                    }}
                  >
                    <span
                      className="bulletTopicoNaoEsquenta containerVerde"
                      aria-hidden="true"
                    />
                    <p className="textoTopicoNaoEsquenta">{topico}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="inputs"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelInputsNaoEsquenta liquid"
            >
              <div className="topoInputsNaoEsquenta">
                <Icone
                  imagem={dicaIcone}
                  largura="2.5rem"
                  altura="2.5rem"
                  className="iconeTopoInputsNaoEsquenta"
                />
                <p className="textoInstrucaoInputsNaoEsquenta">
                  {etapaAtual.instrucaoInputs}
                </p>
              </div>

              <div className="listaInputsNaoEsquenta">
                {hipoteses.map((hipotese, idx) => (
                  <motion.input
                    key={idx}
                    type="text"
                    className="inputHipoteseNaoEsquenta liquid"
                    placeholder={`Hipótese ${idx + 1}...`}
                    value={hipotese}
                    onChange={(e) => {
                      const novas = [...hipoteses];
                      novas[idx] = e.target.value;
                      setHipoteses(novas);
                    }}
                    initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.58,
                      delay: 0.16 + idx * 0.08,
                      ease: CURVA_CALMA,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {temCaixaDica && (
          <motion.div
            key="wrapper-dica-esquenta"
            className="wrapperDicaAnimadaNaoEsquenta"
            initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.72, ease: CURVA_CALMA }}
          >
            <div className="espacadorDicaNaoEsquenta">
              <div className="caixaDicaNaoEsquenta liquid">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`dica-${etapaAtual.id}`}
                    variants={variacoesDica}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="conteudoDicaNaoEsquenta"
                  >
                    <Icone
                      imagem={etapaAtual.dicaIcone}
                      largura="2.9rem"
                      altura="2.9rem"
                      className="iconeDicaNaoEsquenta"
                    />
                    <div className="textosDicaNaoEsquenta">
                      {etapaAtual.dicaTitulo && (
                        <span className="tituloDicaNaoEsquenta">
                          {etapaAtual.dicaTitulo}
                        </span>
                      )}
                      <p className="descricaoDicaNaoEsquenta">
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

      <div className="rodapeEtapaNaoEsquenta">
        <AnimatePresence initial={false}>
          {mostrarBotaoEsquerdo && (
            <motion.div
              key="wrapper-secundario-esquenta"
              className="wrapperBotaoSecundarioNaoEsquenta"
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
                className="botaoSecundarioNaoEsquenta liquid"
                onClick={etapaAtual.ehFinal ? handleRefazer : handleEstouCalmo}
              >
                <span className="palcoTextoBotaoNaoEsquenta">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={etapaAtual.textoBotaoSecundario}
                      className="conteudoInternoBotaoNaoEsquenta"
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                      transition={{ duration: 0.5, ease: CURVA_CALMA }}
                    >
                      {!etapaAtual.ehFinal && (
                        <img
                          src={calmoIcone}
                          alt=""
                          className="iconeBotaoCalmoNaoEsquenta"
                          aria-hidden="true"
                        />
                      )}
                      <span>{etapaAtual.textoBotaoSecundario}</span>
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className={`botaoProximoNaoEsquenta containerVerde ${
            !etapaCompleta ? "botaoProximoNaoEsquenta--bloqueado" : ""
          }`}
          onClick={handleProximo}
          disabled={!etapaCompleta}
        >
          <span className="palcoTextoBotaoNaoEsquenta">
            <AnimatePresence initial={false}>
              <motion.span
                key={etapaAtual.textoBotaoPrincipal}
                className="conteudoInternoBotaoNaoEsquenta"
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
                    className="setaProximoNaoEsquenta"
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

export default CardNaoEsquenta;
