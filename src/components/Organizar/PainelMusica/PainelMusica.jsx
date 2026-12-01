import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./PainelMusica.css";
import {
  obterMusicasBiblioteca,
  alternarFavoritoMusica,
} from "../../../js/Rotas_ORGANIZAR/Rotas_MUSICAS.js";

const converterDuracaoParaSegundos = (duracaoStr) => {
  if (!duracaoStr) return 180;
  const partes = duracaoStr.split(":").map(Number);
  if (partes.length === 2) return partes[0] * 60 + partes[1];
  return 180;
};

const formatarTempo = (segundosTotais) => {
  const s = Math.max(0, Math.floor(segundosTotais));
  const min = Math.floor(s / 60);
  const seg = s % 60;
  return `${min}:${String(seg).padStart(2, "0")}`;
};

function PainelMusica() {
  const audioRef = useRef(null);

  const [musicas, setMusicas] = useState([]);
  const [musicaAtivaId, setMusicaAtivaId] = useState(null);
  const [estaTocando, setEstaTocando] = useState(false);

  const [segundosAtuais, setSegundosAtuais] = useState(0);
  const [aleatorio, setAleatorio] = useState(false);
  const [modoRepetir, setModoRepetir] = useState(false);

  // Inicializa a lista de músicas da APIAluno
  useEffect(() => {
    obterMusicasBiblioteca()
      .then((dados) => {
        if (dados && dados.length > 0) {
          setMusicas(dados);
          setMusicaAtivaId(dados[0].id);
        }
      })
      .catch((e) => console.warn("Biblioteca musical:", e.message));
  }, []);

  const musicaAtiva = musicas.find((m) => m.id === musicaAtivaId) || null;

  const duracaoTotalSegundos = useMemo(
    () => converterDuracaoParaSegundos(musicaAtiva?.duracao),
    [musicaAtiva?.duracao],
  );

  // Zera o cronômetro ao trocar de música
  useEffect(() => {
    setSegundosAtuais(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  }, [musicaAtivaId]);

  // Sincroniza Play/Pause com a tag de áudio real
  useEffect(() => {
    if (estaTocando && audioRef.current) {
      audioRef.current
        .play()
        .catch((e) => console.log("Aguardando interação do usuário:", e));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [estaTocando, musicaAtivaId]);

  const lidarAtualizacaoTempo = () => {
    if (audioRef.current && estaTocando) {
      setSegundosAtuais(audioRef.current.currentTime);
    }
  };

  const pularParaMusica = (idMusica) => {
    setMusicaAtivaId(idMusica);
    setEstaTocando(true);
  };

  const lidarProximaMusica = () => {
    if (musicas.length === 0) return;
    if (aleatorio && musicas.length > 1) {
      const candidatas = musicas.filter((m) => m.id !== musicaAtivaId);
      const sorteada =
        candidatas[Math.floor(Math.random() * candidatas.length)];
      pularParaMusica(sorteada.id);
    } else {
      const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
      const proximoIdx = (idxAtual + 1) % musicas.length;
      pularParaMusica(musicas[proximoIdx].id);
    }
  };

  const lidarMusicaAnterior = () => {
    if (musicas.length === 0) return;
    const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
    const anteriorIdx = (idxAtual - 1 + musicas.length) % musicas.length;
    pularParaMusica(musicas[anteriorIdx].id);
  };

  const lidarFimDaMusica = () => {
    if (modoRepetir) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else {
      lidarProximaMusica();
    }
  };

  const lidarToggleFavorito = async () => {
    if (!musicaAtiva) return;
    const novoStatus = !musicaAtiva.favorita;

    setMusicas((prev) =>
      prev.map((m) =>
        m.id === musicaAtiva.id ? { ...m, favorita: novoStatus } : m,
      ),
    );

    try {
      await alternarFavoritoMusica(musicaAtiva.id, novoStatus);
    } catch (error) {
      setMusicas((prev) =>
        prev.map((m) =>
          m.id === musicaAtiva.id ? { ...m, favorita: !novoStatus } : m,
        ),
      );
      window.alert(error.message);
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

  // Lógica para pegar as próximas 3 músicas na fila de forma cíclica
  const proximasNaFila = useMemo(() => {
    if (musicas.length <= 1) return [];
    const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
    const fila = [];
    for (let i = 1; i <= 3; i++) {
      const proximoIndex = (idxAtual + i) % musicas.length;
      fila.push(musicas[proximoIndex]);
    }
    return fila;
  }, [musicas, musicaAtivaId]);

  if (!musicaAtiva) return null; // Não renderiza nada enquanto não carregar os dados

  return (
    <div className="painelMusicaContainer">
      {/* ÁUDIO INVISÍVEL */}
      <audio
        ref={audioRef}
        src={musicaAtiva.audio}
        onTimeUpdate={lidarAtualizacaoTempo}
        onEnded={lidarFimDaMusica}
        onError={() => {
          setEstaTocando(false);
        }}
        preload="metadata"
      />

      <div className="capsulaPlayer liquid">
        <div className="topoPlayerMusica">
          <div className="wrapperCapaMusica">
            <AnimatePresence mode="wait">
              <motion.img
                key={musicaAtiva.id}
                src={musicaAtiva.capa}
                alt={musicaAtiva.titulo}
                className="capaMusicaPrincipal"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              />
            </AnimatePresence>
          </div>
          <div className="colunaDireitaTopo">
            <div className="cabecalhoFaixa">
              <div className="textosMusica">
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
              <button
                type="button"
                className="botaoCoracao"
                onClick={lidarToggleFavorito}
                style={{
                  color: musicaAtiva.favorita
                    ? "#1a2e20"
                    : "var(--textoEscuro)",
                  background: musicaAtiva.favorita
                    ? "rgba(255, 255, 255, 0.75)"
                    : "rgba(255, 255, 255, 0.55)",
                  borderColor: musicaAtiva.favorita
                    ? "rgba(26, 46, 32, 0.25)"
                    : "rgba(255, 255, 255, 0.75)",
                }}
              >
                <motion.svg
                  key={musicaAtiva.favorita ? "fav" : "unfav"}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 12 }}
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={musicaAtiva.favorita ? "#1a2e20" : "none"}
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </motion.svg>
              </button>
            </div>
            <div className="controleProgresso">
              <div
                className="barraTrilha"
                onClick={lidarCliqueBarraProgresso}
                style={{ cursor: "pointer" }}
              >
                <div
                  className="barraPreenchida containerVerdeClaro"
                  style={{
                    width: `${fracaoProgresso}%`,
                    transition: "width 0.2s linear",
                  }}
                />
              </div>
              <div className="temposMusica">
                <span>{formatarTempo(segundosAtuais)}</span>
                <span>{musicaAtiva.duracao}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="controlesMidia">
          <button
            type="button"
            className="btnControle"
            onClick={() => setAleatorio(!aleatorio)}
            style={{
              opacity: aleatorio ? 1 : 0.6,
              transform: aleatorio ? "scale(1.1)" : "scale(1)",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="17 3 21 3 21 7" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 17 21 21 17 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
              <line x1="4" y1="4" x2="9" y2="9" />
            </svg>
          </button>

          <button
            type="button"
            className="btnControle"
            onClick={lidarMusicaAnterior}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="4" y="5" width="3.2" height="14" rx="1.2" />
              <path d="M19.2 5.4c.9-.6 2.1.1 2.1 1.2v10.8c0 1.1-1.2 1.8-2.1 1.2l-8.4-5.4c-.8-.6-.8-1.8 0-2.4l8.4-5.4z" />
            </svg>
          </button>

          <div className="anelExternoPlay">
            <button
              type="button"
              className="btnPlay containerVerde"
              onClick={() => setEstaTocando(!estaTocando)}
            >
              <AnimatePresence mode="wait" initial={false}>
                {estaTocando ? (
                  <motion.svg
                    key="pause"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.15 }}
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <rect x="5.5" y="4" width="4.5" height="16" rx="1.2" />
                    <rect x="14" y="4" width="4.5" height="16" rx="1.2" />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="play"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.15 }}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    style={{ marginLeft: "2px" }}
                  >
                    <path d="M6.5 4.8C6.5 3.7 7.7 3 8.6 3.6L19.2 10.4C20.1 11 20.1 12.2 19.2 12.8L8.6 19.6C7.7 20.2 6.5 19.5 6.5 18.4V4.8Z" />
                  </motion.svg>
                )}
              </AnimatePresence>
            </button>
          </div>

          <button
            type="button"
            className="btnControle"
            onClick={lidarProximaMusica}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="16.8" y="5" width="3.2" height="14" rx="1.2" />
              <path d="M4.8 5.4c-.9-.6-2.1.1-2.1 1.2v10.8c0 1.1 1.2 1.8 2.1 1.2l8.4-5.4c.8-.6.8-1.8 0-2.4L4.8 5.4z" />
            </svg>
          </button>

          <button
            type="button"
            className="btnControle"
            onClick={() => setModoRepetir(!modoRepetir)}
            style={{
              opacity: modoRepetir ? 1 : 0.6,
              transform: modoRepetir ? "scale(1.1)" : "scale(1)",
            }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="17 2 21 6 17 10" />
              <path d="M3 11V9a4 4 0 0 1 4-4h14" />
              <polyline points="7 22 3 18 7 14" />
              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
          </button>
        </div>

        <div className="secaoFilaMusicas">
          <h5>Próximas na fila</h5>
          <div className="listaFila">
            <AnimatePresence mode="popLayout">
              {proximasNaFila.map((itemFila) => (
                <motion.div
                  key={itemFila.id}
                  className="itemFila liquid"
                  onClick={() => pularParaMusica(itemFila.id)}
                  style={{ cursor: "pointer" }}
                  layout
                  initial={{ opacity: 0, scale: 0.8, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: -20 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                  <img src={itemFila.capa} alt={itemFila.titulo} />
                  <div className="textosItemFila">
                    <h6>{itemFila.titulo}</h6>
                    <p>{itemFila.artista}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PainelMusica;
