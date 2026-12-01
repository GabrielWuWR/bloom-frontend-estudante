import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import "./cardMinhasAulasInstituicao.css";

import CalendarioIcone from "../../../img/icones/calendarioIcone.svg";
import RelogioIcone from "../../../img/icones/relogioIcone.svg";
import CorretoIcone from "../../../img/icones/IconeCerto.svg";
import EscolaIcone from "../../../img/icones/escolaIcone.svg";
import AvancarIcone from "../../../img/icones/SetaAvancarDireitaEscura.svg";
import LocalizacaoIcone from "../../../img/icones/LocalIcone.svg";

import Icone from "../../Gerais/Icone/Icone.jsx";

const CHAVES_DIAS = ["segunda", "terca", "quarta", "quinta", "sexta"];
const NOMES_DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex"];
const SKELETON_AULAS = [1, 2, 3];
const CURVA_SUAVE = [0.22, 1, 0.36, 1];

function formatarDataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function converterData(dataISO) {
  return new Date(`${dataISO}T12:00:00`);
}

function obterDataInicial() {
  const hoje = new Date();
  const diaSemana = hoje.getDay();

  if (diaSemana === 6) {
    hoje.setDate(hoje.getDate() - 1);
  }

  if (diaSemana === 0) {
    hoje.setDate(hoje.getDate() - 2);
  }

  return formatarDataISO(hoje);
}

function gerarDiasSemana(dataISO) {
  const data = converterData(dataISO);

  const diaSemana = data.getDay();
  const diferencaSegunda = (diaSemana + 6) % 7;

  const segunda = new Date(data);
  segunda.setDate(data.getDate() - diferencaSegunda);

  return Array.from({ length: 5 }, (_, indice) => {
    const dia = new Date(segunda);
    dia.setDate(segunda.getDate() + indice);

    return {
      chave: CHAVES_DIAS[indice],
      data: formatarDataISO(dia),
      nome: NOMES_DIAS[indice],
      numero: dia.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
    };
  });
}

function capitalizarPrimeiraLetra(texto = "") {
  if (!texto) return "";
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function normalizarHorarioCronograma(valor) {
  const horario = String(valor ?? "").trim();
  const partes = /^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?$/.exec(horario);
  if (!partes || Number(partes[1]) > 23) return "";
  return `${partes[1].padStart(2, "0")}:${partes[2]}`;
}

function montarCronogramaDoDia(aulas) {
  const cronograma = aulas.map((aula) => ({
    tipo: "aula",
    inicio: normalizarHorarioCronograma(aula.inicio),
    aula,
  }));
  const limitesPorTurma = new Map();
  const chaveTurma = (aula) => String(aula.id_turma ?? aula.turma?.id ?? "");

  for (const aula of aulas) {
    const inicio = normalizarHorarioCronograma(aula.inicio);
    const fim = normalizarHorarioCronograma(aula.fim);
    if (!inicio || !fim || inicio >= fim) continue;

    const chave = chaveTurma(aula);
    const limites = limitesPorTurma.get(chave);
    limitesPorTurma.set(chave, {
      inicio: limites && limites.inicio < inicio ? limites.inicio : inicio,
      fim: limites && limites.fim > fim ? limites.fim : fim,
    });
  }

  const intervalos = new Map();
  for (const aula of aulas) {
    const limites = limitesPorTurma.get(chaveTurma(aula));
    if (!limites || !Array.isArray(aula.intervalos)) continue;

    for (const intervalo of aula.intervalos) {
      const inicio = normalizarHorarioCronograma(intervalo?.horario_inicio);
      const fim = normalizarHorarioCronograma(intervalo?.horario_fim);
      // Não exibe intervalos fora do período de aulas daquela turma no dia.
      if (
        !inicio ||
        !fim ||
        inicio >= fim ||
        inicio <= limites.inicio ||
        fim >= limites.fim
      )
        continue;

      const chave = `${inicio}-${fim}`;
      intervalos.set(chave, {
        tipo: "intervalo",
        id: `intervalo-${chave}`,
        inicio,
        fim,
      });
    }
  }

  return [...cronograma, ...intervalos.values()].sort(
    (a, b) =>
      a.inicio.localeCompare(b.inicio) ||
      (a.tipo === b.tipo ? 0 : a.tipo === "intervalo" ? -1 : 1),
  );
}

function IndicadorPendente({ tamanho = "2.7rem" }) {
  return (
    <span
      className="minhas-aulas-pendente-moldura liquid"
      style={{ width: tamanho, height: tamanho }}
      aria-hidden="true"
    >
      <span className="minhas-aulas-pendente-pulso" />
      <span className="minhas-aulas-pendente-nucleo">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="minhas-aulas-pendente-svg"
        >
          <path d="M12 2.8l2.55 5.26 5.8.82-4.2 4.07 1 5.77L12 15.98 6.85 18.72l1-5.77-4.2-4.07 5.8-.82L12 2.8z" />
        </svg>
      </span>
    </span>
  );
}

const listaVariantes = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.18, ease: CURVA_SUAVE },
  },
};

