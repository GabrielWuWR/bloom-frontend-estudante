import { useId } from "react";
import { motion } from "framer-motion";
import "./OpcaoHumor.css";

import iconeMuitoBem from "../../../../img/icones/iconesHumores/muitoBem.svg";
import iconeBem from "../../../../img/icones/iconesHumores/bem.svg";
import iconeNormal from "../../../../img/icones/iconesHumores/normal.svg";
import iconeNaoMuitoBem from "../../../../img/icones/iconesHumores/naoMuitoBem.svg";
import iconeSobrecarregado from "../../../../img/icones/iconesHumores/sobrecarregado.svg";

const humoresConfig = {
  muitoBem: {
    nome: "Muito bem",
    icone: iconeMuitoBem,
    cores: ["#376F55", "#88E5B1", "#52AE7D"], 
    sombraRGB: "136, 229, 177",
  },
  bem: {
    nome: "Bem",
    icone: iconeBem,
    cores: ["#4A8C66", "#9EFFA3", "#63C781"], 
    sombraRGB: "158, 255, 163", 
  },
  normal: {
    nome: "Normal",
    icone: iconeNormal,
    cores: ["#B38F2D", "#FFE066", "#E6B833"], 
    sombraRGB: "255, 224, 102",
  },
  naoMuitoBem: {
    nome: "Não muito bem",
    icone: iconeNaoMuitoBem,
    cores: ["#B3592D", "#FF9966", "#E67333"], 
    sombraRGB: "255, 153, 102",
  },
  sobrecarregado: {
    nome: "Sobrecarregado",
    icone: iconeSobrecarregado,
    cores: ["#A63841", "#FF808B", "#D94A55"], 
    sombraRGB: "255, 128, 139",
  },
};

function OpcaoHumor({ tipo, ativo, onClick }) {
    const idUnico = useId().replace(/:/g, "");
    const config = humoresConfig[tipo];

    if (!config) return null;

    const idGradiente = `gradiente-${tipo}-${idUnico}`;

    return (
        <div 
            className="containerItemHumor" 
            onClick={onClick} 
            style={{ position: "relative" }}
        >
            {ativo && (
                <motion.div
                    style={{
                        position: "absolute",
                        top: 0,
                        width: "6.5rem",
                        height: "6.5rem",
                        borderRadius: "30px",
                        border: `2px solid ${config.cores[1]}`,
                        pointerEvents: "none",
                        zIndex: 0
                    }}
                    initial={{ scale: 0.9, opacity: 0.8 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                />
            )}

            <motion.div 
                className="containerHumor liquid-suave" 
                style={{ position: "relative", zIndex: 1 }}
                whileTap={{ scale: 0.94, y: 0 }}
                animate={{ 
                    scale: ativo ? 1.04 : 1,
                    y: ativo ? -4 : 0,
                    boxShadow: ativo 
                        ? `0px 8px 15px -5px rgba(${config.sombraRGB}, 0.4)`
                        : `0px 0px 0px 0px rgba(${config.sombraRGB}, 0)`
                }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
            >

                <motion.svg
                    viewBox="0 0 100 100"
                    style={{
                        position: "absolute",
                        top: 0, left: 0, width: "100%", height: "100%",
                        pointerEvents: "none", overflow: "visible"
                    }}
                    initial={false}
                    animate={{ opacity: ativo ? 1 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <defs>
                        <linearGradient id={idGradiente} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={config.cores[0]} />
                            <stop offset="50%" stopColor={config.cores[1]} />
                            <stop offset="100%" stopColor={config.cores[2]} />
                        </linearGradient>
                    </defs>
                    
                    <motion.path
                        d="M 50 1.5 L 71.5 1.5 A 28.5 28.5 0 0 1 98.5 30 L 98.5 70 A 28.5 28.5 0 0 1 71.5 98.5 L 28.5 98.5 A 28.5 28.5 0 0 1 1.5 70 L 1.5 30 A 28.5 28.5 0 0 1 28.5 1.5 L 50 1.5"
                        fill="none"
                        stroke={`url(#${idGradiente})`}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, filter: `drop-shadow(0px 0px 0px rgba(${config.sombraRGB}, 0))` }}
                        animate={{
                            pathLength: ativo ? 1 : 0,
                            filter: ativo 
                                ? [
                                    `drop-shadow(0px 0px 0px rgba(${config.sombraRGB}, 0))`,
                                    `drop-shadow(0px 0px 10px rgba(${config.sombraRGB}, 0.9))`,
                                    `drop-shadow(0px 0px 4px rgba(${config.sombraRGB}, 0.5))`
                                  ]
                                : `drop-shadow(0px 0px 0px rgba(${config.sombraRGB}, 0))`
                        }}
                        transition={{
                            pathLength: { duration: 0.6, ease: "easeOut" },
                            filter: { duration: 0.9, times: [0, 0.6, 1], ease: "easeInOut" }
                        }}
                    />
                </motion.svg>

                <img 
                    src={config.icone} 
                    alt={config.nome} 
                    style={{ 
                        transition: "all 0.3s cubic-bezier(0.25, 1, 0.5, 1)",
                        backfaceVisibility: "hidden", 
                        transform: "translateZ(0)"
                    }}
                />
            </motion.div>

            <motion.h1 
                className="nomeHumor"
                animate={{ 
                    y: ativo ? -2 : 0,
                    opacity: ativo ? 1 : 0.7 
                }}
                transition={{ duration: 0.3 }}
            >
                {config.nome}
            </motion.h1>

        </div>
    );
}

export default OpcaoHumor;