import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./AcessoRapido.css";
import BotaoAcessoRapido from "./BotaoAcessoRapido/BotaoAcessoRapido";
import iconePomodoro from "../../../img/icones/acessoRapido/pomodoroRapidoIcone.svg";
import iconeMusicas from "../../../img/icones/acessoRapido/musicaRapidoIcone.svg";
import iconeDiario from "../../../img/icones/acessoRapido/diarioRapidoIcone.svg";
import iconeIdeias from "../../../img/icones/acessoRapido/anotacaoRapidoIcone.svg";
import OpcaoAcessoRapido from "./OpcaoAcessoRapido/OpcaoAcessoRapido";

function AcessoRapido() {
  const [menuAberto, setMenuAberto] = useState(false);
  const alternarMenu = () => setMenuAberto(!menuAberto);

  const AcessoRapidoOpcoes = [
    {
      id: "pomodoro",
      nome: "Pomodoro",
      cor: "#CBE5BD",
      icone: iconePomodoro,
      vaiPara: "/estudar/pomodoro",
    },
    {
      id: "musicas",
      nome: "Músicas",
      cor: "#FBE0BC",
      icone: iconeMusicas,
      vaiPara: "/estudar/musicas",
    },
    {
      id: "diario",
      nome: "Diário",
      cor: "#C4DDF4",
      icone: iconeDiario,
      vaiPara: "/organizar/registroDiario",
    },
    {
      id: "ideias",
      nome: "Ideias",
      cor: "#F1DFF1",
      icone: iconeIdeias,
      vaiPara: "/organizar/anotacoes",
    },
  ];

  return (
    <div className="containerAcessoRapido">
      {/* Overlay com animação do Framer Motion */}
      <AnimatePresence>
        {menuAberto && (
          <motion.div
            className="overlayAcessoRapido"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={alternarMenu}
          />
        )}
      </AnimatePresence>

      {/* Renderiza as opções apenas se o menu estiver aberto */}
      <AnimatePresence>
        {menuAberto &&
          AcessoRapidoOpcoes.map((item, index) => (
            <OpcaoAcessoRapido
              key={item.id}
              nome={item.nome}
              icone={item.icone}
              cor={item.cor}
              vaiPara={item.vaiPara}
              index={index}
            />
          ))}
      </AnimatePresence>

      <BotaoAcessoRapido aberto={menuAberto} aoClicar={alternarMenu} />
    </div>
  );
}
export default AcessoRapido;
