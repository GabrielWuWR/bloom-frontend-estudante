import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Holidays from "date-holidays";
import {
  obterTarefasCalendarioMes,
  obterResumoSemanaReal,
  LIMITE_ATIVIDADES_AVISO,
} from "../../../../js/Rotas_ORGANIZAR/Rotas_CALENDARIO";

import Icone from "../../../Gerais/Icone/Icone";
import iconeCalendario from "../../../../img/icones/calendarioIcone.svg";
import iconeFolhinha from "../../../../img/icones/folhas/varianteTRES.svg";
import iconeCheck from "../../../../img/icones/checkIcone.svg";

import "./CalendarioBase.css";

const svgSetaEsquerda =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='15 18 9 12 15 6'/></svg>";
const svgSetaDireita =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='9 18 15 12 9 6'/></svg>";
const svgExclamacao =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><line x1='12' y1='7' x2='12' y2='13'/><circle cx='12' cy='17.5' r='1.2' fill='white'/></svg>";
const svgRelogio =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='9'/><polyline points='12 7 12 12 15 15'/></svg>";

const svgFocoHoje =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='4' width='18' height='18' rx='2' ry='2'></rect><line x1='16' y1='2' x2='16' y2='6'></line><line x1='8' y1='2' x2='8' y2='6'></line><line x1='3' y1='10' x2='21' y2='10'></line><circle cx='12' cy='16' r='2.2' fill='white'></circle></svg>";

const diasSemanaCabecalho = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SAB"];
const diasSemanaCurto = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const mesesNomes = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const ORDEM_ESTRESSE = {
  muitoBem: 1,
  bem: 2,
  normal: 3,
  naoMuitoBem: 4,
  sobrecarregado: 5,
};

const FRASES_RECOMENDACAO_DESCANSO = [
  "Você teve uma semana intensa! Que tal um filme ou um passeio no parque para recarregar as energias?",
  "Sua produtividade está lá em cima! É fundamental tirar um dia de folga para a mente absorver tudo.",
  "O corpo pede descanso. Aproveite o fim de semana para fazer algo que você ama e não exige esforço.",
  "Atividades em excesso podem gerar fadiga. Não se esqueça de beber muita água e dormir bem essa noite.",
  "Respire fundo. Desconectar um pouco das telas no fim de semana fará muito bem para o seu foco.",
  "O descanso também faz parte do processo de aprendizado. Tire um tempo para não fazer nada hoje.",
  "Que semana cheia! Priorize um tempo para sua saúde mental, você já fez o suficiente por enquanto.",
];

function formatarRotuloDiaSelecionado(dataAlvo, dataHojeReal) {
  const dAlvo = new Date(
    dataAlvo.getFullYear(),
    dataAlvo.getMonth(),
    dataAlvo.getDate(),
  );
  const dHoje = new Date(
    dataHojeReal.getFullYear(),
    dataHojeReal.getMonth(),
    dataHojeReal.getDate(),
  );
  const diffDias = Math.round((dAlvo - dHoje) / (1000 * 60 * 60 * 24));

  if (diffDias === 0) return "Hoje";
  if (diffDias === -1) return "Ontem";
  if (diffDias === -2) return "Anteontem";
  if (diffDias === 1) return "Amanhã";
  if (diffDias === 2) return "Depois de amanhã";

  return `${diasSemanaCurto[dataAlvo.getDay()]}, ${String(dataAlvo.getDate()).padStart(2, "0")} ${mesesNomes[dataAlvo.getMonth()].substring(0, 3)}`;
}

