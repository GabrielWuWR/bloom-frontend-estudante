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
      staggerChildren: 0.075,
      delayChildren: 0.03,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.16, ease: "easeIn" },
  },
};

const itemVariantes = {
  hidden: (direcao) => ({
    opacity: 0,
    x: direcao * 22,
    y: 8,
    scale: 0.985,
    filter: "blur(3px)",
  }),
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.38,
      ease: CURVA_SUAVE,
    },
  },
  exit: (direcao) => ({
    opacity: 0,
    x: direcao * -14,
    scale: 0.99,
    transition: { duration: 0.16, ease: "easeIn" },
  }),
};

function CardMinhasAulas({
  gradeAulas = {},
  carregando = false,
  dataInicial,
  onAvaliarAula,
  onVerAvaliacao,
}) {
  const navigate = useNavigate();

  const [dataSelecionada, setDataSelecionada] = useState(
    () => dataInicial ?? obterDataInicial(),
  );
  const [direcao, setDirecao] = useState(1);

  useEffect(() => {
    if (dataInicial) {
      setDataSelecionada(dataInicial);
    }
  }, [dataInicial]);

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

  const chaveDiaSelecionado = diasSemana[indiceSelecionado]?.chave || "segunda";

  const aulasDoDia = useMemo(() => {
    const listaDia = gradeAulas?.[chaveDiaSelecionado];
    if (!Array.isArray(listaDia)) return [];
    return [...listaDia].sort((a, b) => a.inicio.localeCompare(b.inicio));
  }, [gradeAulas, chaveDiaSelecionado]);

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
    futura: "Futura",
  };

  const abrirAvaliacaoAula = (aula) => {
    onAvaliarAula?.(aula);
    navigate("/instituicao/avaliacaoAula", {
      state: {
        aula,
        data: dataSelecionada,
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

      <nav
        className="minhas-aulas-semana liquid"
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
              key={dia.data}
              type="button"
              className={`minhas-aulas-dia ${ativo ? "ativo" : ""}`}
              onClick={() => selecionarDia(dia.data, indice)}
              aria-pressed={ativo}
            >
              <span className="minhas-aulas-dia-nome">{dia.nome}</span>
              <span className="minhas-aulas-dia-numero">{dia.numero}</span>
            </button>
          );
        })}
      </nav>

      {carregando ? (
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
                    initial={{
                      opacity: 0,
                      y: direcao * 8,
                      filter: "blur(2px)",
                    }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: direcao * -8, filter: "blur(2px)" }}
                    transition={{ duration: 0.24, ease: CURVA_SUAVE }}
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

          <div className="minhas-aulas-lista">
            <AnimatePresence mode="wait" custom={direcao}>
              {aulasDoDia.length === 0 ? (
                <motion.div
                  key={`vazio-${dataSelecionada}`}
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
                  key={dataSelecionada}
                  className="minhas-aulas-lista-grupo"
                  variants={listaVariantes}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {aulasDoDia.map((aula) => {
                    const pendente = aula.status === "pendente";
                    const clicavel = aula.status !== "futura";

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
                          if (pendente && (e.key === "Enter" || e.key === " ")) {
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