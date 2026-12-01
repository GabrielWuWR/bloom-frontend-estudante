import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Icone from "../../Gerais/Icone/Icone";
import iconeRelogio from "../../../img/icones/relogioIcone.svg";
import imagemFolhinha from "../../../img/icones/folhas/varianteDOIS.svg";
import { obterEstadoAtualPomodoro } from "../../../js/Rotas_ORGANIZAR/Rotas_POMODORO.js";
import "./PainelPomodoro.css";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";

const MODOS = [
  {
    id: "pomodoro",
    corTexto: "#14331e",
    corBarra1: "#c5f786",
    corBarra2: "#52b788",
    corBarra3: "#235c3f",
    corFolha1: "#b8f272",
    corFolha2: "#56ab2f",
    corFolha3: "#1e6b34",
    corFlorExterna: "rgba(215, 255, 190, 0.75)",
    corMiolo: "#ffdf70",
    corCipo: "rgba(184, 242, 114, 0.65)",
  },
  {
    id: "pausaRapida",
    corTexto: "#453204",
    corBarra1: "#fff0b8",
    corBarra2: "#d4a73f",
    corBarra3: "#7d5810",
    corFolha1: "#ffe89e",
    corFolha2: "#d4a73f",
    corFolha3: "#8c6514",
    corFlorExterna: "rgba(255, 240, 195, 0.8)",
    corMiolo: "#ffae36",
    corCipo: "rgba(255, 232, 158, 0.65)",
  },
  {
    id: "pausaLonga",
    corTexto: "#420e0e",
    corBarra1: "#ffc7c7",
    corBarra2: "#d65a5a",
    corBarra3: "#781f1f",
    corFolha1: "#ffb3b3",
    corFolha2: "#d65a5a",
    corFolha3: "#822424",
    corFlorExterna: "rgba(255, 215, 215, 0.8)",
    corMiolo: "#ffd166",
    corCipo: "rgba(255, 185, 185, 0.65)",
  },
];

const formatarSegundos = (segundosTotais) => {
  const min = Math.floor(segundosTotais / 60);
  const seg = segundosTotais % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
};

