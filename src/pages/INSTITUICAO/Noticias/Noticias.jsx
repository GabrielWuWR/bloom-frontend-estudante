import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";
import Input from "../../../components/Gerais/Input/Input.jsx";
import CardNoticia from "../../../components/Instituicao/CardNoticia/CardNoticia.jsx";
import CardFiltroInstituicao from "../../../components/Instituicao/CardFiltroInstituicao/CardFiltroInstituicao.jsx";

import {
  obterMinhasInstituicoes,
  obterFeedNoticias,
  alternarCurtidaNoticia,
  marcarNoticiaComoLida,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

import "./Noticias.css";

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconeJornal = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M4.2 3.5A1.7 1.7 0 0 0 2.5 5.2v12.6A2.7 2.7 0 0 0 5.2 20.5h13.6a2.7 2.7 0 0 0 2.7-2.7V7.8a1.3 1.3 0 0 0-1.3-1.3h-2.5V5.2a1.7 1.7 0 0 0-1.7-1.7H4.2zm13.5 5h1.8v9.3a.7.7 0 0 1-1.4 0V8.5h-.4zM6 7.4h8.2v3.6H6V7.4zm0 5.4h8.2v1.6H6v-1.6zm0 3.2h5.6v1.6H6V16z"/>
  </svg>
`);

const iconeLupa = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.2" y2="16.2" />
  </svg>
`);

const iconeFiltro = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M3.6 4.5A1.2 1.2 0 0 1 4.6 3.8h14.8a1.2 1.2 0 0 1 .93 1.96l-5.73 7.12v5.82a1.1 1.1 0 0 1-.55.95l-2.9 1.66a1.1 1.1 0 0 1-1.65-.95v-7.48L3.67 5.76a1.2 1.2 0 0 1-.07-1.26z"/>
  </svg>
