import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { obterUsuarioLogado } from "../../../js/Rotas_LOGIN/rotas_LOGIN.js";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone.jsx";
import Input from "../../Gerais/Input/Input.jsx";
import CardComentario from "../CardComentario/CardComentario.jsx";

import bolhaMensagemIcone from "../../../img/icones/bolhaMensagemIcone.svg";
import mensagemIcone from "../../../img/icones/mensagemIcone.svg";
import enviarIcone from "../../../img/icones/enviarIcone.svg";

import {
  obterComentariosNoticia,
  obterPerguntasNoticia,
  publicarComentarioNoticia,
  alternarCurtidaComentario,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

import CardPerguntasNoticia from "../CardPerguntasNoticia/CardPerguntasNoticia.jsx";
import "./CardComentariosNoticia.css";

const CURVA_SUAVE = [0.22, 1, 0.36, 1];

const ABAS = [
  { id: "comentarios", label: "Comentários" },
  { id: "perguntas", label: "Perguntas" },
];

const OPCOES_ORDEM = [
  { id: "recentes", label: "Mais recentes" },
  { id: "curtidos", label: "Mais curtidos" },
  { id: "antigos", label: "Mais antigos" },
];

const SKELETON_ITENS = [1, 2];

function obterIniciais(nome = "") {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function verificarSeEhMeuComentario(comentario, usuarioLogado) {
  if (!comentario) return false;
  if (comentario.ehDoUsuarioLogado) return true;
  if (!usuarioLogado) return false;

  const autor = comentario.autor || {};
  if (usuarioLogado.id_aluno != null && autor.id != null) {
    return String(usuarioLogado.id_aluno) === String(autor.id);
  }

  return false;
}

// A API retorna o ID do comentário pai; a citação é derivada da lista atual.
function montarCitacao(comentario, porId, usuarioLogado) {
  const referencia = comentario.id_comentario_pai ?? comentario.emRespostaA;
  const id = typeof referencia === "object" ? referencia?.id : referencia;
  if (id == null || id === "" || String(id) === String(comentario.id)) return null;

  const original = porId.get(String(id));
  if (!original) {
    return { id, autorNome: "", autorFoto: "", texto: "Comentário original indisponível.", disponivel: false };
  }

  const ehMeu = verificarSeEhMeuComentario(original, usuarioLogado);
  return {
    id: original.id,
    autorNome: original.autor?.nome || original.autorNome || "Usuário",
    autorFoto: original.autor?.foto || (ehMeu ? usuarioLogado?.foto || "" : ""),
    texto: original.texto ?? original.conteudo ?? "",
    disponivel: true,
  };
}

function CardComentariosNoticia({
  noticiaId,
  usuarioLogado: usuarioProp,
  permitirComentarios = true,
  permitirPerguntas = false,
}) {
  const [abaAtiva, setAbaAtiva] = useState("comentarios");
  const [ordenacao, setOrdenacao] = useState("recentes");
  const [menuOrdemAberto, setMenuOrdemAberto] = useState(false);

  const [comentarios, setComentarios] = useState([]);
  const [temPerguntas, setTemPerguntas] = useState(false);
  const [erroLeitura, setErroLeitura] = useState("");
  const [erroEnvio, setErroEnvio] = useState("");
  const [carregando, setCarregando] = useState(true);

  const [textoNovo, setTextoNovo] = useState("");
  const [erroInput, setErroInput] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [respondendoA, setRespondendoA] = useState(null);
  const [destacadoId, setDestacadoId] = useState(null);

  const menuOrdemRef = useRef(null);
  const formularioRef = useRef(null);
  const timerDestaqueRef = useRef(null);

  const location = useLocation();

  const usuarioLogado = useMemo(() => {
    const usuarioBruto = obterUsuarioLogado() || usuarioProp || null;
    if (!usuarioBruto) return null;

    return {
      ...usuarioBruto,
      nome:
        usuarioBruto.nome ||
        usuarioBruto.apelido ||
        usuarioBruto.nomeUsuario ||
        usuarioBruto.username ||
        "Usuário",
      foto:
        usuarioBruto.foto || usuarioBruto.imagem || usuarioBruto.avatar || usuarioBruto.foto_de_perfil || "",
    };
  }, [usuarioProp, location.state?.usuario]);

  useEffect(() => {
    return () => {
      if (timerDestaqueRef.current) clearTimeout(timerDestaqueRef.current);
    };
  }, []);

  useEffect(() => {
    const fecharAoClicarFora = (e) => {
      if (menuOrdemRef.current && !menuOrdemRef.current.contains(e.target)) {
        setMenuOrdemAberto(false);
      }
    };
    document.addEventListener("mousedown", fecharAoClicarFora);
    return () => document.removeEventListener("mousedown", fecharAoClicarFora);
  }, []);

  useEffect(() => {
    let ativo = true;

    async function carregarComentarios() {
      if (!noticiaId) return;
      setCarregando(true);
      try {
        const lista = await obterComentariosNoticia(noticiaId);
        if (ativo) {
          setErroLeitura("");
          setComentarios(Array.isArray(lista) ? lista : []);
        }
      } catch (e) {
        if (ativo) setErroLeitura(e.message);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarComentarios();
    const carregarPerguntas = () =>
      obterPerguntasNoticia(noticiaId)
        .then((p) => {
          if (ativo) setTemPerguntas(p.length > 0);
        })
        .catch(() => {});
    carregarPerguntas();
    const timer = setInterval(async () => {
      try {
        const lista = await obterComentariosNoticia(noticiaId);
        if (ativo) {
          setComentarios(lista || []);
          setErroLeitura("");
        }
      } catch (e) {
        if (ativo) setErroLeitura(e.message);
      }
      if (!permitirPerguntas) carregarPerguntas();
    }, 12000);
    return () => {
      clearInterval(timer);
      ativo = false;
    };
  }, [noticiaId, permitirPerguntas]);

  const abasVisiveis = ABAS.filter((a) =>
    a.id === "comentarios"
      ? permitirComentarios || comentarios.length > 0
      : permitirPerguntas || temPerguntas,
  );
  useEffect(() => {
    if (!abasVisiveis.some((a) => a.id === abaAtiva) && abasVisiveis.length)
      setAbaAtiva(abasVisiveis[0].id);
  }, [
    abaAtiva,
    permitirComentarios,
    permitirPerguntas,
    comentarios.length,
    temPerguntas,
  ]);
  const comentariosOrdenados = useMemo(() => {
    const porId = new Map(comentarios.map((item) => [String(item.id), item]));
    return comentarios.map((item) => ({
      ...item,
      emRespostaA: montarCitacao(item, porId, usuarioLogado),
    })).sort((a, b) => {
      if (ordenacao === "curtidos") {
        return (b.curtidas || 0) - (a.curtidas || 0);
      }
      const dataA = new Date(a.dataISO || 0).getTime();
      const dataB = new Date(b.dataISO || 0).getTime();
      return ordenacao === "antigos" ? dataA - dataB : dataB - dataA;
    });
  }, [comentarios, ordenacao, usuarioLogado]);

  const abaIndex = Math.max(
    0,
    abasVisiveis.findIndex((a) => a.id === abaAtiva),
  );
  const opcaoOrdemAtual =
    OPCOES_ORDEM.find((op) => op.id === ordenacao) || OPCOES_ORDEM[0];

  const handleIniciarResposta = (comentarioAlvo) => {
    const ehMeuComentario = verificarSeEhMeuComentario(
      comentarioAlvo,
      usuarioLogado,
    );

    setRespondendoA({
      id: comentarioAlvo.id,
      autorNome: comentarioAlvo.autor?.nome || "Usuário",
      autorFoto:
        comentarioAlvo.autor?.foto ||
        (ehMeuComentario ? usuarioLogado?.foto || "" : ""),
      texto: comentarioAlvo.texto || "",
    });

    formularioRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });

    setTimeout(() => {
      formularioRef.current?.querySelector("textarea")?.focus();
    }, 220);
  };

  const handleIrParaComentario = (comentarioId) => {
    const elemento = document.getElementById(`comentario-${comentarioId}`);
    if (!elemento) return;

    elemento.scrollIntoView({ behavior: "smooth", block: "center" });
    setDestacadoId(String(comentarioId));

    if (timerDestaqueRef.current) clearTimeout(timerDestaqueRef.current);
    timerDestaqueRef.current = setTimeout(() => {
      setDestacadoId(null);
    }, 1500);
  };

  const handlePublicar = async (e) => {
    e.preventDefault();
    const textoLimpo = textoNovo.trim();

    if (!textoLimpo) {
      setErroInput(true);
      setTimeout(() => setErroInput(false), 600);
      return;
    }

    if (enviando || !permitirComentarios) return;
    setErroEnvio("");
    setEnviando(true);

    let textoFinal = textoLimpo;
    if (respondendoA) {
      const mencao = `@${respondendoA.autorNome.split(" ")[0]}`;
      if (!textoLimpo.toLowerCase().startsWith(mencao.toLowerCase())) {
        textoFinal = `${mencao} ${textoLimpo}`;
      }
    }

    try {
      const criado = await publicarComentarioNoticia(
        noticiaId,
        textoFinal,
        respondendoA,
        usuarioLogado,
      );
      if (criado) {
        setComentarios((prev) => [
          criado,
          ...prev.filter((x) => String(x.id) !== String(criado.id)),
        ]);
        setTextoNovo("");
        setRespondendoA(null);
      }
    } catch (e) {
      setErroEnvio(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const handleCurtir = async (comentarioId) => {
    try {
      const resposta = await alternarCurtidaComentario(noticiaId, comentarioId);
      if (resposta) {
        setComentarios((prev) =>
          prev.map((item) =>
            item.id === comentarioId
              ? {
                  ...item,
                  curtidas: resposta.curtidas,
                  curtidoPeloUsuario: resposta.curtidoPeloUsuario,
                }
              : item,
          ),
        );
      }
    } catch (e) {
      window.alert(e.message);
      try {
        setComentarios(await obterComentariosNoticia(noticiaId));
      } catch {}
    }
  };

  const totalComentarios = comentariosOrdenados.length;
  const textoContador = `${totalComentarios} ${
    totalComentarios === 1 ? "Comentário" : "Comentários"
  }`;

  if (!abasVisiveis.length) return null;
  return (
    <section className="cardComentariosNoticia liquid">
      <div className="topoAbasComentarios">
        <div
          className="abasComentarios liquid"
          role="tablist"
          aria-label="Seções de interação"
        >
          <motion.div
            className="indicadorAbaComentarios containerVerde"
            animate={{
              left: `calc(${(abaIndex * 100) / abasVisiveis.length}% + 0.32rem)`,
              width: `calc(${100 / abasVisiveis.length}% - 0.64rem)`,
            }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            aria-hidden="true"
          />

          {abasVisiveis.map((aba) => {
            const ativa = abaAtiva === aba.id;
            return (
              <button
                key={aba.id}
                type="button"
                role="tab"
                aria-selected={ativa}
                style={{ flex: 1 }}
                className={`botaoAbaComentarios ${ativa ? "ativa" : ""}`}
                onClick={() => {
                  setAbaAtiva(aba.id);
                  setMenuOrdemAberto(false);
                  setRespondendoA(null);
                }}
              >
                {aba.id === "comentarios" ? (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2zm3 5v2h10V8H7zm0 4v2h7v-2H7z" />
                  </svg>
                ) : (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm.05 16a1.3 1.3 0 1 1 1.3-1.3 1.3 1.3 0 0 1-1.3 1.3zm2.06-6.25-.9.92A2.44 2.44 0 0 0 12.5 14h-1.8v-.45a3.3 3.3 0 0 1 .95-2.32l1.15-1.17a1.55 1.55 0 0 0 .45-1.1 1.48 1.48 0 0 0-2.95-.18H8.52a3.26 3.26 0 0 1 6.5-.12 3.1 3.1 0 0 1-.91 2.09z" />
                  </svg>
                )}
                <span>{aba.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {abaAtiva === "comentarios" ? (
          <motion.div
            key="conteudo-comentarios"
            initial={{ opacity: 0, y: 10, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(3px)" }}
            transition={{ duration: 0.24, ease: CURVA_SUAVE }}
            className="conteudoAbaComentarios"
          >
            {erroEnvio && (
              <div className="estadoVazioComentarios liquid" role="alert">
                <p>{erroEnvio}</p>
              </div>
            )}
            {permitirComentarios ? (
              <form
                ref={formularioRef}
                className="formularioComentarioNoticia"
                onSubmit={handlePublicar}
              >
                <AnimatePresence initial={false}>
                  {respondendoA && (
                    <motion.div
                      key="banner-resposta"
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -8, height: 0 }}
                      transition={{ duration: 0.24, ease: CURVA_SUAVE }}
                      className="wrapperBannerRespondendo"
                    >
                      <div className="bannerRespondendoFormulario liquid">
                        <div className="avatarBannerRespondendo">
                          {respondendoA.autorFoto ? (
                            <img
                              src={respondendoA.autorFoto}
                              alt={respondendoA.autorNome}
                            />
                          ) : (
                            <span className="iniciaisBannerRespondendo containerVerde">
                              {obterIniciais(respondendoA.autorNome)}
                            </span>
                          )}
                        </div>

                        <div className="textosBannerRespondendo">
                          <span className="rotuloBannerRespondendo">
                            Em resposta a{" "}
                            <strong>{respondendoA.autorNome}</strong>
                          </span>
                          <p className="trechoBannerRespondendo">
                            {respondendoA.texto}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="botaoCancelarRespondendo"
                          onClick={() => setRespondendoA(null)}
                          title="Cancelar resposta"
                          aria-label="Cancelar resposta"
                        >
                          ✕
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Input
                  tipo="caixa"
                  placeholder={
                    respondendoA
                      ? `Escreva sua resposta para ${respondendoA.autorNome}...`
                      : "O que você achou da postagem?"
                  }
                  valor={textoNovo}
                  aoAlterar={(e) => {
                    setTextoNovo(e.target.value);
                    if (erroInput) setErroInput(false);
                  }}
                  imagem={bolhaMensagemIcone}
                  altura="11.5rem"
                  maximo={500}
                  erro={erroInput}
                  classeName="inputCaixaComentario"
                />

                <div className="linhaBotaoComentar">
                  <button
                    type="submit"
                    className="botaoEnviarComentario containerVerde"
                    disabled={enviando}
                  >
                    <img
                      src={enviarIcone}
                      alt=""
                      className="iconeBotaoEnviarComentario"
                      aria-hidden="true"
                    />
                    <span>
                      {enviando
                        ? "Enviando..."
                        : respondendoA
                          ? "Responder"
                          : "Comentar"}
                    </span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="estadoVazioComentarios liquid">
                <p>Comentários desativados pela instituição.</p>
              </div>
            )}

            <div className="cabecalhoListaComentarios">
              <div className="grupoTituloComentarios">
                <Icone
                  imagem={mensagemIcone}
                  largura="2.65rem"
                  altura="2.65rem"
                />
                <h3>Comentários</h3>
                <span className="pillContadorComentarios liquid">
                  {textoContador}
                </span>
              </div>

              <div className="seletorOrdemComentarios" ref={menuOrdemRef}>
                <button
                  type="button"
                  className="botaoOrdemComentarios liquid"
                  onClick={() => setMenuOrdemAberto((prev) => !prev)}
                  aria-expanded={menuOrdemAberto}
                >
                  <span>{opcaoOrdemAtual.label}</span>
                  <motion.svg
                    animate={{ rotate: menuOrdemAberto ? 180 : 0 }}
                    transition={{ duration: 0.25, ease: CURVA_SUAVE }}
                    width="15"
                    height="15"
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

                <AnimatePresence>
                  {menuOrdemAberto && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 8,
                        scale: 0.96,
                        filter: "blur(4px)",
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: "blur(0px)",
                      }}
                      exit={{
                        opacity: 0,
                        y: 6,
                        scale: 0.96,
                        filter: "blur(4px)",
                      }}
                      transition={{ duration: 0.18, ease: CURVA_SUAVE }}
                      className="menuOrdemComentarios liquid"
                    >
                      {OPCOES_ORDEM.map((op) => {
                        const selecionada = op.id === ordenacao;
                        return (
                          <button
                            key={op.id}
                            type="button"
                            className={`opcaoOrdemComentarios ${
                              selecionada ? "selecionada liquid" : ""
                            }`}
                            onClick={() => {
                              setOrdenacao(op.id);
                              setMenuOrdemAberto(false);
                            }}
                          >
                            <span>{op.label}</span>
                            {selecionada && (
                              <span
                                className="checkOrdemComentarios containerVerde"
                                aria-hidden="true"
                              >
                                <svg
                                  width="11"
                                  height="11"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#FFFFFF"
                                  strokeWidth="3.3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="listaComentariosNoticia">
              {carregando ? (
                SKELETON_ITENS.map((item) => (
                  <div
                    key={item}
                    className="comentarios-skeleton-card liquid"
                    aria-hidden="true"
                  >
                    <div className="comentarios-skeleton-onda" />
                    <div className="comentarios-skeleton-autor">
                      <div className="comentarios-skeleton-bloco comentarios-skeleton-avatar" />
                      <div className="comentarios-skeleton-bloco comentarios-skeleton-nome" />
                      <div className="comentarios-skeleton-bloco comentarios-skeleton-meta" />
                    </div>
                    <div className="comentarios-skeleton-corpo">
                      <div className="comentarios-skeleton-bloco comentarios-skeleton-data" />
                      <div className="comentarios-skeleton-bloco comentarios-skeleton-linha" />
                      <div className="comentarios-skeleton-bloco comentarios-skeleton-linha-curta" />
                    </div>
                  </div>
                ))
              ) : comentariosOrdenados.length === 0 ? (
                <div className="estadoVazioComentarios liquid">
                  <p>Nenhum comentário ainda. Seja o primeiro a participar!</p>
                </div>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={ordenacao}
                    initial={{ opacity: 0, y: 10, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(3px)" }}
                    transition={{ duration: 0.24, ease: CURVA_SUAVE }}
                    className="grupoItensComentarios"
                  >
                    <AnimatePresence initial={false}>
                      {comentariosOrdenados.map((item) => (
                        <CardComentario
                          key={item.id}
                          comentario={item}
                          ehMeu={verificarSeEhMeuComentario(
                            item,
                            usuarioLogado,
                          )}
                          fotoUsuarioLogado={usuarioLogado?.foto || ""}
                          destacado={destacadoId === String(item.id)}
                          onResponder={
                            permitirComentarios
                              ? handleIniciarResposta
                              : undefined
                          }
                          onCurtir={handleCurtir}
                          onIrParaComentario={handleIrParaComentario}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="conteudo-perguntas"
            initial={{ opacity: 0, y: 10, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(3px)" }}
            transition={{ duration: 0.24, ease: CURVA_SUAVE }}
            className="conteudoAbaComentarios"
          >
            <CardPerguntasNoticia
              noticiaId={noticiaId}
              usuarioLogado={usuarioLogado}
              permitirPerguntas={permitirPerguntas}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default CardComentariosNoticia;
