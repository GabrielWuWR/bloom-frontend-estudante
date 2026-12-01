import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone.jsx";
import Input from "../../Gerais/Input/Input.jsx";
import enviarIcone from "../../../img/icones/enviarIcone.svg";

import {
  obterPerguntasNoticia,
  enviarPerguntaNoticia,
  editarPerguntaNoticia,
  apagarPerguntaNoticia,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

import "./CardPerguntasNoticia.css";

const CURVA_SUAVE = [0.22, 1, 0.36, 1];
const SKELETON_PERGUNTAS = [1, 2];

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconeAvisoPerguntasSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 17.5A7.5 7.5 0 1 1 19.5 12 7.51 7.51 0 0 1 12 19.5zm-1-12h2v6h-2zm0 7.5h2v2h-2z"/>
  </svg>
`);

const iconePerguntaBolhaSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M12 3C6.48 3 2 6.86 2 11.62c0 2.52 1.25 4.79 3.25 6.37L4.2 21.5l3.9-1.56A11.3 11.3 0 0 0 12 20.24c5.52 0 10-3.86 10-8.62S17.52 3 12 3zm.04 13.7a1.22 1.22 0 1 1 1.22-1.22 1.22 1.22 0 0 1-1.22 1.22zm1.87-5.58-.8.82a2.1 2.1 0 0 0-.62 1.48h-1.64v-.4a2.88 2.88 0 0 1 .84-2.05l1.02-1.04a1.38 1.38 0 0 0 .4-.98 1.32 1.32 0 0 0-2.64-.16H8.83a2.92 2.92 0 0 1 5.82-.1 2.75 2.75 0 0 1-.74 1.43z"/>
  </svg>
`);

const iconeSuasPerguntasSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M5 3h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5.4 11.4 5.7-5.7-1.4-1.4-4.3 4.3-2.1-2.1-1.4 1.4 3.5 3.5z"/>
  </svg>