function CalendarioBase({
  dataSelecionada: propDataSelecionada,
  onSelecionarData,
  versaoDados,
}) {
  const dataHojeReal = useMemo(() => new Date(), []);
  const [dataSelecionadaInterna, setDataSelecionadaInterna] =
    useState(dataHojeReal);
  const dataSelecionada = propDataSelecionada || dataSelecionadaInterna;

  const [dataSaindo, setDataSaindo] = useState(null);
  const [dataVisualizacao, setDataVisualizacao] = useState(
    new Date(dataSelecionada.getFullYear(), dataSelecionada.getMonth(), 1),
  );
  const [direcaoAnimacao, setDirecaoAnimacao] = useState("avancar");
  const [tarefasMes, setTarefasMes] = useState([]);
  const [estatisticasMes, setEstatisticasMes] = useState({
    totalRegistradasMes: 0,
    totalConcluidasMes: 0,
  });

  const [atividadesSemanaReal, setAtividadesSemanaReal] = useState(0);
  const [fraseAvisoAleatoria, setFraseAvisoAleatoria] = useState("");

  useEffect(() => {
    obterResumoSemanaReal().then((res) => {
      if (res && typeof res.atividadesSemanaReal === "number") {
        setAtividadesSemanaReal(res.atividadesSemanaReal);
        if (res.atividadesSemanaReal >= LIMITE_ATIVIDADES_AVISO) {
          const indiceAleatorio = Math.floor(
            Math.random() * FRASES_RECOMENDACAO_DESCANSO.length,
          );
          setFraseAvisoAleatoria(FRASES_RECOMENDACAO_DESCANSO[indiceAleatorio]);
        }
      }
    });
  }, []);

  useEffect(() => {
    const ano = dataVisualizacao.getFullYear();
    const mes = dataVisualizacao.getMonth() + 1;
    obterTarefasCalendarioMes(ano, mes).then((resposta) => {
      if (resposta) {
        setTarefasMes(resposta.tarefas || []);
        setEstatisticasMes({
          totalRegistradasMes: resposta.totalRegistradasMes ?? 0,
          totalConcluidasMes: resposta.totalConcluidasMes ?? 0,
        });
      }
    });
  }, [dataVisualizacao, versaoDados]);

  const mapaFeriados = useMemo(() => {
    const hd = new Holidays("BR");
    const ano = dataVisualizacao.getFullYear();
    const feriados = {};
    [ano - 1, ano, ano + 1].forEach((a) => {
      const lista = hd.getHolidays(a, "pt");
      lista.forEach((f) => {
        if (f.type === "public" || f.type === "optional") {
          const dataChave = f.date.substring(0, 10);
          feriados[dataChave] = f.name;
        }
      });
    });
    return feriados;
  }, [dataVisualizacao]);

  const obterFeriado = (dataObj) => {
    const y = dataObj.getFullYear();
    const m = String(dataObj.getMonth() + 1).padStart(2, "0");
    const d = String(dataObj.getDate()).padStart(2, "0");
    return mapaFeriados[`${y}-${m}-${d}`] || null;
  };

  const feriadoDiaSelecionado = obterFeriado(dataSelecionada);

  const mapaEstressePorDia = useMemo(() => {
    const mapa = {};
    tarefasMes.forEach((tarefa) => {
      if (!tarefa.nivelEstresse) return;
      if (!mapa[tarefa.data]) {
        mapa[tarefa.data] = new Set();
      }
      mapa[tarefa.data].add(tarefa.nivelEstresse);
    });
    const resultado = {};
    for (const dataKey in mapa) {
      resultado[dataKey] = Array.from(mapa[dataKey]).sort(
        (a, b) => (ORDEM_ESTRESSE[a] || 99) - (ORDEM_ESTRESSE[b] || 99),
      );
    }
    return resultado;
  }, [tarefasMes]);

  const isMesmoDia = (data1, data2) => {
    return (
      data1.getDate() === data2.getDate() &&
      data1.getMonth() === data2.getMonth() &&
      data1.getFullYear() === data2.getFullYear()
    );
  };

  const selecionarNovoDia = (novaData, direcao = null) => {
    if (isMesmoDia(novaData, dataSelecionada)) return;
    setDataSaindo(dataSelecionada);
    setDataSelecionadaInterna(novaData);
    if (onSelecionarData) onSelecionarData(novaData);
    if (
      novaData.getMonth() !== dataVisualizacao.getMonth() ||
      novaData.getFullYear() !== dataVisualizacao.getFullYear()
    ) {
      setDirecaoAnimacao(
        direcao ? direcao : novaData > dataVisualizacao ? "avancar" : "voltar",
      );
      setDataVisualizacao(
        new Date(novaData.getFullYear(), novaData.getMonth(), 1),
      );
    }
    setTimeout(() => setDataSaindo(null), 190);
  };

  const mudarMes = (meses) => {
    setDirecaoAnimacao(meses > 0 ? "avancar" : "voltar");
    setDataVisualizacao(
      new Date(
        dataVisualizacao.getFullYear(),
        dataVisualizacao.getMonth() + meses,
        1,
      ),
    );
  };

  const focarEmHoje = () => {
    const mesmoMes =
      dataHojeReal.getMonth() === dataVisualizacao.getMonth() &&
      dataHojeReal.getFullYear() === dataVisualizacao.getFullYear();
    if (!mesmoMes) {
      setDirecaoAnimacao(
        dataHojeReal >= dataVisualizacao ? "avancar" : "voltar",
      );
      setDataVisualizacao(
        new Date(dataHojeReal.getFullYear(), dataHojeReal.getMonth(), 1),
      );
    }
    if (!isMesmoDia(dataHojeReal, dataSelecionada)) {
      setDataSaindo(dataSelecionada);
      setDataSelecionadaInterna(dataHojeReal);
      if (onSelecionarData) onSelecionarData(dataHojeReal);
      setTimeout(() => setDataSaindo(null), 190);
    }
  };

  const gerarDiasDoMes = () => {
    const ano = dataVisualizacao.getFullYear();
    const mes = dataVisualizacao.getMonth();
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const ultimoDiaMes = new Date(ano, mes + 1, 0).getDate();
    const ultimoDiaMesAnterior = new Date(ano, mes, 0).getDate();
    const dias = [];
    for (let i = primeiroDiaSemana - 1; i >= 0; i--) {
      dias.push({
        dia: ultimoDiaMesAnterior - i,
        atual: false,
        data: new Date(ano, mes - 1, ultimoDiaMesAnterior - i),
      });
    }
    for (let i = 1; i <= ultimoDiaMes; i++) {
      dias.push({ dia: i, atual: true, data: new Date(ano, mes, i) });
    }
    const totalSlots = dias.length <= 35 ? 35 : 42;
    const restantes = totalSlots - dias.length;
    for (let i = 1; i <= restantes; i++) {
      dias.push({ dia: i, atual: false, data: new Date(ano, mes + 1, i) });
    }
    return dias;
  };

  const textoMesFormatado = `${mesesNomes[dataVisualizacao.getMonth()]} ${dataVisualizacao.getFullYear()}`;
  const rotuloDiaSelecionado = formatarRotuloDiaSelecionado(
    dataSelecionada,
    dataHojeReal,
  );
  const mostrarCardAviso = atividadesSemanaReal >= LIMITE_ATIVIDADES_AVISO;
  const jaEstaEmHoje =
    isMesmoDia(dataSelecionada, dataHojeReal) &&
    dataVisualizacao.getMonth() === dataHojeReal.getMonth() &&
    dataVisualizacao.getFullYear() === dataHojeReal.getFullYear();

  return (
    <div className="containerCalendarioExpandido">
      <header className="headerCalendarioTarefas">
        <div className="headerUM">
          <Icone imagem={iconeCalendario} largura="3.5rem" altura="3.5rem" />
          <div className="headerTextos">
            <div className="linhaTituloComFeriado">
              <h1 className="textoGradiente">Calendário</h1>
              <AnimatePresence mode="wait">
                {feriadoDiaSelecionado && (
                  <motion.div
                    key={feriadoDiaSelecionado}
                    className="pilulaFeriado"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    title={feriadoDiaSelecionado}
                  >
                    <span className="bolinhaFeriado"></span>
                    <p>{feriadoDiaSelecionado}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p>Registre suas tarefas.</p>
          </div>
        </div>
        <div
          className={`gatilhoIconeHoje ${jaEstaEmHoje ? "ocultoSuave" : ""}`}
          onClick={focarEmHoje}
          title="Voltar para hoje"
        >
          <Icone imagem={svgFocoHoje} largura="3rem" altura="3rem" />
        </div>
      </header>

      <div className="linhaControlesMesCalendario">
        <div className="pilulaMesAtualCalendario liquid">
          <AnimatePresence mode="wait">
            <motion.span
              key={textoMesFormatado}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {textoMesFormatado}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="grupoNavegacaoMesCalendario">
          <div
            className="gatilhoSetaMes"
            onClick={() => mudarMes(-1)}
            title="Mês anterior"
          >
            <Icone imagem={svgSetaEsquerda} largura="3rem" altura="3rem" />
          </div>
          <div className="pilulaIndicadorDiaSelecionado liquid">
            <AnimatePresence mode="wait">
              <motion.span
                key={rotuloDiaSelecionado}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {rotuloDiaSelecionado}
              </motion.span>
            </AnimatePresence>
          </div>
          <div
            className="gatilhoSetaMes"
            onClick={() => mudarMes(1)}
            title="Próximo mês"
          >
            <Icone imagem={svgSetaDireita} largura="3rem" altura="3rem" />
          </div>
        </div>
      </div>

      <div className="barraDiasSemanaCalendario liquid">
        {diasSemanaCabecalho.map((nomeDia, i) => (
          <span key={i} className="itemDiaSemanaCalendario">
            {nomeDia}
          </span>
        ))}
      </div>

      <div className="containerDiasExpandido">
        <div
          className={`gradeDiasExpandida slide-${direcaoAnimacao}`}
          key={`${dataVisualizacao.getFullYear()}-${dataVisualizacao.getMonth()}`}
        >
          {gerarDiasDoMes().map((item, index) => {
            const selecionado = isMesmoDia(item.data, dataSelecionada);
            const saindo = dataSaindo && isMesmoDia(item.data, dataSaindo);
            const nomeFeriado = obterFeriado(item.data);
            const y = item.data.getFullYear();
            const m = String(item.data.getMonth() + 1).padStart(2, "0");
            const d = String(item.data.getDate()).padStart(2, "0");
            const bolinhasDoDia = item.atual
              ? mapaEstressePorDia[`${y}-${m}-${d}`] || []
              : [];
            return (
              <div
                key={index}
                title={nomeFeriado ? `Feriado: ${nomeFeriado}` : undefined}
                onClick={() => selecionarNovoDia(item.data)}
                className={`celulaDiaExpandido ${item.atual ? "mesAtual" : "mesOutro"}`}
              >
                <div
                  className={`CirculoNumeroDia ${selecionado ? "selecionado" : ""} ${saindo ? "saindo" : ""}`}
                >
                  {item.dia}
                  {nomeFeriado && <span className="indicadorFeriado"></span>}
                </div>
                <div className="trilhaBolinhasEstresseDia">
                  {bolinhasDoDia.map((nivel) => (
                    <span
                      key={nivel}
                      className={`bolinhaNivelEstresse ${nivel}`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="secaoCardsInferioresCalendario">
        {mostrarCardAviso && (
          <div className="cardInferiorCalendario liquid">
            <Icone imagem={svgExclamacao} largura="3rem" altura="3rem" />
            <div className="textosCardInferiorCalendario">
              <h4>Aviso: {atividadesSemanaReal} atividades nesta semana!</h4>
              <p>{fraseAvisoAleatoria}</p>
            </div>
          </div>
        )}
        <div className="cardInferiorCalendario liquid">
          <Icone imagem={iconeFolhinha} largura="3rem" altura="3rem" />
          <div className="textosCardInferiorCalendario">
            {/* Título do mês animado */}
            <AnimatePresence mode="wait">
              <motion.h4
                key={textoMesFormatado}
                initial={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                {textoMesFormatado}
              </motion.h4>
            </AnimatePresence>

            <div className="linhaMetricasResumoMes">
              <div className="itemMetricaResumoMes">
                <Icone imagem={svgRelogio} largura="2.3rem" altura="2.3rem" />
                <span>
                  {/* Número de tarefas animado */}
                  <AnimatePresence mode="wait">
                    <motion.strong
                      key={`reg-${estatisticasMes.totalRegistradasMes}`}
                      initial={{ opacity: 0, scale: 0.8, filter: "blur(3px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 0.8, filter: "blur(3px)" }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      style={{ display: "inline-block" }}
                    >
                      {estatisticasMes.totalRegistradasMes}
                    </motion.strong>
                  </AnimatePresence>{" "}
                  Tarefas registradas
                </span>
              </div>
              <div className="itemMetricaResumoMes">
                <Icone imagem={iconeCheck} largura="2.3rem" altura="2.3rem" />
                <span>
                  {/* Número de concluídas animado */}
                  <AnimatePresence mode="wait">
                    <motion.strong
                      key={`conc-${estatisticasMes.totalConcluidasMes}`}
                      initial={{ opacity: 0, scale: 0.8, filter: "blur(3px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 0.8, filter: "blur(3px)" }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      style={{ display: "inline-block" }}
                    >
                      {estatisticasMes.totalConcluidasMes}
                    </motion.strong>
                  </AnimatePresence>{" "}
                  Tarefas concluídas
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalendarioBase;
