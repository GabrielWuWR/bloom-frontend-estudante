import { useState, useEffect, useRef, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import CardAcaoChatbot from "../../../components/Home/Chatbot/CardAcaoChatbot/CardAcaoChatbot";
import CardHistoricoChat from "../../../components/Home/Chatbot/CardHistoricoChat/CardHistoricoChat";
import Icone from "../../../components/Gerais/Icone/Icone";

import {
  obterHistoricoChat,
  deletarHistoricoChat,
  obterConversaChat,
  enviarMensagemChat,
} from "../../../js/Rotas_HOME/Chatbot/rotas_CHATBOT";

import iconeNuvem from "../../../img/icones/nuvemIcone.svg";
import iconeSol from "../../../img/icones/solIcone.svg";
import iconeFolha from "../../../img/icones/folhas/varianteTRES.svg";
import iconeCoracao from "../../../img/icones/coracaoIcone.svg";
import iconeMensagem from "../../../img/icones/mensagemIcone.svg";
import iconeEnviar from "../../../img/icones/enviarIcone.svg";
import iconeAtualizar from "../../../img/icones/repetirIcone.svg";
import iconeMais from "../../../img/icones/maisIcone.svg";
import iconeCirculoVerde from "../../../img/icones/maisIcone.svg";
import iconeAlerta from "../../../img/icones/alertaIcone.svg";

import fotoCapivara from "../../../img/MascotePerfil.png";
import { obterUsuarioLogado } from "../../../js/Rotas_LOGIN/rotas_LOGIN.js";
import { iniciaisDoUsuario } from "../../../js/_cache/perfil.js";

import "./Chatbot.css";

const containerBoasVindasVariantes = {
  oculto: { opacity: 0, y: 18 },
  visivel: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.08,
    },
  },
  saida: {
    opacity: 0,
    y: -14,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

const itemBoasVindasVariantes = {
  oculto: { opacity: 0, y: 14, scale: 0.98 },
  visivel: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

const TextoDigitando = ({ texto, aoAtualizar }) => {
  const [textoVisivel, setTextoVisivel] = useState("");

  useEffect(() => {
    let indice = 0;
    setTextoVisivel("");

    const intervalo = setInterval(() => {
      indice += 1;
      setTextoVisivel(texto.slice(0, indice));
      if (aoAtualizar) aoAtualizar();

      if (indice >= texto.length) {
        clearInterval(intervalo);
      }
    }, 18);

    return () => clearInterval(intervalo);
  }, [texto]);

  return <span className="textoDigitado">{textoVisivel}</span>;
};

function Chatbot() {
  const location = useLocation();

  const usuarioSalvo = useMemo(() => {
    try {
      const salvo = localStorage.getItem("usuarioBloom");
      return salvo ? JSON.parse(salvo) : null;
    } catch {
      return null;
    }
  }, []);

  const usuarioBruto = obterUsuarioLogado() || location.state?.usuario || usuarioSalvo || {};
  const usuario = {
    apelido: usuarioBruto.apelido,
    foto: usuarioBruto.foto || usuarioBruto.imagem || usuarioBruto.avatar,
  };

  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [modoConversa, setModoConversa] = useState(false);
  const [conversaAtual, setConversaAtual] = useState([]);
  const [textoInput, setTextoInput] = useState("");
  const [chatBloqueado, setChatBloqueado] = useState(false);
  const [botEscrevendo, setBotEscrevendo] = useState(false);

  const fimDoChatRef = useRef(null);

  const rolarParaFim = () => {
    if (fimDoChatRef.current) {
      fimDoChatRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    async function carregarDados() {
      const dados = await obterHistoricoChat();
      setHistorico(dados);
      setCarregando(false);
    }
    carregarDados();
  }, []);

  useEffect(() => {
    rolarParaFim();
  }, [conversaAtual, botEscrevendo]);

  const lidarComDeletarChat = async (id) => {
    const sucesso = await deletarHistoricoChat(id);
    if (sucesso) {
      setHistorico((prev) => prev.filter((chat) => chat.id !== id));
    }
  };

  const abrirConversa = async (id) => {
    const mensagens = await obterConversaChat(id);
    setConversaAtual(mensagens);
    setModoConversa(true);
    setChatBloqueado(mensagens.some((msg) => msg.bloqueado));
  };

  const iniciarNovoBloom = () => {
    setConversaAtual([]);
    setModoConversa(false);
    setChatBloqueado(false);
    setBotEscrevendo(false);
    setTextoInput("");
  };

  const enviarMensagem = async (textoSugerido = null) => {
    const textoAEnviar = textoSugerido || textoInput;
    if (!textoAEnviar.trim() || chatBloqueado || botEscrevendo) return;

    const horaAtual = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const novaMensagemUsuario = {
      id: Date.now(),
      remetente: "user",
      texto: textoAEnviar,
      hora: horaAtual,
    };

    const novaConversa = [...conversaAtual, novaMensagemUsuario];
    setConversaAtual(novaConversa);
    setTextoInput("");
    setModoConversa(true);
    setBotEscrevendo(true);

    const respostaBot = await enviarMensagemChat(novaConversa);
    setBotEscrevendo(false);

    if (respostaBot.bloqueado) {
      setChatBloqueado(true);
      setConversaAtual((prev) => [
        ...prev,
        { id: Date.now() + 1, bloqueado: true },
      ]);
    } else {
      setConversaAtual((prev) => [...prev, { ...respostaBot, isNew: true }]);
    }
  };

  const pressionarEnter = (e) => {
    if (e.key === "Enter") enviarMensagem();
  };

  return (
    <div className="paginaChatbot">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoChatbot">
        <div className="esquerdaChatbot liquid">
          <AnimatePresence mode="wait">
            {!modoConversa ? (
              <motion.div
                key="boasVindas"
                className="containerBoasVindasChat"
                variants={containerBoasVindasVariantes}
                initial="oculto"
                animate="visivel"
                exit="saida"
              >
                <motion.div
                  className="gradeAcoesChatbot"
                  variants={itemBoasVindasVariantes}
                >
                  <CardAcaoChatbot
                    titulo="Quero refletir"
                    subtitulo="Vamos pensar juntos."
                    icone={iconeNuvem}
                    onClick={() => enviarMensagem("Quero refletir com você.")}
                  />
                  <CardAcaoChatbot
                    titulo="Meu dia"
                    subtitulo="Me conta como foi hoje."
                    icone={iconeSol}
                    onClick={() =>
                      enviarMensagem("Quero falar sobre o meu dia.")
                    }
                  />
                  <CardAcaoChatbot
                    titulo="Quero desabafar"
                    subtitulo="Tem algo na minha cabeça."
                    icone={iconeFolha}
                    onClick={() => enviarMensagem("Preciso desabafar.")}
                  />
                  <CardAcaoChatbot
                    titulo="Só na conversa"
                    subtitulo="Sem assunto específico."
                    icone={iconeCoracao}
                    onClick={() => enviarMensagem("Vamos só bater um papo.")}
                  />
                </motion.div>

                <motion.div
                  className="containerSugestoesChat"
                  variants={itemBoasVindasVariantes}
                >
                  <div className="tituloSugestoes">
                    <Icone
                      imagem={iconeMensagem}
                      largura="3rem"
                      altura="3rem"
                    />
                    <span>Não tem certeza de como começar a conversa?</span>
                  </div>
                  <div className="listaSugestoes">
                    <button
                      className="botaoSugestaoChat liquid"
                      onClick={() => enviarMensagem("Como estou me sentindo.")}
                    >
                      Como estou me sentindo.
                    </button>
                    <button
                      className="botaoSugestaoChat liquid"
                      onClick={() =>
                        enviarMensagem("Algo está me preocupando.")
                      }
                    >
                      Algo está me preocupando.
                    </button>
                    <button
                      className="botaoSugestaoChat liquid"
                      onClick={() => enviarMensagem("Uma coisa boa aconteceu")}
                    >
                      Uma coisa boa aconteceu
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="conversaChat"
                className="areaMensagensChat scroll-liquid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <AnimatePresence initial={false}>
                  {conversaAtual.map((msg, idx) => {
                    if (msg.bloqueado) {
                      return (
                        <motion.div
                          key={msg.id}
                          className="avisoBloqueioChat"
                          initial={{ opacity: 0, y: 12, scale: 0.94 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            x: [0, -5, 5, -3, 3, 0],
                          }}
                          transition={{
                            duration: 0.45,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <div className="iconeBloqueioCircular">
                            <img src={iconeAlerta} alt="Alerta" />
                          </div>
                          <div className="textosBloqueio">
                            <h4>Não posso ajudar com isso</h4>
                            <p>Esse chat foi bloqueado</p>
                          </div>
                        </motion.div>
                      );
                    }

                    const isUser = msg.remetente === "user";
                    const isNewBotMsg =
                      !isUser && msg.isNew && idx === conversaAtual.length - 1;

                    return (
                      <motion.div
                        key={msg.id}
                        layout
                        className={`wrapperBalaoChat ${isUser ? "mensagemUser" : "mensagemBot"}`}
                        initial={{
                          opacity: 0,
                          y: 16,
                          x: isUser ? 18 : -18,
                          scale: 0.96,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          x: 0,
                          scale: 1,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 240,
                          damping: 22,
                        }}
                      >
                        {!isUser && (
                          <div className="molduraAvatarChat">
                            <img
                              src={fotoCapivara}
                              alt="Manoelzinho"
                              className="avatarChatAvatar"
                            />
                          </div>
                        )}

                        <div
                          className={`balaoMensagem ${isUser ? "balaoUser" : "balaoBot"}`}
                        >
                          {!isUser && (
                            <span className="nomeBalaoChat">Manoelzinho</span>
                          )}
                          <p>
                            {isNewBotMsg ? (
                              <TextoDigitando
                                texto={msg.texto}
                                aoAtualizar={rolarParaFim}
                              />
                            ) : (
                              msg.texto
                            )}
                          </p>
                          <span className="horaBalaoChat">{msg.hora}</span>
                        </div>

                        {isUser && (
                          <div className="molduraAvatarChat">
                            {usuario.foto ? <img src={usuario.foto} alt={usuario.apelido || 'Usuário'}
                              className="avatarChatAvatar" /> :
                              <span className="avatarChatAvatar avatarIniciaisChat" aria-label={usuario.apelido || 'Usuário'}>
                                {iniciaisDoUsuario(usuarioBruto)}
                              </span>}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                <AnimatePresence>
                  {botEscrevendo && (
                    <motion.div
                      key="digitando"
                      initial={{ opacity: 0, y: 12, x: -12 }}
                      animate={{ opacity: 1, y: 0, x: 0 }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        transition: { duration: 0.15 },
                      }}
                      transition={{ duration: 0.25 }}
                      className="wrapperBalaoChat mensagemBot"
                    >
                      <div className="molduraAvatarChat">
                        <img
                          src={fotoCapivara}
                          alt="Manoelzinho"
                          className="avatarChatAvatar"
                        />
                      </div>
                      <div className="balaoMensagem balaoBot balaoDigitando">
                        <span className="pontoDigitando" />
                        <span className="pontoDigitando" />
                        <span className="pontoDigitando" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={fimDoChatRef} />
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`containerInputChatbot ${modoConversa ? "inputModoConversa" : ""}`}
          >
            <div
              className={`wrapperInputChat liquid ${chatBloqueado ? "desativado" : ""}`}
            >
              <Icone imagem={iconeFolha} largura="3rem" altura="3rem" />
              <input
                type="text"
                placeholder={
                  chatBloqueado ? "Chat bloqueado" : "Escreva uma mensagem"
                }
                value={textoInput}
                onChange={(e) => setTextoInput(e.target.value)}
                onKeyDown={pressionarEnter}
                disabled={chatBloqueado || botEscrevendo}
              />
              <button
                className="botaoEnviarChat"
                onClick={() => enviarMensagem()}
                disabled={chatBloqueado || botEscrevendo}
              >
                <Icone imagem={iconeEnviar} largura="3.2rem" altura="3.2rem" />
              </button>
            </div>
            <p className="avisoChatbot">
              Esta é uma conversa com um chatbot controlado por ia e não uma
              pessoa real.
            </p>
          </div>
        </div>

        <div className="direitaChatbot liquid">
          <header className="cabecalhoMeusBlooms">
            <div className="iconeAvatarBlooms">
              <Icone imagem={iconeCirculoVerde} largura="3rem" altura="3rem" />
            </div>
            <div className="textosMeusBlooms">
              <h2>Meus Blooms</h2>
              <p>Continue suas conversas.</p>
            </div>
          </header>

          <button
            className="botaoNovoBloom containerVerde"
            onClick={iniciarNovoBloom}
          >
            <img src={iconeMais} alt="" />
            Novo Bloom
          </button>

          <div className="tituloRecentesChat">
            <div className="iconeRecentesChat">
              <Icone imagem={iconeAtualizar} largura="3rem" altura="3rem" />
            </div>
            <h3>Recentes</h3>
          </div>

          <div className="listaHistoricoChat scroll-liquid">
            <AnimatePresence mode="popLayout">
              {!carregando && historico.length > 0 ? (
                historico.map((chat, index) => (
                  <motion.div
                    key={chat.id}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <CardHistoricoChat
                      titulo={chat.titulo}
                      onClick={() => abrirConversa(chat.id)}
                      onDeletar={() => lidarComDeletarChat(chat.id)}
                    />
                  </motion.div>
                ))
              ) : !carregando ? (
                <motion.p
                  key="vazio"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="textoHistoricoVazio"
                >
                  Nenhum Bloom recente.
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chatbot;
