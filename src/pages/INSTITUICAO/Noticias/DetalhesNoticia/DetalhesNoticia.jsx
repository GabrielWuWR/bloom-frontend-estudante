import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Cabecalho from "../../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../../components/Gerais/Icone/Icone.jsx";
import CardInformacoesEvento from "../../../../components/Instituicao/CardInformacoesEvento/CardInformacoesEvento.jsx";
import CardComentariosNoticia from "../../../../components/Instituicao/CardComentariosNoticia/CardComentariosNoticia.jsx";
import iconeCerto from "../../../../img/icones/IconeCerto.svg";
import CalendarioIcone from "../../../../img/icones/calendarioIcone.svg";
import {
  obterNoticiaPorId,
  obterEventoInstituicao,
  obterInstituicaoId,
} from "../../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

import "./DetalhesNoticia.css";
import { prepararHtmlInstitucional } from "../../../../js/integracao/htmlInstitucional.js";

const CURVA_SUAVE = [0.22, 1, 0.36, 1];
const DURACAO_FEEDBACK_COPIA = 1.9;

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconeInstituicaoSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M12 3L2 8.5V10h20V8.5L12 3zm-7 9v6H3v2h18v-2h-2v-6h-2v6h-4v-6h-2v6H7v-6H5z"/>
  </svg>
`);

const iconeTelefoneSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/>
  </svg>
`);

const iconeEmailSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
  </svg>
