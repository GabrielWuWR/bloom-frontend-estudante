import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./CardItemMusica.css";
import iconeDisco from "../../../../../img/icones/discoVinil.svg";

function CardItemMusica({
  musica,
  estaTocando,
  onPlayPause,
  onToggleFavorito,
}) {
  const [particulas, setParticulas] = useState([]);

  const lidarCliqueFavorito = (e) => {
    e.stopPropagation();

    if (!musica.favorita) {
      const novasParticulas = Array.from({ length: 5 }).map((_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 60,
        y: -30 - Math.random() * 40,
        scale: 0.4 + Math.random() * 0.6,
        rotacao: (Math.random() - 0.5) * 90,
      }));
      setParticulas(novasParticulas);

      setTimeout(() => setParticulas([]), 800);
    }

    onToggleFavorito(musica.id);
  };

  return (
    <motion.div
      /* ======= NOVA ANIMAÇÃO ELÁSTICA (SPRING) DO CARD ======= */
      initial={{ opacity: 0, scale: 0.65, y: 20, filter: "blur(4px)" }}
      animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.65, y: -15, filter: "blur(4px)" }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className={`cardItemMusica liquid ${estaTocando ? "tocandoAtivo" : ""}`}
    >
      <div className="areaArteMusica" onClick={() => onPlayPause(musica)}>
        <div className="wrapperCapaDisco">
          <img
            src={iconeDisco}
            alt=""
            className={`svgDiscoLateral ${estaTocando ? "girandoDisco" : ""}`}
          />
          <div className="molduraCapaMusica">
            <img
              src={musica.capa}
              alt={musica.titulo}
              className="imagemCapaMusica"
            />
            <div className="anelExternoPlayCapa">
              <button
                type="button"
                className="btnPlayCapaMusica containerVerde"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {estaTocando ? (
                    <motion.svg
                      key="pause"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.15 }}
                      width="13"
                      height="13"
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
                      width="14"
                      height="14"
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
          </div>
        </div>
      </div>

      <div className="textosItemMusica">
        <h4 title={musica.titulo}>{musica.titulo}</h4>
        <p title={musica.artista}>{musica.artista}</p>
      </div>

      <div className="rodapeItemMusica">
        <span className="duracaoItemMusica">{musica.duracao}</span>

        <div className="wrapperBotaoFavoritoAnimado">
          <button
            type="button"
            className={`btnFavoritoMusica ${musica.favorita ? "ativo" : ""}`}
            onClick={lidarCliqueFavorito}
          >
            <motion.svg
              key={musica.favorita ? "fav-sim" : "fav-nao"}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 15 }}
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill={musica.favorita ? "#1a2e20" : "none"}
              stroke={musica.favorita ? "#1a2e20" : "currentColor"}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </motion.svg>
          </button>

          <AnimatePresence>
            {particulas.map((p) => (
              <motion.svg
                key={p.id}
                className="particulaCoracao"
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
    </motion.div>
  );
}

export default CardItemMusica;
