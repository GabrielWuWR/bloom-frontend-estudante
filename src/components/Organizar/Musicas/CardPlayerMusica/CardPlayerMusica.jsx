import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useAnimationFrame,
  useMotionValue,
  useSpring,
} from "framer-motion";
import "./CardPlayerMusica.css";
import imgVitrolaBase from "../../../../img/playerIMG.png";
import imgDiscoVinil from "../../../../img/playerDISCO.svg";
import imgAgulha from "../../../../img/playerAGULHA.png";

const converterDuracaoParaSegundos = (duracaoStr) => {
  if (!duracaoStr) return 0;
  const partes = duracaoStr.split(":").map(Number);
  if (partes.length === 2) return partes[0] * 60 + partes[1];
  return 0;
};

const formatarTempo = (segundosTotais) => {
  const s = Math.max(0, Math.floor(segundosTotais));
  const min = Math.floor(s / 60);
  const seg = s % 60;
  return `${min}:${String(seg).padStart(2, "0")}`;
};

function CardPlayerMusica({
  musica,
  estaTocando,
  onPlayPause,
  onProxima,
  onAnterior,
  onToggleFavorito,
  onErroAudio,
}) {
  const audioRef = useRef(null);
  const [discoEncaixado, setDiscoEncaixado] = useState(false);
  const [agulhaNaPosicao, setAgulhaNaPosicao] = useState(false);
  const [segundosAtuais, setSegundosAtuais] = useState(0);
  const [aleatorio, setAleatorio] = useState(false);
  const [modoRepetir, setModoRepetir] = useState(false);
  const [mutado, setMutado] = useState(false);
  const [particulasCoracao, setParticulasCoracao] = useState([]);

  const duracaoTotalSegundos = useMemo(
    () => converterDuracaoParaSegundos(musica?.duracao),
    [musica?.duracao],
  );

  const rotacaoDisco = useMotionValue(0);
  const velocidadeDisco = useSpring(0, { stiffness: 20, damping: 15 });

  useEffect(() => {
    setDiscoEncaixado(false);
    setAgulhaNaPosicao(false);
    setSegundosAtuais(0);
    rotacaoDisco.set(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.pause();
    }
  }, [musica?.id, rotacaoDisco]);

  useEffect(() => {
    if (!estaTocando) {
      setAgulhaNaPosicao(false);
    }
  }, [estaTocando]);

  const reproduzindoNoPrato = Boolean(estaTocando && discoEncaixado && musica);
  const somLiberado = Boolean(reproduzindoNoPrato && agulhaNaPosicao);

  useEffect(() => {
    velocidadeDisco.set(somLiberado ? 0.058 : 0);
  }, [somLiberado, velocidadeDisco]);

  useAnimationFrame((time, delta) => {
    rotacaoDisco.set(rotacaoDisco.get() + velocidadeDisco.get() * delta);
  });

  useEffect(() => {
    if (somLiberado && audioRef.current && musica?.audio) {
      audioRef.current.play().catch((e) => {
        if (e.name !== "AbortError") onErroAudio?.();
      });
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [somLiberado, musica]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = mutado;
    }
  }, [mutado]);

  useEffect(() => {
    if (!somLiberado) return;
    const intervalo = setInterval(() => {
      setSegundosAtuais((prev) => {
        if (prev + 1 >= duracaoTotalSegundos) {
          if (modoRepetir) return 0;
          if (onProxima) onProxima(aleatorio);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(intervalo);
  }, [somLiberado, duracaoTotalSegundos, modoRepetir, aleatorio, onProxima]);

  const lidarAtualizacaoTempo = () => {
    if (audioRef.current && somLiberado) {
      setSegundosAtuais(audioRef.current.currentTime);
    }
  };

  const lidarFimDaMusica = () => {
    if (modoRepetir) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else if (onProxima) {
      onProxima(aleatorio);
    }
  };

  const fracaoProgresso =
    duracaoTotalSegundos > 0
      ? Math.min(1, Math.max(0, segundosAtuais / duracaoTotalSegundos))
      : 0;

  const anguloAgulha = reproduzindoNoPrato ? -3.5 + fracaoProgresso * 15 : -24;

  const lidarCliqueBarraProgresso = (e) => {
    if (!musica) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cliqueX = e.clientX - rect.left;
    const novaFracao = Math.max(0, Math.min(1, cliqueX / rect.width));
    const novoTempo = novaFracao * duracaoTotalSegundos;
    setSegundosAtuais(novoTempo);

    if (audioRef.current) {
      audioRef.current.currentTime = novoTempo;
    }
  };

  const lidarCliqueFavorito = () => {
    if (!musica) return;
    if (!musica.favorita) {
      const novas = Array.from({ length: 6 }).map((_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 65,
        y: -25 - Math.random() * 45,
        scale: 0.45 + Math.random() * 0.55,
        rotacao: (Math.random() - 0.5) * 90,
      }));
      setParticulasCoracao(novas);
      setTimeout(() => setParticulasCoracao([]), 800);
    }
    if (onToggleFavorito) onToggleFavorito(musica.id);
  };

  const particulasAcusticas = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        tipo: i % 3 === 0 ? "nota1" : i % 3 === 1 ? "nota2" : "brilho",
        left: `${15 + ((i * 19) % 70)}%`,
        top: `${20 + ((i * 27) % 60)}%`,
        desvioX: (i % 2 === 0 ? 1 : -1) * (25 + (i % 4) * 15),
        desvioY: -50 - (i % 3) * 25,
        duracao: 4.5 + (i % 4) * 1.2,
        delay: (i * 0.6) % 4,
      })),
    [],
  );

  return (
    <div className="cardPlayerMusica">
      <audio
        ref={audioRef}
        src={musica?.audio || undefined}
        onTimeUpdate={lidarAtualizacaoTempo}
        onEnded={lidarFimDaMusica}
        onError={() => {
          if (musica) onErroAudio?.();
        }}
        preload="metadata"
      />
      <div className="molduraInternaPlayer liquid">
        <div className="palcoVitrola">
          <div
            className={`haloAcusticoVitrola ${somLiberado ? "ativo" : ""}`}
          />
          <AnimatePresence>
            {somLiberado && (
              <motion.div
                className="camadaParticulasVitrola"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {particulasAcusticas.map((p) => (
                  <motion.div
                    key={p.id}
                    className="itemParticulaVitrola"
                    style={{ left: p.left, top: p.top }}
                    initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                    animate={{
                      opacity: [0, 0.88, 0],
                      scale: [0.5, 1.2, 0.7],
                      x: p.desvioX,
                      y: p.desvioY,
                      rotate: [0, p.desvioX > 0 ? 25 : -25],
                    }}
                    transition={{
                      duration: p.duracao,
                      repeat: Infinity,
                      delay: p.delay,
                      ease: "easeOut",
                    }}
                  >
                    {p.tipo === "nota1" && <span> </span>}
                    {p.tipo === "nota2" && <span> </span>}
                    {p.tipo === "brilho" && (
                      <div className="pontoLuzAcustico" />
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="containerVitrolaFisica">
            <div className="camadaFundoCapa">
              <AnimatePresence>
                {musica && musica.capa && (
                  <motion.img
                    key={musica.id}
                    src={musica.capa}
                    className="imgFundoCapaAnimada"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                  />
                )}
              </AnimatePresence>
            </div>

            <img
              src={imgVitrolaBase}
              alt="Vitrola"
              className="imgBaseVitrola"
            />

            <div className="slotPratoDisco">
              <div className="sombraEncaixePrato" />
              <AnimatePresence mode="wait">
                {musica && (
                  <motion.div
                    key={musica.id}
                    className="wrapperMovimentoDisco"
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={{
                      hidden: {
                        x: 440,
                        y: -32,
                        scale: 1.14,
                        opacity: 0,
                        rotate: 40,
                      },
                      visible: {
                        x: [440, 0, 0],
                        y: [-32, -22, 0],
                        scale: [1.14, 1.14, 1],
                        opacity: [0, 1, 1],
                        rotate: [40, 0, 0],
                        transition: {
                          duration: 1.55,
                          times: [0, 0.64, 1],
                          ease: [0.22, 1, 0.36, 1],
                        },
                      },
                      exit: {
                        x: [0, 0, 440],
                        y: [0, -22, -32],
                        scale: [1, 1.14, 1.14],
                        opacity: [1, 1, 0],
                        rotate: [0, 0, 40],
                        transition: {
                          duration: 1.15,
                          times: [0, 0.38, 1],
                          ease: [0.25, 1, 0.35, 1],
                        },
                      },
                    }}
                    onAnimationComplete={(variant) => {
                      if (variant === "visible") {
                        setDiscoEncaixado(true);
                      }
                    }}
                  >
                    <motion.div
                      className="rotorDiscoVinil"
                      style={{ rotate: rotacaoDisco }}
                    >
                      <img
                        src={musica.capa}
                        alt={musica.titulo}
                        className="capaCentroVinil"
                      />
                      <div className="anelSeloVinil" />
                      <img
                        src={imgDiscoVinil}
                        alt="Disco de Vinil"
                        className="imgTexturaVinil"
                      />
                    </motion.div>
                    <div className="reflexoEstaticoVinil" />
                    <div className="pinoCentralVitrola" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <motion.div
              className="wrapperBracoAgulha"
              animate={{
                rotate: anguloAgulha,
                scale: somLiberado ? 1 : 1.01,
              }}
              transition={{
                rotate: { type: "spring", stiffness: 42, damping: 17 },
                scale: { duration: 0.45 },
              }}
              onAnimationComplete={() => {
                if (estaTocando && discoEncaixado) {
                  setAgulhaNaPosicao(true);
                }
              }}
              onClick={() => {
                if (musica && onPlayPause) onPlayPause();
              }}
            >
              <motion.img
                src={imgAgulha}
                alt="Agulha"
                className="imgBracoAgulha"
                animate={
                  somLiberado
                    ? { rotate: [0, 0.42, -0.28, 0.35, -0.2, 0] }
                    : { rotate: 0 }
                }
                transition={
                  somLiberado
                    ? { duration: 0.58, repeat: Infinity, ease: "linear" }
                    : { duration: 0.3 }
                }
              />
            </motion.div>
          </div>
        </div>
        <div className="painelControlesInferior">
          <div className="linhaInfoMusicaPlayer">
            <div className="blocoEsquerdaInfoPlayer">
              <AnimatePresence mode="wait">
                {musica?.capa ? (
                  <motion.img
                    key={musica.id}
                    src={musica.capa}
                    alt={musica.titulo}
                    className="miniCapaInfoPlayer"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.32 }}
                  />
                ) : (
                  <motion.div
                    key="vazio"
                    className="miniCapaInfoPlayer placeholder"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.32 }}
                  >
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ opacity: 0.5 }}
                    >
                      <path d="M9 18V5l12-2v13"></path>
                      <circle cx="6" cy="18" r="3"></circle>
                      <circle cx="18" cy="16" r="3"></circle>
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="textosInfoPlayer">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={musica?.id || "vazio"}
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                    transition={{ duration: 0.32 }}
                  >
                    <h4>{musica?.titulo || "Nenhuma música"}</h4>
                    <p>{musica?.artista || "Selecione uma faixa..."}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="wrapperFavoritoPlayer">
              <button
                type="button"
                className={`btnFavoritoPlayer ${musica?.favorita ? "ativo" : ""}`}
                onClick={lidarCliqueFavorito}
                title={
                  musica?.favorita
                    ? "Remover dos favoritos"
                    : "Adicionar aos favoritos"
                }
                disabled={!musica}
                style={{
                  opacity: !musica ? 0.5 : 1,
                  cursor: !musica ? "default" : "pointer",
                }}
              >
                <motion.svg
                  key={musica?.favorita ? "fav-player-sim" : "fav-player-nao"}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 450, damping: 15 }}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill={musica?.favorita ? "#1a2e20" : "none"}
                  stroke="#1a2e20"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </motion.svg>
              </button>
              <AnimatePresence>
                {particulasCoracao.map((p) => (
                  <motion.svg
                    key={p.id}
                    className="particulaCoracaoPlayer"
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0, rotate: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      x: p.x,
                      y: p.y,
                      scale: [0, p.scale, p.scale * 0.8],
                      rotate: p.rotacao,
                    }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                    viewBox="0 0 24 24"
                    fill="#1a2e20"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </motion.svg>
                ))}
              </AnimatePresence>
            </div>
          </div>
          <div className="blocoProgressoPlayer">
            <div className="linhaBarraVolumeProgresso">
              <button
                type="button"
                className="btnVolumePlayer"
                onClick={() => setMutado((prev) => !prev)}
                title={mutado ? "Ativar som" : "Silenciar"}
              >
                {mutado ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                  </svg>
                )}
              </button>
              <div
                className="trilhaProgressoPlayer"
                onClick={lidarCliqueBarraProgresso}
              >
                <div
                  className="preenchimentoProgressoPlayer containerVerdeClaro"
                  style={{ width: `${fracaoProgresso * 100}%` }}
                />
              </div>
            </div>
            <div className="linhaTemposPlayer">
              <span>{formatarTempo(segundosAtuais)}</span>
              <span>{musica?.duracao || "0:00"}</span>
            </div>
          </div>
          <div className="linhaBotoesTransportePlayer">
            <button
              type="button"
              className={`btnSecundarioPlayer ${aleatorio ? "ativo" : ""}`}
              onClick={() => setAleatorio((prev) => !prev)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="16 3 21 3 21 8" />
                <line x1="4" y1="20" x2="21" y2="3" />
                <polyline points="21 16 21 21 16 21" />
                <line x1="15" y1="15" x2="21" y2="21" />
                <line x1="4" y1="4" x2="9" y2="9" />
              </svg>
            </button>
            <button
              type="button"
              className="btnSecundarioPlayer"
              onClick={onAnterior}
              disabled={!musica}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="4" y="5" width="3" height="14" rx="1" />
                <path d="M18.8 5.4c.9-.6 2.2.1 2.2 1.2v10.8c0 1.1-1.3 1.8-2.2 1.2l-8.4-5.4c-.8-.6-.8-1.8 0-2.4l8.4-5.4z" />
              </svg>
            </button>
            <div className="anelBotaoPlayPrincipal">
              <button
                type="button"
                className="btnPlayPrincipalPlayer containerVerde"
                onClick={onPlayPause}
                disabled={!musica}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {estaTocando ? (
                    <motion.svg
                      key="pause-main"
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
                      key="play-main"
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
              className="btnSecundarioPlayer"
              onClick={() => onProxima(aleatorio)}
              disabled={!musica}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="17" y="5" width="3" height="14" rx="1" />
                <path d="M5.2 5.4c-.9-.6-2.2.1-2.2 1.2v10.8c0 1.1 1.3 1.8 2.2 1.2l8.4-5.4c.8-.6.8-1.8 0-2.4L5.2 5.4z" />
              </svg>
            </button>
            <button
              type="button"
              className={`btnSecundarioPlayer ${modoRepetir ? "ativo" : ""}`}
              onClick={() => setModoRepetir((prev) => !prev)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CardPlayerMusica;
