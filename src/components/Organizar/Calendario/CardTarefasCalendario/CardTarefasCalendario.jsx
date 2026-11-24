import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Holidays from "date-holidays";
import Icone from "../../../Gerais/Icone/Icone";

import iconeTarefa from "../../../../img/icones/tarefasIcone.svg";
import iconeMaisBranco from "../../../../img/icones/maisIconeBranco.svg";
import iconeMaisEscuro from "../../../../img/icones/maisEscuroIcone.svg";
import iconeMenosEscuro from "../../../../img/icones/menosEscuroIcone.svg";
import iconeSetaEscura from "../../../../img/icones/setaEsquerdaEscuraIcone.svg";

import humorMuitoBem from "../../../../img/icones/iconesHumores/muitoBem.svg";
import humorBem from "../../../../img/icones/iconesHumores/bem.svg";
import humorNormal from "../../../../img/icones/iconesHumores/normal.svg";
import humorNaoMuitoBem from "../../../../img/icones/iconesHumores/naoMuitoBem.svg";
import humorSobrecarregado from "../../../../img/icones/iconesHumores/sobrecarregado.svg";

import "./CardTarefasCalendario.css";

const MAPA_HUMORES = {
  muitoBem: { img: humorMuitoBem, label: "Muito leve / Muito bem" },
  bem: { img: humorBem, label: "Leve / Bem" },
  normal: { img: humorNormal, label: "Moderada / Normal" },
  naoMuitoBem: { img: humorNaoMuitoBem, label: "Cansativa / Não muito bem" },
  sobrecarregado: { img: humorSobrecarregado, label: "Estressante / Sobrecarregado" },
};