`);

function CheckAnimadoAnonimo({ ativo }) {
  return (
    <motion.span
      className={`indicadorAnonimoPergunta ${
        ativo ? "indicadorAnonimoPergunta--ativo" : ""
      }`}
      animate={{ scale: ativo ? [1, 1.15, 1] : 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      aria-hidden="true"
    >
      <AnimatePresence initial={false}>
        {ativo && (
          <motion.span
            key="check-anonimo"
            className="preenchimentoIndicadorAnonimo containerVerde"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 460, damping: 26 }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <motion.path
                d="M4.5 12.5 L9.8 17.5 L19.5 6.8"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: 0.24, delay: 0.05, ease: "easeOut" }}
              />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}

function CardPerguntasNoticia({
  noticiaId,
  usuarioLogado = null,
  permitirPerguntas = false,
}) {
  const [perguntas, setPerguntas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [textoPergunta, setTextoPergunta] = useState("");
  const [anonima, setAnonima] = useState(false);
  const [erroInput, setErroInput] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [textoEdicao, setTextoEdicao] = useState("");
  const [anonimaEdicao, setAnonimaEdicao] = useState(false);
  const [erroEdicao, setErroEdicao] = useState(false);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  const [confirmandoExclusaoId, setConfirmandoExclusaoId] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function carregarPerguntas() {
      if (!noticiaId) return;
      setCarregando(true);
      try {
        const lista = await obterPerguntasNoticia(noticiaId);
        if (ativo) {
          setPerguntas(Array.isArray(lista) ? lista : []);
        }
      } catch {
        if (ativo) setPerguntas([]);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarPerguntas();
    const timer = setInterval(async () => {
      try {
        const lista = await obterPerguntasNoticia(noticiaId);
        if (ativo) setPerguntas(lista || []);
      } catch {}
    }, 4000);
    return () => {
      clearInterval(timer);
      ativo = false;
    };
  }, [noticiaId]);

  const handleEnviarPergunta = async (e) => {
    e.preventDefault();
    if (!permitirPerguntas) return;
    const textoLimpo = textoPergunta.trim();

    if (!textoLimpo) {
      setErroInput(true);
      setTimeout(() => setErroInput(false), 600);
      return;
    }

    if (enviando) return;
    setEnviando(true);

    try {
      const criada = await enviarPerguntaNoticia(noticiaId, {
        texto: textoLimpo,
        anonima,
        usuarioLogado,
      });

      if (criada) {
        setPerguntas((prev) => [criada, ...prev]);
        setTextoPergunta("");
        setAnonima(false);
      }
    } catch (e) {
      window.alert(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const iniciarEdicao = (pergunta) => {
    setConfirmandoExclusaoId(null);
    setEditandoId(pergunta.id);
    setTextoEdicao(pergunta.texto || "");
    setAnonimaEdicao(Boolean(pergunta.anonima));
    setErroEdicao(false);
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setTextoEdicao("");
    setErroEdicao(false);
  };

  const handleSalvarEdicao = async (perguntaId) => {
    const textoLimpo = textoEdicao.trim();
    if (!textoLimpo) {
      setErroEdicao(true);
      setTimeout(() => setErroEdicao(false), 600);
      return;
    }

    if (salvandoEdicao) return;
    setSalvandoEdicao(true);

    try {
      const atualizada = await editarPerguntaNoticia(noticiaId, perguntaId, {
        texto: textoLimpo,
        anonima: anonimaEdicao,
        usuarioLogado,
      });

      if (atualizada) {
        setPerguntas((prev) =>
          prev.map((item) =>
            item.id === perguntaId
              ? {
                  ...item,
                  ...atualizada,
                  texto: atualizada.texto ?? textoLimpo,
                  anonima: atualizada.anonima ?? anonimaEdicao,
                  editada: true,
                }
              : item,
          ),
        );
        cancelarEdicao();
      }
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const handleConfirmarExclusao = async (perguntaId) => {
    if (excluindoId) return;
    setExcluindoId(perguntaId);

    try {
      const removida = await apagarPerguntaNoticia(noticiaId, perguntaId);
      if (removida !== false) {
        setPerguntas((prev) => prev.filter((item) => item.id !== perguntaId));
        setConfirmandoExclusaoId(null);
        if (editandoId === perguntaId) cancelarEdicao();
      }
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="secaoPerguntasNoticia">
      <div className="bannerInfoPerguntas liquid">
        <Icone
          imagem={iconeAvisoPerguntasSvg}
          largura="3.45rem"
          altura="3.45rem"
        />
        <p className="textoBannerInfoPerguntas">
          Aqui você pode enviar suas perguntas para a instituição.
          <br />
          Elas serão reunidas e encaminhadas para a equipe responsável pelo
          evento.
        </p>
      </div>

      {!permitirPerguntas && (
        <div className="estadoVazioPerguntas liquid">
          <p>Novas perguntas foram desativadas pela instituição.</p>
        </div>
      )}
      {permitirPerguntas && (
        <form
          className="formularioPerguntaNoticia"
          onSubmit={handleEnviarPergunta}
        >
          <div className="cabecalhoSecaoPerguntas">
            <Icone
              imagem={iconePerguntaBolhaSvg}
              largura="2.65rem"
              altura="2.65rem"
            />
            <h3>Mandar pergunta</h3>
          </div>

          <Input
            tipo="caixa"
            placeholder="Digite sua pergunta..."
            valor={textoPergunta}
            aoAlterar={(e) => {
              setTextoPergunta(e.target.value);
              if (erroInput) setErroInput(false);
            }}
            imagem={iconePerguntaBolhaSvg}
            altura="11.5rem"
            maximo={500}
            erro={erroInput}
            classeName="inputCaixaPergunta"
          />

          <div className="rodapeFormularioPergunta">
            <button
              type="button"
              role="switch"
              aria-checked={anonima}
              className={`cardToggleAnonimo liquid ${
                anonima ? "cardToggleAnonimo--ativo" : ""
              }`}
              onClick={() => setAnonima((prev) => !prev)}
            >
              <Icone
                imagem={iconePerguntaBolhaSvg}
                largura="2.55rem"
                altura="2.55rem"
              />

              <div className="textosToggleAnonimo">
                <span className="tituloToggleAnonimo">
                  Perguntar de forma anônima
                </span>
                <span className="subtituloToggleAnonimo">
                  Sua identidade não será revelada
                </span>
              </div>

              <CheckAnimadoAnonimo ativo={anonima} />
            </button>

            <div className="linhaBotaoEnviarPergunta">
              <button
                type="submit"
                className="botaoEnviarPergunta containerVerde"
                disabled={enviando || !permitirPerguntas}
              >
                <img
                  src={enviarIcone}
                  alt=""
                  className="iconeBotaoEnviarPergunta"
                  aria-hidden="true"
                />
                <span>
                  {!permitirPerguntas
                    ? "Perguntas desativadas"
                    : enviando
                      ? "Enviando..."
                      : "Enviar"}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="blocoListaPerguntas">
        <div className="cabecalhoSecaoPerguntas">
          <Icone
            imagem={iconeSuasPerguntasSvg}
            largura="2.65rem"
            altura="2.65rem"
          />
          <h3>Suas perguntas no evento</h3>
        </div>

        <div className="listaPerguntasNoticia">
          {carregando ? (
            SKELETON_PERGUNTAS.map((item) => (
              <div
                key={item}
                className="perguntas-skeleton-card liquid"
                aria-hidden="true"
              >
                <div className="perguntas-skeleton-onda" />
                <div className="perguntas-skeleton-bloco perguntas-skeleton-icone" />
                <div className="perguntas-skeleton-corpo">
                  <div className="perguntas-skeleton-bloco perguntas-skeleton-data" />
                  <div className="perguntas-skeleton-bloco perguntas-skeleton-linha" />
                  <div className="perguntas-skeleton-bloco perguntas-skeleton-linha-curta" />
                </div>
              </div>
            ))
          ) : perguntas.length === 0 ? (
            <div className="estadoVazioPerguntas liquid">
              <p>Você ainda não enviou nenhuma pergunta para este evento.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {perguntas.map((pergunta) => {
                const estaEditando = editandoId === pergunta.id;
                const confirmandoExclusao =
                  confirmandoExclusaoId === pergunta.id;
                const estaExcluindo = excluindoId === pergunta.id;

                return (
                  <motion.article
                    key={pergunta.id}
                    layout="position"
                    initial={{ opacity: 0, y: 12, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97, filter: "blur(3px)" }}
                    transition={{ duration: 0.26, ease: CURVA_SUAVE }}
                    className="itemPerguntaNoticia liquid"
                  >
                    <Icone
                      imagem={iconePerguntaBolhaSvg}
                      largura="3.55rem"
                      altura="3.55rem"
                    />

                    <div className="corpoItemPergunta">
                      <div className="topoItemPergunta">
                        <div className="metaEsquerdaPergunta">
                          <span className="dataItemPergunta">
                            {pergunta.dataTexto}
                            {pergunta.editada && (
                              <span className="tagEditadaPergunta">
                                {" "}
                                • Editada
                              </span>
                            )}
                          </span>

                          <span
                            className={`pillModoPergunta liquid ${
                              pergunta.anonima
                                ? "pillModoPergunta--anonima"
                                : "pillModoPergunta--identificada"
                            }`}
                          >
                            {pergunta.anonima ? (
                              <>
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  aria-hidden="true"
                                >
                                  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm.05 16a1.3 1.3 0 1 1 1.3-1.3 1.3 1.3 0 0 1-1.3 1.3zm2.06-6.25-.9.92A2.44 2.44 0 0 0 12.5 14h-1.8v-.45a3.3 3.3 0 0 1 .95-2.32l1.15-1.17a1.55 1.55 0 0 0 .45-1.1 1.48 1.48 0 0 0-2.95-.18H8.52a3.26 3.26 0 0 1 6.5-.12 3.1 3.1 0 0 1-.91 2.09z" />
                                </svg>
                                <span>Pergunta anônima</span>
                              </>
                            ) : (
                              <>
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  aria-hidden="true"
                                >
                                  <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5z" />
                                </svg>
                                <span>Pergunta identificada</span>
                              </>
                            )}
                          </span>
                        </div>

                        {!estaEditando && (
                          <div className="acoesItemPergunta">
                            <AnimatePresence mode="wait" initial={false}>
                              {confirmandoExclusao ? (
                                <motion.div
                                  key="confirmar-exclusao"
                                  initial={{
                                    opacity: 0,
                                    scale: 0.92,
                                    filter: "blur(3px)",
                                  }}
                                  animate={{
                                    opacity: 1,
                                    scale: 1,
                                    filter: "blur(0px)",
                                  }}
                                  exit={{
                                    opacity: 0,
                                    scale: 0.92,
                                    filter: "blur(3px)",
                                  }}
                                  transition={{
                                    duration: 0.2,
                                    ease: CURVA_SUAVE,
                                  }}
                                  className="grupoConfirmarExclusao"
                                >
                                  <span className="textoConfirmarExclusao">
                                    Apagar?
                                  </span>

                                  <button
                                    type="button"
                                    className="botaoConfirmarApagar containerVerde"
                                    disabled={estaExcluindo}
                                    onClick={() =>
                                      handleConfirmarExclusao(pergunta.id)
                                    }
                                  >
                                    {estaExcluindo ? "Apagando..." : "Sim"}
                                  </button>

                                  <button
                                    type="button"
                                    className="botaoCancelarAcaoPergunta liquid"
                                    disabled={estaExcluindo}
                                    onClick={() =>
                                      setConfirmandoExclusaoId(null)
                                    }
                                  >
                                    Não
                                  </button>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="botoes-padrao"
                                  initial={{
                                    opacity: 0,
                                    scale: 0.92,
                                    filter: "blur(3px)",
                                  }}
                                  animate={{
                                    opacity: 1,
                                    scale: 1,
                                    filter: "blur(0px)",
                                  }}
                                  exit={{
                                    opacity: 0,
                                    scale: 0.92,
                                    filter: "blur(3px)",
                                  }}
                                  transition={{
                                    duration: 0.2,
                                    ease: CURVA_SUAVE,
                                  }}
                                  className="grupoBotoesPergunta"
                                >
                                  <button
                                    type="button"
                                    className="botaoAcaoPergunta liquid"
                                    onClick={() =>
                                      window.alert(
                                        "A API não permite editar perguntas já enviadas.",
                                      )
                                    }
                                    title="Editar pergunta"
                                    aria-label="Editar pergunta"
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                      aria-hidden="true"
                                    >
                                      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                    </svg>
                                    <span>Editar</span>
                                  </button>

                                  <button
                                    type="button"
                                    className="botaoAcaoPergunta botaoAcaoPergunta--apagar liquid"
                                    onClick={() =>
                                      window.alert(
                                        "A API não permite apagar perguntas já enviadas.",
                                      )
                                    }
                                    title="Apagar pergunta"
                                    aria-label="Apagar pergunta"
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                      aria-hidden="true"
                                    >
                                      <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                                    </svg>
                                    <span>Apagar</span>
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </div>

                      <AnimatePresence mode="wait" initial={false}>
                        {estaEditando ? (
                          <motion.div
                            key="modo-edicao"
                            initial={{
                              opacity: 0,
                              y: 6,
                              filter: "blur(3px)",
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: "blur(0px)",
                            }}
                            exit={{
                              opacity: 0,
                              y: -6,
                              filter: "blur(3px)",
                            }}
                            transition={{ duration: 0.22, ease: CURVA_SUAVE }}
                            className="areaEdicaoPergunta"
                          >
                            <Input
                              tipo="caixa"
                              placeholder="Edite sua pergunta..."
                              valor={textoEdicao}
                              aoAlterar={(e) => {
                                setTextoEdicao(e.target.value);
                                if (erroEdicao) setErroEdicao(false);
                              }}
                              imagem={iconePerguntaBolhaSvg}
                              altura="8rem"
                              maximo={500}
                              erro={erroEdicao}
                              classeName="inputCaixaPergunta"
                            />

                            <div className="rodapeEdicaoPergunta">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={anonimaEdicao}
                                className={`toggleAnonimoCompacto liquid ${
                                  anonimaEdicao
                                    ? "toggleAnonimoCompacto--ativo"
                                    : ""
                                }`}
                                onClick={() =>
                                  setAnonimaEdicao((prev) => !prev)
                                }
                              >
                                <span>Enviar como anônima</span>
                                <CheckAnimadoAnonimo ativo={anonimaEdicao} />
                              </button>

                              <div className="botoesRodapeEdicao">
                                <button
                                  type="button"
                                  className="botaoCancelarEdicao liquid"
                                  disabled={salvandoEdicao}
                                  onClick={cancelarEdicao}
                                >
                                  Cancelar
                                </button>

                                <button
                                  type="button"
                                  className="botaoSalvarEdicao containerVerde"
                                  disabled={salvandoEdicao}
                                  onClick={() =>
                                    handleSalvarEdicao(pergunta.id)
                                  }
                                >
                                  {salvandoEdicao ? "Salvando..." : "Salvar"}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.p
                            key="modo-leitura"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            className="textoItemPergunta"
                          >
                            {pergunta.texto}
                          </motion.p>
                        )}
                      </AnimatePresence>
                      {(pergunta.respostas || []).map((r) => (
                        <div key={r.id} className="bannerInfoPerguntas liquid">
                          <p>
                            <strong>{r.autor?.nome || "Instituição"}:</strong>{" "}
                            {r.texto}
                          </p>
                        </div>
                      ))}
                      {!pergunta.respostas?.length &&
                        pergunta.resposta_instituicao && (
                          <p>
                            {typeof pergunta.resposta_instituicao === "string"
                              ? pergunta.resposta_instituicao
                              : pergunta.resposta_instituicao.conteudo}
                          </p>
                        )}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}

export default CardPerguntasNoticia;
