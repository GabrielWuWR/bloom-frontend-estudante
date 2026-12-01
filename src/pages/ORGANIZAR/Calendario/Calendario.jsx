import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";
import { motion, AnimatePresence } from "framer-motion";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import CalendarioBase from "../../../components/Organizar/Calendario/CalendarioBase/CalendarioBase";
import CardTarefasCalendario from "../../../components/Organizar/Calendario/CardTarefasCalendario/CardTarefasCalendario";
import CardFormularioTarefaCalendario from "../../../components/Organizar/Calendario/CardFormularioTarefaCalendario/CardFormularioTarefaCalendario";
import {
  obterTarefasCalendarioMes,
  atualizarTarefaCalendario,
  salvarTarefaCalendario,
} from "../../../js/Rotas_ORGANIZAR/Rotas_CALENDARIO";
import "./Calendario.css";

const transicaoPainelDireito = {
  initial: { opacity: 0, scale: 0.97, filter: "blur(5px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.97, filter: "blur(5px)" },
};

function Calendario() {
  const [params] = useSearchParams();
  const dataDaUrl = params.get("data");
  const [dataSelecionada, setDataSelecionada] = useState(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dataDaUrl || "")) {
      const [ano, mes, dia] = dataDaUrl.split("-").map(Number);
      return new Date(ano, mes - 1, dia);
    }
    return new Date();
  });
  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dataDaUrl || "")) {
      const [ano, mes, dia] = dataDaUrl.split("-").map(Number);
      setDataSelecionada(new Date(ano, mes - 1, dia));
    }
  }, [dataDaUrl]);
  const [tarefasMes, setTarefasMes] = useState([]);
  const [carregandoTarefas, setCarregandoTarefas] = useState(true);
  const [versaoDados, setVersaoDados] = useState(0);

  const [modoDireita, setModoDireita] = useState("lista");
  const [tarefaEmEdicao, setTarefaEmEdicao] = useState(null);

  const anoSelecionado = dataSelecionada.getFullYear();
  const mesSelecionado = dataSelecionada.getMonth() + 1;

  useEffect(() => {
    let ativo = true;
    setCarregandoTarefas(true);

    obterTarefasCalendarioMes(anoSelecionado, mesSelecionado).then((res) => {
      if (ativo && res) {
        setTarefasMes(res.tarefas || []);
        setCarregandoTarefas(false);
      }
    });

    return () => {
      ativo = false;
    };
  }, [anoSelecionado, mesSelecionado]);

  useEffect(() => {
    let ativo = true;
    const parar = escutarDadosOffline((recurso) => {
      if (recurso !== "tarefasCalendario" && recurso !== "*") return;
      obterTarefasCalendarioMes(anoSelecionado, mesSelecionado)
        .then((res) => {
          if (ativo) setTarefasMes(res?.tarefas || []);
        })
        .catch(console.error);
    });
    return () => {
      ativo = false;
      parar();
    };
  }, [anoSelecionado, mesSelecionado]);

  const chaveDataSelecionada = useMemo(() => {
    const y = dataSelecionada.getFullYear();
    const m = String(dataSelecionada.getMonth() + 1).padStart(2, "0");
    const d = String(dataSelecionada.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }, [dataSelecionada]);

  const tarefasDoDiaSelecionado = useMemo(() => {
    return tarefasMes.filter((t) => t.data === chaveDataSelecionada);
  }, [tarefasMes, chaveDataSelecionada]);

  const lidarSelecionarDataNoCalendario = (novaData) => {
    setDataSelecionada(novaData);
    if (modoDireita !== "lista") {
      setModoDireita("lista");
      setTarefaEmEdicao(null);
    }
  };

  const lidarAtualizarTarefa = (tarefaAtualizada) => {
    const atualizarEstado = () => {
      setTarefasMes((prev) =>
        prev.map((t) => (t.id === tarefaAtualizada.id ? tarefaAtualizada : t)),
      );
    };

    if (document.startViewTransition) {
      document.startViewTransition(() => {
        atualizarEstado();
      });
    } else {
      atualizarEstado();
    }

    atualizarTarefaCalendario(tarefaAtualizada).then(() => {
      setVersaoDados((v) => v + 1);
    });
  };

  const abrirCriacaoNovaTarefa = () => {
    setTarefaEmEdicao(null);
    setModoDireita("formulario");
  };

  const abrirEdicaoTarefa = (tarefaClicada) => {
    setTarefaEmEdicao(tarefaClicada);
    setModoDireita("formulario");
  };

  const lidarSalvarFormularioTarefa = async (dadosTarefa) => {
    await salvarTarefaCalendario(dadosTarefa);

    const [anoStr, mesStr, diaStr] = dadosTarefa.data.split("-");
    const novaDataObj = new Date(
      Number(anoStr),
      Number(mesStr) - 1,
      Number(diaStr),
    );

    const res = await obterTarefasCalendarioMes(
      novaDataObj.getFullYear(),
      novaDataObj.getMonth() + 1,
    );
    if (res) {
      setTarefasMes(res.tarefas || []);
    }

    setDataSelecionada(novaDataObj);
    setVersaoDados((v) => v + 1);
    setModoDireita("lista");
    setTarefaEmEdicao(null);
  };

  return (
    <div className="paginaCalendario">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoCalendario">
        <div className="esquerdaCalendario liquid">
          <CalendarioBase
            dataSelecionada={dataSelecionada}
            onSelecionarData={lidarSelecionarDataNoCalendario}
            versaoDados={versaoDados}
          />
        </div>

        <div
          className="direitaCalendario liquid"
          style={{ position: "relative", overflow: "hidden" }}
        >
          <AnimatePresence mode="wait">
            {modoDireita === "lista" ? (
              <motion.div
                key="painel-lista"
                variants={transicaoPainelDireito}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: "100%", height: "100%" }}
              >
                <CardTarefasCalendario
                  dataSelecionada={dataSelecionada}
                  tarefasDoDia={tarefasDoDiaSelecionado}
                  carregando={carregandoTarefas}
                  onAtualizarTarefa={lidarAtualizarTarefa}
                  onNovaTarefa={abrirCriacaoNovaTarefa}
                  onSelecionarTarefa={abrirEdicaoTarefa}
                />
              </motion.div>
            ) : (
              <motion.div
                key={`painel-form-${tarefaEmEdicao?.id || "nova"}`}
                variants={transicaoPainelDireito}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: "100%", height: "100%" }}
              >
                <CardFormularioTarefaCalendario
                  tarefaInicial={tarefaEmEdicao}
                  dataPadrao={dataSelecionada}
                  onVoltar={() => {
                    setModoDireita("lista");
                    setTarefaEmEdicao(null);
                  }}
                  onSalvar={lidarSalvarFormularioTarefa}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default Calendario;
