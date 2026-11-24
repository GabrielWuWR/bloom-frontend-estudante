import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone";

import setaAvancarBrancaIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import dicaIcone from "../../../img/icones/ideiaIcone.svg";
import nadarIcone from "../../../img/icones/nadarIcone.svg";

import finalImg from "../../../img/exercicios/desacelera/final.gif";
import lotusImg from "../../../img/exercicios/aquiEAgora/lotus.png";
import compaixaoImg from "../../../img/exercicios/aquiEAgora/compaixaoIMG.jpg";
import concentreseImg from "../../../img/exercicios/aquiEAgora/concentreIMG.jpg";
import folhasRiachoImg from "../../../img/exercicios/aquiEAgora/folhasRiachoIMG.jpg";
import bodyScanImg from "../../../img/exercicios/aquiEAgora/bodyScanIMG.jpg";

import "./CardAquiEAgora.css";

const CURVA_CALMA = [0.16, 1, 0.3, 1];
const CURVA_NEVOA = [0.4, 0, 0.2, 1];

const BLOCOS_EXPLICACAO_MINDFULNESS = [
  {
    id: "definicao",
    titulo: "O que é Mindfulness?",
    texto:
      "É a prática de direcionar sua atenção de forma intencional para o momento presente, observando pensamentos, sensações e emoções com curiosidade e sem autocrítica.",
  },
  {
    id: "desmistificacao",
    titulo: "O que não é Mindfulness?",
    texto:
      "Não é uma solução instantânea nem a obrigação de esvaziar a mente ou se sentir bem o tempo todo. A proposta é ganhar clareza sobre o que acontece agora para fazer escolhas mais conscientes.",
  },
  {
    id: "cuidado",
    titulo: "Antes de começar",
    texto:
      "Em algumas pessoas, focar intensamente nas sensações internas pode despertar ansiedade ou desconforto. Se isso ocorrer, interrompa a prática e converse com um profissional de saúde.",
  },
];