const itemVariantes = {
  hidden: (direcao) => ({
    opacity: 0,
    x: direcao * 18,
  }),
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      ease: CURVA_SUAVE,
    },
  },
  exit: (direcao) => ({
    opacity: 0,
    x: direcao * -12,
    transition: { duration: 0.16, ease: CURVA_SUAVE },
  }),
};

function CardMinhasAulas({
  gradeAulas = {},
  carregando = false,
  dataInicial,
  onAvaliarAula,
  onSemana,
  onVerAvaliacao,
}) {
  const navigate = useNavigate();

  const [dataSelecionada, setDataSelecionada] = useState(
    () => dataInicial ?? obterDataInicial(),
  );
  const [direcao, setDirecao] = useState(1);
  const [jaCarregou, setJaCarregou] = useState(!carregando);
  const [gradeExibida, setGradeExibida] = useState(gradeAulas);
  const [dataExibida, setDataExibida] = useState(
    () => dataInicial ?? obterDataInicial(),
  );

  useEffect(() => {
    if (dataInicial) {
      setDataSelecionada(dataInicial);
    }
  }, [dataInicial]);

  useEffect(() => {
    if (!carregando) {
      setJaCarregou(true);
      setGradeExibida(gradeAulas);
      setDataExibida(dataSelecionada);
    }
  }, [carregando, gradeAulas, dataSelecionada]);

  const mostrarSkeleton = carregando && !jaCarregou;
  const atualizandoSemana = carregando && jaCarregou;

  const diasSemana = useMemo(
    () => gerarDiasSemana(dataSelecionada),
    [dataSelecionada],
  );

  const indiceSelecionado = Math.max(
    0,
    diasSemana.findIndex((dia) => dia.data === dataSelecionada),
  );

  const selecionarDia = (novaData, novoIndice) => {
    if (novaData === dataSelecionada) return;
    setDirecao(novoIndice >= indiceSelecionado ? 1 : -1);
    setDataSelecionada(novaData);
  };

  const mudarSemana = (deslocamento) => {
    const d = converterData(dataSelecionada);
    d.setDate(d.getDate() + deslocamento * 7);
    const novaData = formatarDataISO(d);

    setDirecao(deslocamento > 0 ? 1 : -1);
    setDataSelecionada(novaData);
    onSemana?.(novaData);
  };

  const chaveDiaExibido = useMemo(() => {
    const dias = gerarDiasSemana(dataExibida);
    return dias.find((d) => d.data === dataExibida)?.chave || "segunda";
  }, [dataExibida]);

  const aulasDoDia = useMemo(() => {
    const listaDia = gradeExibida?.[chaveDiaExibido];
    if (!Array.isArray(listaDia)) return [];
    return [...listaDia].sort((a, b) => a.inicio.localeCompare(b.inicio));
  }, [gradeExibida, chaveDiaExibido]);

  const cronogramaDoDia = useMemo(
    () => montarCronogramaDoDia(aulasDoDia),
    [aulasDoDia],
  );

  const totalAulas = aulasDoDia.length;

  const totalAvaliadas = aulasDoDia.filter(
    (aula) => aula.status === "avaliada",
  ).length;

  const totalPendentes = aulasDoDia.filter(
    (aula) => aula.status === "pendente",
  ).length;

  const dataFormatada = capitalizarPrimeiraLetra(
    converterData(dataSelecionada).toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    }),
  );

  const hoje = formatarDataISO(new Date());
  const ehHoje = dataSelecionada === hoje;

  const statusTexto = {
    avaliada: "Avaliada",
    pendente: "Avaliar aula",
    futura: "Aula prevista",
    sem_ocorrencia: "Aula prevista",
  };

  const abrirAvaliacaoAula = (aula) => {
    if (
      !["pendente", "avaliada"].includes(aula.status) ||
      aula.avaliavel === false
    )
      return;
    onAvaliarAula?.(aula);
    navigate("/instituicao/avaliacaoAula", {
      state: {
        aula,
        data: dataExibida,
      },
    });
  };

  return (
    <section className="card-minhas-aulas-instituicao">
      <header className="minhas-aulas-cabecalho">
        <Icone imagem={CalendarioIcone} largura="3.9rem" altura="3.9rem" />

        <div className="minhas-aulas-cabecalho-textos">
          <h2>Minhas aulas</h2>
          <p>Acompanhe sua rotina e avalie suas experiências</p>
        </div>
      </header>

      <div className="minhas-aulas-semana-barra liquid">
        <button
          type="button"
          className="minhas-aulas-semana-seta minhas-aulas-semana-seta--anterior"
          aria-label="Semana anterior"
          onClick={() => mudarSemana(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M15 6L9 12L15 18"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <nav
          className="minhas-aulas-semana"
          aria-label="Dias da semana"
          style={{ "--indice": indiceSelecionado }}
        >
          <span
            className="minhas-aulas-semana-indicador containerVerde"
            aria-hidden="true"
          />

          {diasSemana.map((dia, indice) => {
            const ativo = dataSelecionada === dia.data;
            return (
              <button
                key={dia.chave}
                type="button"
                className={`minhas-aulas-dia ${ativo ? "ativo" : ""}`}
                onClick={() => selecionarDia(dia.data, indice)}
                aria-pressed={ativo}
              >
                <span className="minhas-aulas-dia-nome">{dia.nome}</span>
                <span className="minhas-aulas-dia-numero-janela">
                  <AnimatePresence mode="wait" custom={direcao} initial={false}>
                    <motion.span
                      key={dia.data}
                      custom={direcao}
                      initial={{ opacity: 0, x: direcao * 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direcao * -8 }}
                      transition={{ duration: 0.2, ease: CURVA_SUAVE }}
                      className="minhas-aulas-dia-numero"
                    >
                      {dia.numero}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="minhas-aulas-semana-seta minhas-aulas-semana-seta--proxima"
          aria-label="Próxima semana"
          onClick={() => mudarSemana(1)}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M9 6L15 12L9 18"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {mostrarSkeleton ? (
        <>
          <div className="minhas-aulas-resumo liquid minhas-aulas-skeleton-card">
            <div className="minhas-aulas-skeleton-onda" />
            <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-resumo-data" />
            <div className="minhas-aulas-resumo-numeros">
              <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-resumo-item" />
              <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-resumo-item" />
              <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-resumo-item" />
            </div>
          </div>

          <div className="minhas-aulas-lista">
            {SKELETON_AULAS.map((item) => (
              <article
                key={item}
                className="minhas-aulas-item liquid minhas-aulas-skeleton-card"
              >
                <div className="minhas-aulas-skeleton-onda" />
                <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-horario" />
                <div className="minhas-aulas-informacoes">
                  <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-titulo" />
                  <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-sala" />
                </div>
                <div className="minhas-aulas-skeleton-bloco minhas-aulas-skeleton-status" />
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="minhas-aulas-resumo liquid">
            <div className="minhas-aulas-resumo-data">
              <Icone
                imagem={CalendarioIcone}
                largura="2.7rem"
                altura="2.7rem"
              />

              <div className="minhas-aulas-resumo-data-janela">
                <AnimatePresence mode="wait" custom={direcao} initial={false}>
                  <motion.span
                    key={dataSelecionada}
                    custom={direcao}
                    initial={{ opacity: 0, y: direcao * 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: direcao * -6 }}
                    transition={{ duration: 0.22, ease: CURVA_SUAVE }}
                    className="minhas-aulas-resumo-data-texto"
                  >
                    {ehHoje && <strong>Hoje • </strong>}
                    {dataFormatada}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <div className="minhas-aulas-resumo-numeros">
              <div className="minhas-aulas-resumo-item minhas-aulas-resumo-item--aulas">
                <Icone imagem={EscolaIcone} largura="2.7rem" altura="2.7rem" />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`aulas-${totalAulas}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                  >
                    {totalAulas} {totalAulas === 1 ? "aula" : "aulas"}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="minhas-aulas-resumo-item minhas-aulas-resumo-item--avaliadas">
                <Icone imagem={CorretoIcone} largura="2.7rem" altura="2.7rem" />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`avaliadas-${totalAvaliadas}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                  >
                    {totalAvaliadas}{" "}
                    {totalAvaliadas === 1 ? "avaliada" : "avaliadas"}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="minhas-aulas-resumo-item minhas-aulas-resumo-item--pendentes">
                <IndicadorPendente tamanho="2.7rem" />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`pendentes-${totalPendentes}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                  >
                    {totalPendentes}{" "}
                    {totalPendentes === 1 ? "pendente" : "pendentes"}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div
            className={`minhas-aulas-lista ${
              atualizandoSemana ? "minhas-aulas-lista--atualizando" : ""
            }`}
          >
            <AnimatePresence mode="wait" custom={direcao} initial={false}>
              {aulasDoDia.length === 0 ? (
                <motion.div
                  key={`vazio-${dataExibida}`}
                  custom={direcao}
                  variants={itemVariantes}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="minhas-aulas-vazio liquid"
                >
                  Nenhuma aula cadastrada para este dia.
                </motion.div>
              ) : (
                <motion.div
                  key={dataExibida}
                  className="minhas-aulas-lista-grupo"
                  variants={listaVariantes}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {cronogramaDoDia.map((item) => {
                    if (item.tipo === "intervalo") {
                      return (
                        <motion.article
                          key={item.id}
                          custom={direcao}
                          variants={itemVariantes}
                          className="minhas-aulas-intervalo liquid"
                        >
                          <div className="minhas-aulas-intervalo-titulo">
                            <Icone
                              imagem={RelogioIcone}
                              largura="2.15rem"
                              altura="2.15rem"
                            />
                            <span>Intervalo</span>
                          </div>
                          <span className="minhas-aulas-intervalo-horario">
                            {item.inicio} – {item.fim}
                          </span>
                        </motion.article>
                      );
                    }

                    const aula = item.aula;
                    const pendente = aula.status === "pendente";
                    const clicavel =
                      ["pendente", "avaliada"].includes(aula.status) &&
                      aula.avaliavel !== false;

                    const acao = pendente
                      ? abrirAvaliacaoAula
                      : aula.status === "avaliada"
                        ? onVerAvaliacao
                        : undefined;

                    return (
                      <motion.article
                        key={aula.id}
                        custom={direcao}
                        variants={itemVariantes}
                        role={pendente ? "button" : undefined}
                        tabIndex={pendente ? 0 : undefined}
                        className={`minhas-aulas-item liquid ${
                          pendente ? "minhas-aulas-item--clicavel" : ""
                        }`}
                        onClick={() => pendente && abrirAvaliacaoAula(aula)}
                        onKeyDown={(e) => {
                          if (
                            pendente &&
                            (e.key === "Enter" || e.key === " ")
                          ) {
                            e.preventDefault();
                            abrirAvaliacaoAula(aula);
                          }
                        }}
                      >
                        <div className="minhas-aulas-horario liquid">
                          <span className="minhas-aulas-horario-inicio">
                            {aula.inicio}
                          </span>
                          <span className="minhas-aulas-horario-fim">
                            {aula.fim}
                          </span>
                        </div>

                        <div className="minhas-aulas-informacoes">
                          <h3>
                            {aula.nome}
                            <span> - ({aula.sigla})</span>
                          </h3>

                          <div className="minhas-aulas-local">
                            <Icone
                              imagem={LocalizacaoIcone}
                              largura="2.55rem"
                              altura="2.55rem"
                            />
                            <span>Sala {aula.sala}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className={`minhas-aulas-status minhas-aulas-status--${aula.status} liquid`}
                          disabled={!clicavel}
                          onClick={(e) => {
                            e.stopPropagation();
                            acao?.(aula);
                          }}
                        >
                          {aula.status === "avaliada" && (
                            <Icone
                              imagem={CorretoIcone}
                              largura="2.6rem"
                              altura="2.6rem"
                            />
                          )}

                          {pendente && <IndicadorPendente tamanho="2.6rem" />}

                          {aula.status === "futura" && (
                            <Icone
                              imagem={RelogioIcone}
                              largura="2.6rem"
                              altura="2.6rem"
                            />
                          )}

                          <span className="minhas-aulas-status-texto">
                            {statusTexto[aula.status] ?? aula.status}
                          </span>

                          {clicavel && (
                            <img
                              src={AvancarIcone}
                              alt=""
                              className="minhas-aulas-status-seta"
                            />
                          )}
                        </button>
                      </motion.article>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </section>
  );
}

export default CardMinhasAulas;