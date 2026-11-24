import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import Icone from "../../Gerais/Icone/Icone.jsx";
import iconeProtecao from "../../../img/icones/Protecao.svg";
import iconeEnviar from "../../../img/icones/iconeEnviar.svg";

import "./ChatDenuncia.css";

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconePessoa = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <circle cx="12" cy="8" r="4"/>
    <path d="M4.5 20c0-3.7 3.36-6.5 7.5-6.5s7.5 2.8 7.5 6.5v1h-15v-1z"/>
  </svg>
`);

const LIMITE_MENSAGEM = 1000;

const SUGESTOES_CHAT = [
  "Tenho mais detalhes para acrescentar",
  "A situação aconteceu novamente",
  "Há alguma atualização sobre o caso?",
];

const variantesSugestoes = {
  oculto: { opacity: 0, y: 6 },
  visivel: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
  sair: {
    opacity: 0,
    y: 6,
    transition: { duration: 0.16 },
  },
};

const variantesChip = {
  oculto: { opacity: 0, y: 6, scale: 0.96 },
  visivel: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 360, damping: 28 },
  },
};

function ChatDenuncia({
  denuncia,
  mensagens = [],
  carregando = false,
  encerrada = false,
  usuario = {},
  primeiroIdNaoLido = null,
  qtdNaoLidasSessao = 0,
  enviandoMensagem = false,
  onEnviarMensagem,
}) {
  const [textoMensagem, setTextoMensagem] = useState("");
  const [mostrarBotaoDescer, setMostrarBotaoDescer] = useState(false);
  const [novasEnquantoRolado, setNovasEnquantoRolado] = useState(0);

  const areaMensagensRef = useRef(null);
  const fimMensagensRef = useRef(null);
  const textareaRef = useRef(null);
  const qtdAnteriorRef = useRef(0);
  const carregouInicialRef = useRef(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }, [textoMensagem]);

  const verificarScrollChat = () => {
    const el = areaMensagensRef.current;
    if (!el) return;
    const distanciaDoFim = el.scrollHeight - el.scrollTop - el.clientHeight;
    const estaAcima = distanciaDoFim > 90;
    setMostrarBotaoDescer(estaAcima);
    if (!estaAcima) {
      setNovasEnquantoRolado(0);
    }
  };

  const rolarParaFimChat = (comportamento = "smooth") => {
    fimMensagensRef.current?.scrollIntoView({ behavior: comportamento });
    setNovasEnquantoRolado(0);
  };

  useEffect(() => {
    if (carregando) {
      carregouInicialRef.current = false;
      qtdAnteriorRef.current = 0;
      return;
    }

    if (!carregouInicialRef.current) {
      carregouInicialRef.current = true;
      qtdAnteriorRef.current = mensagens.length;
      const timer = setTimeout(() => rolarParaFimChat("auto"), 60);
      return () => clearTimeout(timer);
    }

    if (mensagens.length > qtdAnteriorRef.current) {
      const diferenca = mensagens.length - qtdAnteriorRef.current;
      const ultimaMensagem = mensagens[mensagens.length - 1];
      const enviadaPorMim = ultimaMensagem?.autor === "usuario";

      if (enviadaPorMim || !mostrarBotaoDescer) {
        rolarParaFimChat("smooth");
      } else {
        setNovasEnquantoRolado((prev) => prev + diferenca);
      }
    }

    qtdAnteriorRef.current = mensagens.length;
  }, [mensagens, carregando, mostrarBotaoDescer]);

  const aplicarSugestao = (texto) => {
    if (encerrada || carregando) return;
    setTextoMensagem(texto);
    textareaRef.current?.focus();
  };

  const handleEnviar = async () => {
    const textoLimpo = textoMensagem.trim();
    if (!textoLimpo || enviandoMensagem || encerrada) return;

    setTextoMensagem("");
    await onEnviarMensagem?.(textoLimpo);
  };

  const handleTeclaMensagem = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  const chaveEstadoLista = carregando
    ? "carregando"
    : mensagens.length === 0
      ? "vazio"
      : "mensagens";

  return (
    <section className="chatDenunciaContainer liquid">
      <header className="cabecalhoChatDenuncia">
        <div className="grupoTituloChatDenuncia">
          <Icone imagem={iconeProtecao} largura="3.4rem" altura="3.4rem" />

          <div className="textosTituloChatDenuncia">
            <div className="linhaTituloChat">
              <h1>
                {carregando
                  ? "Carregando denúncia..."
                  : `Denúncia ${denuncia?.codigo || ""}`}
              </h1>

              <AnimatePresence>
                {!carregando && denuncia?.anonimo && (
                  <motion.span
                    key="selo-anonimo"
                    initial={{ opacity: 0, scale: 0.85, x: -6 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.85, x: -6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="seloAnonimoChat liquid"
                  >
                    Anônimo
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="slotAtualizacaoChat">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={
                    carregando
                      ? "buscando"
                      : denuncia?.ultimaAtualizacao || "sem-att"
                  }
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  {carregando
                    ? "Buscando histórico de mensagens"
                    : `Última atualização: ${denuncia?.ultimaAtualizacao || ""}`}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!carregando && denuncia && (
            <motion.span
              key={denuncia.status}
              initial={{ opacity: 0, scale: 0.9, filter: "blur(3px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(3px)" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`pillStatusChat liquid ${
                encerrada
                  ? "pillStatusChat--encerrada"
                  : "pillStatusChat--andamento"
              }`}
            >
              <span className="pontoStatusChat" aria-hidden="true" />
              <span>{denuncia.statusTexto}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="wrapperAreaMensagensChat liquid">
        <div
          ref={areaMensagensRef}
          onScroll={verificarScrollChat}
          className="areaMensagensChat scroll-liquid"
        >
          <div className="avisoSigiloChat">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>
              Canal sigiloso • Apenas você e a equipe de apoio veem estas
              mensagens
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {chaveEstadoLista === "carregando" && (
              <motion.div
                key="estado-skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.22 }}
                className="skeletonListaChat"
                aria-hidden="true"
              >
                <div className="skeletonBalaoChat skeletonBalaoChat--equipe liquid">
                  <div className="skeletonOndaChat" />
                  <div className="skeletonLinhaChat curta" />
                  <div className="skeletonLinhaChat longa" />
                  <div className="skeletonLinhaChat media" />
                </div>

                <div className="skeletonBalaoChat skeletonBalaoChat--usuario liquid">
                  <div className="skeletonOndaChat" />
                  <div className="skeletonLinhaChat longa" />
                  <div className="skeletonLinhaChat media" />
                </div>
              </motion.div>
            )}

            {chaveEstadoLista === "vazio" && (
              <motion.div
                key="estado-vazio"
                initial={{
                  opacity: 0,
                  scale: 0.94,
                  y: 10,
                  filter: "blur(4px)",
                }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="estadoVazioChat liquid"
              >
                <Icone imagem={iconeProtecao} largura="3rem" altura="3rem" />
                <h3>Conversa iniciada</h3>
                <p>
                  Envie uma mensagem abaixo caso queira complementar seu relato
                  ou tirar alguma dúvida com a equipe responsável.
                </p>
              </motion.div>
            )}

            {chaveEstadoLista === "mensagens" && (
              <motion.div
                key="estado-mensagens"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fluxoMensagensChat"
              >
                <AnimatePresence initial={false}>
                  {mensagens.map((msg, idx) => {
                    if (msg.autor === "sistema") {
                      const fotoEvento = msg.fotoUsuario || usuario?.foto;
                      return (
                        <motion.div
                          key={msg.id}
                          layout="position"
                          initial={{
                            opacity: 0,
                            y: 14,
                            scale: 0.94,
                            filter: "blur(5px)"
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            filter: "blur(0px)"
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 340,
                            damping: 26,
                            opacity: { duration: 0.22 },
                            filter: { duration: 0.22 }
                          }}
                          className="cardEventoChat liquid"
                        >
                          <div className="avatarEventoChat">
                            {fotoEvento ? (
                              <div className="molduraAvatarEventoChat liquid">
                                <img
                                  src={fotoEvento}
                                  alt={usuario?.apelido || "Você"}
                                  className="fotoAvatarUsuarioChat"
                                />
                              </div>
                            ) : (
                              <Icone
                                imagem={iconePessoa}
                                largura="2.45rem"
                                altura="2.45rem"
                              />
                            )}
                            <span
                              className="badgeVerificadoEventoChat containerVerdeClaro"
                              aria-hidden="true"
                            >
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </span>
                          </div>

                          <div className="conteudoEventoChat">
                            <div className="topoEventoChat">
                              <span className="tituloEventoChat">
                                {msg.titulo || "Você se identificou"}
                              </span>
                              <span className="horaEventoChat">{msg.hora}</span>
                            </div>
                            <p className="descricaoEventoChat">{msg.texto}</p>
                          </div>
                        </motion.div>
                      );
                    }

                    const ehEquipe = msg.autor === "equipe";
                    const anterior = mensagens[idx - 1];
                    const proxima = mensagens[idx + 1];
                    const ehPrimeiraNaoLida = msg.id === primeiroIdNaoLido;
                    const proximaEhNaoLida = proxima?.id === primeiroIdNaoLido;

                    const mesmoAutorAnterior =
                      !ehPrimeiraNaoLida && anterior?.autor === msg.autor;
                    const mesmoAutorProximo =
                      !proximaEhNaoLida && proxima?.autor === msg.autor;

                    const mostrarAvatar = !mesmoAutorProximo;

                    return (
                      <div key={msg.id} className="blocoMensagemChat">
                        <AnimatePresence>
                          {ehPrimeiraNaoLida && (
                            <motion.div
                              key={`marcador-nao-lida-${msg.id}`}
                              initial={{ opacity: 0, scale: 0.9, y: 6 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9, height: 0 }}
                              transition={{
                                duration: 0.24,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="pilulaNovaMensagemChat liquid"
                            >
                              <span
                                className="pontoNovaMensagemChat"
                                aria-hidden="true"
                              />
                              <span>
                                {qtdNaoLidasSessao > 1
                                  ? "Novas mensagens"
                                  : "Nova mensagem"}
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <motion.div
                          layout="position"
                          initial={{
                            opacity: 0,
                            y: 16,
                            x: ehEquipe ? -14 : 14,
                            scale: 0.92,
                            filter: "blur(5px)",
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            x: 0,
                            scale: 1,
                            filter: "blur(0px)",
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 26,
                            mass: 0.8,
                            opacity: { duration: 0.2 },
                            filter: { duration: 0.2 },
                          }}
                          style={{
                            transformOrigin: ehEquipe
                              ? "bottom left"
                              : "bottom right",
                          }}
                          className={`linhaMensagemChat ${
                            ehEquipe
                              ? "linhaMensagemChat--equipe"
                              : "linhaMensagemChat--usuario"
                          } ${mesmoAutorAnterior ? "agrupada" : ""}`}
                        >
                          {ehEquipe && (
                            <div
                              className={`avatarMensagemChat ${
                                !mostrarAvatar ? "oculto" : ""
                              }`}
                            >
                              <Icone
                                imagem={iconeProtecao}
                                largura="2.45rem"
                                altura="2.45rem"
                              />
                            </div>
                          )}

                          <div
                            className={`balaoMensagemChat liquid ${
                              ehEquipe
                                ? "balaoMensagemChat--equipe"
                                : "balaoMensagemChat--usuario"
                            } ${!mesmoAutorProximo ? "ultimoDoGrupo" : ""}`}
                          >
                            {ehEquipe && !mesmoAutorAnterior && (
                              <div className="cabecalhoBalaoEquipe">
                                <span className="autorMensagemChat">
                                  {msg.nomeAutor || "Equipe de apoio"}
                                </span>
                                <span className="tagEquipeChat">Oficial</span>
                              </div>
                            )}

                            <p className="textoMensagemChat">{msg.texto}</p>

                            <div className="metaMensagemChat">
                              <span className="horaMensagemChat">
                                {msg.hora}
                              </span>

                              {!ehEquipe && (
                                <span
                                  className="statusLeituraMensagem"
                                  title={msg.lida ? "Lida" : "Enviada"}
                                >
                                  <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <motion.polyline
                                      points="1 13 5 17 13 9"
                                      initial={{ pathLength: 0 }}
                                      animate={{ pathLength: 1 }}
                                      transition={{
                                        duration: 0.24,
                                        delay: 0.08,
                                        ease: "easeOut",
                                      }}
                                    />
                                    <motion.polyline
                                      points="8 13 12 17 22 7"
                                      initial={{ pathLength: 0 }}
                                      animate={{ pathLength: 1 }}
                                      transition={{
                                        duration: 0.26,
                                        delay: 0.16,
                                        ease: "easeOut",
                                      }}
                                    />
                                  </svg>
                                </span>
                              )}
                            </div>
                          </div>

                          {!ehEquipe && (
                            <div
                              className={`avatarMensagemChat ${
                                !mostrarAvatar ? "oculto" : ""
                              }`}
                            >
                              <AnimatePresence mode="wait" initial={false}>
                                {!denuncia?.anonimo && usuario?.foto ? (
                                  <motion.div
                                    key="avatar-identificado"
                                    initial={{
                                      opacity: 0,
                                      scale: 0.72,
                                      filter: "blur(4px)",
                                    }}
                                    animate={{
                                      opacity: 1,
                                      scale: 1,
                                      filter: "blur(0px)",
                                    }}
                                    exit={{
                                      opacity: 0,
                                      scale: 0.72,
                                      filter: "blur(4px)",
                                    }}
                                    transition={{
                                      type: "spring",
                                      stiffness: 360,
                                      damping: 24,
                                    }}
                                    className="molduraAvatarUsuarioChat liquid"
                                  >
                                    <img
                                      src={usuario.foto}
                                      alt={usuario.apelido || "Você"}
                                      className="fotoAvatarUsuarioChat"
                                    />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="avatar-anonimo"
                                    initial={{
                                      opacity: 0,
                                      scale: 0.72,
                                      filter: "blur(4px)",
                                    }}
                                    animate={{
                                      opacity: 1,
                                      scale: 1,
                                      filter: "blur(0px)",
                                    }}
                                    exit={{
                                      opacity: 0,
                                      scale: 0.72,
                                      filter: "blur(4px)",
                                    }}
                                    transition={{
                                      type: "spring",
                                      stiffness: 360,
                                      damping: 24,
                                    }}
                                  >
                                    <Icone
                                      imagem={iconePessoa}
                                      largura="2.45rem"
                                      altura="2.45rem"
                                    />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}
                        </motion.div>
                      </div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={fimMensagensRef} />
        </div>

        <AnimatePresence>
          {mostrarBotaoDescer && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.84, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.84, y: 10, filter: "blur(4px)" }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className={`botaoDescerChat liquid ${
                novasEnquantoRolado > 0 ? "comNovas" : ""
              }`}
              onClick={() => rolarParaFimChat("smooth")}
              aria-label="Ir para as mensagens mais recentes"
            >
              {novasEnquantoRolado > 0 && (
                <span className="textoNovasDescerChat">
                  {novasEnquantoRolado === 1
                    ? "1 nova"
                    : `${novasEnquantoRolado} novas`}
                </span>
              )}
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {!encerrada && !carregando && (
          <motion.div
            key="barra-sugestoes"
            variants={variantesSugestoes}
            initial="oculto"
            animate="visivel"
            exit="sair"
            className="barraSugestoesChat"
          >
            {SUGESTOES_CHAT.map((sugestao) => (
              <motion.button
                key={sugestao}
                variants={variantesChip}
                type="button"
                className="chipSugestaoChat liquid"
                onClick={() => aplicarSugestao(sugestao)}
              >
                {sugestao}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`caixaEnvioMensagemChat liquid ${
          encerrada ? "caixaEnvioMensagemChat--desativada" : ""
        }`}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          className="textareaMensagemChat scroll-liquid"
          placeholder={
            encerrada
              ? "Esta denúncia foi encerrada e não aceita novas mensagens."
              : "Escreva uma mensagem para a equipe de apoio..."
          }
          maxLength={LIMITE_MENSAGEM}
          value={textoMensagem}
          onChange={(e) => setTextoMensagem(e.target.value)}
          onKeyDown={handleTeclaMensagem}
          disabled={encerrada || carregando}
        />

        <div className="acoesComposerChat">
          {textoMensagem.length > 0 && (
            <span
              className={`contadorMensagemChat ${
                textoMensagem.length > LIMITE_MENSAGEM * 0.85
                  ? "quaseNoLimite"
                  : ""
              }`}
            >
              {textoMensagem.length}/{LIMITE_MENSAGEM}
            </span>
          )}

          <button
            type="button"
            className="botaoEnviarMensagemChat containerVerde"
            onClick={handleEnviar}
            disabled={encerrada || enviandoMensagem || !textoMensagem.trim()}
            aria-label="Enviar mensagem"
          >
            <AnimatePresence mode="wait" initial={false}>
              {enviandoMensagem ? (
                <motion.span
                  key="enviando"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.15 }}
                  className="conteudoBotaoEnviarChat"
                >
                  <span>...</span>
                </motion.span>
              ) : (
                <motion.span
                  key="enviar"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.15 }}
                  className="conteudoBotaoEnviarChat"
                >
                  <span>Enviar</span>
                  <img src={iconeEnviar} alt="" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </section>
  );
}

export default ChatDenuncia;