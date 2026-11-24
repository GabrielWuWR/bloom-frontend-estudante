import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../Gerais/Icone/Icone.jsx";
import iconeCerto from "../../../img/icones/IconeCerto.svg";

import "./CardFiltroInstituicao.css";

function CardFiltroInstituicao({
  instituicao,
  selecionada = false,
  qtdNovas = 0,
  onToggle,
}) {
  return (
    <motion.button
      type="button"
      layout="position"
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`cardFiltroInstituicao liquid ${
        selecionada ? "cardFiltroInstituicao--selecionada" : ""
      }`}
      onClick={() => onToggle?.(instituicao.id)}
      aria-pressed={selecionada}
    >
      <div className="infoCardFiltro">
        <div className="molduraLogoCardFiltro liquid">
          <img
            src={instituicao.foto}
            alt={instituicao.nome}
            className="logoCardFiltro"
          />
        </div>

        <div className="textosCardFiltro">
          <div className="linhaNomeCardFiltro">
            <span className="nomeCardFiltro" title={instituicao.nome}>
              {instituicao.nome}
            </span>

            <span
              className="seloVerificadoCardFiltro"
              title="Instituição verificada"
            >
              <Icone imagem={iconeCerto} largura="2rem" altura="2rem" />
            </span>
          </div>

          <span className="tipoCardFiltro">{instituicao.tipo || "Ensino"}</span>
        </div>
      </div>

      <div className="acoesCardFiltro">
        <AnimatePresence initial={false}>
          {qtdNovas > 0 && (
            <motion.span
              key={`novas-${instituicao.id}`}
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                scale: 0.65,
                width: 0,
                paddingLeft: 0,
                paddingRight: 0,
              }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="pillNovasCardFiltro liquid"
            >
              {qtdNovas} {qtdNovas === 1 ? "nova" : "novas"}
            </motion.span>
          )}
        </AnimatePresence>

        <motion.span
          className={`indicadorCardFiltro ${
            selecionada ? "indicadorCardFiltro--ativo" : ""
          }`}
          animate={{ scale: selecionada ? [1, 1.16, 1] : 1 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          aria-hidden="true"
        >
          <AnimatePresence initial={false}>
            {selecionada && (
              <motion.span
                key="fundo-check"
                className="preenchimentoIndicadorFiltro containerVerde"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 460, damping: 26 }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M4.5 12.5 L9.8 17.5 L19.5 6.8"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    exit={{ pathLength: 0, opacity: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: 0.05,
                      ease: "easeOut",
                    }}
                  />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </div>
    </motion.button>
  );
}

export default CardFiltroInstituicao;
