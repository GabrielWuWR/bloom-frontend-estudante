import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./CardItemTarefaPomodoro.css";

function CardItemTarefaPomodoro({
  tarefa,
  ehAtiva,
  estaRodando,
  onDeletar,
  onPlayPause,
  onConcluir,
}) {
  const concluido = Boolean(tarefa.concluida);
  const ciclosFeitos = concluido
    ? tarefa.ciclosTotais
    : Math.min(tarefa.cicloAtual || 0, tarefa.ciclosTotais);

  const progresso =
    tarefa.ciclosTotais > 0 ? (ciclosFeitos / tarefa.ciclosTotais) * 100 : 0;

  const mostrarIconePause = ehAtiva && estaRodando && !concluido;

  const statusTexto = concluido
    ? "Concluída"
    : ehAtiva
      ? estaRodando
        ? "Em andamento"
        : "Em andamento"
      : "Não iniciada";

  const handleToggleCheckbox = (e) => {
    if (onConcluir) onConcluir(tarefa.id, e.target.checked);
  };

  return (
    <motion.div
      layoutId={`tarefa-${tarefa.id}`}
      layout
      initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
      transition={{
        layout: { type: "spring", stiffness: 260, damping: 26 },
        duration: 0.25,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="containerItemTarefaPomodoro liquid"
    >
      <label className="wrapperCheckboxPomodoro">
        <input
          className="inputInvisivelPomodoro"
          type="checkbox"
          checked={concluido}
          onChange={handleToggleCheckbox}
        />
        <div className="boxVirtualPomodoro">
          <div className="preenchimentoCheckPomodoro containerVerdeClaro" />
          <svg className="iconeCheckPomodoro" viewBox="0 0 24 24">
            <path d="M7 13 L10 16 L18 8" />
          </svg>
        </div>
      </label>

      <div className="colunaPrincipalTarefaPomodoro">
        <p
          className={`tarefaNomePomodoro ${concluido ? "concluida" : ""}`}
          title={tarefa.nome}
        >
          {tarefa.nome}
        </p>

        <div className="trilhaBarraPomodoro">
          <div
            className="preenchimentoBarraPomodoro containerVerdeClaro"
            style={{ width: `${progresso}%` }}
          />
        </div>
      </div>

      <div className="colunaStatusTarefaPomodoro">
        <div className="statusTagPomodoro">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={statusTexto}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.16 }}
              style={{ display: "inline-block" }}
            >
              {statusTexto}
            </motion.span>
          </AnimatePresence>
        </div>

        <p className="textoCiclosPomodoro">
          {ciclosFeitos} de {tarefa.ciclosTotais} ciclos
        </p>
      </div>

      <div className="controlesDireitaPomodoro">
        <button
          type="button"
          className="btnAcaoTarefaPomodoro"
          onClick={() => onPlayPause(tarefa.id)}
          disabled={concluido}
          title={mostrarIconePause ? "Pausar tarefa" : "Iniciar tarefa"}
        >
          <AnimatePresence mode="wait" initial={false}>
            {mostrarIconePause ? (
              <motion.svg
                key="pause"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="5.5" y="4" width="4.5" height="16" rx="1.2" />
                <rect x="14" y="4" width="4.5" height="16" rx="1.2" />
              </motion.svg>
            ) : (
              <motion.svg
                key="play"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{ marginLeft: "2px" }}
              >
                <path d="M6.5 4.8C6.5 3.7 7.7 3 8.6 3.6L19.2 10.4C20.1 11 20.1 12.2 19.2 12.8L8.6 19.6C7.7 20.2 6.5 19.5 6.5 18.4V4.8Z" />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>

        <button
          type="button"
          className="btnAcaoTarefaPomodoro"
          onClick={() => onDeletar(tarefa.id)}
          title="Excluir tarefa"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6h16" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            <path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
            <line x1="10" y1="10" x2="10" y2="17" />
            <line x1="14" y1="10" x2="14" y2="17" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}

export default CardItemTarefaPomodoro;