const DIAS_SEMANA_EXTENSO = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const MESES_NOMES = [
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

function obterTituloContextualDia(dataAlvo) {
  const hoje = new Date();
  const dAlvo = new Date(dataAlvo.getFullYear(), dataAlvo.getMonth(), dataAlvo.getDate());
  const dHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const diff = Math.round((dAlvo - dHoje) / (1000 * 60 * 60 * 24));

  if (diff === 0) return "Tarefas de hoje";
  if (diff === -1) return "Tarefas de ontem";
  if (diff === 1) return "Tarefas de amanhã";
  return "Tarefas do dia";
}

function ItemTarefaCalendario({
  tarefa,
  onAtualizarTarefa,
  onSelecionarTarefa,
  isUnicaTarefa,
  isPrimeira,
  isUltima,
}) {
  const [etapas, setEtapas] = useState(tarefa.etapasConcluidas);
  const [concluido, setConcluido] = useState(
    tarefa.etapasConcluidas === tarefa.etapasTotais
  );
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    setEtapas(tarefa.etapasConcluidas);
    setConcluido(tarefa.etapasConcluidas === tarefa.etapasTotais);
  }, [tarefa]);

  const processarAtualizacao = (novasEtapas, isConcluindo) => {
    const tarefaAtualizada = {
      ...tarefa,
      etapasConcluidas: novasEtapas,
      concluida: isConcluindo,
    };

    if (isConcluindo !== concluido) {
      setConcluido(isConcluindo);
      setEtapas(novasEtapas);

      const devePularAnimacao =
        isUnicaTarefa ||
        (isConcluindo && isUltima) ||
        (!isConcluindo && isPrimeira);

      if (devePularAnimacao) {
        onAtualizarTarefa(tarefaAtualizada);
        return;
      }

      const direcaoAntecipacao = isConcluindo ? -12 : 12;

      setTimeout(() => {
        setOffsetY(direcaoAntecipacao);

        setTimeout(() => {
          setOffsetY(0);
          onAtualizarTarefa(tarefaAtualizada);
        }, 300);
      }, 400);
    } else {
      setEtapas(novasEtapas);
      onAtualizarTarefa(tarefaAtualizada);
    }
  };

  const handleAumentar = (e) => {
    e.stopPropagation();
    if (etapas < tarefa.etapasTotais) {
      const novasEtapas = etapas + 1;
      processarAtualizacao(novasEtapas, novasEtapas === tarefa.etapasTotais);
    }
  };

  const handleDiminuir = (e) => {
    e.stopPropagation();
    if (etapas > 0) {
      processarAtualizacao(etapas - 1, false);
    }
  };

  const handleToggleCheckbox = (e) => {
    e.stopPropagation();
    const isChecked = e.target.checked;
    processarAtualizacao(isChecked ? tarefa.etapasTotais : 0, isChecked);
  };

  const handleCliquePilulaConcluir = (e) => {
    e.stopPropagation();
    const novoStatus = !concluido;
    processarAtualizacao(novoStatus ? tarefa.etapasTotais : 0, novoStatus);
  };

  const infoHumor = MAPA_HUMORES[tarefa.nivelEstresse] || MAPA_HUMORES.normal;
  const progresso =
    tarefa.etapasTotais > 0 ? (etapas / tarefa.etapasTotais) * 100 : 0;

  const statusInfo = useMemo(() => {
    if (concluido || etapas >= tarefa.etapasTotais) {
      return { texto: "Concluída", classe: "statusConcluida" };
    }
    if (etapas > 0) {
      return { texto: "Em andamento", classe: "statusAndamento" };
    }
    return { texto: "Pendente", classe: "statusPendente" };
  }, [concluido, etapas, tarefa.etapasTotais]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: offsetY }}
      transition={{
        layout: { type: "spring", stiffness: 100, damping: 16 },
        y: { type: "spring", stiffness: 300, damping: 20 },
      }}
      className={`cardItemTarefaCalendario liquid ${concluido ? "itemConcluido" : ""}`}
      onClick={() => onSelecionarTarefa && onSelecionarTarefa(tarefa)}
    >
      <div className="colunaMidiaTarefaCalendario">
        <Icone imagem={tarefa.imagem} largura="3.4rem" altura="3.4rem" />
        <div
          className="badgeHumorTarefaCalendario"
          title={`Nível de estresse: ${infoHumor.label}`}
        >
          <img src={infoHumor.img} alt={infoHumor.label} />
        </div>
      </div>

      <div className="colunaConteudoTarefaCalendario">
        <div className="linhaSuperiorItemCalendario">
          <div className="blocoTextosTarefaCalendario">
            <h3
              className={`tituloItemTarefaCalendario ${concluido ? "riscado" : ""}`}
              title={tarefa.titulo}
            >
              {tarefa.titulo}
            </h3>
            <p className="subtituloHorarioEtapasCalendario">
              <span>{tarefa.horario}</span>
              <span className="pontoSeparadorMeta">•</span>
              <span>
                {tarefa.etapasTotais}{" "}
                {tarefa.etapasTotais === 1 ? "etapa" : "etapas"}
              </span>
            </p>
          </div>

          <div
            className="grupoAcoesItemCalendario"
            onClick={(e) => e.stopPropagation()}
          >
            {tarefa.etapasTotais > 1 ? (
              <>
                <div className="pilulaStepperEtapas liquid">
                  <button
                    type="button"
                    className={`btnPassoEtapa liquid ${etapas <= 0 ? "desativado" : ""}`}
                    onClick={handleDiminuir}
                    disabled={etapas <= 0}
                  >
                    <img src={iconeMenosEscuro} alt="Remover" />
                  </button>
                  <span className="rotuloStepperEtapas">Etapa</span>
                  <button
                    type="button"
                    className={`btnPassoEtapa liquid ${
                      etapas >= tarefa.etapasTotais ? "desativado" : ""
                    }`}
                    onClick={handleAumentar}
                    disabled={etapas >= tarefa.etapasTotais}
                  >
                    <img src={iconeMaisEscuro} alt="Adicionar" />
                  </button>
                </div>

                <label
                  className="wrapperCheckCircularCalendario"
                  title="Concluir todas as etapas"
                >
                  <input
                    type="checkbox"
                    className="inputCheckInvisivelCalendario"
                    checked={concluido}
                    onChange={handleToggleCheckbox}
                  />
                  <div className="boxCheckVirtualCalendario">
                    <svg className="svgCheckDesenhadoCalendario" viewBox="0 0 24 24">
                      <path d="M7 13 L10 16 L18 8" />
                    </svg>
                  </div>
                </label>
              </>
            ) : (
              <div
                className={`pilulaConcluirDireto liquid ${concluido ? "ativa" : ""}`}
                onClick={handleCliquePilulaConcluir}
              >
                <label
                  className="wrapperCheckCircularCalendario mini"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    className="inputCheckInvisivelCalendario"
                    checked={concluido}
                    onChange={handleToggleCheckbox}
                  />
                  <div className="boxCheckVirtualCalendario">
                    <svg className="svgCheckDesenhadoCalendario" viewBox="0 0 24 24">
                      <path d="M7 13 L10 16 L18 8" />
                    </svg>
                  </div>
                </label>
                <span>{concluido ? "Concluída" : "Concluir"}</span>
              </div>
            )}
          </div>
        </div>

        <div className="linhaInferiorItemCalendario">
          <div className={`pilulaStatusTarefaCalendario liquid ${statusInfo.classe}`}>
            <span className="pontoStatusTarefa" />
            <span>{statusInfo.texto}</span>
          </div>

          <div className="areaProgressoItemCalendario">
            <div className="trilhaProgressoTarefaCalendario liquid">
              <div
                className="preenchimentoProgressoTarefaCalendario containerVerdeClaro"
                style={{ width: `${progresso}%` }}
              />
            </div>
            <span className="contadorPassosTarefaCalendario">
              {`${etapas}/${tarefa.etapasTotais}`}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="btnAbrirDetalheTarefaCalendario"
        onClick={(e) => {
          e.stopPropagation();
          if (onSelecionarTarefa) onSelecionarTarefa(tarefa);
        }}
      >
        <img src={iconeSetaEscura} alt="Abrir" />
      </button>
    </motion.div>
  );
}

