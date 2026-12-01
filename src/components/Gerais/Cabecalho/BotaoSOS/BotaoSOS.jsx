import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./BotaoSOS.css";
import "../../../../css/global.css";
import iconeEmergencia from "../../../../img/icones/emergenciaIcone.svg";
import iconeSeta from "../../../../img/icones/setaAvancarBrancaIcone.svg";
import iconeTelefone from "../../../../img/icones/telefoneIcone.svg";
import iconeFlor from "../../../../img/icones/florIcone.svg";
import iconeProtecao from "../../../../img/icones/Protecao.svg";
import Icone from "../../Icone/Icone.jsx";

const CURVA_SUAVE = [0.22, 1, 0.36, 1];

function IconeCadeado() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function BotaoSOS() {
  const [modalAberta, setModalAberta] = useState(false);

  useEffect(() => {
    if (!modalAberta) return;

    const aoPressionarTecla = (e) => {
      if (e.key === "Escape") setModalAberta(false);
    };

    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [modalAberta]);

  const abrirModal = () => setModalAberta(true);
  const fecharModal = () => setModalAberta(false);

  const aoTeclarBotao = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrirModal();
    }
  };

  return (
    <>
      <div className="containerBotaoSOS liquid">
        <div
          className="botaoSOS"
          role="button"
          tabIndex={0}
          aria-haspopup="dialog"
          aria-expanded={modalAberta}
          onClick={abrirModal}
          onKeyDown={aoTeclarBotao}
        >
          <img src={iconeEmergencia} alt="" />

          <div className="emergenciaTextos">
            <h1>SOS</h1>
            <p>Precisa de ajuda?</p>
          </div>

          <img src={iconeSeta} alt="" />
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {modalAberta && (
            <motion.div
              className="backdropModalSOS"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={fecharModal}
            >
              <motion.div
                className="modalSOS liquid"
                role="dialog"
                aria-modal="true"
                aria-labelledby="tituloModalSOS"
                initial={{
                  opacity: 0,
                  scale: 0.94,
                  y: 14,
                  filter: "blur(6px)",
                }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.95, y: 10, filter: "blur(6px)" }}
                transition={{ duration: 0.28, ease: CURVA_SUAVE }}
                onClick={(e) => e.stopPropagation()}
              >
                <header className="cabecalhoModalSOS">
                  <div className="iconeCabecalhoSOS">
                    <img src={iconeEmergencia} alt="" />
                  </div>

                  <div className="textosCabecalhoSOS">
                    <h2 id="tituloModalSOS">Precisa de ajuda agora?</h2>
                    <p>Você não precisa passar por isso sozinho.</p>
                  </div>

                  <button
                    type="button"
                    className="botaoFecharTopoSOS liquid"
                    onClick={fecharModal}
                    aria-label="Fechar"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </header>

                <div className="gradeCanaisSOS">
                  <motion.div
                    className="cardCanalSOS liquid"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.05,
                      ease: CURVA_SUAVE,
                    }}
                  >
                    <div className="topoCardCanalSOS">
                      <Icone
                        imagem={iconeFlor}
                        altura={"3rem"}
                        largura={"3rem"}
                      />
                      <span className="seloCanalSOS liquid">
                        24h • Sigiloso
                      </span>
                    </div>

                    <div className="corpoCardCanalSOS">
                      <span className="numeroDestaqueSOS numeroDestaqueCVV">
                        188
                      </span>
                      <h3 className="nomeCanalSOS">CVV</h3>
                      <p className="descricaoCanalSOS">
                        Apoio emocional e prevenção ao suicídio com escuta
                        acolhedora.
                      </p>
                    </div>

                    <a
                      href="tel:188"
                      className="botaoLigarModalSOS containerVerde"
                    >
                      <img
                        src={iconeTelefone}
                        alt=""
                        className="iconeBotaoModalSOS"
                      />
                      <span>Ligar 188</span>
                      <img
                        src={iconeSeta}
                        alt=""
                        className="setaBotaoModalSOS"
                      />
                    </a>
                  </motion.div>

                  <motion.div
                    className="cardCanalSOS liquid"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.11,
                      ease: CURVA_SUAVE,
                    }}
                  >
                    <div className="topoCardCanalSOS">
                      <Icone
                        imagem={iconeProtecao}
                        altura={"3rem"}
                        largura={"3rem"}
                      />
                      <span className="seloCanalSOS seloCanalUrgencia liquid">
                        24h • Urgência
                      </span>
                    </div>

                    <div className="corpoCardCanalSOS">
                      <span className="numeroDestaqueSOS numeroDestaqueSAMU">
                        192
                      </span>
                      <h3 className="nomeCanalSOS">SAMU</h3>
                      <p className="descricaoCanalSOS">
                        Atendimento médico de emergência imediata em todo o
                        país.
                      </p>
                    </div>

                    <a
                      href="tel:192"
                      className="botaoLigarModalSOS botaoLigarSAMU"
                    >
                      <img
                        src={iconeTelefone}
                        alt=""
                        className="iconeBotaoModalSOS"
                      />
                      <span>Ligar 192</span>
                      <img
                        src={iconeSeta}
                        alt=""
                        className="setaBotaoModalSOS"
                      />
                    </a>
                  </motion.div>
                </div>

                <div className="faixaRodapeSOS liquid">
                  <span className="faixaRodapeSOSIcone">
                    <IconeCadeado />
                  </span>
                  <p className="faixaRodapeSOSTexto">
                    <strong>Ligação gratuita</strong> de qualquer celular ou
                    telefone fixo, disponível todos os dias.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

export default BotaoSOS;
