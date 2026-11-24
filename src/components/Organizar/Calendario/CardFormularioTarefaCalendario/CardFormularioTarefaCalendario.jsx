import React, { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Icone from "../../../Gerais/Icone/Icone";
import Input from "../../../Gerais/Input/Input";
import OpcaoHumor from "../../../Estudar/Registro_Diario/Opcao_Humor/OpcaoHumor";
import { ICONE_ESTUDO_PADRAO } from "../../../../js/Rotas_ORGANIZAR/Rotas_CALENDARIO";

import setaVoltar from "../../../../img/icones/setaVoltar.svg";
import iconeLapis from "../../../../img/icones/iconeLapis.svg";
import iconeCalendario from "../../../../img/icones/calendarioIcone.svg";
import iconeRelogio from "../../../../img/icones/relogioIcone.svg";

import "./CardFormularioTarefaCalendario.css";

const LISTA_HUMORES = [
  "muitoBem",
  "bem",
  "normal",
  "naoMuitoBem",
  "sobrecarregado",
];

const svgCadeadoBranco =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='11' width='18' height='11' rx='2' ry='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/></svg>";

function formatarDataParaString(dataObj) {
  const y = dataObj.getFullYear();
  const m = String(dataObj.getMonth() + 1).padStart(2, "0");
  const d = String(dataObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function verificarDiaTarefaPassou(dataString) {
  if (!dataString) return false;
  const [ano, mes, dia] = dataString.split("-").map(Number);
  const dataTarefa = new Date(ano, mes - 1, dia);
  dataTarefa.setHours(0, 0, 0, 0);

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return dataTarefa.getTime() < hoje.getTime();
}

function CardFormularioTarefaCalendario({
  tarefaInicial,
  dataPadrao,
  onVoltar,
  onSalvar,
}) {
  const modoEdicao = Boolean(tarefaInicial && tarefaInicial.id);

  const [titulo, setTitulo] = useState(tarefaInicial?.titulo || "");
  const [descricao, setDescricao] = useState(tarefaInicial?.descricao || "");
  const [imagemIcone, setImagemIcone] = useState(
    tarefaInicial?.imagem || ICONE_ESTUDO_PADRAO,
  );
  const [dataTarefa, setDataTarefa] = useState(
    tarefaInicial?.data || formatarDataParaString(dataPadrao || new Date()),
  );
  const [horario, setHorario] = useState(tarefaInicial?.horario || "14:00");
  const [dividirEmEtapas, setDividirEmEtapas] = useState(
    tarefaInicial ? tarefaInicial.etapasTotais > 1 : true,
  );
  const [numeroEtapas, setNumeroEtapas] = useState(
    tarefaInicial?.etapasTotais > 1 ? tarefaInicial.etapasTotais : 5,
  );

  const [humorExpectativa, setHumorExpectativa] = useState(
    tarefaInicial?.nivelEstresse || "bem",
  );
  const [expectativaTexto, setExpectativaTexto] = useState(
    tarefaInicial?.expectativaTexto || "",
  );

  const [humorPosTarefa, setHumorPosTarefa] = useState(
    tarefaInicial?.humorPosTarefa || null,
  );
  const [reflexaoPosTarefa, setReflexaoPosTarefa] = useState(
    tarefaInicial?.reflexaoPosTarefa || "",
  );

  const [erroTitulo, setErroTitulo] = useState(false);

  const liberadoPosTarefa = useMemo(
    () => verificarDiaTarefaPassou(dataTarefa),
    [dataTarefa],
  );

  const alterarQuantidadeEtapas = (delta) => {
    setNumeroEtapas((prev) => Math.min(30, Math.max(2, Number(prev) + delta)));
  };

  const lidarSalvar = () => {
    if (!titulo.trim()) {
      setErroTitulo(true);
      return;
    }

    const etapasTotaisFinal = dividirEmEtapas
      ? Math.max(2, Number(numeroEtapas) || 2)
      : 1;

    const etapasConcluidasAnteriores = tarefaInicial?.etapasConcluidas || 0;
    const etapasConcluidasFinal = Math.min(
      etapasTotaisFinal,
      etapasConcluidasAnteriores,
    );

    const payload = {
      ...(tarefaInicial || {}),
      id: tarefaInicial?.id || null,
      titulo: titulo.trim(),
      nome: titulo.trim(),
      descricao: descricao.trim(),
      imagem: imagemIcone || ICONE_ESTUDO_PADRAO,
      icone: imagemIcone || ICONE_ESTUDO_PADRAO,
      data: dataTarefa,
      horario: horario || "14:00",
      dividirEmEtapas,
      etapasTotais: etapasTotaisFinal,
      partesTotais: etapasTotaisFinal,
      etapasConcluidas: etapasConcluidasFinal,
      partes: etapasConcluidasFinal,
      concluida:
        tarefaInicial?.concluida && etapasConcluidasFinal >= etapasTotaisFinal
          ? true
          : etapasConcluidasFinal >= etapasTotaisFinal,
      nivelEstresse: humorExpectativa,
      expectativaTexto: expectativaTexto.trim(),
      humorPosTarefa: liberadoPosTarefa ? humorPosTarefa : null,
      reflexaoPosTarefa: liberadoPosTarefa ? reflexaoPosTarefa.trim() : "",
    };

    onSalvar(payload);
  };

  return (
    <div className="containerFormularioTarefaCalendario">
      {/* CABEÇALHO FIXO */}
      <header className="headerFormularioTarefaCalendario">
        <div className="esquerdaHeaderFormularioTarefa">
          <div
            className="botaoVoltarFormularioTarefa"
            onClick={onVoltar}
            title="Voltar para a lista de tarefas"
          >
            <Icone imagem={setaVoltar} largura="3.3rem" altura="3.3rem" />
          </div>
          <div className="textosHeaderFormularioTarefa">
            <h1 className="textoGradiente">
              {modoEdicao ? "Detalhes da tarefa" : "Criar tarefa"}
            </h1>
            <p>
              {modoEdicao
                ? "Veja ou edite as informações da sua tarefa"
                : "Adicione uma nova tarefa"}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="botaoSalvarTarefaCalendario containerVerde"
          onClick={lidarSalvar}
        >
          Salvar
        </button>
      </header>

      <div className="corpoScrollFormularioTarefa scroll-liquid">
        <div className="gradeTopoFormularioTarefa">
          <div className="colunaEsquerdaTopoFormulario">
            <div className="grupoCampoFormulario">
              <label className="rotuloCampoFormulario">Nome da tarefa</label>
              <Input
                tipo="texto"
                placeholder="Ex: Lavar a louça, cozinhar..."
                imagem={iconeLapis}
                valor={titulo}
                erro={erroTitulo}
                aoAlterar={(e) => {
                  setTitulo(e.target.value);
                  if (erroTitulo) setErroTitulo(false);
                }}
                maximo={80}
              />
            </div>

            <div className="grupoCampoFormulario">
              <label className="rotuloCampoFormulario">Descrição</label>
              <Input
                tipo="caixa"
                altura="10.2rem"
                largura="100%"
                placeholder="Descreva o que vai fazer"
                imagem={iconeLapis}
                valor={descricao}
                aoAlterar={(e) => setDescricao(e.target.value)}
                maximo={350}
              />
            </div>
          </div>

          <div className="colunaDireitaTopoFormulario">
            <div className="grupoCampoFormulario">
              <label className="rotuloCampoFormulario">Ícone</label>
              <Input
                tipo="icone"
                titulo="Ícone"
                valor={imagemIcone}
                aoAlterar={(e) => setImagemIcone(e.target.value)}
              />
            </div>

            <div className="grupoCampoFormulario">
              <label className="rotuloCampoFormulario">Dia</label>
              <div className="wrapperInputDataCompacto">
                <Input
                  tipo="data"
                  titulo="Data"
                  imagem={iconeCalendario}
                  valor={dataTarefa}
                  aoAlterar={(e) => setDataTarefa(e.target.value)}
                />
              </div>
            </div>

            <div className="grupoCampoFormulario">
              <label className="rotuloCampoFormulario">Hora</label>
              <div className="wrapperInputDataCompacto">
                <Input
                  tipo="horario"
                  titulo="Hora"
                  imagem={iconeRelogio}
                  valor={horario}
                  aoAlterar={(e) => setHorario(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="linhaEtapasFormularioTarefa">
          <div className="grupoSwitchEtapas">
            <label className="rotuloCampoFormulario">Dividir em etapas</label>
            <button
              type="button"
              className={`switchLiquidEtapas liquid ${
                dividirEmEtapas ? "ativo containerVerdeClaro" : ""
              }`}
              onClick={() => setDividirEmEtapas((prev) => !prev)}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 450, damping: 28 }}
                className="bolinhaSwitchEtapas"
              />
            </button>
          </div>

          <div className="containerReservaEspacoEtapas">
            <AnimatePresence mode="wait">
              {dividirEmEtapas && (
                <motion.div
                  key="campo-numero-etapas"
                  initial={{
                    opacity: 0,
                    scale: 0.95,
                    filter: "blur(6px)",
                    x: -10,
                  }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)", x: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.95,
                    filter: "blur(6px)",
                    x: -10,
                  }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="grupoNumeroEtapasDireita"
                >
                  <label className="rotuloCampoFormulario">
                    Número de etapas
                  </label>
                  <div className="pilulaNumeroEtapasTarefa liquid">
                    {/* ENVELOPE DE ANIMAÇÃO NO NÚMERO */}
                    <div className="wrapperNumeroEtapasAnimado">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.input
                          key={numeroEtapas}
                          initial={{ opacity: 0, y: 15, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -15, scale: 0.9 }}
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 25,
                          }}
                          type="number"
                          min={2}
                          max={30}
                          value={numeroEtapas}
                          onChange={(e) =>
                            setNumeroEtapas(
                              Math.min(
                                30,
                                Math.max(2, Number(e.target.value) || 2),
                              ),
                            )
                          }
                          className="inputNumeroEtapasDireto"
                        />
                      </AnimatePresence>
                    </div>

                    <div className="botoesStepperNumeroEtapas">
                      <button
                        type="button"
                        className="btnMiniStepperEtapa"
                        onClick={() => alterarQuantidadeEtapas(-1)}
                        disabled={numeroEtapas <= 2}
                      >
                        -
                      </button>
                      <button
                        type="button"
                        className="btnMiniStepperEtapa"
                        onClick={() => alterarQuantidadeEtapas(1)}
                        disabled={numeroEtapas >= 30}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="secaoBlocoFormularioTarefa">
          <label className="rotuloCampoFormulario">
            Como está se sentindo com a tarefa
          </label>
          <div className="linhaOpcoesHumorFormulario">
            {LISTA_HUMORES.map((tipoHumor) => (
              <OpcaoHumor
                key={`exp-${tipoHumor}`}
                tipo={tipoHumor}
                ativo={humorExpectativa === tipoHumor}
                onClick={() => setHumorExpectativa(tipoHumor)}
              />
            ))}
          </div>
        </div>

        <div className="secaoBlocoFormularioTarefa">
          <label className="rotuloCampoFormulario">Como acha que vai ser</label>
          <Input
            tipo="caixa"
            altura="8.8rem"
            largura="100%"
            placeholder="Descreva o que está sentindo em relação a realizar essa tarefa"
            imagem={iconeLapis}
            valor={expectativaTexto}
            aoAlterar={(e) => setExpectativaTexto(e.target.value)}
            maximo={400}
          />
        </div>

        <div
          className={`wrapperPosTarefaFormulario ${
            !liberadoPosTarefa ? "bloqueadoTemporalmente" : ""
          }`}
        >
          {!liberadoPosTarefa && (
            <div className="bannerAvisoBloqueioPosTarefa liquid">
              <Icone
                imagem={svgCadeadoBranco}
                largura="2.2rem"
                altura="2.2rem"
              />
              <span>
                Disponível após o dia da tarefa passar para você registrar como
                foi a experiência.
              </span>
            </div>
          )}

          <div className="conteudoInternoPosTarefa">
            <div className="secaoBlocoFormularioTarefa">
              <label className="rotuloCampoFormulario">
                Como está se sentindo agora que terminou a tarefa?
              </label>
              <div className="linhaOpcoesHumorFormulario">
                {LISTA_HUMORES.map((tipoHumor) => (
                  <OpcaoHumor
                    key={`pos-${tipoHumor}`}
                    tipo={tipoHumor}
                    ativo={humorPosTarefa === tipoHumor}
                    onClick={() => {
                      if (liberadoPosTarefa) setHumorPosTarefa(tipoHumor);
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="secaoBlocoFormularioTarefa">
              <label className="rotuloCampoFormulario">
                Como foi fazer essa tarefa, foi como pensou?
              </label>
              <Input
                tipo="caixa"
                altura="8.8rem"
                largura="100%"
                placeholder="Descreva como se sente agora que finalizou essa tarefa"
                imagem={iconeLapis}
                valor={reflexaoPosTarefa}
                aoAlterar={(e) => {
                  if (liberadoPosTarefa) setReflexaoPosTarefa(e.target.value);
                }}
                maximo={400}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CardFormularioTarefaCalendario;
