import React from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import "./CardTarefasPomodoro.css";

import Icone from "../../../Gerais/Icone/Icone";
import CardItemTarefaPomodoro from "../CardItemTarefaPomodoro/CardItemTarefaPomodoro";

import iconeTarefa from "../../../../img/icones/tarefasIcone.svg";
import iconeMais from "../../../../img/icones/maisIconeBranco.svg";
import iconeRelogioCheck from "../../../../img/icones/relogioIcone.svg";

function CardTarefasPomodoro({
  tarefas = [],
  tarefaAtivaId,
  estaRodando,
  onPlayPauseTarefa,
  onDeletarTarefa,
  onConcluirTarefa,
  onNovaTarefa,
}) {
  const tarefaAtual =
    tarefas.find((t) => t.id === tarefaAtivaId) || tarefas[0] || null;

  const proximasTarefas = tarefas.filter((t) => t.id !== tarefaAtual?.id);

  return (
    <div className="containerTarefasPomodoro">
      <header className="headerTarefasPomodoro">
        <div className="esquerdaHeaderTarefas">
          <Icone imagem={iconeTarefa} largura="3.6rem" altura="3.6rem" />
          <div className="textosHeaderTarefas">
            <h2>Tarefas</h2>
            <p>Organize seus ciclos de foco.</p>
          </div>
        </div>

        <button
          type="button"
          className="btnNovaTarefaPomodoro containerVerde"
          onClick={onNovaTarefa}
        >
          <span>Nova tarefa</span>
          <img src={iconeMais} alt="" />
        </button>
      </header>

      <LayoutGroup>
        <div className="listagemTarefasPomodoro scroll-liquid">
          <AnimatePresence mode="wait">
            {tarefas.length > 0 ? (
              <motion.div
                key="lista-tarefas"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="conteinerListasInternas"
              >
                {tarefaAtual && (
                  <div className="sessaoListaPomodoro">
                    <h3 className="tituloSessaoLista">Tarefa atual</h3>
                    <AnimatePresence mode="popLayout">
                      <CardItemTarefaPomodoro
                        key={tarefaAtual.id}
                        tarefa={tarefaAtual}
                        ehAtiva={true}
                        estaRodando={estaRodando}
                        onDeletar={onDeletarTarefa}
                        onPlayPause={onPlayPauseTarefa}
                        onConcluir={onConcluirTarefa}
                      />
                    </AnimatePresence>
                  </div>
                )}

                {proximasTarefas.length > 0 && (
                  <div className="sessaoListaPomodoro">
                    <h3 className="tituloSessaoLista">Próximas tarefas</h3>
                    <div className="listaItensProximas">
                      <AnimatePresence mode="popLayout">
                        {proximasTarefas.map((tarefa) => (
                          <CardItemTarefaPomodoro
                            key={tarefa.id}
                            tarefa={tarefa}
                            ehAtiva={false}
                            estaRodando={false}
                            onDeletar={onDeletarTarefa}
                            onPlayPause={onPlayPauseTarefa}
                            onConcluir={onConcluirTarefa}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="sem-tarefas"
                initial={{ opacity: 0, y: 15, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="containerZeroTarefasPomodoro"
              >
                <div className="wrapperIconeZero">
                  <Icone
                    imagem={iconeRelogioCheck}
                    largura="5.5rem"
                    altura="5.5rem"
                  />
                </div>
                <h3>Tudo limpo por aqui!</h3>
                <p>
                  Você não possui tarefas pendentes. Que tal adicionar uma nova
                  meta para o seu ciclo de foco?
                </p>
                <button
                  type="button"
                  className="btnCriarPrimeiraTarefa containerVerdeClaro"
                  onClick={onNovaTarefa}
                >
                  Criar nova tarefa
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </div>
  );
}

export default CardTarefasPomodoro;
