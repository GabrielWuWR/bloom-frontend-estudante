import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./CardTimerPomodoro.css";
import {
  obterEstadoAtualPomodoro,
  atualizarEstadoAtualPomodoro,
} from "../../../../js/Rotas_ORGANIZAR/Rotas_POMODORO.js";
import Icone from "../../../Gerais/Icone/Icone";
import iconePomodoro from "../../../../img/icones/tomateIcone.svg";
import iconeConfiguracao from "../../../../img/icones/configuracoesIcone.svg";
import iconePlay from "../../../../img/icones/playIcone.svg";

const formatarSegundos = (segundosTotais) => {
  const min = Math.floor(segundosTotais / 60);
  const seg = segundosTotais % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
};

function CardTimerPomodoro({
  cicloInicial = 1,
  totalCiclos = 4,
  configuracaoExterna,
  estadoInicial,
  rodandoExterno,
  onIniciar,
  onPausar,
  onEditar,
  onCicloConcluido,
}) {
  const configuracaoAtual = configuracaoExterna || {
    estudo: 25,
    pausaRapida: 5,
    pausaLonga: 15,
  };

  const MODOS = useMemo(
    () => [
      {
        id: "pomodoro",
        label: "Pomodoro",
        duracaoTotal: configuracaoAtual.estudo * 60,
        subtitulo: "Hora de focar",
        classeForte: "containerVerde",
        classeClara: "containerVerdeClaro",
        corTexto: "#14331e",
        corHalo: "rgba(82, 183, 136, 0.22)",
        corCipo: "rgba(184, 242, 114, 0.65)",
        corBarra1: "#c5f786",
        corBarra2: "#52b788",
        corBarra3: "#235c3f",
        corFolha1: "#b8f272",
        corFolha2: "#56ab2f",
        corFolha3: "#1e6b34",
        corFlorExterna: "rgba(215, 255, 190, 0.75)",
        corMiolo: "#ffdf70",
      },
      {
        id: "pausaRapida",
        label: "Pausa rápida",
        duracaoTotal: configuracaoAtual.pausaRapida * 60,
        subtitulo: "Hora de respirar",
        classeForte: "containerAmarelo",
        classeClara: "containerAmareloClaro",
        corTexto: "#453204",
        corHalo: "rgba(218, 172, 62, 0.22)",
        corCipo: "rgba(255, 232, 158, 0.65)",
        corBarra1: "#fff0b8",
        corBarra2: "#d4a73f",
        corBarra3: "#7d5810",
        corFolha1: "#ffe89e",
        corFolha2: "#d4a73f",
        corFolha3: "#8c6514",
        corFlorExterna: "rgba(255, 240, 195, 0.8)",
        corMiolo: "#ffae36",
      },
      {
        id: "pausaLonga",
        label: "Pausa longa",
        duracaoTotal: configuracaoAtual.pausaLonga * 60,
        subtitulo: "Descanso longo",
        classeForte: "containerVermelho",
        classeClara: "containerVermelhoClaro",
        corTexto: "#420e0e",
        corHalo: "rgba(214, 90, 90, 0.22)",
        corCipo: "rgba(255, 185, 185, 0.65)",
        corBarra1: "#ffc7c7",
        corBarra2: "#d65a5a",
        corBarra3: "#781f1f",
        corFolha1: "#ffb3b3",
        corFolha2: "#d65a5a",
        corFolha3: "#822424",
        corFlorExterna: "rgba(255, 215, 215, 0.8)",
        corMiolo: "#ffd166",
      },
    ],
    [configuracaoAtual],
  );

  const [modoId, setModoId] = useState(estadoInicial?.modo || "pomodoro");
  const [cicloAtual, setCicloAtual] = useState(cicloInicial);
  const [rodandoInterno, setRodandoInterno] = useState(false);

  const [direcaoTexto, setDirecaoTexto] = useState(1);
  const [cicloAnterior, setCicloAnterior] = useState(cicloInicial);
  const [totalAnterior, setTotalAnterior] = useState(totalCiclos);

  useEffect(() => {
    const cicloSeguro = Math.max(1, Math.min(totalCiclos, cicloInicial || 1));
    if (cicloSeguro !== cicloAnterior || totalCiclos !== totalAnterior) {
      if (totalCiclos > totalAnterior || cicloSeguro > cicloAnterior) {
        setDirecaoTexto(1);
      } else {
        setDirecaoTexto(-1);
      }
      setCicloAtual(cicloSeguro);
      setCicloAnterior(cicloSeguro);
      setTotalAnterior(totalCiclos);
    }
  }, [cicloInicial, totalCiclos, cicloAnterior, totalAnterior]);

  const modoAtual = MODOS.find((m) => m.id === modoId) || MODOS[0];
  const modoIndex = MODOS.findIndex((m) => m.id === modoId);

  const [segundosRestantes, setSegundosRestantes] = useState(
    estadoInicial?.tempoRestante !== undefined
      ? estadoInicial.tempoRestante
      : modoAtual.duracaoTotal,
  );

  const configAnterior = useRef(configuracaoExterna);
  useEffect(() => {
    if (configAnterior.current !== configuracaoExterna) {
      setSegundosRestantes(modoAtual.duracaoTotal);
      configAnterior.current = configuracaoExterna;
    }
  }, [configuracaoExterna, modoAtual.duracaoTotal]);

  const estaRodando =
    rodandoExterno !== undefined ? rodandoExterno : rodandoInterno;
  const isFoco = modoId === "pomodoro";

  const selecionarModoManual = (novoModoId) => {
    if (novoModoId === modoId) return;
    const novoModo = MODOS.find((m) => m.id === novoModoId);
    if (!novoModo) return;
    setModoId(novoModoId);
    setSegundosRestantes(novoModo.duracaoTotal);
    atualizarEstadoAtualPomodoro({
      modoAtual: novoModoId,
      tempoRestante: novoModo.duracaoTotal,
      tempoTotal: novoModo.duracaoTotal,
      rodando: false,
    });
    setRodandoInterno(false);
    if (onPausar) onPausar();
  };

  const alternarPlayPause = () => {
    if (estaRodando) {
      setRodandoInterno(false);
      if (onPausar) onPausar();
    } else {
      setRodandoInterno(true);
      if (onIniciar) onIniciar();
    }
  };

  useEffect(() => {
    let ativo = true;
    const atualizarTela = async () => {
      try {
        const estado = await obterEstadoAtualPomodoro();
        if (!ativo) return;
        setSegundosRestantes(estado.tempoRestante);
        setModoId(estado.modoAtual);
        if (estado.cicloAtual) setCicloAtual(estado.cicloAtual);
      } catch (erro) {
        console.error("Falha ao sincronizar Pomodoro:", erro);
      }
    };
    atualizarTela();
    const intervalo = setInterval(atualizarTela, 500);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, []);

  const fracaoDecorrida =
    (modoAtual.duracaoTotal - segundosRestantes) /
    Math.max(1, modoAtual.duracaoTotal);
  const fracaoRestante =
    segundosRestantes / Math.max(1, modoAtual.duracaoTotal);

  const progressoCircular = isFoco
    ? Math.min(100, Math.max(0, fracaoDecorrida * 100))
    : Math.min(100, Math.max(0, fracaoRestante * 100));

  const centro = 168;
  const raio = 152;
  const circunferencia = 2 * Math.PI * raio;
  const offsetCirculo =
    circunferencia - (progressoCircular / 100) * circunferencia;
  const anguloPontaGraus = (progressoCircular / 100) * 360;

  const marcacoesRelogio = useMemo(
    () =>
      Array.from({ length: 60 }).map((_, i) => ({
        id: i,
        angulo: i * 6,
        principal: i % 5 === 0,
      })),
    [],
  );

  const ciposDoAnel = useMemo(() => {
    const segmentos = 6;
    return Array.from({ length: segmentos }).map((_, i) => {
      const anguloInicio = i * (360 / segmentos) - 90;
      const anguloMeio = anguloInicio + 30;
      const anguloFim = anguloInicio + 58;

      const rad = (g) => (g * Math.PI) / 180;
      const r1 = raio - 4;
      const rCtrl = i % 2 === 0 ? raio + 11 : raio - 11;
      const r2 = raio + 3;

      const x1 = centro + r1 * Math.cos(rad(anguloInicio));
      const y1 = centro + r1 * Math.sin(rad(anguloInicio));
      const cx = centro + rCtrl * Math.cos(rad(anguloMeio));
      const cy = centro + rCtrl * Math.sin(rad(anguloMeio));
      const x2 = centro + r2 * Math.cos(rad(anguloFim));
      const y2 = centro + r2 * Math.sin(rad(anguloFim));

      return {
        id: i,
        d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
        inicioPct: (i / segmentos) * 100,
        fimPct: ((i + 1) / segmentos) * 100,
      };
    });
  }, []);

  const decoracoesDoAnel = useMemo(() => {
    const quantidade = 24;
    return Array.from({ length: quantidade }).map((_, i) => {
      const limiteProgresso = ((i + 0.45) / quantidade) * 100;
      const anguloGraus = (limiteProgresso / 100) * 360 - 90;
      const anguloRad = (anguloGraus * Math.PI) / 180;

      const lado = i % 2 === 0 ? 1 : -1;
      const tipo =
        i % 6 === 2
          ? "flor"
          : i % 4 === 3
            ? "orvalho"
            : i % 5 === 0
              ? "folhaDupla"
              : "folha";

      const distanciaBorda =
        tipo === "flor"
          ? lado * 5
          : tipo === "orvalho"
            ? lado * 11
            : lado * 6.5;
      const raioItem = raio + distanciaBorda;

      return {
        id: i,
        tipo,
        lado,
        limiteProgresso,
        x: centro + raioItem * Math.cos(anguloRad),
        y: centro + raioItem * Math.sin(anguloRad),
        rotacaoBase:
          tipo === "flor" ? i * 45 : anguloGraus + 90 + (lado === 1 ? 32 : -58),
        desvioQuedaX: lado * (18 + (i % 4) * 10),
        escala:
          tipo === "flor"
            ? 1.15
            : tipo === "orvalho"
              ? 1.05
              : tipo === "folhaDupla"
                ? 1.3
                : 1.15 + (i % 3) * 0.15,
      };
    });
  }, []);

  const gapSize = 100 / totalCiclos;
  const porcentagemBarraLinear = isFoco
    ? (cicloAtual - 1) * gapSize + fracaoDecorrida * gapSize
    : cicloAtual * gapSize;

  return (
    <div
      className="cardTimerPomodoro"
      style={{
        "--textoDinamico": modoAtual.corTexto,
        "--haloDinamico": modoAtual.corHalo,
      }}
    >
      <div className="abasModoTimer liquid">
        <motion.div
          className={`fundoAbaDeslizante ${modoAtual.classeForte}`}
          animate={{
            left: `calc(${modoIndex * (100 / 3)}% + 0.38rem)`,
            width: `calc(${100 / 3}% - 0.76rem)`,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        />
        {MODOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`abaTimer ${modoId === item.id ? "ativa" : "inativa"}`}
            onClick={() => selecionarModoManual(item.id)}
          >
            <span className="textoAba">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="containerCirculosTimer">
        <div className="haloAtmosfericoTimer" />

        <div className="anelExternoTimer">
          <svg className="svgProgressoAnel" viewBox="0 0 336 336">
            <defs>
              <filter
                id="glowSuavePomodoro"
                x="-30%"
                y="-30%"
                width="160%"
                height="160%"
              >
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>

              <linearGradient
                id="gradBarraDinamica"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={modoAtual.corBarra1} />
                <stop offset="55%" stopColor={modoAtual.corBarra2} />
                <stop offset="100%" stopColor={modoAtual.corBarra3} />
              </linearGradient>

              <linearGradient
                id="gradFolhaDetalhada"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={modoAtual.corFolha1} />
                <stop offset="50%" stopColor={modoAtual.corFolha2} />
                <stop offset="100%" stopColor={modoAtual.corFolha3} />
              </linearGradient>

              <linearGradient
                id="reflexoVidroFolha"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>

              <radialGradient id="brilhoMioloFlor" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor={modoAtual.corMiolo} />
                <stop offset="100%" stopColor="rgba(255, 223, 112, 0)" />
              </radialGradient>
            </defs>

            <circle
              cx={centro}
              cy={centro}
              r={raio}
              className="circuloFundoAnel"
            />

            {ciposDoAnel.map((cipo) => {
              const progressoNoCipo = Math.max(
                0,
                Math.min(
                  1,
                  (progressoCircular - cipo.inicioPct) /
                    (cipo.fimPct - cipo.inicioPct),
                ),
              );
              return (
                <path
                  key={cipo.id}
                  d={cipo.d}
                  fill="none"
                  stroke={modoAtual.corCipo}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={1 - progressoNoCipo}
                  className="trilhaCipoSecundario"
                />
              );
            })}

            <circle
              cx={centro}
              cy={centro}
              r={raio}
              className="circuloProgressoAnel"
              stroke="url(#gradBarraDinamica)"
              strokeDasharray={circunferencia}
              strokeDashoffset={offsetCirculo}
              filter="url(#glowSuavePomodoro)"
            />

            {decoracoesDoAnel.map((decor) => {
              const visivel = progressoCircular >= decor.limiteProgresso;

              return (
                <g
                  key={decor.id}
                  transform={`translate(${decor.x}, ${decor.y})`}
                >
                  <AnimatePresence>
                    {visivel && (
                      <motion.g
                        key={`item-${decor.id}`}
                        initial={{
                          scale: 0,
                          opacity: 0,
                          rotate: decor.rotacaoBase - 25,
                        }}
                        animate={{
                          scale: decor.escala,
                          opacity: 1,
                          rotate: decor.rotacaoBase,
                          x: 0,
                          y: 0,
                        }}
                        exit={
                          !isFoco
                            ? {
                                x: [
                                  0,
                                  decor.desvioQuedaX * 0.7,
                                  decor.desvioQuedaX * 1.2,
                                ],
                                y: [0, 65, 150],
                                rotate: [
                                  decor.rotacaoBase,
                                  decor.rotacaoBase + 30 * decor.lado,
                                  decor.rotacaoBase + 85 * decor.lado,
                                ],
                                scale: [decor.escala, decor.escala * 0.9, 0.15],
                                opacity: [1, 0.85, 0],
                                transition: {
                                  duration: 4.5,
                                  ease: [0.25, 1, 0.5, 1],
                                },
                              }
                            : {
                                scale: 0,
                                opacity: 0,
                                transition: { duration: 0.6, ease: "easeOut" },
                              }
                        }
                        transition={{
                          duration: 0.85,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        {decor.tipo === "folha" && (
                          <g
                            transform="translate(-9, -9) scale(0.23)"
                            style={{
                              filter:
                                "drop-shadow(0px 4px 5px rgba(15, 38, 20, 0.28))",
                            }}
                          >
                            <path
                              d="M72 8 C38 8, 10 26, 10 66 C50 66, 68 38, 72 8 Z"
                              fill="url(#gradFolhaDetalhada)"
                              stroke="rgba(255, 255, 255, 0.85)"
                              strokeWidth="2"
                            />
                            <path
                              d="M68 12 C40 12, 18 25, 15 52 C32 40, 52 24, 68 12 Z"
                              fill="url(#reflexoVidroFolha)"
                            />
                            <path
                              d="M6 70 Q40 40 72 8"
                              stroke="rgba(255, 255, 255, 0.92)"
                              strokeWidth="2.6"
                              fill="none"
                              strokeLinecap="round"
                            />
                            <path
                              d="M28 50 Q26 36 38 28 M44 36 Q42 24 54 18"
                              stroke="rgba(255, 255, 255, 0.65)"
                              strokeWidth="1.6"
                              fill="none"
                              strokeLinecap="round"
                            />
                          </g>
                        )}

                        {decor.tipo === "folhaDupla" && (
                          <g
                            style={{
                              filter:
                                "drop-shadow(0px 4px 5px rgba(15, 38, 20, 0.28))",
                            }}
                          >
                            <g transform="translate(-9, -9) scale(0.22)">
                              <path
                                d="M72 8 C38 8, 10 26, 10 66 C50 66, 68 38, 72 8 Z"
                                fill="url(#gradFolhaDetalhada)"
                                stroke="rgba(255, 255, 255, 0.85)"
                                strokeWidth="2"
                              />
                              <path
                                d="M6 70 Q40 40 72 8"
                                stroke="rgba(255, 255, 255, 0.9)"
                                strokeWidth="2.5"
                                fill="none"
                              />
                            </g>
                            <g transform="rotate(-38) translate(-5, -10) scale(0.15)">
                              <path
                                d="M72 8 C38 8, 10 26, 10 66 C50 66, 68 38, 72 8 Z"
                                fill="url(#gradFolhaDetalhada)"
                                stroke="rgba(255, 255, 255, 0.9)"
                                strokeWidth="2.2"
                              />
                            </g>
                          </g>
                        )}

                        {decor.tipo === "flor" && (
                          <g
                            transform="scale(0.68)"
                            style={{
                              filter:
                                "drop-shadow(0px 4px 6px rgba(15, 38, 20, 0.25))",
                            }}
                          >
                            {[0, 72, 144, 216, 288].map((ang) => (
                              <g
                                key={`ext-${ang}`}
                                transform={`rotate(${ang})`}
                              >
                                <path
                                  d="M 0,0 C -5,-6 -6,-14 0,-18 C 6,-14 5,-6 0,0 Z"
                                  fill={modoAtual.corFlorExterna}
                                  stroke="rgba(255, 255, 255, 0.92)"
                                  strokeWidth="0.9"
                                />
                              </g>
                            ))}
                            {[36, 108, 180, 252, 324].map((ang) => (
                              <g
                                key={`int-${ang}`}
                                transform={`rotate(${ang})`}
                              >
                                <path
                                  d="M 0,0 C -3.5,-4 -4,-10 0,-13 C 4,-10 3.5,-4 0,0 Z"
                                  fill="rgba(255, 255, 255, 0.96)"
                                />
                              </g>
                            ))}
                            <circle
                              cx="0"
                              cy="0"
                              r="5.5"
                              fill="url(#brilhoMioloFlor)"
                            />
                          </g>
                        )}

                        {decor.tipo === "orvalho" && (
                          <g>
                            <circle
                              cx="0"
                              cy="0"
                              r="4.2"
                              fill="rgba(255, 255, 255, 0.35)"
                              stroke="rgba(255, 255, 255, 0.85)"
                              strokeWidth="0.8"
                            />
                            <circle
                              cx="-1"
                              cy="-1"
                              r="1.8"
                              fill="#ffffff"
                              filter="url(#glowSuavePomodoro)"
                            />
                          </g>
                        )}
                      </motion.g>
                    )}
                  </AnimatePresence>
                </g>
              );
            })}

            {progressoCircular > 0.3 && progressoCircular < 99.7 && (
              <g
                className="grupoPontaGuia"
                style={{
                  transform: `rotate(${anguloPontaGraus}deg)`,
                  transformOrigin: "168px 168px",
                }}
              >
                <circle
                  cx="168"
                  cy="16"
                  r="7.5"
                  fill="rgba(255, 255, 255, 0.35)"
                  filter="url(#glowSuavePomodoro)"
                />
                <circle cx="168" cy="16" r="4.2" fill="#ffffff" />
              </g>
            )}
          </svg>

          <div className="anelInternoTimer">
            <svg className="svgMarcacoesInternas" viewBox="0 0 200 200">
              {marcacoesRelogio.map((m) => (
                <line
                  key={m.id}
                  x1="100"
                  y1={m.principal ? "8" : "10"}
                  x2="100"
                  y2={m.principal ? "15" : "13"}
                  stroke="rgba(255, 255, 255, 0.55)"
                  strokeWidth={m.principal ? "1.6" : "1"}
                  strokeLinecap="round"
                  transform={`rotate(${m.angulo} 100 100)`}
                />
              ))}
            </svg>

            <div className="iconeTimerTopo">
              <Icone imagem={iconePomodoro} largura="3.9rem" altura="3.9rem" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={modoAtual.id}
                className="textosCentroTimer"
                initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(6px)" }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="textoTempoTimer">
                  {formatarSegundos(segundosRestantes)}
                </h1>
                <p className="textoSubtituloTimer">{modoAtual.subtitulo}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="containerCiclos">
        <div className="trilhaCiclos">
          <div className="linhaCiclosFundo" />
          <motion.div
            className={`linhaCiclosProgresso ${modoAtual.classeClara}`}
            animate={{ width: `${porcentagemBarraLinear}%` }}
            transition={{ ease: "linear", duration: 0.9 }}
          />
          <div className="wrapperEtapasTimeline">
            <AnimatePresence mode="popLayout">
              {Array.from({ length: totalCiclos + 1 }).map((_, index) => {
                const isStart = index === 0;
                const isPausaLonga = index === totalCiclos;
                const corDescansoClass = isPausaLonga
                  ? "descansoLongo"
                  : "descansoRapido";
                const isPast = cicloAtual > index;
                const isActivePause = !isFoco && cicloAtual === index;

                return (
                  <motion.div
                    key={`bolinha-${index}`}
                    className="grupoPontoTimeline"
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.3 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    {isStart ? (
                      <div className="bolinhaCiclo concluida containerVerdeClaro">
                        <div className="pontoBrancoInicio" />
                      </div>
                    ) : (
                      <div
                        className={`bolinhaCiclo comBorda ${isPast ? "passado" : "futuro"}`}
                      >
                        {isActivePause && (
                          <div
                            className={`preenchimentoPausaLiquido ${corDescansoClass}`}
                            style={{ height: `${(1 - fracaoRestante) * 100}%` }}
                          />
                        )}
                        {!isPast && !isActivePause && (
                          <div
                            className={`bolinhaIndicadoraInterna ${corDescansoClass}`}
                          />
                        )}
                        {isPast && (
                          <div className="preenchimentoPassado containerVerdeClaro" />
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
        <div className="visorCicloTimer">
          <AnimatePresence
            mode="popLayout"
            custom={direcaoTexto}
            initial={false}
          >
            <motion.span
              key={`${cicloAtual}-${totalCiclos}`}
              custom={direcaoTexto}
              initial={(dir) => ({
                opacity: 0,
                y: dir === 1 ? 15 : -15,
                filter: "blur(4px)",
              })}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={(dir) => ({
                opacity: 0,
                y: dir === 1 ? -15 : 15,
                filter: "blur(4px)",
                position: "absolute",
              })}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="textoCiclo"
            >
              Ciclo {cicloAtual} de {totalCiclos}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="botoesAcaoTimer">
        <button
          type="button"
          className={`botaoComecar ${modoAtual.classeForte}`}
          onClick={alternarPlayPause}
        >
          {estaRodando ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 19H10V5H6V19ZM14 5V19H18V5H14Z" />
            </svg>
          ) : (
            <img src={iconePlay} alt="" className="iconeBotaoInterno play" />
          )}
          <span>{estaRodando ? "Pausar" : "Começar"}</span>
        </button>

        <button type="button" className="botaoEditar liquid" onClick={onEditar}>
          <img
            src={iconeConfiguracao}
            alt=""
            className="iconeBotaoInterno config"
          />
          <span>Editar</span>
        </button>
      </div>
    </div>
  );
}

export default CardTimerPomodoro;
