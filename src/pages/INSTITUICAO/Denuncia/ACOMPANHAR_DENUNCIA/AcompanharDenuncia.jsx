import { motion, AnimatePresence, useIsPresent } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { obterUsuarioLogado } from "../../../../js/Rotas_LOGIN/rotas_LOGIN.js";

import Cabecalho from "../../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../../components/Gerais/Icone/Icone.jsx";
import ChatDenuncia from "../../../../components/Instituicao/ChatDenuncia/ChatDenuncia.jsx";

import iconeProtecao from "../../../../img/icones/Protecao.svg";
import iconePessoas from "../../../../img/icones/pessoasIcone.svg";
import iconeRelogio from "../../../../img/icones/relogioIcone.svg";
import iconeLocal from "../../../../img/icones/LocalIcone.svg";

import {
  obterDetalhesDenuncia,
  enviarMensagemDenuncia,
  marcarMensagensDenunciaComoLidas,
  identificarNaDenuncia,
  encerrarDenuncia,
  escutarNovasMensagensDenuncia,
} from "../../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

import "./AcompanharDenuncia.css";

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconeDocumento = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M6 2.8A2.2 2.2 0 0 0 3.8 5v14A2.2 2.2 0 0 0 6 21.2h12a2.2 2.2 0 0 0 2.2-2.2V8.6L14.4 2.8H6zm7.6 1.9l4.7 4.7h-4.7V4.7zM7.8 12.2h8.4v1.8H7.8v-1.8zm0 3.6h5.8v1.8H7.8v-1.8z"/>
  </svg>
`);

const iconeEtiqueta = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M11.6 3.2H5.4A2.2 2.2 0 0 0 3.2 5.4v6.2c0 .6.24 1.17.66 1.59l7.75 7.75a2.2 2.2 0 0 0 3.11 0l6.22-6.22a2.2 2.2 0 0 0 0-3.11l-7.75-7.75a2.25 2.25 0 0 0-1.59-.66zM7.8 9.4a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2z"/>
  </svg>
`);

const ALTURA_RELATO_RECOLHIDO = 42;

