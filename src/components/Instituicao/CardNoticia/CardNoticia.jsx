import { motion, AnimatePresence } from "framer-motion";
import { forwardRef, useEffect, useRef, useState } from "react";

import Icone from "../../Gerais/Icone/Icone.jsx";
import iconeCerto from "../../../img/icones/IconeCerto.svg";

import "./CardNoticia.css";

const variantesContadorCurtidas = {
  entrar: (direcao) => ({
    y: direcao > 0 ? 10 : -10,
    opacity: 0,
  }),
  centro: {
    y: 0,
    opacity: 1,
  },
  sair: (direcao) => ({
    y: direcao > 0 ? -10 : 10,
    opacity: 0,
  }),
};

const CardNoticia = forwardRef(function CardNoticia(
  { noticia, onCurtir, onCompartilhar, onAbrir },
  ref,
) {
  const [statusCompartilhar, setStatusCompartilhar] = useState("");
  const [particulas, setParticulas] = useState([]);

  const curtidasAnterioresRef = useRef(noticia.curtidas);
  const timerParticulasRef = useRef(null);

  const direcaoCurtida =
    noticia.curtidas >= curtidasAnterioresRef.current ? 1 : -1;

  useEffect(() => {
    curtidasAnterioresRef.current = noticia.curtidas;
  }, [noticia.curtidas]);

  useEffect(() => {
    return () => {
      if (timerParticulasRef.current) {
        clearTimeout(timerParticulasRef.current);
      }
    };
  }, []);

  const handleCurtir = (e) => {
    e.stopPropagation();

    if (!noticia.curtidaPeloUsuario) {
      const novasParticulas = Array.from({ length: 5 }).map((_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 60,
        y: -30 - Math.random() * 40,
        scale: 0.4 + Math.random() * 0.6,
        rotacao: (Math.random() - 0.5) * 90,
      }));

      setParticulas(novasParticulas);

      if (timerParticulasRef.current) {
        clearTimeout(timerParticulasRef.current);
      }
      timerParticulasRef.current = setTimeout(() => setParticulas([]), 800);
    }

    onCurtir?.(noticia.id);
  };

  const handleCompartilhar = async (e) => {
    e.stopPropagation();
    if (statusCompartilhar === "Preparando...") return;

    setStatusCompartilhar("Preparando...");
    const resultado = await onCompartilhar?.(noticia);

    if (!resultado) {
      setStatusCompartilhar("");
      return;
    }

    setStatusCompartilhar(
      resultado === "compartilhado" ? "Compartilhado!" : "Copiado!",
    );
    setTimeout(() => setStatusCompartilhar(""), 1800);
  };

  return (
    <motion.article
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.96, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 14, scale: 0.96, filter: "blur(4px)" }}
      transition={{
        duration: 0.24,
        ease: [0.22, 1, 0.36, 1],
        layout: { type: "spring", stiffness: 360, damping: 30 },
      }}
      className="cardNoticia liquid"
      onClick={() => onAbrir?.(noticia)}
    >
      <header className="topoCardNoticia">
        <div className="autorCardNoticia">
          <div className="molduraLogoNoticia liquid">
            <img
              src={noticia.instituicaoFoto}
              alt={noticia.instituicaoNome}
              className="logoInstituicaoNoticia"
            />
          </div>

          <div className="textosAutorNoticia">
            <div className="linhaNomeInstituicaoNoticia">
              <span
                className="nomeInstituicaoNoticia"
                title={noticia.instituicaoNome}
              >
                {noticia.instituicaoNome}
              </span>

              {noticia.verificada && (
                <span
                  className="seloVerificadoNoticia"
                  title="Instituição verificada"
                >
                  <Icone imagem={iconeCerto} largura="2rem" altura="2rem" />
                </span>
              )}
            </div>

            <span className="dataCardNoticia">{noticia.dataTexto}</span>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {noticia.nova && (
            <motion.span
              key="badge-nova"
              initial={{ opacity: 0, scale: 0.75, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{
                opacity: 0,
                scale: 0.6,
                x: 6,
                width: 0,
                paddingLeft: 0,
                paddingRight: 0,
                filter: "blur(3px)",
              }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="badgeNovaNoticia containerVerde"
            >
              Nova
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="capaCardNoticia">
        <img src={noticia.imagem} alt={noticia.titulo} loading="lazy" />
      </div>

      <div className="conteudoCardNoticia">
        <h3 className="tituloCardNoticia" title={noticia.titulo}>
          {noticia.titulo}
        </h3>
        <p className="resumoCardNoticia">{noticia.resumo}</p>
      </div>

      <footer className="rodapeCardNoticia">
        <div className="wrapperBotaoCurtirAnimado">
          <button
            type="button"
            className={`botaoAcaoNoticia liquid ${
              noticia.curtidaPeloUsuario ? "botaoAcaoNoticia--curtida" : ""
            }`}
            onClick={handleCurtir}
            aria-pressed={Boolean(noticia.curtidaPeloUsuario)}
          >
            <motion.svg
              key={noticia.curtidaPeloUsuario ? "curtida-sim" : "curtida-nao"}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 15 }}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill={noticia.curtidaPeloUsuario ? "#1a2e20" : "none"}
              stroke={noticia.curtidaPeloUsuario ? "#1a2e20" : "currentColor"}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </motion.svg>

            <span className="textoCurtirNoticia">
              <span>Curtir (</span>
              <span className="slotContadorCurtidas">
                <AnimatePresence
                  mode="popLayout"
                  initial={false}
                  custom={direcaoCurtida}
                >
                  <motion.span
                    key={noticia.curtidas}
                    custom={direcaoCurtida}
                    variants={variantesContadorCurtidas}
                    initial="entrar"
                    animate="centro"
                    exit="sair"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 26,
                      opacity: { duration: 0.15 },
                    }}
                    className="numeroContadorCurtidas"
                  >
                    {noticia.curtidas}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>)</span>
            </span>
          </button>

          <AnimatePresence>
            {particulas.map((p) => (
              <motion.svg
                key={p.id}
                className="particulaCoracaoNoticia"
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
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </motion.svg>
            ))}
          </AnimatePresence>
        </div>

        <button
          type="button"
          className="botaoAcaoNoticia liquid"
          onClick={handleCompartilhar}
          disabled={statusCompartilhar === "Preparando..."}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>{statusCompartilhar || "Compartilhar"}</span>
        </button>
      </footer>
    </motion.article>
  );
});

export default CardNoticia;