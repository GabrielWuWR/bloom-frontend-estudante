import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./OpcaoAcessoRapido.css";

const CURVA_ORGANICA = [0.16, 1, 0.3, 1];

function OpcaoAcessoRapido({
  nome,
  cor,
  icone,
  vaiPara,
  index,
  total,
  aoSelecionar,
}) {
  const navigate = useNavigate();

  function navegar() {
    aoSelecionar?.();
    navigate(vaiPara);
  }

  // Distribui os medalhões em círculo perfeito começando pelo topo (-90°)
  const angulo = (index / total) * Math.PI * 2 - Math.PI / 2;
  const raio = total > 5 ? 142 : 132;
  const x = Math.round(Math.cos(angulo) * raio);
  const y = Math.round(Math.sin(angulo) * raio);

  return (
    <motion.button
      type="button"
      className="containerOpcao liquid"
      style={{ "--cor-tema": cor }}
      onClick={navegar}
      aria-label={`Ir para ${nome}`}
      initial={{ opacity: 0, scale: 0.45, x: x * 0.25, y: y * 0.25 }}
      animate={{ opacity: 1, scale: 1, x, y }}
      exit={{
        opacity: 0,
        scale: 0.55,
        x: x * 0.35,
        y: y * 0.35,
        transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
      }}
      transition={{
        duration: 0.48,
        delay: 0.05 + index * 0.055,
        ease: CURVA_ORGANICA,
      }}
    >
      <span className="iconeOpcaoAcessoRapido" aria-hidden="true">
        <img src={icone} alt="" />
      </span>
      <span className="nomeOpcaoFlutuante">{nome}</span>
    </motion.button>
  );
}

export default OpcaoAcessoRapido;