const PRATICAS_AQUI_E_AGORA = [
  {
    id: "compaixao",
    nome: "Compaixão",
    tituloTela: "Comece sua prática de amor-próprio",
    subtituloTela: "(fones são recomendados)",
    capa: compaixaoImg,
    videoUrl: "https://www.youtube.com/embed/ZPaZVW6NUe4",
    dicaTexto:
      "Adote uma postura confortável e acolha cada sensação com gentileza.",
  },
  {
    id: "concentrese",
    nome: "Concentre-se",
    tituloTela: "Respire e conte, nada mais",
    subtituloTela: "(fones são recomendados)",
    capa: concentreseImg,
    videoUrl: "https://www.youtube.com/embed/ZdXsbbwWlDQ",
    dicaTexto:
      "Se a mente se distrair, apenas perceba e traga o foco de volta para a respiração.",
  },
  {
    id: "folhas",
    nome: "Folhas no riacho",
    tituloTela: "Deixe os pensamentos passarem...",
    subtituloTela: "(fones são recomendados)",
    capa: folhasRiachoImg,
    videoUrl: "https://www.youtube.com/embed/xOfVBLuTp7o",
    dicaTexto:
      "Observe cada pensamento surgir e seguir embora, sem tentar segurá-lo.",
  },
  {
    id: "bodyScan",
    nome: "Body Scan",
    tituloTela: "Body Scan: focando no corpo",
    subtituloTela: "(fones são recomendados)",
    capa: bodyScanImg,
    videoUrl: "https://www.youtube.com/embed/DtkkDOQpskg",
    dicaTexto:
      "Percorra o corpo dos pés à cabeça notando pontos de tensão e relaxamento.",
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

function CardAquiEAgora({ onFinalizar }) {
  const [telaAtual, setTelaAtual] = useState("intro");
  const [praticaId, setPraticaId] = useState(PRATICAS_AQUI_E_AGORA[0].id);
  const [direcao, setDirecao] = useState(1);
  const [transicaoId, setTransicaoId] = useState(0);

  const praticaSelecionada =
    PRATICAS_AQUI_E_AGORA.find((p) => p.id === praticaId) ||
    PRATICAS_AQUI_E_AGORA[0];

  const irParaTela = (novaTela, novaDirecao = 1) => {
    if (novaTela === telaAtual) return;
    setDirecao(novaDirecao);
    setTelaAtual(novaTela);
    setTransicaoId((prev) => prev + 1);
  };

  const abrirPratica = (id) => {
    setPraticaId(id);
    irParaTela("pratica", 1);
  };

  const handleAnterior = () => {
    if (telaAtual === "info" || telaAtual === "escolha") {
      irParaTela("intro", -1);
    } else if (telaAtual === "pratica") {
      irParaTela("escolha", -1);
    }
  };

  const handleRefazer = () => {
    irParaTela("intro", -1);
  };

  const configTela = {
    intro: {
      badge: "Início",
      etapaBarra: 1,
      titulo: "Atenção sem julgamentos no momento presente",
      subtitulo: "Siga os passos e desacelere para estar aqui agora.",
      dicaIcone: dicaIcone,
      dicaTitulo: "Dica",
      dicaTexto:
        "Escolha um local tranquilo e, se puder, use fones de ouvido durante a prática.",
      mostrarAnterior: false,
      botaoSecundario: {
        texto: "O que é Mindfulness?",
        acao: () => irParaTela("info", 1),
      },
      botaoPrincipal: {
        texto: "Começar",
        mostrarSeta: true,
        acao: () => irParaTela("escolha", 1),
      },
    },
    info: {
      badge: "Sobre a prática",
      etapaBarra: 1,
      titulo: "Entendendo o Mindfulness",
      subtitulo: "Um resumo rápido antes de iniciar sua sessão.",
      dicaTexto: "",
      mostrarAnterior: true,
      botaoSecundario: null,
      botaoPrincipal: {
        texto: "Entendi",
        mostrarSeta: false,
        acao: () => irParaTela("intro", -1),
      },
    },
    escolha: {
      badge: "Etapa 2 de 3",
      etapaBarra: 2,
      titulo: "Como deseja praticar hoje?",
      subtitulo: "Escolha uma das 4 meditações guiadas abaixo.",
      dicaTexto: "",
      mostrarAnterior: true,
      botaoSecundario: null,
      botaoPrincipal: {
        texto: "Já meditei o bastante",
        mostrarSeta: true,
        acao: () => irParaTela("final", 1),
      },
    },
    pratica: {
      badge: "Etapa 3 de 3",
      etapaBarra: 3,
      titulo: praticaSelecionada.tituloTela,
      subtitulo: praticaSelecionada.subtituloTela,
      dicaIcone: dicaIcone,
      dicaTitulo: praticaSelecionada.nome,
      dicaTexto: praticaSelecionada.dicaTexto,
      mostrarAnterior: true,
      botaoSecundario: {
        texto: "Quero meditar mais",
        acao: () => irParaTela("escolha", -1),
      },
      botaoPrincipal: {
        texto: "Já meditei o bastante",
        mostrarSeta: true,
        acao: () => irParaTela("final", 1),
      },
    },
    final: {
      badge: "Concluído",
      etapaBarra: 3,
      titulo: "Que bom que você dedicou esse tempo a você!",
      subtitulo: "",
      dicaIcone: nadarIcone,
      dicaTitulo: "",
      dicaTexto: "Continue a nadar",
      mostrarAnterior: false,
      ehFinal: true,
      botaoSecundario: {
        texto: "Refazer",
        acao: handleRefazer,
      },
      botaoPrincipal: {
        texto: "Voltar",
        mostrarSeta: false,
        acao: () => onFinalizar?.(),
      },
    },
  };

  const atual = configTela[telaAtual];
  const temCaixaDica = Boolean(atual.dicaTexto);

  return (
    <motion.div
      className="cardAquiEAgora liquid"
      initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: CURVA_CALMA }}
    >
      {transicaoId > 0 && (
        <motion.div
          key={`aura-aqui-${transicaoId}`}
          className="auraTransicaoAquiEAgora"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.62, 0], scale: [0.9, 1.06, 1.02] }}
          transition={{ duration: 1.55, ease: CURVA_NEVOA }}
          aria-hidden="true"
        />
      )}

      <div className="topoProgressoAquiEAgora">
        <div className="grupoEsquerdaTopoAquiEAgora">
          <span className="badgeEtapaAquiEAgora containerVerde">
            <AnimatePresence initial={false}>
              <motion.span
                key={atual.badge}
                className="textoAnimadoInlineAquiEAgora"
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
                {atual.badge}
              </motion.span>
            </AnimatePresence>
          </span>

          <AnimatePresence initial={false}>
            {atual.mostrarAnterior && (
              <motion.button
                key="btn-anterior-aqui"
                type="button"
                className="botaoEtapaAnteriorAquiEAgora liquid"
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
          className="trilhaEtapasAquiEAgora"
          aria-label={`Etapa ${atual.etapaBarra} de 3`}
        >
          {[1, 2, 3].map((etapaNum) => {
            const concluida = atual.ehFinal || atual.etapaBarra > etapaNum;
            const ativa = !atual.ehFinal && atual.etapaBarra === etapaNum;

            return (
              <motion.span
                key={etapaNum}
                layout
                className={`segmentoEtapaAquiEAgora ${
                  ativa ? "segmentoEtapaAquiEAgora--ativa" : ""
                }`}
                transition={{ duration: 0.8, ease: CURVA_CALMA }}
              >
                <motion.span
                  className={`preenchimentoSegmentoAquiEAgora ${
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

      <div className="cabecalhoEtapaAquiEAgora">
        <AnimatePresence custom={direcao} initial={false}>
          <motion.div
            key={`cabecalho-aqui-${telaAtual}-${praticaId}`}
            custom={direcao}
            variants={variacoesBlocoCabecalho}
            initial="enter"
            animate="center"
            exit="exit"
            className="textosCabecalhoAquiEAgora"
          >
            <motion.h1
              className="tituloEtapaAquiEAgora"
              initial={{
                opacity: 0,
                x: direcao >= 0 ? 10 : -10,
                y: 6,
                filter: "blur(9px)",
              }}
              animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.82, delay: 0.1, ease: CURVA_CALMA }}
            >
              {atual.titulo}
            </motion.h1>

            {atual.subtitulo && (
              <motion.p
                className="subtituloEtapaAquiEAgora"
                initial={{
                  opacity: 0,
                  x: direcao >= 0 ? 8 : -8,
                  y: 6,
                  filter: "blur(8px)",
                }}
                animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.88, delay: 0.22, ease: CURVA_CALMA }}
              >
                {atual.subtitulo}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="areaCentralAquiEAgora">
        <AnimatePresence custom={direcao} initial={false}>
          {telaAtual === "intro" || telaAtual === "final" ? (
            <motion.div
              key={`visual-aqui-${telaAtual}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVisualAquiEAgora"
            >
              {transicaoId > 0 && (
                <motion.div
                  key={`halo-aqui-${transicaoId}`}
                  className="haloVisualAquiEAgora"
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
                className="fundoCaixaVisualAquiEAgora liquid"
                aria-hidden="true"
              >
                {transicaoId > 0 && (
                  <motion.div
                    key={`veo-aqui-${transicaoId}`}
                    className="veoLuzVisualAquiEAgora"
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

              <div className="wrapperMidiaAquiEAgora">
                {telaAtual === "intro" ? (
                  <img
                    src={lotusImg}
                    alt="Mindfulness"
                    className="midiaEtapaAquiEAgora midiaEtapaAquiEAgora--lotus"
                  />
                ) : (
                  <img
                    src={finalImg}
                    alt="Aproveite seu dia"
                    className="midiaEtapaAquiEAgora midiaEtapaAquiEAgora--final"
                  />
                )}
              </div>
            </motion.div>
          ) : telaAtual === "info" ? (
            <motion.div
              key="info-mindfulness"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="painelInfoAquiEAgora liquid"
            >
              {BLOCOS_EXPLICACAO_MINDFULNESS.map((bloco, idx) => (
                <motion.div
                  key={bloco.id}
                  className="blocoInfoAquiEAgora liquid"
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.6,
                    delay: 0.14 + idx * 0.08,
                    ease: CURVA_CALMA,
                  }}
                >
                  <h2 className="tituloBlocoInfoAquiEAgora">{bloco.titulo}</h2>
                  <p className="textoBlocoInfoAquiEAgora">{bloco.texto}</p>
                </motion.div>
              ))}
            </motion.div>
          ) : telaAtual === "escolha" ? (
            <motion.div
              key="escolha-praticas"
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="gradePraticasAquiEAgora"
            >
              {PRATICAS_AQUI_E_AGORA.map((pratica, idx) => (
                <motion.button
                  key={pratica.id}
                  type="button"
                  className="cardPraticaAquiEAgora liquid"
                  onClick={() => abrirPratica(pratica.id)}
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.62,
                    delay: 0.12 + idx * 0.07,
                    ease: CURVA_CALMA,
                  }}
                >
                  <img
                    src={pratica.capa}
                    alt={pratica.nome}
                    className="imagemCardPraticaAquiEAgora"
                  />
                  <div className="overlayCardPraticaAquiEAgora" />
                  <span className="tituloCardPraticaAquiEAgora">
                    {pratica.nome}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`pratica-${praticaSelecionada.id}`}
              custom={direcao}
              variants={variacoesConteudoCentral}
              initial="enter"
              animate="center"
              exit="exit"
              className="palcoVideoAquiEAgora liquid"
            >
              <div className="molduraVideoAquiEAgora">
                {praticaSelecionada.videoUrl ? (
                  <iframe
                    src={praticaSelecionada.videoUrl}
                    title={praticaSelecionada.nome}
                    className="iframeVideoAquiEAgora"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <div className="placeholderVideoAquiEAgora">
                    <img
                      src={praticaSelecionada.capa}
                      alt={praticaSelecionada.nome}
                      className="capaPlaceholderVideoAquiEAgora"
                    />
                    <div className="avisoPlaceholderVideoAquiEAgora liquid">
                      <span>
                        Adicione o vídeo ou link de "{praticaSelecionada.nome}"
                        em PRATICAS_AQUI_E_AGORA
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {temCaixaDica && (
          <motion.div
            key="wrapper-dica-aqui"
            className="wrapperDicaAnimadaAquiEAgora"
            initial={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={{ opacity: 0, height: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.72, ease: CURVA_CALMA }}
          >
            <div className="espacadorDicaAquiEAgora">
              <div className="caixaDicaAquiEAgora liquid">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`dica-aqui-${telaAtual}-${praticaId}`}
                    variants={variacoesDica}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="conteudoDicaAquiEAgora"
                  >
                    <Icone
                      imagem={atual.dicaIcone}
                      largura="2.9rem"
                      altura="2.9rem"
                      className="iconeDicaAquiEAgora"
                    />
                    <div className="textosDicaAquiEAgora">
                      {atual.dicaTitulo && (
                        <span className="tituloDicaAquiEAgora">
                          {atual.dicaTitulo}
                        </span>
                      )}
                      <p className="descricaoDicaAquiEAgora">
                        {atual.dicaTexto}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rodapeEtapaAquiEAgora">
        <AnimatePresence initial={false}>
          {atual.botaoSecundario && (
            <motion.div
              key="wrapper-secundario-aqui"
              className="wrapperBotaoSecundarioAquiEAgora"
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
                className="botaoSecundarioAquiEAgora liquid"
                onClick={atual.botaoSecundario.acao}
              >
                <span className="palcoTextoBotaoAquiEAgora">
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={atual.botaoSecundario.texto}
                      className="conteudoInternoBotaoAquiEAgora"
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                      transition={{ duration: 0.5, ease: CURVA_CALMA }}
                    >
                      <span>{atual.botaoSecundario.texto}</span>
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className="botaoProximoAquiEAgora containerVerde"
          onClick={atual.botaoPrincipal.acao}
        >
          <span className="palcoTextoBotaoAquiEAgora">
            <AnimatePresence initial={false}>
              <motion.span
                key={atual.botaoPrincipal.texto}
                className="conteudoInternoBotaoAquiEAgora"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: CURVA_CALMA }}
              >
                <span>{atual.botaoPrincipal.texto}</span>
                {atual.botaoPrincipal.mostrarSeta && (
                  <img
                    src={setaAvancarBrancaIcone}
                    alt=""
                    className="setaProximoAquiEAgora"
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

export default CardAquiEAgora;