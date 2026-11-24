import React, { useState } from "react";
import { motion } from "framer-motion";
import "./CardCriarTarefaPomodoro.css";

import Icone from "../../../../Gerais/Icone/Icone";
import Input from "../../../../Gerais/Input/Input";

import iconeVoltar from "../../../../../img/icones/setaEsquerdaIcone.svg";
import iconeTarefa from "../../../../../img/icones/tarefasIcone.svg";
import iconeCiclo from "../../../../../img/icones/voltarIcone.svg";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
  },
};

function CardCriarTarefaPomodoro({ onSalvar, onCancelar }) {
  const [nome, setNome] = useState("");
  const [ciclos, setCiclos] = useState(4);

  const handleSalvar = () => {
    if (nome.trim() !== "") {
      onSalvar({ nome, ciclos });
    }
  };

  return (
    <div className="cardCriarTarefaPomodoro">
      <header className="headerCriarTarefa">
        <div className="esquerdaHeaderCriar">
          <button type="button" className="btnVoltarCriar" onClick={onCancelar}>
            <Icone imagem={iconeVoltar} largura="3.2rem" altura="3.2rem" />
          </button>
          <div className="textosHeaderCriar">
            <h3>Criar tarefa</h3>
            <p>Adicione uma nova tarefa a esse pomodoro.</p>
          </div>
        </div>

        <button
          type="button"
          className="btnSalvarNovaTarefa containerVerde"
          onClick={handleSalvar}
          disabled={nome.trim() === ""}
        >
          Salvar
        </button>
      </header>

      <motion.div
        className="listaInputsCriacao"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="inputTextoTarefa">
          <Input
            tipo="texto"
            titulo="Nome da tarefa"
            placeholder="Estudar matemática, ler livro..."
            valor={nome}
            aoAlterar={(e) => setNome(e.target.value)}
            imagem={iconeTarefa}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="inputCiclosTarefa">
          <Input
            tipo="numero"
            titulo="Quantidade de ciclos"
            descricao="Recomendado de 4 a 5 ciclos"
            valor={ciclos}
            passo={1}
            minimo={1}
            maximo={10}
            aoAlterar={(e) => setCiclos(e.target.value)}
            imagem={iconeCiclo}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default CardCriarTarefaPomodoro;