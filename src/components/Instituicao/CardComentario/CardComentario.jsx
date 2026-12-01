import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import "./CardComentario.css";

const CURVA_SUAVE = [0.22, 1, 0.36, 1];
const ALTURA_MAXIMA_FECHADO = 136;

function obterIniciais(nome = "") {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function renderizarTextoComMencao(texto = "") {
  const match = texto.match(/^(@[^\s]+)(\s+[\s\S]*)?$/);
  if (!match) return texto;
  return (
    <>
      <span className="mencaoComentario">{match[1]}</span>
      {match[2] || ""}
    </>
  );
}

function CardComentario({
  comentario,
  ehMeu = false,
  fotoUsuarioLogado = "",
  destacado = false,
  onResponder,
  onCurtir,
  onIrParaComentario,
}) {
  const [expandido, setExpandido] = useState(false);
  const [fotoCitacaoComErro, setFotoCitacaoComErro] = useState("");
  const [temMaisConteudo, setTemMaisConteudo] = useState(false);
  const [alturaTotal, setAlturaTotal] = useState(0);
  const [particulasCoracao, setParticulasCoracao] = useState([]);
  const [animarCoracao, setAnimarCoracao] = useState(false);

  const textoInternoRef = useRef(null);
  const timerParticulasRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerParticulasRef.current) clearTimeout(timerParticulasRef.current);
    };
  }, []);

  useEffect(() => {
    const el = textoInternoRef.current;
    if (!el) return;

    const verificarAltura = () => {
      const alturaReal = el.scrollHeight;
      setAlturaTotal(alturaReal);
      setTemMaisConteudo(alturaReal > ALTURA_MAXIMA_FECHADO + 12);
    };

    verificarAltura();

    const observer = new ResizeObserver(verificarAltura);
    observer.observe(el);
    return () => observer.disconnect();
  }, [comentario?.texto]);

  if (!comentario) return null;

  const autor = comentario.autor || {};
  const nomeExibido = ehMeu ? "Você" : autor.nome || "Usuário";
  const fotoExibida = autor.foto || (ehMeu ? fotoUsuarioLogado : "");
  const tituloEquipado = autor.titulo || autor.tituloEquipado || "";
  const citacao = comentario.emRespostaA || null;
  const recolhido = temMaisConteudo && !expandido;

  const lidarCliqueCurtir = () => {
    setAnimarCoracao(true);

    if (!comentario.curtidoPeloUsuario) {
      const novas = Array.from({ length: 6 }).map((_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 65,
        y: -25 - Math.random() * 45,
        scale: 0.45 + Math.random() * 0.55,
        rotacao: (Math.random() - 0.5) * 90,
      }));
      setParticulasCoracao(novas);

      if (timerParticulasRef.current) clearTimeout(timerParticulasRef.current);
      timerParticulasRef.current = setTimeout(() => {
        setParticulasCoracao([]);
      }, 800);
    }

    onCurtir?.(comentario.id);
  };

  return (
    <motion.article
      id={`comentario-${comentario.id}`}
      layout="position"
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.26, ease: CURVA_SUAVE }}
      className={`itemComentarioNoticia liquid ${
        destacado ? "itemComentarioNoticia--destacado" : ""
      }`}
    >
      <div className="autorComentarioNoticia">
        <div className="molduraAvatarComentario">
          {fotoExibida ? (
            <img
              src={fotoExibida}
              alt={nomeExibido}
              className="avatarComentarioNoticia"
            />
          ) : (
            <span className="iniciaisAvatarComentario containerVerde">
              {obterIniciais(autor.nome || "Você")}
            </span>
          )}
        </div>

        <strong className="nomeAutorComentario">{nomeExibido}</strong>

        {tituloEquipado && (
          <span className="tituloEquipadoAutor">“{tituloEquipado}”</span>
        )}

        <div className="metaAutorComentario">
          {autor.registro && (
            <span>
              <strong>Registro:</strong> {autor.registro}
            </span>
          )}
          {autor.mensagens !== undefined && (
            <span>
              <strong>Mensagens:</strong> {autor.mensagens}
            </span>
          )}
        </div>
      </div>

      <div className="corpoComentarioNoticia">
        <span className="dataComentarioNoticia">{comentario.dataTexto}</span>

        {citacao && (
          <div className="blocoEmResposta">
            <span className="rotuloEmResposta">Em resposta a:</span>
            <button
              type="button"
              className="caixaCitacaoResposta liquid"
              onClick={() => onIrParaComentario?.(citacao.id)}
              disabled={citacao.disponivel === false}
              title={citacao.disponivel === false ? "Comentário original indisponível" : "Ver comentário original"}
            >
              <div className="avatarCitacaoResposta">
                {citacao.autorFoto && fotoCitacaoComErro !== citacao.autorFoto ? (
                  <img src={citacao.autorFoto} alt={citacao.autorNome}
                    onError={() => setFotoCitacaoComErro(citacao.autorFoto)} />
                ) : (
                  <span className="iniciaisCitacaoResposta containerVerde">
                    {obterIniciais(citacao.autorNome || "US")}
                  </span>
                )}
              </div>
              <div className="conteudoCitacaoResposta">
                {citacao.autorNome && <strong className="nomeCitacaoResposta">{citacao.autorNome}</strong>}
                <p className="textoCitacaoResposta">{citacao.texto}</p>
              </div>
            </button>
          </div>
        )}

        <div className="areaTextoComentario">
          <motion.div
            initial={false}
            animate={{
              height: recolhido
                ? ALTURA_MAXIMA_FECHADO
                : temMaisConteudo
                  ? alturaTotal
                  : "auto",
            }}
            transition={{ duration: 0.34, ease: CURVA_SUAVE }}
            className={`mascaraTextoComentario ${
              recolhido ? "mascaraTextoComentario--fade" : ""
            }`}
          >
            <div ref={textoInternoRef}>
              <p className="textoComentarioNoticia">
                {renderizarTextoComMencao(comentario.texto)}
              </p>
            </div>
          </motion.div>

          {temMaisConteudo && (
            <button
              type="button"
              className="botaoExpandirComentario"
              onClick={() => setExpandido((prev) => !prev)}
              aria-expanded={expandido}
              aria-label={
                expandido
                  ? "Recolher comentário"
                  : "Expandir restante do comentário"
              }
            >
              <motion.svg
                animate={{ rotate: expandido ? 180 : 0 }}
                transition={{ duration: 0.28, ease: CURVA_SUAVE }}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </motion.svg>
            </button>
          )}
        </div>

        <div className="rodapeComentarioNoticia">
          {onResponder && <button
            type="button"
            className="botaoResponderComentario"
            onClick={() => onResponder?.(comentario)}
          >
            Responder
          </button>}

          <button
            type="button"
            className={`botaoCurtirComentario liquid ${
              comentario.curtidoPeloUsuario
                ? "botaoCurtirComentario--ativo"
                : ""
            }`}
            onClick={lidarCliqueCurtir}
            aria-pressed={Boolean(comentario.curtidoPeloUsuario)}
          >
            <span className="wrapperCoracaoComentario">
              <motion.svg
                key={
                  comentario.curtidoPeloUsuario
                    ? "curtido-comentario-sim"
                    : "curtido-comentario-nao"
                }
                initial={animarCoracao ? { scale: 0.5 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 15 }}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={comentario.curtidoPeloUsuario ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </motion.svg>

              <AnimatePresence>
                {particulasCoracao.map((p) => (
                  <motion.svg
                    key={p.id}
                    className="particulaCoracaoComentario"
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
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </motion.svg>
                ))}
              </AnimatePresence>
            </span>

            <span>Gostei ({comentario.curtidas || 0})</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default CardComentario;
