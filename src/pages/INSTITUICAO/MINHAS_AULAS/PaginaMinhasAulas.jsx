import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import "./PaginaMinhasAulas.css";

import CardHistoricoAulas from "../../../components/Instituicao/CardHistoricoAvaliacoesAula/HistoricoAvaliacaoAulas.jsx";
import CardMinhasAulas from "../../../components/Instituicao/CardMinhasAulas/cardMinhasAulasInstituicao.jsx";

import ReiniciarIcone from "../../../img/icones/repetirIcone.svg";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";

import {
  obterInstituicaoId,
  obterGradeAulasInstituicao,
  obterAvaliacoesAulasInstituicao,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";

const obterRotuloData = (dataString) => {
  if (!dataString) return "Hoje";
  const dataRegistro = new Date(dataString + "T00:00:00");
  if (isNaN(dataRegistro.getTime())) return "Hoje";
  const hoje = new Date();

  hoje.setHours(0, 0, 0, 0);
  dataRegistro.setHours(0, 0, 0, 0);

  const diffTempo = hoje.getTime() - dataRegistro.getTime();
  const diffDias = Math.round(diffTempo / (1000 * 3600 * 24));

  if (diffDias === 0) return "Hoje";
  if (diffDias === 1) return "Ontem";
  if (diffDias === 2) return "Anteontem";

  const dia = dataRegistro.getDate();
  const nomeMes = dataRegistro.toLocaleDateString("pt-BR", { month: "long" });

  return `${dia} de ${nomeMes}`;
};

const SKELETON_HISTORICO = [1, 2, 3];

function Pagina_Minhas_Aulas() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const instituicaoState = location.state?.instituicao || null;
  const idBruto =
    id ??
    instituicaoState?.id ??
    location.state?.instituicaoId ??
    new URLSearchParams(location.search).get("instituicao");
  const instituicaoId = Number(idBruto) > 0 ? Number(idBruto) : null;

  const [instituicao, setInstituicao] = useState(
    instituicaoState?.foto && Number(instituicaoState?.id) === instituicaoId
      ? instituicaoState
      : null,
  );
  const [gradeAulas, setGradeAulas] = useState(null);
  const [referencia, setReferencia] = useState(() => {
    const d = new Date();
    if (d.getDay() === 0) d.setDate(d.getDate() - 2);
    if (d.getDay() === 6) d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [erroAulas, setErroAulas] = useState("");
  const [carregandoAulas, setCarregandoAulas] = useState(true);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);

  useEffect(() => {
    if (instituicaoId)
      sessionStorage.setItem("instituicaoAtualId", String(instituicaoId));
  }, [instituicaoId]);

  useEffect(() => {
    let ativo = true;

    async function carregarDados(silencioso = false) {
      if (!silencioso) {
        setAvaliacoes([]);
        setGradeAulas(null);
        setCarregandoAulas(true);
        setCarregandoHistorico(true);
      }

      try {
        const precisaBuscarInst =
          instituicaoState?.integrado ||
          !instituicaoState ||
          Number(instituicaoState.id) !== instituicaoId ||
          !instituicaoState.foto ||
          !instituicaoState.nome;

        const [rInst, rGrade, rAvaliacoes] = await Promise.allSettled([
          precisaBuscarInst
            ? obterInstituicaoId(instituicaoId)
            : Promise.resolve(instituicaoState),
          obterGradeAulasInstituicao(instituicaoId, referencia),
          obterAvaliacoesAulasInstituicao(instituicaoId),
        ]);

        if (ativo) {
          const dadosInst = rInst.status === "fulfilled" ? rInst.value : null;
          const dadosGrade =
            rGrade.status === "fulfilled" ? rGrade.value : null;
          const dadosAvaliacoes =
            rAvaliacoes.status === "fulfilled" ? rAvaliacoes.value : null;
          setErroAulas(
            [rGrade, rAvaliacoes]
              .filter((r) => r.status === "rejected")
              .map((r) => r.reason?.message || "Falha ao carregar aulas")
              .join(" — "),
          );
          if (dadosInst) setInstituicao(dadosInst);
          if (dadosGrade) setGradeAulas(dadosGrade);
          const listaFiltrada = (
            Array.isArray(dadosAvaliacoes) ? dadosAvaliacoes : []
          ).filter(
            (item) =>
              item.instituicaoId == null ||
              Number(item.instituicaoId) === instituicaoId,
          );
          if (dadosAvaliacoes) setAvaliacoes(listaFiltrada);
        }
      } catch (e) {
        if (ativo) setErroAulas(e.message);
      } finally {
        if (ativo && !silencioso) {
          setCarregandoAulas(false);
          setCarregandoHistorico(false);
        }
      }
    }

    carregarDados();

    const timer = setInterval(() => {
      if (!document.hidden) carregarDados(true);
    }, 20000);
    const pararEscuta = escutarDadosOffline((recurso) => {
      if (recurso === "avaliacoesInstituicoes" || recurso === "*") {
        carregarDados(true);
      }
    });

    return () => {
      ativo = false;
      clearInterval(timer);
      pararEscuta?.();
    };
  }, [instituicaoId, instituicaoState, referencia]);

  const abrirEdicaoAvaliacao = (item) => {
    const todasAulasGrade = gradeAulas ? Object.values(gradeAulas).flat() : [];
    const aulaCorrespondente = todasAulasGrade.find(
      (aula) =>
        (item.aulaId != null && String(aula.id) === String(item.aulaId)) ||
        (aula.id_materia_turma === item.id_materia_turma &&
          aula.data === item.data),
    );

    const query = new URLSearchParams({
      instituicao: String(instituicaoId),
      registro: String(item.id),
    }).toString();

    navigate(`/instituicao/avaliacaoAula?${query}`, {
      state: {
        instituicao: instituicao || { id: instituicaoId },
        instituicaoId,
        aula: aulaCorrespondente
          ? {
              ...aulaCorrespondente,
              instituicaoId,
            }
          : {
              id: item.aulaId ?? null,
              instituicaoId,
              nome: item.titulo || item.materia,
              sigla: item.sigla || "",
              curso: item.curso || "",
            },
      },
    });
  };

  const historicoOrdenado = [...avaliacoes].sort((a, b) =>
    `${b.data || ""}T${b.hora || "00:00"}`.localeCompare(
      `${a.data || ""}T${a.hora || "00:00"}`,
    ),
  );

  let ultimoRotuloMostrado = null;

  return (
    <div className="paginaMinhasAulas">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoMinhasAulas">
        <div className="esquerdaAvaliarAula liquid">
          <CardMinhasAulas
            gradeAulas={gradeAulas}
            dataInicial={referencia}
            onSemana={setReferencia}
            carregando={carregandoAulas}
            instituicao={instituicao}
            instituicaoId={instituicaoId}
          />
        </div>

        <div className="direitaVerHistoricoAula liquid">
          <header className="titulo-historico-div-container">
            <Icone imagem={ReiniciarIcone} altura="3.2rem" largura="3.2rem" />

            <div className="seus-registros-textos">
              <h2 className="seus-registros-titulo">Seu histórico</h2>
              <p className="seus-registros-subtitulo">Seus registros</p>
            </div>
          </header>

          <div className="listaHistoricoAulas">
            {carregandoHistorico ? (
              <div className="conteudoTimeline historico-skeleton-wrapper">
                <div className="cabecalhoTimeline">
                  <div className="marcadorData liquid containerVerde">
                    <div className="bolinhaInterna" />
                  </div>
                  <div className="historico-skeleton-bloco historico-skeleton-data" />
                </div>

                {SKELETON_HISTORICO.map((item) => (
                  <div className="itemTimeline" key={item}>
                    <div className="pontoTimeline liquid containerVerde" />
                    <div className="historico-skeleton-card liquid">
                      <div className="historico-skeleton-onda" />
                      <div className="historico-skeleton-bloco historico-skeleton-icone" />
                      <div className="historico-skeleton-linhas">
                        <div className="historico-skeleton-bloco historico-skeleton-titulo" />
                        <div className="historico-skeleton-bloco historico-skeleton-texto" />
                        <div className="historico-skeleton-bloco historico-skeleton-tag" />
                      </div>
                    </div>
                  </div>
                ))}

                <div className="pontoFinalTimeline liquid containerVerde" />
              </div>
            ) : historicoOrdenado.length === 0 ? (
              <div className="historico-vazio liquid">
                Nenhuma avaliação registrada nesta instituição.
              </div>
            ) : (
              <div className="conteudoTimeline">
                {historicoOrdenado.map((item, index) => {
                  const rotuloAtual = obterRotuloData(item.data);
                  const mostrarMarcadorData =
                    rotuloAtual !== ultimoRotuloMostrado;
                  ultimoRotuloMostrado = rotuloAtual;

                  return (
                    <React.Fragment key={item.id || index}>
                      {mostrarMarcadorData && (
                        <div
                          className="cabecalhoTimeline"
                          style={{ marginTop: index === 0 ? "0" : "1.2rem" }}
                        >
                          <div className="marcadorData liquid containerVerde">
                            <div className="bolinhaInterna" />
                          </div>
                          <h3 className="textoDataTimeline">{rotuloAtual}</h3>
                        </div>
                      )}

                      <div className="itemTimeline">
                        <div className="pontoTimeline liquid containerVerde" />
                        <CardHistoricoAulas
                          itemHistorico={item}
                          aoAbrir={() => abrirEdicaoAvaliacao(item)}
                        />
                      </div>
                    </React.Fragment>
                  );
                })}

                <div className="pontoFinalTimeline liquid containerVerde" />
              </div>
            )}
          </div>

          <div className="containerBotaoFixoHistorico">
            <button
              type="button"
              className="containerVerde botaoVerTodosRegistrosAulas"
              onClick={() => navigate("/organizar/verRegistrosDiario")}
            >
              <span>Ver todos os registros</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pagina_Minhas_Aulas;
