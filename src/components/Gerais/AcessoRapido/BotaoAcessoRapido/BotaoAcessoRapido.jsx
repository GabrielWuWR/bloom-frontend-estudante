import { motion } from "framer-motion";
import "./BotaoAcessoRapido.css";
import setaAcessoRapido from "../../../../img/icones/setaEsquerdaEscuraIcone.svg";

function BotaoAcessoRapido({ aberto, aoClicar }) {
  return (
    <div className="containerBotaoAcessoRapido liquid" onClick={aoClicar}>
      <motion.img 
        src={setaAcessoRapido} 
        alt="Abrir Menu" 
        /* 45: aponta diagonal superior esquerda | -135: aponta diagonal inferior direita */
        animate={{ rotate: aberto ? -135 : 45 }} 
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      />
    </div>
  );
}
export default BotaoAcessoRapido;