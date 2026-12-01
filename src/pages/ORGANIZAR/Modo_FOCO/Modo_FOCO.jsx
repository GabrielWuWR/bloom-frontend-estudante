import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./Modo_FOCO.css";

import BotaoVoltar from "../../../components/Gerais/Cabecalho/BotaoVoltar/BotaoVoltar";
import Icone from "../../../components/Gerais/Icone/Icone";
import {
  obterEstadoAtualPomodoro,
  obterTarefasPomodoro,
  atualizarEstadoAtualPomodoro,
  obterConfiguracaoPomodoro,
  salvarTarefasPomodoro,
} from "../../../js/Rotas_ORGANIZAR/Rotas_POMODORO.js";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";
import { obterMusicasBiblioteca } from "../../../js/Rotas_ORGANIZAR/Rotas_MUSICAS.js";

import videoFundo from "../../../img/fundoAnimado.mp4";
import iconeTomate from "../../../img/icones/pomodoroIcone.svg";
import iconeCheck from "../../../img/icones/checkIcone.svg";
import iconeFolhinha from "../../../img/icones/folhas/varianteTRES.svg";

const MODOS = [
  {
    id: "pomodoro",
    label: "Pomodoro",
    duracaoPadrao: 25 * 60,
    classeForte: "containerVerde",
    classeClara: "containerVerdeClaro",
    corTexto: "#14331e",
    corHalo: "rgba(82, 183, 136, 0.28)",
    corCipo: "rgba(184, 242, 114, 0.75)",
    corBarra1: "#c5f786",
    corBarra2: "#52b788",
    corBarra3: "#235c3f",
    corFolha1: "#b8f272",
    corFolha2: "#56ab2f",
    corFolha3: "#1e6b34",
    corFlorExterna: "rgba(215, 255, 190, 0.85)",
    corMiolo: "#ffdf70",
  },
  {
    id: "pausaRapida",
    label: "Pausa rápida",
    duracaoPadrao: 5 * 60,
    classeForte: "containerAmarelo",
    classeClara: "containerAmareloClaro",
    corTexto: "#453204",
    corHalo: "rgba(218, 172, 62, 0.25)",
    corCipo: "rgba(255, 232, 158, 0.7)",
    corBarra1: "#fff0b8",
    corBarra2: "#d4a73f",
    corBarra3: "#7d5810",
    corFolha1: "#ffe89e",
    corFolha2: "#d4a73f",
    corFolha3: "#8c6514",
    corFlorExterna: "rgba(255, 240, 195, 0.85)",
    corMiolo: "#ffae36",
  },
  {
    id: "pausaLonga",
    label: "Pausa longa",
    duracaoPadrao: 15 * 60,
    classeForte: "containerVermelho",
    classeClara: "containerVermelhoClaro",
    corTexto: "#420e0e",
    corHalo: "rgba(214, 90, 90, 0.25)",
    corCipo: "rgba(255, 185, 185, 0.7)",
    corBarra1: "#ffc7c7",
    corBarra2: "#d65a5a",
    corBarra3: "#781f1f",
    corFolha1: "#ffb3b3",
    corFolha2: "#d65a5a",
    corFolha3: "#822424",
    corFlorExterna: "rgba(255, 215, 215, 0.85)",
    corMiolo: "#ffd166",
  },
];

const formatarSegundos = (msTotais) => {
  const segundosTotais = Math.ceil(msTotais / 1000);
  const min = Math.floor(segundosTotais / 60);
  const seg = segundosTotais % 60;
  return `${min}:${String(seg).padStart(2, "0")}`;
};

