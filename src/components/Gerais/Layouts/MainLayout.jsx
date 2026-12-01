import { useEffect } from "react";
import { registrarRotaVisitada } from "../../../js/Rotas_HOME/ultimaAtividade.js";
import { useLocation, useOutlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import NavBar from "../NavBar/NavBar.jsx";
import AcessoRapido from "../AcessoRapido/AcessoRapido.jsx";
import "./MainLayout.css";

const transicaoLayout = { duration: 0.6, ease: "easeInOut" };

function MainLayout() {
  const location = useLocation();
  const currentOutlet = useOutlet();

  useEffect(() => {
    registrarRotaVisitada(location.pathname);
  }, [location.pathname]);

  const rotaAtual = location.pathname.replace(/\/+$/, "");
  const ROTAS_TELA_CHEIA = [
    "/estudar/modoFoco",
    "/exercicios/desacelera",
    "/exercicios/durmaBem",
    "/exercicios/naoEsquenta",
    "/exercicios/radiante",
    "/exercicios/aquiEAgora",
    "/exercicios/fuiLaEFiz",
  ];
  const isModoFoco = ROTAS_TELA_CHEIA.includes(rotaAtual);

  const propsPainelLateral = {
    initial: { width: 0, opacity: 0 },
    animate: { width: "auto", opacity: 1 },
    exit: { width: 0, opacity: 0 },
    transition: transicaoLayout,
    style: { overflow: "hidden", display: "flex", flexShrink: 0 },
  };

  return (
    <main className={`containerGlobal ${isModoFoco ? "layoutModoFoco" : ""}`}>
      <AnimatePresence initial={false}>
        {!isModoFoco && (
          <motion.div key="acessoRapido" {...propsPainelLateral}>
            <AcessoRapido />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {!isModoFoco && (
          <motion.div key="navbar" {...propsPainelLateral}>
            <NavBar />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="conteudoPagina">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className={`paginaTransicao ${isModoFoco ? "paginaTransicaoFoco" : ""}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {currentOutlet}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

export default MainLayout;
