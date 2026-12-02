import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./AcessoRapido.css";
import BotaoAcessoRapido from "./BotaoAcessoRapido/BotaoAcessoRapido";
import iconePomodoro from "../../../img/icones/acessoRapido/pomodoroRapidoIcone.svg";
import iconeMusicas from "../../../img/icones/acessoRapido/musicaRapidoIcone.svg";
import iconeDiario from "../../../img/icones/acessoRapido/diarioRapidoIcone.svg";
import iconeIdeias from "../../../img/icones/acessoRapido/anotacaoRapidoIcone.svg";
import OpcaoAcessoRapido from "./OpcaoAcessoRapido/OpcaoAcessoRapido";

const CURVA_ORGANICA = [0.16, 1, 0.3, 1];

const ACESSO_RAPIDO_OPCOES = [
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

function AcessoRapido() {
  const [menuAberto, setMenuAberto] = useState(false);

  const abrirMenu = () => setMenuAberto(true);
  const fecharMenu = () => setMenuAberto(false);

  useEffect(() => {
    if (!menuAberto) return;

    function aoPressionarEsc(evento) {
      if (evento.key === "Escape") {
        setMenuAberto(false);
      }
    }

    window.addEventListener("keydown", aoPressionarEsc);
    return () => window.removeEventListener("keydown", aoPressionarEsc);
  }, [menuAberto]);

  return (
    <>
      <AnimatePresence>
        {menuAberto && (
          <motion.div
            className="overlayAcessoRapido"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: CURVA_ORGANICA }}
            onClick={fecharMenu}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuAberto && (
          <div className="camadaMenuCentral">
            <motion.div
              className="hubAcessoRapido"
              role="dialog"
              aria-modal="true"
              aria-label="Acesso rápido"
              initial={{ opacity: 0, scale: 0.84, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{
                opacity: 0,
                scale: 0.88,
                rotate: 6,
                transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
              }}
              transition={{ duration: 0.48, ease: CURVA_ORGANICA }}
            >
              {/* Onda suave que expande ao abrir */}
              <motion.span
                className="ondaAberturaHub"
                aria-hidden="true"
                initial={{ scale: 0.35, opacity: 0.65 }}
                animate={{ scale: 1.28, opacity: 0 }}
                transition={{ duration: 0.85, ease: CURVA_ORGANICA }}
              />

              {/* Anel translúcido que conecta os atalhos */}
              <span className="anelOrbitaHub" aria-hidden="true" />
              <span className="anelInternoHub" aria-hidden="true" />

              {ACESSO_RAPIDO_OPCOES.map((item, index) => (
                <OpcaoAcessoRapido
                  key={item.id}
                  nome={item.nome}
                  icone={item.icone}
                  cor={item.cor}
                  vaiPara={item.vaiPara}
                  index={index}
                  total={ACESSO_RAPIDO_OPCOES.length}
                  aoSelecionar={fecharMenu}
                />
              ))}

              <motion.button
                type="button"
                className="botaoFecharHub liquid"
                onClick={fecharMenu}
                aria-label="Fechar acesso rápido"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.36, ease: CURVA_ORGANICA }}
              >
                <span className="nucleoFecharHub containerVerde">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M7 7L17 17M17 7L7 17"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="containerAcessoRapido">
        <BotaoAcessoRapido aberto={menuAberto} aoClicar={abrirMenu} />
      </div>
    </>
  );
}

export default AcessoRapido;