function CardTarefasCalendario({
  dataSelecionada,
  tarefasDoDia,
  carregando,
  onAtualizarTarefa,
  onNovaTarefa,
  onSelecionarTarefa,
}) {
  const tituloContextual = useMemo(
    () => obterTituloContextualDia(dataSelecionada),
    [dataSelecionada]
  );

  const subtituloDataExtenso = useMemo(() => {
    const diaSemana = DIAS_SEMANA_EXTENSO[dataSelecionada.getDay()];
    const diaNumero = dataSelecionada.getDate();
    const nomeMes = MESES_NOMES[dataSelecionada.getMonth()];
    return `${diaSemana}, ${diaNumero} de ${nomeMes}.`;
  }, [dataSelecionada]);

  const feriadoDoDia = useMemo(() => {
    const hd = new Holidays("BR");
    const ano = dataSelecionada.getFullYear();
    const m = String(dataSelecionada.getMonth() + 1).padStart(2, "0");
    const d = String(dataSelecionada.getDate()).padStart(2, "0");
    const encontrado = hd
      .getHolidays(ano, "pt")
      .find(
        (f) =>
          (f.type === "public" || f.type === "optional") &&
          f.date.substring(0, 10) === `${ano}-${m}-${d}`
      );
    return encontrado ? encontrado.name : null;
  }, [dataSelecionada]);

  const tarefasOrdenadas = useMemo(() => {
    return [...tarefasDoDia].sort((a, b) => {
      const aConcluida = a.etapasConcluidas === a.etapasTotais;
      const bConcluida = b.etapasConcluidas === b.etapasTotais;
      if (aConcluida !== bConcluida) {
        return aConcluida ? 1 : -1;
      }
      return b.etapasConcluidas - a.etapasConcluidas;
    });
  }, [tarefasDoDia]);

  return (
    <div className="containerPainelTarefasCalendario">
      <header className="headerPainelTarefasCalendario">
        <div className="esquerdaHeaderTarefasCalendario">
          <Icone imagem={iconeTarefa} largura="3.5rem" altura="3.5rem" />
          <div className="textosHeaderTarefasCalendario">
            <div className="linhaTituloHeaderTarefas">
              <h1>{tituloContextual}</h1>
              <AnimatePresence mode="wait">
                {feriadoDoDia && (
                  <motion.div
                    key={feriadoDoDia}
                    className="pilulaFeriadoTarefas"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    title={feriadoDoDia}
                  >
                    <span className="bolinhaFeriadoTarefas" />
                    <span>{feriadoDoDia}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p>{subtituloDataExtenso}</p>
          </div>
        </div>
        <button
          type="button"
          className="botaoNovaTarefaCalendario containerVerde"
          onClick={onNovaTarefa}
        >
          <span>Nova tarefa</span>
          <img src={iconeMaisBranco} alt="+" />
        </button>
      </header>

      <div className="listaCardsTarefasCalendario scroll-liquid">
        {carregando ? (
          <div className="estadoVazioTarefasCalendario">
            <p>Carregando tarefas...</p>
          </div>
        ) : tarefasOrdenadas.length > 0 ? (
          tarefasOrdenadas.map((tarefa, index) => (
            <ItemTarefaCalendario
              key={tarefa.id}
              tarefa={tarefa}
              onAtualizarTarefa={onAtualizarTarefa}
              onSelecionarTarefa={onSelecionarTarefa}
              isUnicaTarefa={tarefasOrdenadas.length === 1}
              isPrimeira={index === 0}
              isUltima={index === tarefasOrdenadas.length - 1}
            />
          ))
        ) : (
          <div className="estadoVazioTarefasCalendario">
            <p>Nenhuma tarefa neste dia.</p>
            <span>
              {feriadoDoDia
                ? "Aproveite o feriado para descansar!"
                : "Aproveite o tempo livre!"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default CardTarefasCalendario;