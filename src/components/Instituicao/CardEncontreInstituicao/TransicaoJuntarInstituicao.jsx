import { useMemo, useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./TransicaoJuntarInstituicao.css";

function obterIniciais(nome = "") {
  const palavras = nome.trim().split(" ").filter(Boolean);
  if (palavras.length === 0) return "";
  if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase();
  return (palavras[0][0] + palavras[1][0]).toUpperCase();
}

function FolhaLoginSVG({ className = "svgInteiro" }) {
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <path
        d="M72 8 C38 8, 10 26, 10 66 C50 66, 68 38, 72 8 Z"
        fill="url(#verdeFolhaLoginGlobal)"
        stroke="rgba(255,255,255,0.86)"
        strokeWidth="1.5"
      />
      <path
        d="M68 12 C40 12, 18 25, 15 52 C32 40, 52 24, 68 12 Z"
        fill="url(#reflexoFolhaLoginGlobal)"
      />
      <path
        d="M6 70 Q40 40 72 8"
        stroke="rgba(255,255,255,0.94)"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M28 50 Q26 36 38 28 M44 36 Q42 24 54 18"
        stroke="rgba(255,255,255,0.72)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="34" cy="36" r="4" fill="rgba(255,255,255,0.96)" />
    </svg>
  );
}

