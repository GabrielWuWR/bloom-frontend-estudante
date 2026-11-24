import React, { useState } from "react";
import { motion } from "framer-motion";
import "./CardEditarPomodoro.css";

import Icone from "../../../Gerais/Icone/Icone";
import Input from "../../../Gerais/Input/Input";

import iconeVoltar from "../../../../img/icones/setaEsquerdaIcone.svg";
import iconeCerebro from "../../../../img/icones/cerebroIcone.svg";
import iconeXicara from "../../../../img/icones/xicaraIcone.svg";
import iconeLua from "../../../../img/icones/luaIcone.svg";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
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

function CardEditarPomodoro({ configAtual, onSalvar, onCancelar }) {
  const [config, setConfig] = useState(
    configAtual || {
      estudo: 25,
      pausaRapida: 5,
      pausaLonga: 15,
    },
  );

  const lidarMudanca = (chave, valor) => {
    setConfig((prev) => ({ ...prev, [chave]: valor }));
  };

  return (
    <div className="cardEditarPomodoro">
      <header className="headerEditarPomodoro">
        <div className="esquerdaHeaderEditar">
          <button
            type="button"
            className="btnVoltarEditar"
            onClick={onCancelar}
          >
            <Icone imagem={iconeVoltar} largura="3.2rem" altura="3.2rem" />
          </button>
          <div className="textosHeaderEditar">
            <h3>Criar pomodoro</h3>
            <p>Configure seu ciclo de foco.</p>
          </div>
        </div>

        <button
          type="button"
          className="btnSalvarEditar containerVerde"
          onClick={() => onSalvar(config)}
        >
          Salvar
        </button>
      </header>

      <motion.div
        className="listaOpcoesEditar"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          variants={itemVariants}
          className="opcaoColorida estudoColor"
        >
          <Input
            tipo="numero"
            titulo="Tempo de estudo"
            placeholder="minutos"
            valor={config.estudo}
            passo={5}
            minimo={5}
            maximo={120}
            aoAlterar={(e) => lidarMudanca("estudo", e.target.value)}
            imagem={iconeCerebro}
          />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="opcaoColorida rapidaColor"
        >
          <Input
            tipo="numero"
            titulo="Pausa rápida"
            placeholder="minutos"
            valor={config.pausaRapida}
            passo={1}
            minimo={1}
            maximo={60}
            aoAlterar={(e) => lidarMudanca("pausaRapida", e.target.value)}
            imagem={iconeXicara}
          />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="opcaoColorida longaColor"
        >
          <Input
            tipo="numero"
            titulo="Pausa longa"
            placeholder="minutos"
            valor={config.pausaLonga}
            passo={5}
            minimo={5}
            maximo={90}
            aoAlterar={(e) => lidarMudanca("pausaLonga", e.target.value)}
            imagem={iconeLua}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default CardEditarPomodoro;