function Modo_FOCO() {
  const navigate = useNavigate();

  const [modoId, setModoId] = useState("pomodoro");
  const [tempoRestanteMs, setTempoRestanteMs] = useState(25 * 60 * 1000);
  const [tempoTotalMs, setTempoTotalMs] = useState(25 * 60 * 1000);
  const [estaRodando, setEstaRodando] = useState(false);
  const [animacaoPronta, setAnimacaoPronta] = useState(false);
  const [transicaoAtiva, setTransicaoAtiva] = useState(true);

  const [tarefas, setTarefas] = useState([]);
  const [indiceTarefaAtual, setIndiceTarefaAtual] = useState(0);
  const [todasTarefasConcluidas, setTodasTarefasConcluidas] = useState(false);
  const [configuracaoTimers, setConfiguracaoTimers] = useState({
    estudo: 25,
    pausaRapida: 5,
    pausaLonga: 15,
  });

  const audioRef = useRef(null);
  const [musicas, setMusicas] = useState([]);
  const [musicaAtivaId, setMusicaAtivaId] = useState(null);
  const [tocandoMusica, setTocandoMusica] = useState(false);
  const [segundosAtuais, setSegundosAtuais] = useState(0);
  const musicaAtiva = musicas.find((m) => m.id === musicaAtivaId) || null;

  const duracaoTotalSegundos = useMemo(() => {
    if (!musicaAtiva?.duracao) return 180;
    const partes = musicaAtiva.duracao.split(":").map(Number);
    return partes.length === 2 ? partes[0] * 60 + partes[1] : 180;
  }, [musicaAtiva?.duracao]);

  useEffect(() => {
    obterMusicasBiblioteca().then((dados) => {
      if (dados && dados.length > 0) {
        setMusicas(dados);
        setMusicaAtivaId(dados[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (tocandoMusica && audioRef.current) {
      audioRef.current
        .play()
        .catch((e) => console.log("Aguardando interação:", e));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [tocandoMusica, musicaAtivaId]);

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
      ? (segundosAtuais / duracaoTotalSegundos) * 100
      : 0;

  useEffect(() => {
    const timerAnimacao = setTimeout(() => setAnimacaoPronta(true), 120);
    const timerTransicao = setTimeout(() => setTransicaoAtiva(false), 1500);

    obterEstadoAtualPomodoro()
      .then((dados) => {
        if (dados) {
          setModoId(dados.modoAtual || "pomodoro");
          obterConfiguracaoPomodoro().then(setConfiguracaoTimers);
          setEstaRodando(Boolean(dados.rodando));
          setTempoTotalMs((dados.tempoTotal || 25 * 60) * 1000);
          setTempoRestanteMs((dados.tempoRestante ?? dados.tempoTotal) * 1000);
        }
      })
      .catch((erro) => console.error("Erro ao carregar o estado:", erro));

    obterTarefasPomodoro()
      .then((lista) => {
        if (lista && lista.length > 0) {
          const pendentes = lista.filter((t) => !t.concluida);
          if (pendentes.length > 0) {
            setTarefas(pendentes);
            setTodasTarefasConcluidas(false);
          } else {
            setTodasTarefasConcluidas(true);
          }
        } else {
          setTodasTarefasConcluidas(true);
        }
      })
      .catch((erro) => console.error("Erro ao carregar as tarefas:", erro));

    return () => {
      clearTimeout(timerAnimacao);
      clearTimeout(timerTransicao);
    };
  }, []);

  const tarefaAtual = tarefas[indiceTarefaAtual] || {
    nome: "Nenhuma tarefa cadastrada",
    cicloAtual: 1,
    ciclosTotais: 1,
    concluida: false,
  };
  const cicloAtual = tarefaAtual.cicloAtual || 1;
  const totalCiclos = tarefaAtual.ciclosTotais || 4;

  const modosDinâmicos = useMemo(() => {
    return MODOS.map((m) => {
      let duracaoPadrao = m.duracaoPadrao;
      if (m.id === "pomodoro") duracaoPadrao = configuracaoTimers.estudo * 60;
      if (m.id === "pausaRapida")
        duracaoPadrao = configuracaoTimers.pausaRapida * 60;
      if (m.id === "pausaLonga")
        duracaoPadrao = configuracaoTimers.pausaLonga * 60;
      return { ...m, duracaoPadrao };
    });
  }, [configuracaoTimers]);

  const modoAtual =
    modosDinâmicos.find((m) => m.id === modoId) || modosDinâmicos[0];
  const isFoco = modoId === "pomodoro";

  const concluirTarefaAnimada = async () => {
    if (!tarefaAtual.id || tarefaAtual.concluida || todasTarefasConcluidas)
      return;
    try {
      const lista = await obterTarefasPomodoro();
      const atualizadas = lista.map((t) =>
        String(t.id) === String(tarefaAtual.id)
          ? { ...t, concluida: true, cicloAtual: t.ciclosTotais }
          : t,
      );
      await salvarTarefasPomodoro(atualizadas);
      const pendentes = atualizadas.filter((t) => !t.concluida);
      setTarefas(pendentes);
      setIndiceTarefaAtual(0);
      setTodasTarefasConcluidas(pendentes.length === 0);
      setTransicaoAtiva(true);
      const duracaoInicial = configuracaoTimers.estudo * 60;
      await atualizarEstadoAtualPomodoro({
        modoAtual: "pomodoro",
        tempoTotal: duracaoInicial,
        tempoRestante: duracaoInicial,
        rodando: false,
        tarefaAtualId: pendentes[0]?.id ?? null,
      });
      setModoId("pomodoro");
      setTempoTotalMs(duracaoInicial * 1000);
      setTempoRestanteMs(duracaoInicial * 1000);
      setEstaRodando(false);
      setTimeout(() => setTransicaoAtiva(false), 1200);
    } catch (erro) {
      console.error("Não foi possível concluir a tarefa:", erro);
    }
  };

  // Modo Foco usa o mesmo relógio persistente do Pomodoro e do painel geral.
  // O cálculo por Date.now() evita zerar ao navegar ou deixar a aba em segundo plano.
  useEffect(() => {
    let ativo = true;
    const sincronizar = () =>
      obterEstadoAtualPomodoro()
        .then((estado) => {
          if (!ativo) return;
          setModoId(estado.modoAtual);
          setTempoTotalMs(estado.tempoTotal * 1000);
          setTempoRestanteMs(estado.tempoRestante * 1000);
          setEstaRodando(Boolean(estado.rodando));
        })
        .catch(console.error);
    sincronizar();
    const id = setInterval(sincronizar, 500);
    const desinscrever = escutarDadosOffline((recurso) => {
      if (recurso === "pomodoroTarefas" || recurso === "*")
        obterTarefasPomodoro().then((lista) => {
          if (ativo) {
            const pendentes = lista.filter((t) => !t.concluida);
            setTarefas(pendentes);
            setIndiceTarefaAtual(0);
            setTodasTarefasConcluidas(pendentes.length === 0);
          }
        });
    });
    return () => {
      ativo = false;
      clearInterval(id);
      desinscrever();
    };
  }, []);

  const fracaoDecorrida =
    (tempoTotalMs - tempoRestanteMs) / Math.max(1, tempoTotalMs);
  const fracaoRestante = tempoRestanteMs / Math.max(1, tempoTotalMs);

  const progressoReal = isFoco
    ? Math.min(100, Math.max(0, fracaoDecorrida * 100))
    : Math.min(100, Math.max(0, fracaoRestante * 100));

  const progressoCircular =
    animacaoPronta && !todasTarefasConcluidas ? progressoReal : 0;

  const centro = 190;
  const raio = 166;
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
        cardinal: i % 15 === 0,
      })),
    [],
  );

  const ciposDoAnel = useMemo(() => {
    const segmentos = 8;
    return Array.from({ length: segmentos }).map((_, i) => {
      const angInicio = i * (360 / segmentos) - 90;
      const angMeio = angInicio + 22.5;
      const angFim = angInicio + 44;
      const rad = (g) => (g * Math.PI) / 180;
      const r1 = raio - 4,
        rCtrl = i % 2 === 0 ? raio + 12 : raio - 12,
        r2 = raio + 4;
      return {
        id: i,
        d: `M ${centro + r1 * Math.cos(rad(angInicio))} ${centro + r1 * Math.sin(rad(angInicio))} Q ${centro + rCtrl * Math.cos(rad(angMeio))} ${centro + rCtrl * Math.sin(rad(angMeio))} ${centro + r2 * Math.cos(rad(angFim))} ${centro + r2 * Math.sin(rad(angFim))}`,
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
  }, [centro, raio]);

  const particulasFolhas = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        id: i,
        left: `${(i * 7.5 + 3) % 96}%`,
        delay: -((i * 1.3) % 12),
        duracao: 13 + (i % 5) * 3,
        tamanho: 16 + (i % 4) * 6,
        desvioX: (i % 2 === 0 ? 1 : -1) * (45 + (i % 3) * 25),
        rotacaoInicial: (i * 40) % 360,
      })),
    [],
  );

  const particulasLuz = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        id: i,
        left: `${(i * 6.3 + 5) % 94}%`,
        top: `${(i * 11 + 10) % 85}%`,
        delay: -((i * 0.7) % 6),
        duracao: 5 + (i % 4) * 2,
        tamanho: 4 + (i % 3) * 3,
      })),
    [],
  );

  const gapSize = 100 / totalCiclos;
  const porcentagemBarraLinear = isFoco
    ? (cicloAtual - 1) * gapSize + fracaoDecorrida * gapSize
    : cicloAtual * gapSize;

  const minutosRestantesTarefa = Math.max(
    1,
    Math.ceil(tempoRestanteMs / 60000),
  );

  const classeGatilhoTransicao = transicaoAtiva ? "transicaoSuave" : "";

  return (
    <div
      className="paginaModoFoco"
      style={{
        "--textoDinamico": modoAtual.corTexto,
        "--haloDinamico": modoAtual.corHalo,
      }}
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

      <video autoPlay loop muted playsInline className="videoFundoFoco">
        <source src={videoFundo} type="video/mp4" />
      </video>
      <div className="camadaParticulasFoco">
        {particulasFolhas.map((p) => (
          <motion.div
            key={`folha-${p.id}`}
            className="particulaFolha"
            style={{ left: p.left, width: p.tamanho, height: p.tamanho }}
            initial={false}
            animate={{
              y: ["-8vh", "110vh"],
              x: [0, p.desvioX, -p.desvioX * 0.5, p.desvioX * 0.8],
              rotate: [
                p.rotacaoInicial,
                p.rotacaoInicial + 120,
                p.rotacaoInicial + 240,
                p.rotacaoInicial + 360,
              ],
              opacity: [0, 0.95, 0.95, 0],
            }}
            transition={{
              duration: p.duracao,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear",
            }}
          >
            <svg viewBox="0 0 80 80" width="100%" height="100%">
              <defs>
                <linearGradient
                  id={`gradParticula-${p.id}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor={modoAtual.corFolha1} />
                  <stop offset="55%" stopColor={modoAtual.corFolha2} />
                  <stop offset="100%" stopColor={modoAtual.corFolha3} />
                </linearGradient>
              </defs>
              <path
                d="M72 8 C38 8, 10 26, 10 66 C50 66, 68 38, 72 8 Z"
                fill={`url(#gradParticula-${p.id})`}
                stroke="rgba(255, 255, 255, 0.85)"
                strokeWidth="2"
              />
              <path
                d="M68 12 C40 12, 18 25, 15 52 C32 40, 52 24, 68 12 Z"
                fill="rgba(255, 255, 255, 0.32)"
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
            </svg>
          </motion.div>
        ))}
        {particulasLuz.map((luz) => (
          <motion.div
            key={`luz-${luz.id}`}
            className="particulaLuz"
            style={{
              left: luz.left,
              top: luz.top,
              width: luz.tamanho,
              height: luz.tamanho,
            }}
            animate={{
              y: [0, -35, 0],
              x: [0, 12, 0],
              opacity: [0.35, 0.9, 0.35],
              scale: [0.8, 1.3, 0.8],
            }}
            transition={{
              duration: luz.duracao,
              repeat: Infinity,
              delay: luz.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <div className="wrapperBotaoFoco">
        <BotaoVoltar />
      </div>

      <div className="layoutCentralFoco">
        <div className="painelLateralFoco">
          <div className="cardTarefaFoco liquid">
            <header className="cabecalhoCardFoco">
              <Icone imagem={iconeCheck} largura="2.7rem" altura="2.7rem" />
              <span>Agora</span>
            </header>
            <div className="containerAnimacaoTarefa">
              <AnimatePresence mode="popLayout" initial={false}>
                {todasTarefasConcluidas ? (
                  <motion.div
                    key="todasConcluidas"
                    initial={{ opacity: 0, y: 15, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      y: -15,
                      filter: "blur(4px)",
                      position: "absolute",
                    }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="textosTarefaFoco"
                  >
                    <h3>Sessão concluída!</h3>
                    <p>Você completou toda a sua lista.</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={tarefaAtual.id}
                    initial={{ opacity: 0, y: 15, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      y: -15,
                      filter: "blur(4px)",
                      position: "absolute",
                    }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="textosTarefaFoco"
                  >
                    <h3
                      className={tarefaAtual.concluida ? "tarefaRiscada" : ""}
                    >
                      {tarefaAtual.nome}
                    </h3>
                    <p>
                      {tarefaAtual.concluida
                        ? "Sessão reiniciando..."
                        : `Termina em ${minutosRestantesTarefa} min`}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {todasTarefasConcluidas ? (
              <button
                type="button"
                className="btnConcluirTarefa containerVerdeClaro btnCriarNova liquid"
                onClick={() => navigate("/estudar/pomodoro")}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Criar nova tarefa</span>
              </button>
            ) : (
              <button
                type="button"
                className={`btnConcluirTarefa ${modoAtual.classeForte} liquid`}
                onClick={concluirTarefaAnimada}
                disabled={tarefaAtual.concluida}
              >
                <span className="iconeCheckCirculoBranco">
                  {tarefaAtual.concluida ? (
                    <motion.svg
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </motion.svg>
                  ) : (
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1e4620"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                <span>
                  {tarefaAtual.concluida ? "Concluída" : "Concluir tarefa"}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="painelMeioFoco">
          <div className="containerRelogioFoco">
            <div
              className={`haloAtmosfericoFoco ${!estaRodando && !todasTarefasConcluidas ? "haloPausado" : ""}`}
            />
            <div
              className={`circuloTimerFoco liquid ${!estaRodando && !todasTarefasConcluidas ? "relogioPausado" : ""}`}
            >
              <svg className="svgProgressoAnelFoco" viewBox="0 0 380 380">
                <defs>
                  <filter
                    id="glowCinematicoFoco"
                    x="-35%"
                    y="-35%"
                    width="170%"
                    height="170%"
                  >
                    <feGaussianBlur stdDeviation="4.5" result="blur" />
                    <feComposite
                      in="SourceGraphic"
                      in2="blur"
                      operator="over"
                    />
                  </filter>
                  <linearGradient
                    id="gradBarraDinamicaFoco"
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
                    id="gradFolhaDetalhadaFoco"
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
                    id="reflexoVidroFolhaFoco"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
                    <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                  </linearGradient>
                  <radialGradient
                    id="brilhoMioloFlorFoco"
                    cx="50%"
                    cy="50%"
                    r="50%"
                  >
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor={modoAtual.corMiolo} />
                    <stop offset="100%" stopColor="rgba(255, 223, 112, 0)" />
                  </radialGradient>
                </defs>
                <circle
                  cx={centro}
                  cy={centro}
                  r={raio}
                  className="circuloFundoAnelFoco"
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
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      pathLength="1"
                      strokeDasharray="1"
                      strokeDashoffset={1 - progressoNoCipo}
                      className={`trilhaCipoFoco ${classeGatilhoTransicao}`}
                    />
                  );
                })}
                {!todasTarefasConcluidas && (
                  <circle
                    cx={centro}
                    cy={centro}
                    r={raio}
                    className={`circuloProgressoAnelFoco ${classeGatilhoTransicao}`}
                    stroke="url(#gradBarraDinamicaFoco)"
                    strokeDasharray={circunferencia}
                    strokeDashoffset={offsetCirculo}
                    filter="url(#glowCinematicoFoco)"
                  />
                )}

                {decoracoesDoAnel.map((decor) => {
                  const visivel =
                    !todasTarefasConcluidas &&
                    progressoCircular >= decor.limiteProgresso;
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
                                    scale: [
                                      decor.escala,
                                      decor.escala * 0.9,
                                      0.15,
                                    ],
                                    opacity: [1, 0.85, 0],
                                    transition: {
                                      duration: 4.5,
                                      ease: [0.25, 1, 0.5, 1],
                                    },
                                  }
                                : {
                                    scale: 0,
                                    opacity: 0,
                                    transition: {
                                      duration: 0.6,
                                      ease: "easeOut",
                                    },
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
                                  fill="url(#gradFolhaDetalhadaFoco)"
                                  stroke="rgba(255, 255, 255, 0.85)"
                                  strokeWidth="2"
                                />
                                <path
                                  d="M68 12 C40 12, 18 25, 15 52 C32 40, 52 24, 68 12 Z"
                                  fill="url(#reflexoVidroFolhaFoco)"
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
                                    fill="url(#gradFolhaDetalhadaFoco)"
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
                                    fill="url(#gradFolhaDetalhadaFoco)"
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
                                  fill="url(#brilhoMioloFlorFoco)"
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
                                  filter="url(#glowCinematicoFoco)"
                                />
                              </g>
                            )}
                          </motion.g>
                        )}
                      </AnimatePresence>
                    </g>
                  );
                })}

                {!todasTarefasConcluidas &&
                  progressoCircular > 0.3 &&
                  progressoCircular < 99.7 && (
                    <g
                      className="grupoPontaGuiaFoco"
                      style={{
                        transform: `rotate(${anguloPontaGraus}deg)`,
                        transformOrigin: `${centro}px ${centro}px`,
                      }}
                    >
                      <circle
                        cx={centro}
                        cy={centro - raio}
                        r="7.5"
                        fill="rgba(255, 255, 255, 0.35)"
                        filter="url(#glowCinematicoFoco)"
                      />
                      <circle
                        cx={centro}
                        cy={centro - raio}
                        r="4.2"
                        fill="#ffffff"
                      />
                    </g>
                  )}
              </svg>
              <div className="anelInternoTimerFoco">
                <svg className="svgMarcacoesInternasFoco" viewBox="0 0 220 220">
                  {marcacoesRelogio.map((m) => (
                    <line
                      key={m.id}
                      x1="110"
                      y1={m.cardinal ? "6" : m.principal ? "8" : "10"}
                      x2="110"
                      y2={m.cardinal ? "16" : m.principal ? "14" : "12.5"}
                      stroke={
                        m.cardinal
                          ? "rgba(255, 255, 255, 0.85)"
                          : "rgba(255, 255, 255, 0.5)"
                      }
                      strokeWidth={m.cardinal ? "2" : m.principal ? "1.5" : "1"}
                      strokeLinecap="round"
                      transform={`rotate(${m.angulo} 110 110)`}
                    />
                  ))}
                </svg>
                <div className="iconeTopoTimerFoco">
                  <Icone
                    imagem={iconeTomate}
                    largura="3.5rem"
                    altura="3.5rem"
                  />
                </div>
                <h1 className="tempoFoco">
                  {formatarSegundos(tempoRestanteMs)}
                </h1>
                {todasTarefasConcluidas ? (
                  <div
                    style={{ height: "13px", marginBottom: "0.95rem" }}
                  ></div>
                ) : (
                  <div className="barraProgressoFoco">
                    <div
                      className={`progressoPreenchidoFoco ${modoAtual.classeClara} ${classeGatilhoTransicao}`}
                      style={{ width: `${progressoCircular}%` }}
                    />
                  </div>
                )}
                <div
                  style={{
                    height: "1.5rem",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={
                        todasTarefasConcluidas
                          ? "fim"
                          : `${cicloAtual}-${totalCiclos}`
                      }
                      initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{
                        opacity: 0,
                        y: -8,
                        filter: "blur(3px)",
                        position: "absolute",
                      }}
                      transition={{ duration: 0.3 }}
                      className="textoCicloFoco"
                    >
                      {todasTarefasConcluidas
                        ? "Pomodoro finalizado"
                        : `Ciclo ${cicloAtual} de ${totalCiclos}`}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
          <div className="trilhaCiclosFoco liquid">
            <img src={iconeFolhinha} alt="" className="iconeFolhaTrilha" />
            <div className="conteudoDireitaTrilhaFoco">
              {!todasTarefasConcluidas && (
                <div className="trilhaCiclosLinhaWrapper">
                  <div className="linhaCiclosFundoFoco" />
                  <div
                    className={`linhaCiclosProgressoFoco ${modoAtual.classeClara} ${classeGatilhoTransicao}`}
                    style={{ width: `${porcentagemBarraLinear}%` }}
                  />
                  <div className="wrapperEtapasTimelineFoco">
                    {Array.from({ length: totalCiclos + 1 }).map((_, index) => {
                      const isStart = index === 0;
                      const isPausaLonga = index === totalCiclos;
                      const corDescansoClass = isPausaLonga
                        ? "descansoLongo"
                        : "descansoRapido";
                      const isPast = cicloAtual > index;
                      const isActivePause = !isFoco && cicloAtual === index;
                      return (
                        <div key={index} className="grupoPontoTimelineFoco">
                          {isStart ? (
                            <div
                              className={`bolinhaCicloFoco concluida ${modoAtual.classeClara}`}
                            >
                              <div className="pontoBrancoInicioFoco" />
                            </div>
                          ) : (
                            <div
                              className={`bolinhaCicloFoco comBorda ${isPast ? "passado" : "futuro"}`}
                            >
                              {isActivePause && (
                                <div
                                  className={`preenchimentoPausaLiquidoFoco ${corDescansoClass}`}
                                  style={{
                                    height: `${(1 - fracaoRestante) * 100}%`,
                                  }}
                                />
                              )}
                              {!isPast && !isActivePause && (
                                <div
                                  className={`bolinhaIndicadoraInternaFoco ${corDescansoClass}`}
                                />
                              )}
                              {isPast && (
                                <div
                                  className={`preenchimentoPassadoFoco ${modoAtual.classeClara}`}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="containerTextoStatusCiclo">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={
                      todasTarefasConcluidas
                        ? "fim"
                        : !estaRodando
                          ? "pausa"
                          : !isFoco
                            ? "descanso"
                            : "foco"
                    }
                    initial={{ opacity: 0, y: 5, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      y: -5,
                      filter: "blur(2px)",
                      position: "absolute",
                    }}
                    transition={{ duration: 0.25 }}
                    className="textoStatusCiclo"
                  >
                    {todasTarefasConcluidas
                      ? "Todas as tarefas completas!"
                      : !estaRodando
                        ? "Sessão pausada"
                        : !isFoco
                          ? "Pausa merecida"
                          : "Ciclo em andamento"}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>
          {!todasTarefasConcluidas && (
            <button
              type="button"
              className="btnPausarSessao liquid"
              onClick={() => {
                const proximo = !estaRodando;
                setEstaRodando(proximo);
                atualizarEstadoAtualPomodoro({ rodando: proximo });
              }}
            >
              <div className="iconePausaContainer">
                <AnimatePresence mode="wait">
                  {estaRodando ? (
                    <motion.svg
                      key="pause"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.2 }}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <rect x="6" y="4" width="4" height="16" rx="1.2" />
                      <rect x="14" y="4" width="4" height="16" rx="1.2" />
                    </motion.svg>
                  ) : (
                    <motion.svg
                      key="play"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.2 }}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M7.5 5.2c0-1.1 1.2-1.8 2.1-1.2l10.2 6.8c.8.6.8 1.8 0 2.4L9.6 20c-.9.6-2.1-.1-2.1-1.2V5.2z" />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </div>
              <div className="textoBotaoPausaWrapper">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={estaRodando ? "pausar" : "retomar"}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5, position: "absolute" }}
                    transition={{ duration: 0.2 }}
                  >
                    {estaRodando ? "Pausar sessão" : "Retomar sessão"}
                  </motion.span>
                </AnimatePresence>
              </div>
            </button>
          )}
        </div>

        <div className="painelLateralFoco">
          <div className="cardMusicaFoco liquid">
            {musicaAtiva ? (
              <>
                <div className="topoMusicaFoco">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={musicaAtiva.id}
                      src={musicaAtiva.capa}
                      alt={musicaAtiva.titulo}
                      className="capaMusicaFoco"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.3 }}
                    />
                  </AnimatePresence>

                  <div className="colunaDireitaMusicaFoco">
                    <div className="textosMusicaFoco">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={musicaAtiva.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.2 }}
                        >
                          <h4>{musicaAtiva.titulo}</h4>
                          <p>{musicaAtiva.artista}</p>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="controlesMidiaFoco">
                      <button
                        type="button"
                        className="btnControleFoco"
                        onClick={lidarMusicaAnterior}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <rect x="4" y="5" width="3.2" height="14" rx="1.2" />
                          <path d="M19.2 5.4c.9-.6 2.1.1 2.1 1.2v10.8c0 1.1-1.2 1.8-2.1 1.2l-8.4-5.4c-.8-.6-.8-1.8 0-2.4l8.4-5.4z" />
                        </svg>
                      </button>

                      <div className="anelPlayMusicaFoco">
                        <button
                          type="button"
                          className="btnPlayFoco containerVerde"
                          onClick={() => setTocandoMusica(!tocandoMusica)}
                        >
                          <AnimatePresence mode="wait">
                            {tocandoMusica ? (
                              <motion.svg
                                key="pause"
                                initial={{ opacity: 0, scale: 0.6 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.6 }}
                                transition={{ duration: 0.2 }}
                                width="15"
                                height="15"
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
                                initial={{ opacity: 0, scale: 0.6 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.6 }}
                                transition={{ duration: 0.2 }}
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <path d="M7.5 5.2c0-1.1 1.2-1.8 2.1-1.2l10.2 6.8c.8.6.8 1.8 0 2.4L9.6 20c-.9.6-2.1-.1-2.1-1.2V5.2z" />
                              </motion.svg>
                            )}
                          </AnimatePresence>
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btnControleFoco"
                        onClick={lidarProximaMusica}
                      >
                        <svg
                          width="18"
                          height="18"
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

                <div className="controleProgressoFoco">
                  <div className="temposMusicaFoco">
                    <span>{formatarSegundos(segundosAtuais * 1000)}</span>
                    <span>{musicaAtiva.duracao}</span>
                  </div>
                  <div
                    className="barraProgressoMusicaFoco"
                    onClick={lidarCliqueBarraProgresso}
                  >
                    <div
                      className="progressoMusicaPreenchidoFoco containerVerdeClaro"
                      style={{ width: `${fracaoProgresso}%` }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div
                style={{
                  textAlign: "center",
                  color: "var(--textoEscuro)",
                  opacity: 0.6,
                  fontSize: "0.9rem",
                }}
              >
                Carregando trilha sonora...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Modo_FOCO;
