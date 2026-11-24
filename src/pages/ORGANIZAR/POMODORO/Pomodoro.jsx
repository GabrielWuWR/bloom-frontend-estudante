import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import CardTimerPomodoro from "../../../components/Organizar/Pomodoro/CardTimerPomodoro/CardTimerPomodoro.jsx";
import CardEditarPomodoro from "../../../components/Organizar/Pomodoro/CardEditarPomodoro/CardEditarPomodoro.jsx";
import CardTarefasPomodoro from "../../../components/Organizar/Pomodoro/CardTarefasPomodoro/CardTarefasPomodoro.jsx";
import {
  obterTarefasPomodoro,
  obterEstadoAtualPomodoro,
  salvarConfiguracaoPomodoro,
  obterConfiguracaoPomodoro, atualizarEstadoAtualPomodoro, salvarTarefasPomodoro,
} from "../../../js/Rotas_ORGANIZAR/Rotas_POMODORO.js";
import "./Pomodoro.css";
import { escutarDadosOffline } from '../../../js/_cache/storage.js';
import CardCriarTarefaPomodoro from "../../../components/Organizar/Pomodoro/CardTarefasPomodoro/CardCriarTarefaPomodoro/CardCriarTarefaPomodoro.jsx";

function Pomodoro() {
  const [carregando, setCarregando] = useState(true);
  const [estadoInicialTimer, setEstadoInicialTimer] = useState(null);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [estaRodando, setEstaRodando] = useState(false);
  const [tarefas, setTarefas] = useState([]);
  const [tarefaAtivaId, setTarefaAtivaId] = useState(null);
  const [modoCriacao, setModoCriacao] = useState(false);

  const [configPomodoro, setConfigPomodoro] = useState({
    estudo: 25,
    pausaRapida: 5,
    pausaLonga: 15,
  });

  useEffect(() => {
    Promise.all([obterTarefasPomodoro(), obterEstadoAtualPomodoro(), obterConfiguracaoPomodoro()]).then(
      ([listaTarefas, estado, configuracao]) => {
        setConfigPomodoro(configuracao);
        if (listaTarefas && listaTarefas.length > 0) {
          setTarefas(listaTarefas);
          setTarefaAtivaId(estado?.tarefaAtualId ?? listaTarefas.find(t=>!t.concluida)?.id ?? listaTarefas[0].id);
        }

        if (estado) {
          setEstadoInicialTimer({
            modo: estado.modoAtual,
            tempoRestante: estado.tempoRestante,
          });
          setEstaRodando(Boolean(estado.rodando));
        }
        setCarregando(false);
      },
    );
  }, []);

  useEffect(() => { if (!carregando) salvarTarefasPomodoro(tarefas).catch(console.error); }, [tarefas, carregando]);
  useEffect(() => {
    let montado = true;
    const parar = escutarDadosOffline(recurso => {
      if (recurso === 'pomodoroTarefas' || recurso === '*') {
        obterTarefasPomodoro().then(nova => {
          if (!montado) return;
          setTarefas(atual => JSON.stringify(atual) === JSON.stringify(nova) ? atual : nova);
          setTarefaAtivaId(atual => nova.some(t => String(t.id) === String(atual))
            ? atual : (nova.find(t=>!t.concluida)?.id ?? nova[0]?.id ?? null));
        }).catch(console.error);
      }
    });
    return () => { montado = false; parar(); };
  }, []);


  const iniciarPomo = () => {setEstaRodando(true); atualizarEstadoAtualPomodoro({rodando:true});};
  const pausarPomo = () => {setEstaRodando(false); atualizarEstadoAtualPomodoro({rodando:false});};
  const tarefaAtual =
    tarefas.find((t) => t.id === tarefaAtivaId) || tarefas[0] || null;

  const totalCiclosAtivo = tarefaAtual ? tarefaAtual.ciclosTotais : 4;
  const cicloInicialAtivo = tarefaAtual
    ? Math.min(
        tarefaAtual.ciclosTotais,
        Math.max(1, tarefaAtual.cicloAtual || 1),
      )
    : 1;

  const lidarPlayPauseTarefa = (id) => {
    if (tarefaAtual && id === tarefaAtual.id) {
      if (estaRodando) pausarPomo(); else iniciarPomo();
    } else {
      setTarefaAtivaId(id);
      atualizarEstadoAtualPomodoro({tarefaAtualId:id,rodando:true});
      setEstaRodando(true);
    }
  };

  const lidarDeletarTarefa = (id) => {
    setTarefas((prev) => {
      const novaLista = prev.filter((t) => t.id !== id);
      setTarefaAtivaId((currentAtiva) =>
        currentAtiva === id ? novaLista[0]?.id || null : currentAtiva,
      );
      if (tarefaAtual?.id === id) { pausarPomo(); atualizarEstadoAtualPomodoro({tarefaAtualId:novaLista[0]?.id ?? null}); }
      return novaLista;
    });
  };

  const lidarConcluirTarefa = (id, status) => {
    if (tarefaAtual?.id === id && status) {
      pausarPomo();
    }
    setTarefas((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              concluida: status,
              cicloAtual: status ? t.ciclosTotais : 0,
            }
          : t,
      ),
    );
    if (status) {
      setTimeout(() => {
        setTarefas((prev) => {
          const novaLista = prev.filter((t) => t.id !== id);
          setTarefaAtivaId((currentAtiva) =>
            currentAtiva === id ? novaLista[0]?.id || null : currentAtiva,
          );
          return novaLista;
        });
      }, 600);
    }
  };

  const lidarCicloConcluido = () => {
    if (!tarefaAtual) return;
    setTarefas((prev) =>
      prev.map((t) => {
        if (t.id !== tarefaAtual.id) return t;
        const novoCiclo = Math.min(t.ciclosTotais, (t.cicloAtual || 0) + 1);
        return {
          ...t,
          cicloAtual: novoCiclo,
          concluida: novoCiclo >= t.ciclosTotais,
        };
      }),
    );
  };

  const salvarEdicao = async (novaConfig) => {
    setModoEdicao(false);
    setEstaRodando(false);
    try {
      await salvarConfiguracaoPomodoro(novaConfig);
      setConfigPomodoro({...novaConfig});
    } catch (error) {
      console.error("Erro ao salvar:", error);
      window.alert(error.message || 'Não foi possível salvar a configuração.');
    }
  };

  const lidarSalvarNovaTarefa = (dadosNovaTarefa) => {
    const novaTarefa = {
      id: Date.now() + Math.floor(Math.random()*1000),
      nome: dadosNovaTarefa.nome,
      ciclosTotais: dadosNovaTarefa.ciclos,
      cicloAtual: 0,
      concluida: false,
    };

    setTarefas((prev) => {
      const listaAtualizada = [...prev, novaTarefa];
      if (prev.length === 0) setTarefaAtivaId(novaTarefa.id);
      return listaAtualizada;
    });

    setModoCriacao(false);
  };

  const transicaoCard = {
    initial: { opacity: 0, scale: 0.96, filter: "blur(6px)" },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.96, filter: "blur(6px)" },
  };

  return (
    <div className="paginaPomodoro">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerPomodoro">
        <div
          className="esquerdaPomodoro liquid"
          style={{ position: "relative", overflow: "hidden" }}
        >
          <AnimatePresence mode="wait">
            {!modoEdicao ? (
              <motion.div
                key="timer"
                variants={transicaoCard}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: "100%", height: "100%" }}
              >
                {!carregando && (
                  <CardTimerPomodoro
                    cicloInicial={cicloInicialAtivo}
                    totalCiclos={totalCiclosAtivo}
                    configuracaoExterna={configPomodoro}
                    estadoInicial={estadoInicialTimer}
                    rodandoExterno={estaRodando}
                    onIniciar={iniciarPomo}
                    onPausar={pausarPomo}
                    onCicloConcluido={lidarCicloConcluido}
                    onEditar={() => {
                      pausarPomo();
                      setModoEdicao(true);
                    }}
                  />
                )}
              </motion.div>
            ) : (
              <motion.div
                key="edicao"
                variants={transicaoCard}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: "100%", height: "100%" }}
              >
                <CardEditarPomodoro
                  configAtual={configPomodoro}
                  onSalvar={salvarEdicao}
                  onCancelar={() => setModoEdicao(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          className="direitaPomodoro liquid"
          style={{ position: "relative", overflow: "hidden" }}
        >
          <AnimatePresence mode="wait">
            {!modoCriacao ? (
              <motion.div
                key="listaTarefas"
                variants={transicaoCard}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: "100%", height: "100%" }}
              >
                <CardTarefasPomodoro
                  tarefas={tarefas}
                  tarefaAtivaId={tarefaAtivaId}
                  estaRodando={estaRodando}
                  onPlayPauseTarefa={lidarPlayPauseTarefa}
                  onDeletarTarefa={lidarDeletarTarefa}
                  onConcluirTarefa={lidarConcluirTarefa}
                  onNovaTarefa={() => setModoCriacao(true)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="criarTarefa"
                variants={transicaoCard}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: "100%", height: "100%" }}
              >
                <CardCriarTarefaPomodoro
                  onSalvar={lidarSalvarNovaTarefa}
                  onCancelar={() => setModoCriacao(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default Pomodoro;