import { registrarExercicio } from "../../../js/integracao/exercicios.js";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import BotaoVoltar from "../../../components/Gerais/Cabecalho/BotaoVoltar/BotaoVoltar";
import CardNaoEsquenta from "../../../components/Exercicios/NaoEsquenta/CardNaoEsquenta.jsx";

import videoFundo from "../../../img/fundoAnimado.mp4";
import "./NaoEsquenta.css";

function NaoEsquenta() {
  const navigate = useNavigate();

  const particulasFolhas = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        id: i,
        left: `${(i * 7.5 + 3) % 96}%`,
        delay: -((i * 1.3) % 12),
        duracao: 13 + (i % 5) * 3,
        tamanho: 16 + (i % 4) * 6,
        desvioX: (i % 2 === 0 ? 1 : -1) * (45 + (i % 3) * 25),
        rotacaoInicial: (i * 40) % 360,
      })),
    [],
  );

  const particulasLuz = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        id: i,
        left: `${(i * 6.3 + 5) % 94}%`,
        top: `${(i * 11 + 10) % 85}%`,
        delay: -((i * 0.7) % 6),
        duracao: 5 + (i % 4) * 2,
        tamanho: 4 + (i % 3) * 3,
      })),
    [],
  );

  return (
    <div className="paginaNaoEsquenta">
      <video autoPlay loop muted playsInline className="videoFundoNaoEsquenta">
        <source src={videoFundo} type="video/mp4" />
      </video>

      <div className="camadaParticulasNaoEsquenta">
        {particulasFolhas.map((p) => (
          <motion.div
            key={`folha-esquenta-${p.id}`}
            className="particulaFolhaNaoEsquenta"
            style={{ left: p.left, width: p.tamanho, height: p.tamanho }}
            initial={false}
            animate={{
              y: ["-8vh", "110vh"],
              x: [0, p.desvioX, -p.desvioX * 0.5, p.desvioX * 0.8],
              rotate: [
                p.rotacaoInicial,
                p.rotacaoInicial + 120,
                p.rotacaoInicial + 240,
                p.rotacaoInicial + 360,
              ],
              opacity: [0, 0.95, 0.95, 0],
            }}
            transition={{
              duration: p.duracao,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear",
            }}
          >
            <svg viewBox="0 0 80 80" width="100%" height="100%">
              <defs>
                <linearGradient
                  id={`gradParticulaEsquenta-${p.id}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#ffb366" />
                  <stop offset="55%" stopColor="#d96b27" />
                  <stop offset="100%" stopColor="#8c230e" />
                </linearGradient>
              </defs>
              <path
                d="M72 8 C38 8, 10 26, 10 66 C50 66, 68 38, 72 8 Z"
                fill={`url(#gradParticulaEsquenta-${p.id})`}
                stroke="rgba(255, 255, 255, 0.85)"
                strokeWidth="2"
              />
              <path
                d="M68 12 C40 12, 18 25, 15 52 C32 40, 52 24, 68 12 Z"
                fill="rgba(255, 255, 255, 0.32)"
              />
              <path
                d="M6 70 Q40 40 72 8"
                stroke="rgba(255, 255, 255, 0.92)"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M28 50 Q26 36 38 28 M44 36 Q42 24 54 18"
                stroke="rgba(255, 255, 255, 0.65)"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        ))}

        {particulasLuz.map((luz) => (
          <motion.div
            key={`luz-esquenta-${luz.id}`}
            className="particulaLuzNaoEsquenta"
            style={{
              left: luz.left,
              top: luz.top,
              width: luz.tamanho,
              height: luz.tamanho,
            }}
            animate={{
              y: [0, -35, 0],
              x: [0, 12, 0],
              opacity: [0.35, 0.9, 0.35],
              scale: [0.8, 1.3, 0.8],
            }}
            transition={{
              duration: luz.duracao,
              repeat: Infinity,
              delay: luz.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="wrapperBotaoNaoEsquenta">
        <BotaoVoltar />
      </div>

      <div className="layoutCentralNaoEsquenta">
        <CardNaoEsquenta
          onFinalizar={async () => {
            try {
              await registrarExercicio("Não esquenta");
              navigate("/exercicios");
            } catch (e) {
              window.alert(e.message);
            }
          }}
        />
      </div>
    </div>
  );
}

export default NaoEsquenta;