function FraseGradual({ texto, delayInicial = 0, intervalo = 0.52 }) {
  const palavras = String(texto).trim().split(/\s+/);
  return (
    <span className="containerPalavrasGraduais">
      {palavras.map((palavra, idx) => (
        <motion.span
          key={`${palavra}-${idx}`}
          className="palavraGradual"
          initial={{ opacity: 0, y: 18, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            delay: delayInicial + idx * intervalo,
            duration: 1.65,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {palavra}
        </motion.span>
      ))}
    </span>
  );
}

function CorrenteLateralFisica({ lado, ativa, intensificada }) {
  const elos = useMemo(() => Array.from({ length: 9 }).map((_, i) => i), []);
  const faiscasTrava = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => {
        const ang = ((i - 3.5) / 4) * (Math.PI * 0.6);
        const dist = 32 + (i % 3) * 16;
        return {
          id: i,
          tx: 97 + Math.cos(ang) * dist,
          ty: Math.sin(ang) * dist,
        };
      }),
    [],
  );

  return (
    <g transform={`scale(${lado}, 1)`}>
      <motion.line
        x1="97"
        y1="0"
        x2="370"
        y2="12"
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth="2.2"
        strokeDasharray="8 6"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={
          ativa
            ? {
                pathLength: 1,
                opacity: intensificada ? 0.88 : 0.58,
              }
            : { pathLength: 0, opacity: 0 }
        }
        transition={{ duration: 1.05, ease: "easeOut" }}
      />

      {ativa &&
        faiscasTrava.map((f) => (
          <motion.circle
            key={`faisca-${lado}-${f.id}`}
            r="3.2"
            fill="#ffffff"
            initial={{ cx: 97, cy: 0, opacity: 0.95, scale: 0.4 }}
            animate={{
              cx: f.tx,
              cy: f.ty,
              opacity: [0.95, 0.85, 0],
              scale: [0.5, 1.3, 0],
            }}
            transition={{
              delay: 0.52,
              duration: 1.05,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        ))}

      <motion.g
        initial={{ x: 260, opacity: 0, scale: 0.45 }}
        animate={
          ativa
            ? {
                x: [260, 91, 100, 97],
                opacity: 1,
                scale: [0.45, 1.22, 0.97, 1.03],
              }
            : { x: 260, opacity: 0, scale: 0.45 }
        }
        transition={{
          duration: 1.1,
          times: [0, 0.6, 0.84, 1],
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <circle
          cx="97"
          cy="0"
          r="18"
          fill="rgba(224, 248, 206, 0.52)"
          stroke="rgba(255, 255, 255, 0.94)"
          strokeWidth="1.6"
        />
        <polygon
          points="81,0 96,-13 113,-8 113,8 96,13"
          fill="url(#gradOuroFloralGlobal)"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle
          cx="96"
          cy="0"
          r="6"
          fill="#ffffff"
          stroke="#a2d690"
          strokeWidth="1.4"
        />
      </motion.g>

      {elos.map((idx) => {
        const posX = 116 + idx * 27;
        const fatorCurva = Math.sin(((idx + 1) / elos.length) * Math.PI);
        const barrigaGravidade = fatorCurva * 36 + idx * 1.8;
        const par = idx % 2 === 0;

        return (
          <motion.g
            key={`elo-lat-${lado}-${idx}`}
            initial={{
              x: posX + 220,
              y: barrigaGravidade * 1.3,
              rotate: par ? 24 : -24,
              opacity: 0,
            }}
            animate={
              ativa
                ? {
                    x: [posX + 220, posX - 7, posX + 3, posX],
                    y: [
                      barrigaGravidade * 1.25,
                      -fatorCurva * 12,
                      fatorCurva * 4,
                      idx * 1.1,
                    ],
                    rotate: [
                      par ? 24 : -24,
                      par ? -6 : 6,
                      par ? 2 : -2,
                      par ? 1 : -0.8,
                    ],
                    opacity: [0, 1, 1, 1 - idx * 0.055],
                  }
                : {
                    x: posX + 220,
                    y: barrigaGravidade * 1.3,
                    opacity: 0,
                  }
            }
            transition={{
              delay: idx * 0.042,
              duration: 1.15,
              times: [0, 0.58, 0.82, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {par ? (
              <>
                <rect
                  x="-16.5"
                  y="-9.5"
                  width="33"
                  height="19"
                  rx="9.5"
                  ry="9.5"
                  fill="rgba(255, 255, 255, 0.78)"
                  stroke="url(#gradEloFloralGlobal)"
                  strokeWidth="3.4"
                />
                <rect
                  x="-10.5"
                  y="-4"
                  width="21"
                  height="8"
                  rx="4"
                  ry="4"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.96)"
                  strokeWidth="1.3"
                />
              </>
            ) : (
              <rect
                x="-13.5"
                y="-6.5"
                width="27"
                height="13"
                rx="6.5"
                ry="6.5"
                fill="rgba(252, 255, 246, 0.94)"
                stroke="url(#gradOuroFloralGlobal)"
                strokeWidth="3.1"
              />
            )}
          </motion.g>
        );
      })}
    </g>
  );
}

function TransicaoJuntarInstituicao({ ativa, instituicao, aoFinalizar }) {
  const [ato, setAto] = useState("ato1_historia");
  const [impactoFrase, setImpactoFrase] = useState(false);
  const [faseEscudo, setFaseEscudo] = useState(0);

  const [piscadaSuave, setPiscadaSuave] = useState({
    id: 0,
    intensidade: 0.45,
  });
  const finalizouRef = useRef(false);

  const dispararPiscadaTelaToda = (intensidade = 0.45) => {
    setPiscadaSuave((prev) => ({ id: prev.id + 1, intensidade }));
  };

  useEffect(() => {
    if (!ativa) {
      setAto("ato1_historia");
      setImpactoFrase(false);
      setFaseEscudo(0);
      setPiscadaSuave({ id: 0, intensidade: 0.45 });
      finalizouRef.current = false;
      return;
    }

    const tImpactoAto1 = setTimeout(() => {
      setImpactoFrase(true);
      dispararPiscadaTelaToda(0.35);
    }, 4500);

    const tAto2 = setTimeout(() => {
      setImpactoFrase(false);
      setAto("ato2_voce");
    }, 6200);

    const tImpactoAto2 = setTimeout(() => {
      setImpactoFrase(true);
      dispararPiscadaTelaToda(0.42);
    }, 10000);

    const tEscudoSurge = setTimeout(() => {
      setImpactoFrase(false);
      setAto("ato3_final");
      setFaseEscudo(1);
      dispararPiscadaTelaToda(0.38);
    }, 11800);

    const tCorrenteDireita = setTimeout(() => {
      setFaseEscudo(2);
      dispararPiscadaTelaToda(0.48);
    }, 14600);

    const tCorrenteEsquerda = setTimeout(() => {
      setFaseEscudo(3);
      dispararPiscadaTelaToda(0.48);
    }, 17200);

    const tEntradaBemVindo = setTimeout(() => {
      setFaseEscudo(4);
      dispararPiscadaTelaToda(0.52);
    }, 19800);

    const tEntradaInstituicao = setTimeout(() => {
      setFaseEscudo(5);
      dispararPiscadaTelaToda(0.52);
    }, 22200);

    const tDesfechoCalmo = setTimeout(() => {
      setFaseEscudo(6);
    }, 27200);

    const tConcluir = setTimeout(() => {
      if (!finalizouRef.current) {
        finalizouRef.current = true;
        aoFinalizar?.(instituicao);
      }
    }, 29000);

    return () => {
      clearTimeout(tImpactoAto1);
      clearTimeout(tAto2);
      clearTimeout(tImpactoAto2);
      clearTimeout(tEscudoSurge);
      clearTimeout(tCorrenteDireita);
      clearTimeout(tCorrenteEsquerda);
      clearTimeout(tEntradaBemVindo);
      clearTimeout(tEntradaInstituicao);
      clearTimeout(tDesfechoCalmo);
      clearTimeout(tConcluir);
    };
  }, [ativa, instituicao, aoFinalizar]);

  const folhasCaindoLogin = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => {
        const camada = i % 3;
        return {
          id: i,
          startX: (i * 5.6 + (i % 2) * 3) % 96,
          balanco1: (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 3.5),
          balanco2: (i % 2 === 0 ? -1 : 1) * (6 + (i % 3) * 3.5),
          tamanho:
            camada === 2
              ? 86 + (i % 3) * 14
              : camada === 1
                ? 56 + (i % 3) * 10
                : 36 + (i % 3) * 8,
          duracao: 15.5 + (i % 5) * 1.8,
          atraso: (i * 0.65) % 7.0,
          rotacaoInicial: (i * 45) % 360,
          opacidadeMax: camada === 2 ? 0.46 : camada === 1 ? 0.78 : 0.65,
          zIndex: camada === 2 ? 14 : 5,
        };
      }),
    [],
  );

  const bolhasVidro = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        left: (i * 3.6 + (i % 3) * 2.2) % 97,
        desvioX: (i % 2 === 0 ? 1 : -1) * (7 + (i % 4) * 4),
        tamanho: 22 + (i % 6) * 11,
        duracao: 11.2 + (i % 5) * 1.8,
        atraso: (i * 0.38) % 6.0,
      })),
    [],
  );

  const particulasLuz = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        left: (i * 4.2 + 3) % 95,
        top: 18 + ((i * 7) % 76),
        tamanho: 4 + (i % 4) * 2,
        duracao: 8.5 + (i % 4) * 1.6,
        atraso: (i * 0.5) % 6.0,
      })),
    [],
  );

  const folhasMandalaEscudo = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => {
        const anguloGraus = i * 30;
        const anguloRad = (anguloGraus * Math.PI) / 180;
        const camadaExterna = i % 2 === 0;
        const distancia = camadaExterna ? 162 : 134;
        return {
          id: i,
          x: Math.cos(anguloRad) * distancia,
          y: Math.sin(anguloRad) * distancia,
          rotacao: anguloGraus + 45,
          tamanho: camadaExterna ? 72 : 56,
          atraso: (i % 6) * 0.055,
        };
      }),
    [],
  );

  const petalasExternasLogin = useMemo(
    () => Array.from({ length: 12 }, (_, i) => i * 30),
    [],
  );
  const petalasInternasLogin = useMemo(
    () => Array.from({ length: 8 }, (_, i) => i * 45 + 22.5),
    [],
  );

  const marcadoresAnelSagrado = useMemo(
    () => Array.from({ length: 36 }, (_, i) => i * 10),
    [],
  );

  const explosaoFolhasBurst = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => {
        const angulo = (i / 18) * Math.PI * 2;
        const distancia = 145 + (i % 3) * 62;
        return {
          id: i,
          tx: Math.cos(angulo) * distancia,
          ty: Math.sin(angulo) * distancia,
          rot: i * 35 + 110,
          escala: 0.75 + (i % 3) * 0.28,
        };
      }),
    [],
  );

  const raiosRadiais = useMemo(
    () => Array.from({ length: 20 }).map((_, i) => i * 18),
    [],
  );
  const pilaresLuzVerticais = useMemo(
    () => [-128, -92, -58, -28, 0, 28, 58, 92, 128],
    [],
  );

  if (typeof document === "undefined") return null;

  const intensificarMeio = ato === "ato2_voce";
  const mostrarEscudo = ato === "ato3_final";
  const correnteDirAtiva = faseEscudo >= 2;
  const correnteEsqAtiva = faseEscudo >= 3;
  const guardaDesperta = faseEscudo >= 4;
  const mostrarNomeInstituicao = faseEscudo >= 5;
  const saindoCalmo = faseEscudo >= 6;

  return createPortal(
    <AnimatePresence>
      {ativa && instituicao && (
        <motion.div
          className="portalGuardaBotanica"
          initial={{ opacity: 0 }}
          animate={{ opacity: saindoCalmo ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: saindoCalmo ? 1.8 : 1.5,
            ease: "easeInOut",
          }}
        >
          <svg width="0" height="0" className="svgDefsGlobaisOculto">
            <defs>
              <linearGradient
                id="verdeFolhaLoginGlobal"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#eefbe2" />
                <stop offset="52%" stopColor="#c4ecaa" />
                <stop offset="100%" stopColor="#8ec878" />
              </linearGradient>
              <linearGradient
                id="reflexoFolhaLoginGlobal"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <linearGradient
                id="gradEloFloralGlobal"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="52%" stopColor="#dcf6c8" />
                <stop offset="100%" stopColor="#9CD088" />
              </linearGradient>
              <linearGradient
                id="gradOuroFloralGlobal"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="52%" stopColor="#f8f1ce" />
                <stop offset="100%" stopColor="#b0de9c" />
              </linearGradient>
            </defs>
          </svg>

          <AnimatePresence>
            {piscadaSuave.id > 0 && (
              <motion.div
                key={`piscada-tela-toda-${piscadaSuave.id}`}
                className="flashBrancoTelaInteira"
                initial={{ opacity: piscadaSuave.intensidade }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.15, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          <motion.div
            className="veuAmbienteTransicao"
            animate={{
              scale: saindoCalmo ? 1.03 : 1,
            }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          >
            <div className="vinhetaCinematografica" />

            <motion.div
              className="feixesLuzContainer"
              initial={{ opacity: 0, rotate: -14, scale: 0.9 }}
              animate={{
                opacity: saindoCalmo
                  ? 0
                  : guardaDesperta
                    ? 0.82
                    : intensificarMeio
                      ? 0.68
                      : 0.5,
                rotate: guardaDesperta ? 0 : intensificarMeio ? -6 : -12,
                scale: guardaDesperta ? 1.12 : 1.02,
              }}
              transition={{ duration: 3.4, ease: "easeOut" }}
            >
              <div className="feixeSolar feixe1" />
              <div className="feixeSolar feixe2" />
              <div className="feixeSolar feixe3" />
            </motion.div>

            <AnimatePresence>
              {mostrarEscudo && (
                <motion.div
                  className="camadaArquiteturaReferencia"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: saindoCalmo ? 0 : 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                >
                  <div
                    className={`molduraFinaReferencia ${
                      guardaDesperta ? "Desperta" : ""
                    }`}
                  >
                    <div className="molduraInternaDupla" />
                    <span className="cantoOrnamental cantoSE" />
                    <span className="cantoOrnamental cantoSD" />
                    <span className="cantoOrnamental cantoIE" />
                    <span className="cantoOrnamental cantoID" />
                    <div className="reguaVerticalLateral Esquerda" />
                    <div className="reguaVerticalLateral Direita" />
                  </div>

                  <motion.svg
                    viewBox="-500 -500 1000 1000"
                    className="svgGrandeAnelReferencia"
                    initial={{ scale: 0.86, opacity: 0 }}
                    animate={{
                      scale: saindoCalmo ? 1.08 : guardaDesperta ? 1.03 : 0.95,
                      opacity: saindoCalmo ? 0 : guardaDesperta ? 0.9 : 0.52,
                    }}
                    transition={{
                      duration: 2.2,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="gradAnelCelesteOuroVerde"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop
                          offset="0%"
                          stopColor="rgba(255, 255, 246, 0.94)"
                        />
                        <stop
                          offset="50%"
                          stopColor="rgba(228, 250, 204, 0.86)"
                        />
                        <stop
                          offset="100%"
                          stopColor="rgba(176, 232, 156, 0.76)"
                        />
                      </linearGradient>
                    </defs>

                    <circle
                      cx="0"
                      cy="0"
                      r="445"
                      fill="none"
                      stroke="url(#gradAnelCelesteOuroVerde)"
                      strokeWidth="2.8"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="432"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.68)"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="365"
                      fill="none"
                      stroke="url(#gradAnelCelesteOuroVerde)"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="376"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.58)"
                      strokeWidth="1"
                      strokeDasharray="8 6"
                    />

                    <g className="giroLentoCSS">
                      {marcadoresAnelSagrado.map((ang) => (
                        <g key={`insc-${ang}`} transform={`rotate(${ang})`}>
                          <line
                            x1="0"
                            y1="-378"
                            x2="0"
                            y2="-428"
                            stroke="rgba(255, 254, 236, 0.6)"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                          <circle
                            cx="0"
                            cy="-403"
                            r="4.5"
                            fill="none"
                            stroke="rgba(228, 250, 202, 0.75)"
                            strokeWidth="1.3"
                          />
                          <path
                            d="M -14 -392 Q 0 -418 14 -392"
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.56)"
                            strokeWidth="1.2"
                          />
                        </g>
                      ))}
                    </g>

                    <line
                      x1="-490"
                      y1="0"
                      x2="490"
                      y2="0"
                      stroke="rgba(255, 255, 255, 0.35)"
                      strokeWidth="1"
                    />
                    <line
                      x1="0"
                      y1="-490"
                      x2="0"
                      y2="490"
                      stroke="rgba(255, 255, 255, 0.35)"
                      strokeWidth="1"
                    />
                  </motion.svg>
                </motion.div>
              )}
            </AnimatePresence>

            <svg
              viewBox="0 0 1920 1080"
              preserveAspectRatio="xMidYMid slice"
              className="vinhasFundoSVG"
            >
              <defs>
                <linearGradient
                  id="gradCipoLuzInstituicao"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="rgba(204, 244, 158, 0.8)" />
                  <stop offset="50%" stopColor="rgba(136, 206, 108, 0.5)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.1)" />
                </linearGradient>
              </defs>

              <motion.path
                d="M -20,1080 C 220,860 180,580 460,440 C 640,350 760,480 960,540"
                className="linhaCipoLuzLogin"
                stroke="url(#gradCipoLuzInstituicao)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: 1,
                  opacity: saindoCalmo
                    ? 0
                    : guardaDesperta || intensificarMeio
                      ? 0.68
                      : 0.4,
                }}
                transition={{ duration: 8.5, ease: "easeInOut" }}
              />
              <motion.path
                d="M 1940,0 C 1700,220 1740,500 1460,640 C 1280,730 1160,600 960,540"
                className="linhaCipoLuzLogin"
                stroke="url(#gradCipoLuzInstituicao)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: 1,
                  opacity: saindoCalmo
                    ? 0
                    : guardaDesperta || intensificarMeio
                      ? 0.68
                      : 0.4,
                }}
                transition={{ delay: 0.4, duration: 8.5, ease: "easeInOut" }}
              />
            </svg>

            <motion.div
              className="grandeFlorLoginFundoWrapper"
              initial={{ scale: 0.48, opacity: 0, rotate: -18 }}
              animate={{
                scale: saindoCalmo
                  ? 1.48
                  : guardaDesperta
                    ? 1.32
                    : mostrarEscudo
                      ? 1.1
                      : intensificarMeio
                        ? 1.02
                        : 0.76,
                opacity: saindoCalmo
                  ? 0
                  : guardaDesperta
                    ? 0.82
                    : intensificarMeio
                      ? 0.72
                      : 0.48,
                rotate: saindoCalmo
                  ? 55
                  : guardaDesperta
                    ? 40
                    : intensificarMeio
                      ? 15
                      : 0,
              }}
              transition={{
                duration: saindoCalmo ? 1.8 : 3.4,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <svg viewBox="-200 -200 400 400" className="svgGrandeFlorBloom">
                <defs>
                  <radialGradient
                    id="brilhoNucleoFlorInst"
                    cx="50%"
                    cy="50%"
                    r="50%"
                  >
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                    <stop offset="45%" stopColor="rgba(220, 252, 184, 0.8)" />
                    <stop offset="100%" stopColor="rgba(140, 212, 110, 0)" />
                  </radialGradient>
                  <linearGradient
                    id="petalaVidroExternaInst"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.92)" />
                    <stop offset="38%" stopColor="rgba(210, 248, 166, 0.46)" />
                    <stop offset="100%" stopColor="rgba(120, 198, 96, 0.18)" />
                  </linearGradient>
                  <linearGradient
                    id="petalaVidroInternaInst"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.96)" />
                    <stop offset="60%" stopColor="rgba(232, 254, 198, 0.64)" />
                    <stop offset="100%" stopColor="rgba(136, 208, 108, 0.28)" />
                  </linearGradient>
                </defs>

                <circle
                  cx="0"
                  cy="0"
                  r="166"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.6)"
                  strokeWidth="1.3"
                  strokeDasharray="6 8"
                  className="giroLentoCSS"
                />

                {petalasExternasLogin.map((angulo) => (
                  <g key={`p-ext-${angulo}`} transform={`rotate(${angulo})`}>
                    <path
                      d="M 0,0 C -36,-45 -44,-115 0,-158 C 44,-115 36,-45 0,0 Z"
                      fill="url(#petalaVidroExternaInst)"
                      stroke="rgba(255, 255, 255, 0.86)"
                      strokeWidth="1.4"
                    />
                  </g>
                ))}

                {petalasInternasLogin.map((angulo) => (
                  <g key={`p-int-${angulo}`} transform={`rotate(${angulo})`}>
                    <path
                      d="M 0,0 C -26,-32 -30,-82 0,-112 C 30,-82 26,-32 0,0 Z"
                      fill="url(#petalaVidroInternaInst)"
                      stroke="rgba(255, 255, 255, 0.94)"
                      strokeWidth="1.6"
                    />
                  </g>
                ))}

                <circle
                  cx="0"
                  cy="0"
                  r="54"
                  fill="url(#brilhoNucleoFlorInst)"
                />
              </svg>
            </motion.div>

            <motion.div
              className="haloLuminosoCentral"
              initial={{ scale: 0.65, opacity: 0.35 }}
              animate={{
                scale: saindoCalmo
                  ? 1.55
                  : guardaDesperta
                    ? 1.38
                    : intensificarMeio
                      ? 1.14
                      : 0.82,
                opacity: saindoCalmo
                  ? 0
                  : guardaDesperta
                    ? 0.88
                    : intensificarMeio
                      ? 0.78
                      : 0.45,
              }}
              transition={{ duration: 1.8, ease: "easeOut" }}
            />

            {piscadaSuave.id > 0 && (
              <>
                <motion.div
                  key={`onda-liquid-1-${piscadaSuave.id}`}
                  className="anelOndaLiquid"
                  initial={{ scale: 0.2, opacity: 0.8 }}
                  animate={{ scale: 3.3, opacity: 0 }}
                  transition={{
                    duration: 3.8,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
                <motion.div
                  key={`onda-liquid-2-${piscadaSuave.id}`}
                  className="anelOndaLiquid secundario"
                  initial={{ scale: 0.2, opacity: 0.6 }}
                  animate={{ scale: 2.6, opacity: 0 }}
                  transition={{
                    duration: 3.8,
                    delay: 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </>
            )}

            {bolhasVidro.map((b) => (
              <motion.div
                key={`bolha-${b.id}`}
                className="bolhaVidroSantuario"
                style={{
                  width: `${b.tamanho}px`,
                  height: `${b.tamanho}px`,
                  left: `${b.left}vw`,
                }}
                initial={{
                  bottom: "-18vh",
                  opacity: 0,
                  scale: 0.45,
                }}
                animate={{
                  bottom: "118vh",
                  x: ["0vw", `${b.desvioX}vw`, `${-b.desvioX * 0.6}vw`, "0vw"],
                  opacity: [0, 0.84, 0.84, 0],
                  scale: [0.45, 1.04, 1.16, 0.9],
                }}
                transition={{
                  duration: b.duracao,
                  delay: b.atraso,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}

            {particulasLuz.map((p) => (
              <motion.span
                key={`luz-${p.id}`}
                className="particulaLuzDourada"
                style={{
                  left: `${p.left}vw`,
                  top: `${p.top}vh`,
                  width: `${p.tamanho}px`,
                  height: `${p.tamanho}px`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 0.86, 0.4, 0.86, 0],
                  scale: [0, 1.25, 0.85, 1.35, 0],
                  y: [0, -70, -140],
                }}
                transition={{
                  duration: p.duracao,
                  delay: p.atraso,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}

            {folhasCaindoLogin.map((f) => (
              <motion.div
                key={`folha-login-caindo-${f.id}`}
                className="floraAmbiente3D"
                style={{
                  left: `${f.startX}vw`,
                  width: `${f.tamanho}px`,
                  height: `${f.tamanho}px`,
                  zIndex: f.zIndex,
                }}
                initial={{
                  top: "-18vh",
                  opacity: 0,
                  rotate: f.rotacaoInicial,
                }}
                animate={{
                  top: "116vh",
                  x: ["0vw", `${f.balanco1}vw`, `${f.balanco2}vw`, "0vw"],
                  rotate: [
                    f.rotacaoInicial,
                    f.rotacaoInicial + 60,
                    f.rotacaoInicial - 30,
                    f.rotacaoInicial + 160,
                  ],
                  opacity: [0, f.opacidadeMax, f.opacidadeMax, 0],
                }}
                transition={{
                  duration: f.duracao,
                  delay: f.atraso,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <FolhaLoginSVG />
              </motion.div>
            ))}

            <AnimatePresence mode="wait">
              {!mostrarEscudo ? (
                <motion.div
                  key="palco-inicial-textos"
                  className="palcoTextosIniciaisCentro"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.95, ease: "easeInOut" }}
                >
                  <AnimatePresence>
                    {(intensificarMeio || impactoFrase) && (
                      <>
                        <motion.div
                          key={`onda-centro-${ato}-${impactoFrase}`}
                          className="ondaPulsoTextoCentro"
                          initial={{ scale: 0.3, opacity: 0.84 }}
                          animate={{ scale: 3.2, opacity: 0 }}
                          transition={{
                            duration: 2.8,
                            ease: "easeOut",
                          }}
                        />
                        <motion.div
                          key={`onda-dourada-${ato}-${impactoFrase}`}
                          className="ondaPulsoTextoCentro Dourada"
                          initial={{ scale: 0.3, opacity: 0.68 }}
                          animate={{ scale: 2.4, opacity: 0 }}
                          transition={{
                            delay: 0.3,
                            duration: 2.6,
                            ease: "easeOut",
                          }}
                        />
                      </>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {intensificarMeio && impactoFrase && (
                      <div className="containerBurstCentro">
                        {explosaoFolhasBurst.map((item) => (
                          <motion.div
                            key={`burst-voce-${item.id}`}
                            className="particulaFolhaBurst"
                            initial={{
                              x: 0,
                              y: 0,
                              scale: 0,
                              opacity: 0,
                            }}
                            animate={{
                              x: item.tx,
                              y: item.ty,
                              scale: [0, item.escala, 0],
                              rotate: item.rot + 180,
                              opacity: [0, 0.9, 0],
                            }}
                            transition={{
                              duration: 2.4,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence mode="wait">
                    {ato === "ato1_historia" && (
                      <motion.div
                        key="bloco-ato-1"
                        className="blocoFraseCentralComHalo"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: impactoFrase ? 1.03 : 1,
                        }}
                        exit={{
                          opacity: 0,
                          y: -12,
                          scale: 1.02,
                        }}
                        transition={{
                          duration: 1.0,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <div className="haloContrasteTexto" />
                        <h1 className="fraseIntimaCentral">
                          <FraseGradual
                            texto="Faltava alguém por aqui..."
                            delayInicial={0.3}
                            intervalo={0.52}
                          />
                        </h1>
                      </motion.div>
                    )}

                    {ato === "ato2_voce" && (
                      <motion.div
                        key="bloco-ato-2"
                        className="blocoFraseCentralComHalo"
                        initial={{
                          opacity: 0,
                          scale: 0.95,
                          y: 14,
                        }}
                        animate={{
                          opacity: 1,
                          scale: impactoFrase ? 1.05 : 1,
                          y: 0,
                        }}
                        exit={{
                          opacity: 0,
                          scale: 1.05,
                        }}
                        transition={{
                          duration: 1.0,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <div className="haloContrasteTexto" />
                        <h1 className="fraseIntimaCentral DestaqueVoce">
                          <FraseGradual
                            texto="Agora temos você."
                            delayInicial={0.25}
                            intervalo={0.54}
                          />
                        </h1>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div
                  key="palco-final-escudo"
                  className="palcoGuardaAbsolutaBotanica"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: saindoCalmo ? 0 : 1,
                    scale: saindoCalmo ? 1.04 : 1,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: saindoCalmo ? 1.7 : 1.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className="areaTextoTopoEscudo">
                    <AnimatePresence>
                      {guardaDesperta && (
                        <motion.div
                          key="bloco-topo-bem-vindo"
                          className="blocoTituloSuperior"
                          initial={{
                            opacity: 0,
                            y: -18,
                            scale: 1.12,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: [1.12, 0.99, 1],
                          }}
                          transition={{
                            duration: 1.3,
                            times: [0, 0.68, 1],
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <div className="haloContrasteTexto" />

                          <div className="sobretituloEspacadoReferencia">
                            <span className="tracoLuminosoFino" />
                            <span className="textoEspacadoTopo">
                              NOVO MEMBRO DA INSTITUIÇÃO
                            </span>
                            <span className="tracoLuminosoFino" />
                          </div>

                          <div className="emblemaTipograficoFlutuante">
                            <span className="assinaturaVerticalLateral">
                              BLOOM
                            </span>
                            <h2 className="tituloBemVindoTopo">
                              Seja bem-vindo(a)
                            </h2>
                            <span className="assinaturaVerticalLateral">
                              UNIÃO
                            </span>
                          </div>

                          <motion.span
                            className="subtituloCalmoTopo"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.3,
                              duration: 1.05,
                              ease: "easeOut",
                            }}
                          >
                            Sua jornada nesta comunidade começa agora
                          </motion.span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="nucleoEscudoCentral">
                    <AnimatePresence>
                      {faseEscudo >= 1 && (
                        <motion.div
                          key="onda-surgimento-escudo"
                          className="ondaChoqueEscudo"
                          initial={{ scale: 0.4, opacity: 0.8 }}
                          animate={{ scale: 2.3, opacity: 0 }}
                          transition={{
                            duration: 1.9,
                            ease: "easeOut",
                          }}
                        />
                      )}
                      {correnteDirAtiva && (
                        <motion.div
                          key="onda-corrente-direita"
                          className="ondaChoqueEscudo Direita"
                          initial={{ scale: 0.42, opacity: 0.85 }}
                          animate={{ scale: 2.7, opacity: 0 }}
                          transition={{
                            duration: 1.95,
                            ease: "easeOut",
                          }}
                        />
                      )}
                      {correnteEsqAtiva && (
                        <motion.div
                          key="onda-corrente-esquerda"
                          className="ondaChoqueEscudo Dourada"
                          initial={{ scale: 0.42, opacity: 0.88 }}
                          animate={{ scale: 3.1, opacity: 0 }}
                          transition={{
                            duration: 2.05,
                            ease: "easeOut",
                          }}
                        />
                      )}
                      {guardaDesperta && (
                        <motion.div
                          key="onda-piscada-topo"
                          className="ondaChoqueEscudo ExplosaoFinal"
                          initial={{ scale: 0.48, opacity: 0.9 }}
                          animate={{ scale: 3.9, opacity: 0 }}
                          transition={{
                            duration: 2.8,
                            ease: "easeOut",
                          }}
                        />
                      )}
                      {mostrarNomeInstituicao && (
                        <motion.div
                          key="onda-piscada-base"
                          className="ondaChoqueEscudo ExplosaoFinal Dourada"
                          initial={{ scale: 0.5, opacity: 0.9 }}
                          animate={{ scale: 4.3, opacity: 0 }}
                          transition={{
                            duration: 3.0,
                            ease: "easeOut",
                          }}
                        />
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {mostrarNomeInstituicao && (
                        <div className="containerBurstCentro">
                          {explosaoFolhasBurst.map((item) => (
                            <motion.div
                              key={`burst-final-${item.id}`}
                              className="particulaFolhaBurst"
                              initial={{
                                x: 0,
                                y: 0,
                                scale: 0,
                                opacity: 0,
                              }}
                              animate={{
                                x: item.tx * 1.18,
                                y: item.ty * 1.18,
                                scale: [0, item.escala * 1.1, 0],
                                rotate: item.rot + 210,
                                opacity: [0, 0.88, 0],
                              }}
                              transition={{
                                duration: 2.7,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </AnimatePresence>

                    <motion.svg
                      viewBox="0 0 760 760"
                      className="raiosLuminososTraseirosSVG"
                      initial={{
                        scale: 0.55,
                        opacity: 0,
                        rotate: 0,
                      }}
                      animate={
                        guardaDesperta
                          ? {
                              scale: 1.15,
                              opacity: 0.95,
                              rotate: 18,
                            }
                          : correnteEsqAtiva
                            ? {
                                scale: 0.92,
                                opacity: 0.66,
                                rotate: 7,
                              }
                            : correnteDirAtiva
                              ? {
                                  scale: 0.78,
                                  opacity: 0.46,
                                  rotate: 3,
                                }
                              : {
                                  scale: 0.68,
                                  opacity: 0.32,
                                  rotate: 0,
                                }
                      }
                      transition={{
                        duration: 2.4,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <defs>
                        <radialGradient
                          id="gradAuraGuarda"
                          cx="50%"
                          cy="50%"
                          r="50%"
                        >
                          <stop
                            offset="0%"
                            stopColor="rgba(255, 255, 246, 0.94)"
                          />
                          <stop
                            offset="42%"
                            stopColor="rgba(228, 252, 200, 0.66)"
                          />
                          <stop
                            offset="72%"
                            stopColor="rgba(168, 232, 148, 0.28)"
                          />
                          <stop
                            offset="100%"
                            stopColor="rgba(168, 232, 148, 0)"
                          />
                        </radialGradient>
                        <linearGradient
                          id="gradFeixeRaio"
                          x1="0%"
                          y1="0%"
                          x2="0%"
                          y2="100%"
                        >
                          <stop
                            offset="0%"
                            stopColor="rgba(255, 254, 232, 0)"
                          />
                          <stop
                            offset="50%"
                            stopColor="rgba(255, 254, 232, 0.7)"
                          />
                          <stop
                            offset="100%"
                            stopColor="rgba(255, 254, 232, 0)"
                          />
                        </linearGradient>
                        <linearGradient
                          id="gradPilarVertical"
                          x1="0%"
                          y1="0%"
                          x2="0%"
                          y2="100%"
                        >
                          <stop
                            offset="0%"
                            stopColor="rgba(255, 255, 255, 0)"
                          />
                          <stop
                            offset="25%"
                            stopColor="rgba(244, 255, 224, 0.58)"
                          />
                          <stop
                            offset="50%"
                            stopColor="rgba(255, 255, 255, 0.85)"
                          />
                          <stop
                            offset="75%"
                            stopColor="rgba(244, 255, 224, 0.58)"
                          />
                          <stop
                            offset="100%"
                            stopColor="rgba(255, 255, 255, 0)"
                          />
                        </linearGradient>
                      </defs>

                      <g transform="translate(380, 380)">
                        <circle
                          cx="0"
                          cy="0"
                          r="340"
                          fill="url(#gradAuraGuarda)"
                        />

                        {pilaresLuzVerticais.map((posX, idx) => (
                          <rect
                            key={`pilar-${idx}`}
                            x={posX - 4.5}
                            y="-265"
                            width="9"
                            height="530"
                            rx="4.5"
                            fill="url(#gradPilarVertical)"
                            opacity="0.64"
                          />
                        ))}

                        {raiosRadiais.map((ang) => (
                          <polygon
                            key={`raio-${ang}`}
                            points="-10,-350 10,-350 2,0 -2,0"
                            fill="url(#gradFeixeRaio)"
                            transform={`rotate(${ang})`}
                          />
                        ))}

                        <polygon
                          points="0,-212 150,-150 212,0 150,150 0,212 -150,150 -212,0 -150,-150"
                          fill="none"
                          stroke="rgba(255, 255, 255, 0.84)"
                          strokeWidth="3.2"
                        />
                        <polygon
                          points="0,-212 150,-150 212,0 150,150 0,212 -150,150 -212,0 -150,-150"
                          fill="none"
                          stroke="rgba(210, 248, 166, 0.72)"
                          strokeWidth="1.8"
                          transform="rotate(22.5)"
                        />

                        <circle
                          cx="0"
                          cy="0"
                          r="242"
                          fill="none"
                          stroke="rgba(255, 254, 232, 0.82)"
                          strokeWidth="2"
                          strokeDasharray="10 8"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="278"
                          fill="none"
                          stroke="rgba(255, 255, 255, 0.68)"
                          strokeWidth="1.5"
                        />
                      </g>
                    </motion.svg>

                    <div className="coroaFolhasLoginEscudo">
                      {folhasMandalaEscudo.map((folha) => (
                        <motion.div
                          key={`folha-escudo-login-${folha.id}`}
                          className="itemFolhaMandalaEscudo"
                          style={{
                            width: `${folha.tamanho}px`,
                            height: `${folha.tamanho}px`,
                          }}
                          initial={{
                            x: 0,
                            y: 0,
                            scale: 0,
                            opacity: 0,
                          }}
                          animate={
                            guardaDesperta
                              ? {
                                  x: folha.x * 1.14,
                                  y: folha.y * 1.14,
                                  scale: 1.05,
                                  rotate: folha.rotacao + 16,
                                  opacity: 0.92,
                                }
                              : correnteEsqAtiva
                                ? {
                                    x: folha.x * 0.82,
                                    y: folha.y * 0.82,
                                    scale: 0.74,
                                    rotate: folha.rotacao,
                                    opacity: 0.6,
                                  }
                                : correnteDirAtiva
                                  ? {
                                      x: folha.x * 0.68,
                                      y: folha.y * 0.68,
                                      scale: 0.58,
                                      rotate: folha.rotacao,
                                      opacity: 0.42,
                                    }
                                  : {
                                      x: folha.x * 0.5,
                                      y: folha.y * 0.5,
                                      scale: 0.4,
                                      rotate: folha.rotacao,
                                      opacity: 0.22,
                                    }
                          }
                          transition={{
                            delay: guardaDesperta ? folha.atraso : 0,
                            duration: 1.5,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <FolhaLoginSVG />
                        </motion.div>
                      ))}
                    </div>

                    <svg
                      viewBox="0 0 820 340"
                      className="correntesLateraisEscudoSVG"
                    >
                      <g transform="translate(410, 170)">
                        <CorrenteLateralFisica
                          lado={1}
                          ativa={correnteDirAtiva}
                          intensificada={guardaDesperta}
                        />
                        <CorrenteLateralFisica
                          lado={-1}
                          ativa={correnteEsqAtiva}
                          intensificada={guardaDesperta}
                        />
                      </g>
                    </svg>

                    <motion.div
                      className="wrapperEscudoFisico"
                      initial={{
                        scale: 0.86,
                        opacity: 0,
                      }}
                      animate={{
                        scale:
                          faseEscudo === 5
                            ? [1.03, 1.09, 1.04]
                            : faseEscudo === 4
                              ? [1, 1.08, 1.03]
                              : faseEscudo === 2 || faseEscudo === 3
                                ? [1, 0.96, 1]
                                : 1,
                        x:
                          faseEscudo === 2
                            ? [0, -12, 3, 0]
                            : faseEscudo === 3
                              ? [0, 12, -3, 0]
                              : 0,
                        rotate:
                          faseEscudo === 2
                            ? [0, -2, 0.5, 0]
                            : faseEscudo === 3
                              ? [0, 2, -0.5, 0]
                              : 0,
                        opacity: 1,
                      }}
                      transition={{
                        duration: 1.15,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <svg
                        viewBox="0 0 320 340"
                        className="svgEscudoGuardaAbsoluta"
                      >
                        <defs>
                          <radialGradient
                            id="escudoCamadaExternaFloral"
                            cx="50%"
                            cy="32%"
                            r="70%"
                          >
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="46%" stopColor="#f2fbed" />
                            <stop offset="82%" stopColor="#d4f0c4" />
                            <stop offset="100%" stopColor="#a8d896" />
                          </radialGradient>

                          <radialGradient
                            id="escudoDegrauMedioFloral"
                            cx="50%"
                            cy="38%"
                            r="65%"
                          >
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="50%" stopColor="#e6f7dc" />
                            <stop offset="86%" stopColor="#c2e8b0" />
                            <stop offset="100%" stopColor="#98ce86" />
                          </radialGradient>

                          <radialGradient
                            id="escudoCamaraInternaFloral"
                            cx="50%"
                            cy="50%"
                            r="58%"
                          >
                            <stop offset="0%" stopColor="#b4e0a2" />
                            <stop offset="58%" stopColor="#d8f4c8" />
                            <stop offset="100%" stopColor="#f4fdef" />
                          </radialGradient>

                          <linearGradient
                            id="bordaOuroBotanicoLeve"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="38%" stopColor="#f8f2d2" />
                            <stop offset="74%" stopColor="#cdebb8" />
                            <stop offset="100%" stopColor="#98cc86" />
                          </linearGradient>

                          <linearGradient
                            id="reflexoVidroTopoEscudo"
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                          >
                            <stop
                              offset="0%"
                              stopColor="rgba(255, 255, 255, 0.94)"
                            />
                            <stop
                              offset="100%"
                              stopColor="rgba(255, 255, 255, 0)"
                            />
                          </linearGradient>

                          <linearGradient
                            id="faixaSheenEscudo"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="0%"
                          >
                            <stop
                              offset="0%"
                              stopColor="rgba(255, 255, 255, 0)"
                            />
                            <stop
                              offset="50%"
                              stopColor="rgba(255, 255, 255, 0.85)"
                            />
                            <stop
                              offset="100%"
                              stopColor="rgba(255, 255, 255, 0)"
                            />
                          </linearGradient>

                          <clipPath id="recorteSilhuetaEscudo">
                            <path
                              d="M 0 -140
                                                               C 72 -140, 125 -96, 133 -36
                                                               C 96 -32, 74 -18, 74 0
                                                               C 74 18, 96 32, 133 36
                                                               C 125 96, 72 140, 0 146
                                                               C -72 140, -125 96, -133 36
                                                               C -96 32, -74 18, -74 0
                                                               C -74 -18, -96 -32, -133 -36
                                                               C -125 -96, -72 -140, 0 -140 Z"
                            />
                          </clipPath>
                        </defs>

                        <g transform="translate(160, 170)">
                          <circle
                            cx="0"
                            cy="0"
                            r="142"
                            fill="none"
                            stroke="rgba(214, 248, 178, 0.85)"
                            strokeWidth="2"
                            strokeDasharray="12 8"
                            className="giroLentoCSS"
                          />

                          <path
                            d="M 0 -140
                                                           C 72 -140, 125 -96, 133 -36
                                                           C 96 -32, 74 -18, 74 0
                                                           C 74 18, 96 32, 133 36
                                                           C 125 96, 72 140, 0 146
                                                           C -72 140, -125 96, -133 36
                                                           C -96 32, -74 18, -74 0
                                                           C -74 -18, -96 -32, -133 -36
                                                           C -125 -96, -72 -140, 0 -140 Z"
                            fill="url(#escudoCamadaExternaFloral)"
                            stroke="url(#bordaOuroBotanicoLeve)"
                            strokeWidth="6.5"
                            strokeLinejoin="round"
                          />

                          <path
                            d="M 0 -120
                                                           C 60 -120, 104 -84, 112 -39
                                                           C 81 -34, 61 -19, 61 0
                                                           C 61 19, 81 34, 112 39
                                                           C 104 84, 60 122, 0 127
                                                           C -60 122, -104 84, -112 39
                                                           C -81 34, -61 19, -61 0
                                                           C -61 -19, -81 -34, -112 -39
                                                           C -104 -84, -60 -120, 0 -120 Z"
                            fill="url(#escudoDegrauMedioFloral)"
                            stroke="rgba(255, 255, 255, 0.96)"
                            strokeWidth="2.6"
                            strokeLinejoin="round"
                          />

                          <circle
                            cx="0"
                            cy="0"
                            r="94"
                            fill="url(#escudoCamaraInternaFloral)"
                            stroke="url(#bordaOuroBotanicoLeve)"
                            strokeWidth="3.5"
                          />

                          <circle
                            cx="0"
                            cy="0"
                            r="82"
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.92)"
                            strokeWidth="1.8"
                            strokeDasharray="10 6"
                            className="giroReversoLentoCSS"
                          />

                          <path
                            d="M 0 -116 C 52 -116, 92 -86, 102 -44 C 66 -24, -66 -24, -102 -44 C -92 -86, -52 -116, 0 -116 Z"
                            fill="url(#reflexoVidroTopoEscudo)"
                          />

                          <motion.path
                            d="M 128 -35 C 94 -30, 73 -17, 73 0 C 73 17, 94 30, 128 35 M 74 0 L 112 -39 M 74 0 L 112 39"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="3.8"
                            strokeLinecap="round"
                            animate={{
                              opacity: correnteDirAtiva ? 1 : 0.32,
                            }}
                            transition={{ duration: 0.55 }}
                          />
                          <motion.path
                            d="M -128 -35 C -94 -30, -73 -17, -73 0 C -73 17, -94 30, -128 35 M -74 0 L -112 -39 M -74 0 L -112 39"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="3.8"
                            strokeLinecap="round"
                            animate={{
                              opacity: correnteEsqAtiva ? 1 : 0.32,
                            }}
                            transition={{ duration: 0.55 }}
                          />

                          {[0, 45, 135, 180, 225, 315].map((ang) => (
                            <g key={`gema-${ang}`} transform={`rotate(${ang})`}>
                              <circle
                                cx="0"
                                cy="-108"
                                r="4.5"
                                fill="#ffffff"
                                stroke="#a2d690"
                                strokeWidth="1.5"
                              />
                            </g>
                          ))}

                          <g clipPath="url(#recorteSilhuetaEscudo)">
                            <motion.rect
                              x="-240"
                              y="-180"
                              width="95"
                              height="360"
                              fill="url(#faixaSheenEscudo)"
                              transform="rotate(24)"
                              initial={{ x: -240 }}
                              animate={
                                guardaDesperta ? { x: 260 } : { x: -240 }
                              }
                              transition={{
                                duration: 1.65,
                                ease: "easeInOut",
                              }}
                            />
                          </g>

                          <g transform="translate(0, -135)">
                            <path
                              d="M 0 -15 C 6 -7, 10 -1, 0 11 C -10 -1, -6 -7, 0 -15 Z"
                              fill="url(#bordaOuroBotanicoLeve)"
                              stroke="#ffffff"
                              strokeWidth="1.8"
                            />
                            <path
                              d="M -12 3 C -18 -4, -14 -10, -5 -4 C -7 1, -9 3, -12 3 Z"
                              fill="#dcf6c8"
                              stroke="#ffffff"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M 12 3 C 18 -4, 14 -10, 5 -4 C 7 1, 9 3, 12 3 Z"
                              fill="#dcf6c8"
                              stroke="#ffffff"
                              strokeWidth="1.2"
                            />
                          </g>
                          <g transform="translate(0, 141)">
                            <path
                              d="M 0 13 C 6 5, 9 0, 0 -9 C -9 0, -6 5, 0 13 Z"
                              fill="url(#bordaOuroBotanicoLeve)"
                              stroke="#ffffff"
                              strokeWidth="1.8"
                            />
                          </g>
                        </g>
                      </svg>

                      <motion.div
                        className="medalhaoLogoCentroEscudo"
                        animate={
                          guardaDesperta ? { scale: 1.04 } : { scale: 1 }
                        }
                        transition={{
                          duration: 1.2,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <svg
                          viewBox="-100 -100 200 200"
                          className="molduraReliquiaLogoSVG"
                        >
                          <defs>
                            <linearGradient
                              id="gradAroIntegradoLogoLeve"
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop offset="0%" stopColor="#ffffff" />
                              <stop offset="42%" stopColor="#f8f2d2" />
                              <stop offset="78%" stopColor="#ccebb8" />
                              <stop offset="100%" stopColor="#98cc86" />
                            </linearGradient>
                          </defs>

                          <circle
                            cx="0"
                            cy="0"
                            r="94"
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.94)"
                            strokeWidth="1.8"
                            strokeDasharray="6 5"
                            className="giroReversoLentoCSS"
                          />

                          <circle
                            cx="0"
                            cy="0"
                            r="85"
                            fill="none"
                            stroke="url(#gradAroIntegradoLogoLeve)"
                            strokeWidth="9"
                          />

                          <circle
                            cx="0"
                            cy="0"
                            r="79"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="2.2"
                          />

                          {[45, 135, 225, 315].map((ang) => (
                            <g
                              key={`pino-aro-${ang}`}
                              transform={`rotate(${ang})`}
                            >
                              <circle
                                cx="0"
                                cy="-85"
                                r="3.5"
                                fill="#ffffff"
                                stroke="#98cc86"
                                strokeWidth="1.2"
                              />
                            </g>
                          ))}

                          {[0, 90, 180, 270].map((ang) => (
                            <g
                              key={`garra-cardeal-${ang}`}
                              transform={`rotate(${ang})`}
                            >
                              <path
                                d="M 0 -97 L 8 -84 L 0 -75 L -8 -84 Z"
                                fill="#f8f2d2"
                                stroke="#ffffff"
                                strokeWidth="1.6"
                                strokeLinejoin="round"
                              />
                              <circle cx="0" cy="-85" r="2.5" fill="#a8d896" />
                            </g>
                          ))}
                        </svg>

                        <div className="interiorBrancoLogoEscudo">
                          {instituicao.foto ? (
                            <img
                              src={instituicao.foto}
                              alt={instituicao.nome}
                              className="imagemLogoCentroEscudo"
                            />
                          ) : (
                            <span className="iniciaisLogoCentroEscudo">
                              {obterIniciais(instituicao.nome)}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    </motion.div>
                  </div>

                  <div className="areaTextoBaseEscudo">
                    <AnimatePresence>
                      {mostrarNomeInstituicao && (
                        <motion.div
                          key="bloco-base-instituicao"
                          className="blocoTituloInferior"
                          initial={{
                            opacity: 0,
                            y: 18,
                            scale: 1.12,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: [1.12, 0.99, 1],
                          }}
                          transition={{
                            duration: 1.35,
                            times: [0, 0.68, 1],
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <div className="haloContrasteTexto" />

                          <span className="rotuloVoceSeJuntou">
                            Você se juntou à instituição
                          </span>

                          <h1 className="nomeInstituicaoBaseEscudo">
                            {instituicao.nome}
                          </h1>

                          <motion.div
                            className="linhaLocalOrnamental"
                            initial={{
                              opacity: 0,
                              y: 6,
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                            }}
                            transition={{
                              delay: 0.3,
                              duration: 1.05,
                              ease: "easeOut",
                            }}
                          >
                            <span className="tracoOrnamentalBase" />
                            <span className="localInstituicaoBaseEscudo">
                              {instituicao.tipo} • {instituicao.local}
                            </span>
                            <span className="tracoOrnamentalBase" />
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default TransicaoJuntarInstituicao;