`);

function formatarDataPublicacao(dataIso, fallback) {
  if (fallback) return fallback;
  if (!dataIso) return "Em breve";
  const partes = String(dataIso).split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return dataIso;
}

function montarTextoCompartilhamento(noticia) {
  const instituicao = noticia.instituicaoNome || "nossa instituição";
  const dataEvento = noticia.dataTexto || noticia.data || "em breve";
  const trechoHorario =
    noticia.horarioInicio && noticia.horarioFim
      ? ` das ${noticia.horarioInicio} às ${noticia.horarioFim}`
      : noticia.horarioInicio
        ? ` às ${noticia.horarioInicio}`
        : "";
  const trechoLocal = noticia.local ? ` (${noticia.local})` : "";

  return (
    `A instituição ${instituicao} vai realizar um evento dia ${dataEvento}${trechoHorario}${trechoLocal} sobre "${noticia.titulo}".\n\n` +
    `Descrição: ${noticia.resumo}`
  );
}

async function baixarFotoComoArquivo(urlImagem, titulo = "evento") {
  if (!urlImagem) return null;
  try {
    const resposta = await fetch(urlImagem, { mode: "cors" });
    if (!resposta.ok) return null;

    const blob = await resposta.blob();
    if (!blob.type.startsWith("image/")) return null;

    const extensao =
      blob.type.split("/")[1]?.split(";")[0]?.replace("jpeg", "jpg") || "jpg";
    const nomeLimpo = titulo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40);

    return new File([blob], `${nomeLimpo || "evento"}.${extensao}`, {
      type: blob.type,
    });
  } catch {
    return null;
  }
}

function IconeCheckAnimado({ tamanho = 12 }) {
  return (
    <motion.span
      key="check-copiado"
      className="indicadorCopiadoDetalhes containerVerde"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: "spring", stiffness: 460, damping: 26 }}
      aria-hidden="true"
    >
      <svg
        width={tamanho}
        height={tamanho}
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
  );
}

function DetalhesNoticia() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const somenteEvento =
    new URLSearchParams(location.search).get("evento") === "1";
  const [htmlSeguro, setHtmlSeguro] = useState("");

  // O histórico de navegação pode conter um evento de uma turma já desvinculada.
  const [noticia, setNoticia] = useState(null);
  const [instituicaoDetalhes, setInstituicaoDetalhes] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [abrindoInstituicao, setAbrindoInstituicao] = useState(false);
  const [copiadoCampo, setCopiadoCampo] = useState(null);
  const [compartilhado, setCompartilhado] = useState(false);

  const timerCopiaRef = useRef(null);
  const timerCompartilharRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerCopiaRef.current) clearTimeout(timerCopiaRef.current);
      if (timerCompartilharRef.current)
        clearTimeout(timerCompartilharRef.current);
    };
  }, []);

  console.log("State recebido:", location.state);

  useEffect(() => {
    let ativo = true;

    async function carregarDetalhes() {
      setCarregando(true);
      setNoticia(null);

      try {
        const dados = await (somenteEvento
          ? obterEventoInstituicao(id)
          : obterNoticiaPorId(id));
        if (ativo && dados) {
          setNoticia(dados);
        } else if (ativo) {
          setNoticia(null);
        }
      } catch {
        if (ativo) {
          setNoticia(null);
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDetalhes();
    const timer = setInterval(async () => {
      try {
        const dados = await (somenteEvento
          ? obterEventoInstituicao(id)
          : obterNoticiaPorId(id));
        if (ativo) setNoticia(dados);
      } catch {}
    }, 5000);
    return () => {
      clearInterval(timer);
      ativo = false;
    };
  }, [id, somenteEvento]);
  useEffect(() => {
    let ativo = true;
    setHtmlSeguro("");
    if (noticia?.conteudoCompleto)
      prepararHtmlInstitucional(noticia.conteudoCompleto)
        .then((v) => {
          if (ativo) setHtmlSeguro(v);
        })
        .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [noticia?.id, noticia?.conteudoCompleto]);

  useEffect(() => {
    let ativo = true;

    async function carregarInstituicaoCompleta() {
      if (!noticia?.instituicaoId) return;
      try {
        const dadosInst = await obterInstituicaoId(noticia.instituicaoId);
        if (ativo && dadosInst) {
          setInstituicaoDetalhes(dadosInst);
        }
      } catch {}
    }

    carregarInstituicaoCompleta();
    return () => {
      ativo = false;
    };
  }, [noticia?.instituicaoId]);

  const handleVerInstituicao = async () => {
    if (!noticia || abrindoInstituicao) return;

    let dadosInst = instituicaoDetalhes;
    if (!dadosInst && noticia.instituicaoId) {
      setAbrindoInstituicao(true);
      try {
        dadosInst = await obterInstituicaoId(noticia.instituicaoId);
      } catch {
        dadosInst = null;
      } finally {
        setAbrindoInstituicao(false);
      }
    }

    navigate("/instituicao/instituicaoSobre", {
      state: {
        ...location.state,
        instituicao: dadosInst || {
          id: noticia.instituicaoId,
          nome: noticia.instituicaoNome,
          foto: noticia.instituicaoFoto,
          tipo: noticia.instituicaoTipo,
          verificada: noticia.verificada,
        },
      },
    });
  };

  const handleCopiar = async (valor, campo) => {
    if (!valor || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(valor);
      if (timerCopiaRef.current) clearTimeout(timerCopiaRef.current);
      setCopiadoCampo(campo);
      timerCopiaRef.current = setTimeout(() => {
        setCopiadoCampo(null);
      }, DURACAO_FEEDBACK_COPIA * 1000);
    } catch {}
  };

  const handleCompartilhar = async () => {
    if (!noticia) return;
    const legenda = montarTextoCompartilhamento(noticia);

    if (navigator.share) {
      try {
        const arquivoFoto = await baixarFotoComoArquivo(
          noticia.imagem,
          noticia.titulo,
        );

        if (arquivoFoto && navigator.canShare?.({ files: [arquivoFoto] })) {
          await navigator.share({
            title: noticia.titulo,
            text: legenda,
            files: [arquivoFoto],
          });
          return;
        }

        await navigator.share({
          title: noticia.titulo,
          text: legenda,
        });
        return;
      } catch (erro) {
        if (erro?.name === "AbortError") return;
      }
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(legenda);
      if (timerCompartilharRef.current)
        clearTimeout(timerCompartilharRef.current);
      setCompartilhado(true);
      timerCompartilharRef.current = setTimeout(() => {
        setCompartilhado(false);
      }, DURACAO_FEEDBACK_COPIA * 1000);
    }
  };

  if (carregando) {
    return (
      <div className="paginaDetalhesNoticia">
        <div className="containerSecao">
          <Cabecalho voltar={true} />
        </div>

        <div className="containerConteudoDetalhesNoticia" aria-hidden="true">
          <aside className="esquerdaDetalhesNoticia liquid detalhes-skeleton-card">
            <div className="detalhes-skeleton-onda" />
            <div className="detalhes-skeleton-linha">
              <div className="detalhes-skeleton-bloco detalhes-skeleton-circulo" />
              <div className="detalhes-skeleton-coluna">
                <div className="detalhes-skeleton-bloco detalhes-skeleton-titulo-card" />
                <div className="detalhes-skeleton-bloco detalhes-skeleton-texto-peq" />
              </div>
            </div>
            <div className="detalhes-skeleton-bloco detalhes-skeleton-perfil" />
            <div className="detalhes-skeleton-bloco detalhes-skeleton-contato" />
            <div className="detalhes-skeleton-bloco detalhes-skeleton-contato" />
            <div className="detalhes-skeleton-bloco detalhes-skeleton-botao" />
          </aside>

          <div className="colunaDireitaDetalhesNoticia">
            <section className="direitaDetalhesNoticia liquid detalhes-skeleton-card">
              <div className="detalhes-skeleton-onda" />
              <div className="detalhes-skeleton-topo">
                <div className="detalhes-skeleton-bloco detalhes-skeleton-pill" />
                <div className="detalhes-skeleton-bloco detalhes-skeleton-pill" />
              </div>
              <div className="detalhes-skeleton-bloco detalhes-skeleton-h1" />
              <div className="detalhes-skeleton-bloco detalhes-skeleton-data" />
              <div className="detalhes-skeleton-tags">
                <div className="detalhes-skeleton-bloco detalhes-skeleton-tag" />
                <div className="detalhes-skeleton-bloco detalhes-skeleton-tag" />
                <div className="detalhes-skeleton-bloco detalhes-skeleton-tag" />
              </div>
              <div className="blocoDestaqueNoticia">
                <div className="detalhes-skeleton-bloco detalhes-skeleton-imagem" />
                <div className="detalhes-skeleton-coluna">
                  <div className="detalhes-skeleton-bloco detalhes-skeleton-h2" />
                  <div className="detalhes-skeleton-bloco detalhes-skeleton-paragrafo" />
                  <div className="detalhes-skeleton-bloco detalhes-skeleton-paragrafo" />
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (!noticia) {
    return (
      <div className="paginaDetalhesNoticia">
        <div className="containerSecao">
          <Cabecalho voltar={true} />
        </div>
        <div className="containerConteudoDetalhesNoticia">
          <div className="estadoVazioDetalhesNoticia liquid">
            <p>Notícia não encontrada.</p>
          </div>
        </div>
      </div>
    );
  }

  const nomeInstituicao =
    instituicaoDetalhes?.nome || noticia.instituicaoNome || "Instituição";
  const fotoInstituicao = instituicaoDetalhes?.foto || noticia.instituicaoFoto;
  const tipoInstituicao =
    instituicaoDetalhes?.tipo ||
    noticia.instituicaoTipo ||
    "Instituição de ensino";
  const verificadaInstituicao =
    instituicaoDetalhes?.verificada ?? noticia.verificada ?? true;
  const telefoneInstituicao =
    instituicaoDetalhes?.telefone ||
    noticia.instituicaoTelefone ||
    noticia.telefone ||
    "(11) 4002-8922";
  const emailInstituicao =
    instituicaoDetalhes?.email ||
    noticia.instituicaoEmail ||
    noticia.email ||
    "senai@jandira.com";

  const categoriaNoticia = noticia.categoria || noticia.tipo || "Evento";
  const dataPublicacao = formatarDataPublicacao(
    noticia.dataPublicacao || noticia.criadoEm,
    noticia.dataTexto,
  );

  const telefoneCopiado = copiadoCampo === "telefone";
  const emailCopiado = copiadoCampo === "email";
  const usuarioLogado = location.state?.usuario || null;

  return (
    <div className="paginaDetalhesNoticia">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoDetalhesNoticia">
        <aside className="esquerdaDetalhesNoticia liquid">
          <header className="cabecalhoCardInstituicao">
            <Icone
              imagem={iconeInstituicaoSvg}
              largura="3.15rem"
              altura="3.15rem"
            />
            <div className="textosCabecalhoInstituicao">
              <h2>Dados da instituição</h2>
              <p>Publicação oficial da unidade</p>
            </div>
          </header>

          <button
            type="button"
            className="perfilInstituicaoDetalhes liquid"
            onClick={handleVerInstituicao}
            disabled={abrindoInstituicao}
          >
            <div className="molduraLogoInstituicao liquid">
              <img
                src={fotoInstituicao}
                alt={nomeInstituicao}
                className="logoInstituicaoDetalhes"
              />
            </div>

            <div className="textosPerfilInstituicao">
              <div className="nomeInstituicaoLinha">
                <h3 title={nomeInstituicao}>{nomeInstituicao}</h3>
                {verificadaInstituicao && (
                  <span
                    className="seloVerificadoDetalhes"
                    title="Instituição verificada"
                  >
                    <Icone
                      imagem={iconeCerto}
                      largura="1.9rem"
                      altura="1.9rem"
                    />
                  </span>
                )}
              </div>
              <span className="tipoInstituicaoDetalhes">{tipoInstituicao}</span>
            </div>
          </button>

          <div className="secaoContatosInstituicao">
            <div className="cabecalhoContatosInstituicao">
              <span className="tituloSecaoContatos">Canais de contato</span>
            </div>

            <div className="listaContatosInstituicao">
              <motion.button
                type="button"
                className={`itemContatoInstituicao liquid ${
                  telefoneCopiado ? "itemContatoInstituicao--copiado" : ""
                }`}
                onClick={() => handleCopiar(telefoneInstituicao, "telefone")}
                aria-label={`Copiar telefone ${telefoneInstituicao}`}
              >
                <Icone
                  imagem={iconeTelefoneSvg}
                  largura="2.5rem"
                  altura="2.5rem"
                />

                <div className="textosContatoInstituicao">
                  <span className="rotuloContato">Telefone</span>
                  <div className="janelaValorContato">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={telefoneCopiado ? "tel-copiado" : "tel-valor"}
                        initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -8, filter: "blur(3px)" }}
                        transition={{ duration: 0.24, ease: CURVA_SUAVE }}
                        className={`valorContato ${
                          telefoneCopiado ? "valorContato--copiado" : ""
                        }`}
                      >
                        {telefoneCopiado ? "Copiado!" : telefoneInstituicao}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <motion.span
                  className="acaoCopiarContato"
                  animate={{ scale: telefoneCopiado ? [1, 1.16, 1] : 1 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  aria-hidden="true"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {telefoneCopiado ? (
                      <IconeCheckAnimado key="tel-check" tamanho={12} />
                    ) : (
                      <motion.span
                        key="tel-icone"
                        className="iconeCopiarSvg"
                        initial={{ opacity: 0, scale: 0.72 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.72 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" />
                        </svg>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.span>

                <AnimatePresence>
                  {telefoneCopiado && (
                    <motion.span
                      key="barra-tel"
                      className="barraTempoCopiado containerVerde"
                      initial={{ scaleX: 1, opacity: 0.9 }}
                      animate={{ scaleX: 0, opacity: 0.35 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: DURACAO_FEEDBACK_COPIA,
                        ease: "linear",
                      }}
                      aria-hidden="true"
                    />
                  )}
                </AnimatePresence>
              </motion.button>

              <motion.button
                type="button"
                className={`itemContatoInstituicao liquid ${
                  emailCopiado ? "itemContatoInstituicao--copiado" : ""
                }`}
                onClick={() => handleCopiar(emailInstituicao, "email")}
                aria-label={`Copiar email ${emailInstituicao}`}
              >
                <Icone
                  imagem={iconeEmailSvg}
                  largura="2.5rem"
                  altura="2.5rem"
                />

                <div className="textosContatoInstituicao">
                  <span className="rotuloContato">Email</span>
                  <div className="janelaValorContato">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={emailCopiado ? "email-copiado" : "email-valor"}
                        initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -8, filter: "blur(3px)" }}
                        transition={{ duration: 0.24, ease: CURVA_SUAVE }}
                        className={`valorContato ${
                          emailCopiado ? "valorContato--copiado" : ""
                        }`}
                      >
                        {emailCopiado ? "Copiado!" : emailInstituicao}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <motion.span
                  className="acaoCopiarContato"
                  animate={{ scale: emailCopiado ? [1, 1.16, 1] : 1 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  aria-hidden="true"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {emailCopiado ? (
                      <IconeCheckAnimado key="email-check" tamanho={12} />
                    ) : (
                      <motion.span
                        key="email-icone"
                        className="iconeCopiarSvg"
                        initial={{ opacity: 0, scale: 0.72 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.72 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" />
                        </svg>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.span>

                <AnimatePresence>
                  {emailCopiado && (
                    <motion.span
                      key="barra-email"
                      className="barraTempoCopiado containerVerde"
                      initial={{ scaleX: 1, opacity: 0.9 }}
                      animate={{ scaleX: 0, opacity: 0.35 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: DURACAO_FEEDBACK_COPIA,
                        ease: "linear",
                      }}
                      aria-hidden="true"
                    />
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          <button
            type="button"
            className="botaoVerInstituicao containerVerde"
            onClick={handleVerInstituicao}
            disabled={abrindoInstituicao}
          >
            <span>
              {abrindoInstituicao ? "Carregando..." : "Ver instituição"}
            </span>
            <svg
              width="18"
              height="18"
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
          </button>
        </aside>

        <div className="colunaDireitaDetalhesNoticia scroll-liquid">
          <section className="direitaDetalhesNoticia liquid">
            <div className="topoDetalhesNoticia">
              <span className="pillCategoriaNoticia containerVerde">
                {categoriaNoticia}
              </span>

              <motion.button
                type="button"
                className="botaoCompartilharDetalhes liquid"
                onClick={handleCompartilhar}
                animate={{ scale: compartilhado ? [1, 1.05, 1] : 1 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
              >
                <span className="iconeCompartilharCaixa">
                  <AnimatePresence mode="wait" initial={false}>
                    {compartilhado ? (
                      <IconeCheckAnimado key="share-check" tamanho={12} />
                    ) : (
                      <motion.span
                        key="share-icone"
                        className="iconeCopiarSvg"
                        initial={{ opacity: 0, scale: 0.72 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.72 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" />
                        </svg>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>

                <div className="janelaTextoCompartilhar">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={compartilhado ? "share-copiado" : "share-padrao"}
                      initial={{ opacity: 0, y: 7, filter: "blur(3px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -7, filter: "blur(3px)" }}
                      transition={{ duration: 0.24, ease: CURVA_SUAVE }}
                    >
                      {compartilhado ? "Copiado!" : "Compartilhar"}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </motion.button>
            </div>

            <h1 className="tituloDetalhesNoticia">{noticia.titulo}</h1>

            <div className="dataDetalhesNoticia">
              <Icone
                imagem={CalendarioIcone}
                largura="2.75rem"
                altura="2.75rem"
              />
              <span>Publicado em {dataPublicacao}</span>
            </div>

            {Array.isArray(noticia.tags) && noticia.tags.length > 0 && (
              <div className="listaTagsDetalhes">
                {noticia.tags.map((tag) => (
                  <span key={tag} className="pillTagDetalhes liquid">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="blocoDestaqueNoticia">
              <div className="containerImagemDestaque">
                <img
                  src={noticia.imagem}
                  alt={noticia.titulo}
                  className="imagemDestaqueNoticia"
                />
              </div>

              <div className="textosDestaqueNoticia">
                {noticia.resumo && <h2>{noticia.resumo}</h2>}
                {htmlSeguro && (
                  <div
                    className="conteudoFormatadoNoticia"
                    style={{ overflowWrap: "anywhere", maxWidth: "100%" }}
                    dangerouslySetInnerHTML={{ __html: htmlSeguro }}
                  />
                )}
              </div>
            </div>

            {(noticia.evento || somenteEvento) && (
              <CardInformacoesEvento evento={noticia} />
            )}
          </section>

          {!somenteEvento && (
            <CardComentariosNoticia
              noticiaId={noticia.id}
              usuarioLogado={usuarioLogado}
              permitirComentarios={noticia.permitirComentarios === true}
              permitirPerguntas={noticia.permitirPerguntas === true}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default DetalhesNoticia;
