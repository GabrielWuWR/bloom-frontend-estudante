import { motion } from "framer-motion";
import "./BotaoAcessoRapido.css";

const CURVA_ORGANICA = [0.16, 1, 0.3, 1];

function BotaoAcessoRapido({ aberto, aoClicar }) {
  return (
    <motion.button
      type="button"
      className="containerBotaoAcessoRapido liquid"
      onClick={aoClicar}
      aria-expanded={aberto}
      aria-label="Abrir acesso rápido"
      initial={false}
      animate={{
        opacity: aberto ? 0 : 1,
        scale: aberto ? 0.65 : 1,
      }}
      transition={{ duration: 0.28, ease: CURVA_ORGANICA }}
      style={{ pointerEvents: aberto ? "none" : "auto" }}
    >
      {!aberto && <span className="pulsoBotaoAcessoRapido" aria-hidden="true" />}

      <span className="nucleoBotaoAcessoRapido containerVerde">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="iconeBotaoAcessoRapido"
          aria-hidden="true"
        >
          <path
            d="M12 5V19M5 12H19"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </motion.button>
  );
}

export default BotaoAcessoRapido;