`);

const SKELETON_NOTICIAS = [1, 2, 3, 4, 5, 6];
const SKELETON_INSTITUICOES = [1, 2, 3];

function extrairFiltroInicial(state) {
  if (!state) return [];

  if (Array.isArray(state.instituicoesSelecionadas)) {
    return state.instituicoesSelecionadas
      .map(Number)
      .filter((n) => !Number.isNaN(n));
  }

  if (
    state.instituicaoIdFiltro != null &&
    !Number.isNaN(Number(state.instituicaoIdFiltro))
  ) {
    return [Number(state.instituicaoIdFiltro)];
  }

  return [];
}

function contarNovasPorInstituicao(lista) {
  const contagem = {};
  lista.forEach((item) => {
    if (item.nova) {
      const idInst = Number(item.instituicaoId);
      contagem[idInst] = (contagem[idInst] || 0) + 1;
    }
  });
  return contagem;
}

function formatarDataEvento(dataIso, fallback) {
  if (!dataIso) return fallback || "em breve";
  const partes = String(dataIso).split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return dataIso;
}

function montarTextoCompartilhamento(noticia) {
  const instituicao = noticia.instituicaoNome || "nossa instituição";
  const dataEvento = formatarDataEvento(noticia.data, noticia.dataTexto);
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

function Noticias() {
  const navigate = useNavigate();
  const location = useLocation();

  const filtroInicial = useMemo(
    () => extrairFiltroInicial(location.state),
    [location.state],
  );

  const [noticias, setNoticias] = useState([]);
  const [instituicoes, setInstituicoes] = useState([]);

  const [instituicoesSelecionadas, setInstituicoesSelecionadas] = useState(
    () => filtroInicial,
  );
  const [instituicoesAplicadas, setInstituicoesAplicadas] = useState(
    () => filtroInicial,
  );

  const [novasPorInstituicao, setNovasPorInstituicao] = useState({});
  const [termoBusca, setTermoBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [carregandoInstituicoes, setCarregandoInstituicoes] = useState(true);
  const [filtrandoApi, setFiltrandoApi] = useState(false);

  const instituicoesAplicadasRef = useRef(filtroInicial);
  const jaCarregouInicialRef = useRef(false);

  useEffect(() => {
    instituicoesAplicadasRef.current = instituicoesAplicadas;
  }, [instituicoesAplicadas]);

  useEffect(() => {
    let ativo = true;

    async function carregarInstituicoes() {
      setCarregandoInstituicoes(true);
      try {
        const lista = await obterMinhasInstituicoes();
        if (ativo) {
          setInstituicoes(Array.isArray(lista) ? lista : []);
        }
      } catch {
        if (ativo) setInstituicoes([]);
      } finally {
        if (ativo) setCarregandoInstituicoes(false);
      }
    }

    carregarInstituicoes();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;

    const timer = setTimeout(
      async () => {
        if (!jaCarregouInicialRef.current) {
          setCarregando(true);
        }

        try {
          const filtroAtivo = instituicoesAplicadasRef.current;
          const lista = await obterFeedNoticias(termoBusca, filtroAtivo);
          if (!ativo) return;

          const seguras = Array.isArray(lista) ? lista : [];
          setNoticias(seguras);

          if (!termoBusca.trim()) {
            const contagem = contarNovasPorInstituicao(seguras);
            if (filtroAtivo.length === 0) {
              setNovasPorInstituicao(contagem);
            } else {
              setNovasPorInstituicao((prev) => ({ ...prev, ...contagem }));
            }
          }
        } catch {
          if (ativo) setNoticias([]);
        } finally {
          if (ativo) {
            jaCarregouInicialRef.current = true;
            setCarregando(false);
          }
        }
      },
      termoBusca ? 250 : 0,
    );

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [termoBusca]);

  const noticiasVisiveis = useMemo(() => {
    if (instituicoesAplicadas.length === 0) return noticias;
    const conjunto = new Set(instituicoesAplicadas.map(Number));
    return noticias.filter((item) => conjunto.has(Number(item.instituicaoId)));
  }, [noticias, instituicoesAplicadas]);

  const totalNovas = useMemo(
    () => noticiasVisiveis.filter((item) => item.nova).length,
    [noticiasVisiveis],
  );

  const todasSelecionadas =
    instituicoes.length > 0 &&
    instituicoesSelecionadas.length === instituicoes.length;

  const alternarInstituicaoFiltro = (instituicaoId) => {
    const idNum = Number(instituicaoId);
    setInstituicoesSelecionadas((prev) =>
      prev.includes(idNum)
        ? prev.filter((id) => id !== idNum)
        : [...prev, idNum],
    );
  };

  const limparSelecaoFiltro = () => {
    setInstituicoesSelecionadas([]);
  };

  const selecionarTodasInstituicoes = () => {
    setInstituicoesSelecionadas(instituicoes.map((inst) => Number(inst.id)));
  };

  const handleAplicarFiltroApi = async () => {
    if (filtrandoApi) return;

    const selecaoParaAplicar = [...instituicoesSelecionadas];
    setFiltrandoApi(true);

    try {
      const lista = await obterFeedNoticias(termoBusca, selecaoParaAplicar);
      const seguras = Array.isArray(lista) ? lista : [];

      instituicoesAplicadasRef.current = selecaoParaAplicar;
      setInstituicoesAplicadas(selecaoParaAplicar);
      setNoticias(seguras);

      if (!termoBusca.trim() && selecaoParaAplicar.length === 0) {
        setNovasPorInstituicao(contarNovasPorInstituicao(seguras));
      }
    } catch {
    } finally {
      setFiltrandoApi(false);
    }
  };

  const handleCurtirNoticia = async (noticiaId) => {
    setNoticias((prev) =>
      prev.map((item) =>
        item.id === noticiaId
          ? {
              ...item,
              curtidaPeloUsuario: !item.curtidaPeloUsuario,
              curtidas: item.curtidas + (item.curtidaPeloUsuario ? -1 : 1),
            }
          : item,
      ),
    );

    const resposta = await alternarCurtidaNoticia(noticiaId);
    if (resposta) {
      setNoticias((prev) =>
        prev.map((item) =>
          item.id === noticiaId
            ? {
                ...item,
                curtidas: resposta.curtidas,
                curtidaPeloUsuario: resposta.curtidaPeloUsuario,
              }
            : item,
        ),
      );
    }
  };

  const handleCompartilharNoticia = async (noticia) => {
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
          return "compartilhado";
        }

        await navigator.share({
          title: noticia.titulo,
          text: legenda,
        });
        return "compartilhado";
      } catch (erro) {
        if (erro?.name === "AbortError") return null;
      }
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(legenda);
      return "copiado";
    }

    return null;
  };

  const handleAbrirNoticia = async (noticia) => {
    if (noticia.nova) {
      setNoticias((prev) =>
        prev.map((item) =>
          item.id === noticia.id ? { ...item, nova: false } : item,
        ),
      );
      setNovasPorInstituicao((prev) => {
        const idInst = Number(noticia.instituicaoId);
        const atual = prev[idInst] || 0;
        return { ...prev, [idInst]: Math.max(0, atual - 1) };
      });
      await marcarNoticiaComoLida(noticia.id);
    }

    navigate(`/instituicao/noticias/detalhesNoticia/${noticia.id}`, {
      state: {
        ...location.state,
        noticia,
      },
    });
  };

  return (
    <div className="paginaNoticias">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoNoticias">
        <section className="esquerdaNoticias liquid">
          <header className="cabecalhoUltimasNoticias">
            <div className="grupoTituloNoticias">
              <Icone imagem={iconeJornal} largura="3.5rem" altura="3.5rem" />
              <div className="textosTituloNoticias">
                <h1>Últimas notícias</h1>
                <p>Notícias recentes das suas instituições</p>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {!carregando && totalNovas > 0 && (
                <motion.span
                  key="pill-novas-cabecalho"
                  initial={{ opacity: 0, scale: 0.82, filter: "blur(3px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.75, filter: "blur(3px)" }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="pillNovasNoticias containerVerde"
                >
                  {totalNovas} {totalNovas === 1 ? "nova" : "novas"}
                </motion.span>
              )}
            </AnimatePresence>
          </header>

          <div className="containerBuscaNoticias">
            <Input
              tipo="texto"
              placeholder="O que você está procurando?"
              imagem={iconeLupa}
              valor={termoBusca}
              aoAlterar={(e) => setTermoBusca(e.target.value)}
              largura="100%"
              classeName="inputBuscaNoticias"
            />
          </div>

          <div className="areaGradeNoticias scroll-liquid">
            {carregando ? (
              <div className="gradeNoticias" aria-hidden="true">
                {SKELETON_NOTICIAS.map((item) => (
                  <div key={item} className="noticia-skeleton-card liquid">
                    <div className="noticia-skeleton-onda" />
                    <div className="noticia-skeleton-topo">
                      <div className="noticia-skeleton-bloco noticia-skeleton-avatar" />
                      <div className="noticia-skeleton-autor">
                        <div className="noticia-skeleton-bloco noticia-skeleton-nome" />
                        <div className="noticia-skeleton-bloco noticia-skeleton-data" />
                      </div>
                      <div className="noticia-skeleton-bloco noticia-skeleton-badge" />
                    </div>
                    <div className="noticia-skeleton-bloco noticia-skeleton-capa" />
                    <div className="noticia-skeleton-bloco noticia-skeleton-titulo" />
                    <div className="noticia-skeleton-bloco noticia-skeleton-resumo" />
                    <div className="noticia-skeleton-rodape">
                      <div className="noticia-skeleton-bloco noticia-skeleton-btn" />
                      <div className="noticia-skeleton-bloco noticia-skeleton-btn" />
                    </div>
                  </div>
                ))}
              </div>
            ) : noticiasVisiveis.length === 0 ? (
              <div className="estadoVazioNoticias liquid">
                <p>
                  {termoBusca
                    ? `Nenhuma notícia encontrada para "${termoBusca}".`
                    : instituicoesAplicadas.length > 0
                      ? "Nenhuma notícia publicada nas instituições selecionadas."
                      : "Nenhuma notícia publicada pelas suas instituições ainda."}
                </p>
              </div>
            ) : (
              <div className="gradeNoticias">
                <AnimatePresence mode="popLayout" initial={false}>
                  {noticiasVisiveis.map((noticia) => (
                    <CardNoticia
                      key={noticia.id}
                      noticia={noticia}
                      onCurtir={handleCurtirNoticia}
                      onCompartilhar={handleCompartilharNoticia}
                      onAbrir={handleAbrirNoticia}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        <aside className="direitaNoticias liquid">
          <header className="cabecalhoFiltroNoticias">
            <Icone imagem={iconeFiltro} largura="3.4rem" altura="3.4rem" />
            <div className="textosCabecalhoFiltro">
              <h2>Filtrar notícias</h2>
              <p>Selecione as instituições</p>
            </div>
          </header>

          <div className="listaInstituicoesFiltro scroll-liquid">
            {carregandoInstituicoes ? (
              SKELETON_INSTITUICOES.map((item) => (
                <div key={item} className="filtro-skeleton-item liquid">
                  <div className="noticia-skeleton-onda" />
                  <div className="noticia-skeleton-bloco filtro-skeleton-logo" />
                  <div className="filtro-skeleton-textos">
                    <div className="noticia-skeleton-bloco filtro-skeleton-nome" />
                    <div className="noticia-skeleton-bloco filtro-skeleton-tipo" />
                  </div>
                  <div className="noticia-skeleton-bloco filtro-skeleton-check" />
                </div>
              ))
            ) : instituicoes.length === 0 ? (
              <div className="estadoVazioFiltro liquid">
                <p>Você ainda não participa de nenhuma instituição.</p>
              </div>
            ) : (
              instituicoes.map((inst) => (
                <CardFiltroInstituicao
                  key={inst.id}
                  instituicao={inst}
                  selecionada={instituicoesSelecionadas.includes(
                    Number(inst.id),
                  )}
                  qtdNovas={novasPorInstituicao[Number(inst.id)] || 0}
                  onToggle={alternarInstituicaoFiltro}
                />
              ))
            )}
          </div>

          <footer className="rodapeFiltroNoticias">
            <div className="acoesRapidasFiltro">
              <button
                type="button"
                className="botaoAcaoRapidaFiltro"
                onClick={limparSelecaoFiltro}
                disabled={instituicoesSelecionadas.length === 0}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
                <span>Limpar seleção</span>
              </button>

              <button
                type="button"
                className="botaoAcaoRapidaFiltro botaoAcaoRapidaFiltro--todas"
                onClick={selecionarTodasInstituicoes}
                disabled={todasSelecionadas || instituicoes.length === 0}
              >
                <span
                  className="iconeCheckTodas containerVerde"
                  aria-hidden="true"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>Selecionar todas</span>
              </button>
            </div>

            <button
              type="button"
              className="botaoAplicarFiltroNoticias containerVerde"
              onClick={handleAplicarFiltroApi}
              disabled={filtrandoApi}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M3.6 4.5A1.2 1.2 0 0 1 4.6 3.8h14.8a1.2 1.2 0 0 1 .93 1.96l-5.73 7.12v5.82a1.1 1.1 0 0 1-.55.95l-2.9 1.66a1.1 1.1 0 0 1-1.65-.95v-7.48L3.67 5.76a1.2 1.2 0 0 1-.07-1.26z" />
              </svg>
              <span>
                {filtrandoApi
                  ? "Filtrando..."
                  : instituicoesSelecionadas.length > 0
                    ? `Filtrar notícias (${instituicoesSelecionadas.length})`
                    : "Filtrar notícias"}
              </span>
            </button>
          </footer>
        </aside>
      </div>
    </div>
  );
}

export default Noticias;