function PainelPomodoro() {
  const [estado, setEstado] = useState(null);
  const [animacaoPronta, setAnimacaoPronta] = useState(false);
  const [isEntrada, setIsEntrada] = useState(true);

  useEffect(() => {
    let ativo = true;
    const atualizar = () =>
      obterEstadoAtualPomodoro()
        .then((dados) => {
          if (ativo) setEstado(dados);
        })
        .catch(console.error);
    atualizar();
    const intervalo = setInterval(atualizar, 1000);
    const t1 = setTimeout(() => setAnimacaoPronta(true), 100);
    const t2 = setTimeout(() => setIsEntrada(false), 2000);
    const desinscrever = escutarDadosOffline((recurso) => {
      if (
        recurso === "pomodoroEstado" ||
        recurso === "pomodoroTarefas" ||
        recurso === "*"
      )
        atualizar();
    });
    return () => {
      ativo = false;
      clearInterval(intervalo);
      clearTimeout(t1);
      clearTimeout(t2);
      desinscrever();
    };
  }, []);

  const centro = 168;
  const raio = 152;
  const circunferencia = 2 * Math.PI * raio;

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
  }, [centro, raio]);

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
        tipo === "flor" ? lado * 8 : tipo === "orvalho" ? lado * 14 : lado * 10;
      const raioItem = raio + distanciaBorda;
      const escalaBase =
        tipo === "flor"
          ? 1.8
          : tipo === "orvalho"
            ? 1.5
            : tipo === "folhaDupla"
              ? 2.0
              : 1.8 + (i % 3) * 0.2;

      return {
        id: i,
        tipo,
        lado,
        limiteProgresso,
        x: centro + raioItem * Math.cos(anguloRad),
        y: centro + raioItem * Math.sin(anguloRad),
        rotacaoBase:
          tipo === "flor" ? i * 45 : anguloGraus + 90 + (lado === 1 ? 32 : -58),
        escala: escalaBase,
      };
    });
  }, [centro, raio]);

  if (!estado)
    return (
      <div className="painelPomodoroConteudo liquid">
        Carregando pomodoro...
      </div>
    );

  const modoAtual = MODOS.find((m) => m.id === estado.modoAtual) || MODOS[0];
  const isFoco = estado.modoAtual === "pomodoro";

  const fracaoDecorrida =
    (estado.tempoTotal - estado.tempoRestante) / Math.max(1, estado.tempoTotal);
  const fracaoRestante = estado.tempoRestante / Math.max(1, estado.tempoTotal);

  const progressoReal = isFoco
    ? Math.min(100, Math.max(0, fracaoDecorrida * 100))
    : Math.min(100, Math.max(0, fracaoRestante * 100));
  const progressoCircular = animacaoPronta ? progressoReal : 0;
  const offsetCirculo =
    circunferencia - (progressoCircular / 100) * circunferencia;

  return (
    <div
      className="painelPomodoroConteudo liquid"
      style={{ "--textoDinamico": modoAtual.corTexto }}
    >
      <div className="miniTimerWrapper">
        <svg className="miniSvgProgresso" viewBox="-20 -20 376 376">
          <defs>
            <filter
              id="glowSuavePomodoroMini"
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
            >
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient
              id="gradBarraDinamicaMini"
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
              id="gradFolhaDetalhadaMini"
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
              id="reflexoVidroFolhaMini"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </linearGradient>
            <radialGradient id="brilhoMioloFlorMini" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor={modoAtual.corMiolo} />
              <stop offset="100%" stopColor="rgba(255, 223, 112, 0)" />
            </radialGradient>
          </defs>

          <circle
            cx={centro}
            cy={centro}
            r={raio}
            className="miniCirculoFundo"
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
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="1"
                strokeDashoffset={1 - progressoNoCipo}
                className="animacaoTracoBase"
              />
            );
          })}

          <circle
            cx={centro}
            cy={centro}
            r={raio}
            className="miniCirculoProgresso"
            stroke="url(#gradBarraDinamicaMini)"
            strokeDasharray={circunferencia}
            strokeDashoffset={offsetCirculo}
            filter="url(#glowSuavePomodoroMini)"
          />

          {decoracoesDoAnel.map((decor) => {
            const visivel = progressoCircular >= decor.limiteProgresso;
            const delayEntrada = isEntrada
              ? (decor.limiteProgresso / 100) * 1.5
              : 0;

            return (
              <g key={decor.id} transform={`translate(${decor.x}, ${decor.y})`}>
                <AnimatePresence>
                  {visivel && (
                    <motion.g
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
                      transition={{
                        duration: 0.5,
                        type: "spring",
                        delay: delayEntrada,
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
                            fill="url(#gradFolhaDetalhadaMini)"
                            stroke="rgba(255, 255, 255, 0.85)"
                            strokeWidth="2"
                          />
                          <path
                            d="M68 12 C40 12, 18 25, 15 52 C32 40, 52 24, 68 12 Z"
                            fill="url(#reflexoVidroFolhaMini)"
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
                              fill="url(#gradFolhaDetalhadaMini)"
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
                              fill="url(#gradFolhaDetalhadaMini)"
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
                            <g key={`ext-${ang}`} transform={`rotate(${ang})`}>
                              <path
                                d="M 0,0 C -5,-6 -6,-14 0,-18 C 6,-14 5,-6 0,0 Z"
                                fill={modoAtual.corFlorExterna}
                                stroke="rgba(255, 255, 255, 0.92)"
                                strokeWidth="0.9"
                              />
                            </g>
                          ))}
                          {[36, 108, 180, 252, 324].map((ang) => (
                            <g key={`int-${ang}`} transform={`rotate(${ang})`}>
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
                            fill="url(#brilhoMioloFlorMini)"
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
                            filter="url(#glowSuavePomodoroMini)"
                          />
                        </g>
                      )}
                    </motion.g>
                  )}
                </AnimatePresence>
              </g>
            );
          })}
        </svg>

        <div className="miniTextosCentro">
          <h3
            style={{
              color: modoAtual.corTexto,
              WebkitTextStroke: `0.8px ${modoAtual.corTexto}`,
            }}
          >
            {formatarSegundos(estado.tempoRestante)}
          </h3>
          <div className="textoRestantesPomodoro">
            <img
              src={imagemFolhinha}
              alt=""
              className="iconeFolhinhaPomodoro"
            />
            <p
              style={{
                color: modoAtual.corTexto,
                WebkitTextStroke: `0.3px ${modoAtual.corTexto}`,
              }}
            >
              restantes
            </p>
          </div>
        </div>
      </div>

      <div className="secaoDireitaPomodoro">
        <span className="tituloApoioPomodoro">Tarefa atual</span>

        {estado.tarefaAtual ? (
          <div className="capsulaTarefaPomodoro liquid">
            <div className="infosTarefaPomodoro">
              <div className="textosInfosPomodoro">
                <h4>{estado.tarefaAtual.nome}</h4>
                <p>
                  Pomodoro {estado.tarefaAtual.cicloAtual}/
                  {estado.tarefaAtual.ciclosTotais}
                </p>
              </div>
            </div>
            <div className="etiquetaTempoPomodoro">
              <Icone imagem={iconeRelogio} largura="2.7rem" altura="2.7rem" />
              <span>{estado.tarefaAtual.duracaoMinutos} min</span>
            </div>
          </div>
        ) : (
          <div className="capsulaTarefaPomodoro liquid">
            <p style={{ marginLeft: "0", color: "var(--cinza)" }}>
              Nenhuma tarefa vinculada ao pomodoro ativo.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PainelPomodoro;