function AcompanharDenuncia() {
  const location = useLocation();
  const presente = useIsPresent();
  const naTela = presente && location.pathname === "/instituicao/acompanhar-denuncia";
  const instituicaoId =
    location.state?.instituicaoId ?? location.state?.instituicao?.id ?? new URLSearchParams(location.search).get("instituicao");
  const denunciaId =
    location.state?.denuncia?.id ?? location.state?.denunciaId ?? new URLSearchParams(location.search).get("denuncia");

  // Nunca ler perfis antigos e globais de outro usuário nesta tela sensível.
  const usuarioBruto = obterUsuarioLogado() || {};
  const usuario = {
    apelido: usuarioBruto.nome || usuarioBruto.apelido || usuarioBruto.nome_usuario,
    foto:
      usuarioBruto.foto ||
      usuarioBruto.imagem ||
      usuarioBruto.avatar ||
      usuarioBruto.fotoPerfil ||
      usuarioBruto.foto_perfil || usuarioBruto.foto_de_perfil || usuarioBruto.foto_aluno,
  };

  const [denuncia, setDenuncia] = useState(null);
  const [mensagens, setMensagens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [primeiroIdNaoLido, setPrimeiroIdNaoLido] = useState(null);
  const [qtdNaoLidasSessao, setQtdNaoLidasSessao] = useState(0);

  const [enviandoMensagem, setEnviandoMensagem] = useState(false);
  const [relatoExpandido, setRelatoExpandido] = useState(false);
  const [alturaRelatoCompleto, setAlturaRelatoCompleto] = useState(0);
  const [precisaRecolherRelato, setPrecisaRecolherRelato] = useState(false);
  const [processandoAcao, setProcessandoAcao] = useState(false);
  const [erroIdentificacao,setErroIdentificacao]=useState("");
  const [erroChat, setErroChat] = useState("");
  const telaAtiva = useRef(naTela);
  telaAtiva.current = naTela;

  const mensagensRef = useRef([]);
  const ultimoIdMensagemRef = useRef(0);
  const relatoTextoRef = useRef(null);

  useEffect(() => {
    mensagensRef.current = mensagens;
    ultimoIdMensagemRef.current =
      mensagens.length > 0 ? mensagens[mensagens.length - 1].id : 0;
  }, [mensagens]);

  useEffect(() => {
    if (!naTela) return;
    if (!Number.isSafeInteger(Number(denunciaId)) || Number(denunciaId) <= 0) {
      setErroChat("Denúncia não localizada. Volte à lista e selecione uma denúncia.");
      setCarregando(false);
      return;
    }
    let ativo = true;

    async function carregarDenuncia() {
      setCarregando(true);
      setErroChat("");
      setRelatoExpandido(false);
      try {
        const dados = await obterDetalhesDenuncia(instituicaoId, denunciaId);
        if (!ativo || !telaAtiva.current) return;

        const listaMensagens = Array.isArray(dados?.mensagens)
          ? dados.mensagens
          : [];
        const naoLidasEquipe = listaMensagens.filter(
          (msg) => msg.autor === "equipe" && !msg.lida,
        );

        setDenuncia(dados);
        setMensagens(listaMensagens);
        setPrimeiroIdNaoLido(naoLidasEquipe[0]?.id ?? null);
        setQtdNaoLidasSessao(naoLidasEquipe.length);

        await marcarMensagensDenunciaComoLidas(instituicaoId, denunciaId);
      } catch(e) { if(ativo && telaAtiva.current) setErroChat(e.message); } finally {
        if (ativo && telaAtiva.current) setCarregando(false);
      }
    }

    carregarDenuncia();
    return () => {
      ativo = false;
    };
  }, [instituicaoId, denunciaId, naTela]);

  useEffect(() => {
    if (!naTela || carregando || !denuncia || String(denuncia.id) !== String(denunciaId)) return;

    const cancelarEscuta = escutarNovasMensagensDenuncia(
      instituicaoId,
      denunciaId,
      () => ultimoIdMensagemRef.current,
      async (novas) => {
        if (!telaAtiva.current) return;
        const idsExistentes = new Set(mensagensRef.current.map((m) => m.id));
        const filtradas = novas.filter((m) => !idsExistentes.has(m.id));
        if (filtradas.length === 0) return;

        const novasDaEquipe = filtradas.filter((m) => m.autor === "equipe");
        if (novasDaEquipe.length > 0) {
          setPrimeiroIdNaoLido((atual) => atual ?? novasDaEquipe[0].id);
          setQtdNaoLidasSessao((qtd) => qtd + novasDaEquipe.length);
        }

        setMensagens((prev) => [...prev, ...filtradas]);
        await marcarMensagensDenunciaComoLidas(instituicaoId, denunciaId);
      },
    );

    return cancelarEscuta;
  }, [carregando, denuncia?.id, instituicaoId, denunciaId, naTela]);

  useEffect(()=>{if(!naTela||carregando||!denuncia?.id||String(denuncia.id)!==String(denunciaId))return;let ativo=true;const timer=setInterval(async()=>{try{const atual=await obterDetalhesDenuncia(instituicaoId,denunciaId);if(ativo&&telaAtiva.current&&atual){setDenuncia(atual);setMensagens(atual.mensagens||[]);await marcarMensagensDenunciaComoLidas(instituicaoId,denunciaId);}}catch{}},4000);return()=>{ativo=false;clearInterval(timer);};},[carregando,denuncia?.id,instituicaoId,denunciaId,naTela]);

  useEffect(() => {
    const medirRelato = () => {
      const el = relatoTextoRef.current;
      if (!el) return;
      const alturaTotal = el.scrollHeight;
      setAlturaRelatoCompleto(alturaTotal);
      setPrecisaRecolherRelato(alturaTotal > ALTURA_RELATO_RECOLHIDO + 6);
    };

    const rafId = requestAnimationFrame(medirRelato);
    window.addEventListener("resize", medirRelato);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", medirRelato);
    };
  }, [denuncia?.relato]);

  const alternarRelato = () => {
    if (relatoTextoRef.current) {
      setAlturaRelatoCompleto(relatoTextoRef.current.scrollHeight);
    }
    setRelatoExpandido((prev) => !prev);
  };

  const encerrada = denuncia?.status === "concluida";

  const handleEnviarMensagem = async (textoLimpo) => {
    if (!textoLimpo || enviandoMensagem || encerrada) return;

    setEnviandoMensagem(true);
    setPrimeiroIdNaoLido(null);
    setQtdNaoLidasSessao(0);

    try {
      const novaMensagem = await enviarMensagemDenuncia(
        instituicaoId,
        denunciaId,
        textoLimpo,
      );

      if (novaMensagem) {
        setMensagens((prev) => [...prev, novaMensagem]);
        setDenuncia((prev) =>
          prev
            ? { ...prev, ultimaAtualizacao: `hoje, ${novaMensagem.hora}` }
            : prev,
        );
      }
    } catch(e) { if(telaAtiva.current) setErroChat(e.message); } finally {
      setEnviandoMensagem(false);
    }
  };

  const handleIdentificar = async () => {
    if (!denuncia?.anonimo || processandoAcao || encerrada) return;
    if(!window.confirm("Identificar-se disponibiliza sua identidade à equipe institucional e não pode ser desfeito. Deseja continuar?"))return;
    setErroIdentificacao("");
    setProcessandoAcao(true);
    try {
      const resposta = await identificarNaDenuncia(
        instituicaoId,
        denunciaId,
        usuario,
      );

      if(resposta){setDenuncia(prev=>({...prev,...resposta}));if(Array.isArray(resposta.mensagens))setMensagens(resposta.mensagens);}
    } catch(e) { setErroIdentificacao(e.message); } finally {
      setProcessandoAcao(false);
    }
  };

  const handleEncerrar = async () => {
    if (encerrada || processandoAcao) return;
    setProcessandoAcao(true);
    try {
      const atualizada = await encerrarDenuncia(instituicaoId, denunciaId);
      if (atualizada) {
        setDenuncia({ ...atualizada });
      }
    } catch(e) { if(telaAtiva.current) setErroChat(e.message); } finally {
      setProcessandoAcao(false);
    }
  };

  const timeline = denuncia?.timeline || [];
  const etapasConcluidas = timeline.filter(
    (etapa) => etapa.estado === "concluida",
  ).length;
  const relatoTexto = denuncia?.relato || "";

  return (
    <div className="paginaAcompanharDenuncia">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoAcompanhar">
        <ChatDenuncia
          erroChat={erroChat}
          denuncia={denuncia}
          mensagens={mensagens}
          carregando={carregando}
          encerrada={encerrada}
          usuario={usuario}
          primeiroIdNaoLido={primeiroIdNaoLido}
          qtdNaoLidasSessao={qtdNaoLidasSessao}
          enviandoMensagem={enviandoMensagem}
          onEnviarMensagem={handleEnviarMensagem}
        />

        <aside className="direitaAcompanharDenuncia">
          <section className="cardInfoDenuncia liquid">
            <header className="cabecalhoCardInfoDenuncia">
              <Icone imagem={iconeDocumento} largura="2.5rem" altura="2.5rem" />
              <h2>Informações da denúncia</h2>
            </header>

            <div className="listaInfoDenuncia scroll-liquid">
              <div className="itemInfoDenuncia liquid">
                <Icone
                  imagem={iconeEtiqueta}
                  largura="2.5rem"
                  altura="2.5rem"
                />
                <p title={denuncia?.tipoTexto || ""}>
                  <strong>Tipo:</strong> {denuncia?.tipoTexto || "..."}
                </p>
              </div>

              <div className="itemInfoDenuncia liquid">
                <Icone imagem={iconeRelogio} largura="2.5rem" altura="2.5rem" />
                <p title={denuncia?.quandoTexto || ""}>
                  <strong>Quando:</strong> {denuncia?.quandoTexto || "..."}
                </p>
              </div>

              <div className="itemInfoDenuncia liquid">
                <Icone imagem={iconeLocal} largura="2.5rem" altura="2.5rem" />
                <p title={denuncia?.ondeTexto || ""}>
                  <strong>Onde:</strong> {denuncia?.ondeTexto || "..."}
                </p>
              </div>

              <div className="itemInfoDenuncia liquid">
                <Icone imagem={iconePessoas} largura="2.5rem" altura="2.5rem" />
                <p title={denuncia?.envolvidosTexto || ""}>
                  <strong>Envolvidos:</strong>{" "}
                  {denuncia?.envolvidosTexto || "..."}
                </p>
              </div>

              <motion.div
                layout="position"
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="itemRelatoInfoDenuncia liquid"
              >
                <div className="cabecalhoRelatoInfo">
                  <div className="grupoTituloRelatoInfo">
                    <Icone
                      imagem={iconeDocumento}
                      largura="2.5rem"
                      altura="2.5rem"
                    />
                    <strong>Relato</strong>
                  </div>

                  {precisaRecolherRelato && (
                    <button
                      type="button"
                      className="botaoVerCompletoRelato liquid"
                      onClick={alternarRelato}
                    >
                      <span>
                        {relatoExpandido ? "Ver menos" : "Ver completo"}
                      </span>
                      <motion.svg
                        animate={{ rotate: relatoExpandido ? 180 : 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 340,
                          damping: 24,
                        }}
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </motion.svg>
                    </button>
                  )}
                </div>

                <motion.div
                  className={`wrapperTextoRelato ${
                    precisaRecolherRelato && !relatoExpandido
                      ? "wrapperTextoRelato--recolhido"
                      : ""
                  }`}
                  initial={false}
                  animate={{
                    height: !precisaRecolherRelato
                      ? "auto"
                      : relatoExpandido
                        ? alturaRelatoCompleto
                        : ALTURA_RELATO_RECOLHIDO,
                  }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p ref={relatoTextoRef} className="paragrafoRelatoInfo">
                    {relatoTexto ? `"${relatoTexto}"` : "..."}
                  </p>
                </motion.div>
              </motion.div>
            </div>
          </section>

          <div className="linhaInferiorDireitaDenuncia">
            <section className="cardStatusDenuncia liquid">
              <header className="cabecalhoStatusDenuncia">
                <div className="cabecalhoMiniCardDenuncia">
                  <Icone
                    imagem={iconeDocumento}
                    largura="2.25rem"
                    altura="2.25rem"
                  />
                  <h3>Status</h3>
                </div>

                {timeline.length > 0 && (
                  <span className="pillProgressoStatus liquid">
                    {etapasConcluidas}/{timeline.length}
                  </span>
                )}
              </header>

              <ol className="timelineStatusDenuncia">
                {timeline.map((etapa, index, arr) => {
                  const ehUltima = index === arr.length - 1;
                  const ehAtual = etapa.estado === "atual";

                  return (
                    <li
                      key={etapa.id}
                      className={`etapaTimelineDenuncia etapaTimelineDenuncia--${etapa.estado}`}
                    >
                      <div className="colunaMarcadorTimeline">
                        <span className="marcadorTimelineDenuncia">
                          {etapa.estado === "concluida" && (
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
                          )}
                          {ehAtual && <span className="nucleoEtapaAtual" />}
                        </span>
                        {!ehUltima && (
                          <span className="linhaTimelineDenuncia" />
                        )}
                      </div>

                      <div
                        className={`conteudoEtapaTimeline ${
                          ehAtual ? "conteudoEtapaTimeline--atual liquid" : ""
                        }`}
                      >
                        <span className="tituloEtapaTimeline">
                          {etapa.titulo}
                        </span>
                        {etapa.subtitulo && (
                          <span className="subtituloEtapaTimeline">
                            {etapa.subtitulo}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <div className="colunaSegurancaEncerrar">
              <section className="cardSegurancaAcompanhar liquid">
                <header className="cabecalhoSegurancaAcompanhar">
                  <div className="cabecalhoMiniCardDenuncia">
                    <Icone
                      imagem={iconeProtecao}
                      largura="2.25rem"
                      altura="2.25rem"
                    />
                    <div className="textosCabecalhoSegurancaMini">
                      <h3>Sua segurança</h3>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={denuncia?.anonimo ? "anonimo" : "identificado"}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className={`badgeModoSeguranca ${
                            denuncia?.anonimo
                              ? "badgeModoSeguranca--anonimo"
                              : "badgeModoSeguranca--identificado"
                          }`}
                        >
                          <span className="pontoModoSeguranca" />
                          <span>
                            {denuncia?.anonimo ? "Anônimo" : "Identificado"}
                          </span>
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                </header>

                {erroIdentificacao&&<p className="descricaoSegurancaMini liquid" role="alert">{erroIdentificacao}</p>}
                <p className="descricaoSegurancaMini">
                  {denuncia?.anonimo
                    ? "Sua identidade permanece protegida e não foi compartilhada."
                    : "Seus dados foram compartilhados com a equipe responsável."}
                </p>

                <AnimatePresence mode="wait" initial={false}>
                  {denuncia?.anonimo ? (
                    <motion.button
                      key="btn-identificar"
                      type="button"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="botaoMeIdentificar containerVerde"
                      onClick={handleIdentificar}
                      disabled={encerrada || processandoAcao}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4.5 20c0-3.7 3.36-6.5 7.5-6.5s7.5 2.8 7.5 6.5v1h-15v-1z" />
                      </svg>
                      <span>Me identificar</span>
                    </motion.button>
                  ) : (
                    <motion.div
                      key="selo-identificado"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="seloIdentificadoCard liquid"
                    >
                      <span className="checkIdentificadoCard containerVerdeClaro">
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span>Identidade revelada</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              <AnimatePresence mode="wait" initial={false}>
                {encerrada ? (
                  <motion.div
                    key="denuncia-encerrada"
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="cardDenunciaEncerrada liquid"
                  >
                    <span className="iconeDenunciaEncerrada" aria-hidden="true">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="4" y="11" width="16" height="10" rx="2.5" />
                        <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
                      </svg>
                    </span>
                    <span>Denúncia encerrada</span>
                  </motion.div>
                ) : (
                  <motion.button
                    key="btn-encerrar"
                    type="button"
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="botaoEncerrarDenuncia"
                    onClick={handleEncerrar}
                    disabled={processandoAcao}
                  >
                    <span>Encerrar denúncia</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AcompanharDenuncia;
