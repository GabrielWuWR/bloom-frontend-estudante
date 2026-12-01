import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./Autenticacao.css";
import TransicaoBloom from "../../components/Login/TransicaoBloom/TransicaoBloom.jsx";
import videoFundo from "../../img/backgroundLogin.mp4";
import CardLogin from "./CardLogin.jsx";
import CardCadastro from "./CardCadastro.jsx";
import CardEsqueciSenha from "./CardEsqueciSenha.jsx";
import CardInserirCodigo from "./CardInserirCodigo.jsx";

import CardTrocarSenha from "./CardTrocarSenha.jsx";
import { limparRecuperacao } from "../../js/Rotas_RECUPERAR_SENHA/rotas_RECUPERAR_SENHA.js";

const animacaoCard = {
  escondido: {
    opacity: 0,
    filter: "blur(8px)",
  },
  visivel: {
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.4,
      ease: "easeInOut",
    },
  },
  saindo: {
    opacity: 0,
    filter: "blur(8px)",
    transition: {
      duration: 0.3,
      ease: "easeInOut",
    },
  },

  saindoBloom: {
    opacity: 0,
    filter: "blur(12px)",
    transition: {
      duration: 0.7,
      ease: "easeInOut",
    },
  },
};

function Autenticar() {
  const [etapaAtual, setEtapaAtual] = useState("login");
  const [podeTrocar, setPodeTrocar] = useState(true);
  const [emailRecuperacao, setEmailRecuperacao] = useState("");
  const [transicao, setTransicao] = useState({
    ativo: false,
    usuario: null,
    funcaoFinalizar: null,
  });

  const iniciarTransicao = useCallback((usuario, funcaoFinalizar) => {
    setTransicao((prev) => {
      if (prev.ativo) return prev;
      return { ativo: true, usuario, funcaoFinalizar };
    });
  }, []);

  const aoFinalizarAnimacao = useCallback(() => {
    if (transicao.funcaoFinalizar) {
      transicao.funcaoFinalizar(transicao.usuario);
    }
  }, [transicao]);

  const alternarEtapa = (novaEtapa) => {
    if (!podeTrocar) return;
    setPodeTrocar(false);
    setEtapaAtual(novaEtapa);

    setTimeout(() => {
      setPodeTrocar(true);
    }, 700);
  };

  return (
    <div className="paginaAutenticar">
      <video autoPlay loop muted playsInline className="videoFundo">
        <source src={videoFundo} type="video/mp4" />
      </video>

      <TransicaoBloom
        ativo={transicao.ativo}
        apelido={transicao.usuario?.apelido}
        aoFinalizar={aoFinalizarAnimacao}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={etapaAtual}
          className={`liquid ${etapaAtual === "cadastro" ? "containerCadastro" : "containerLogin"}`}
          variants={animacaoCard}
          initial="escondido"
          animate={transicao.ativo ? "saindoBloom" : "visivel"}
          exit="saindo"
        >
          {etapaAtual === "login" && (
            <CardLogin
              irParaCadastro={() => alternarEtapa("cadastro")}
              irParaEsqueciSenha={() => alternarEtapa("esqueciSenha")}
              aoIniciarTransicao={iniciarTransicao}
            />
          )}

          {etapaAtual === "cadastro" && (
            <CardCadastro
              irParaLogin={() => alternarEtapa("login")}
              aoIniciarTransicao={iniciarTransicao}
            />
          )}

          {etapaAtual === "esqueciSenha" && (
            <CardEsqueciSenha
              irParaLogin={() => alternarEtapa("login")}
              aoEnviarSucesso={(emailDigitado) => {
                setEmailRecuperacao(emailDigitado);
                alternarEtapa("inserirCodigo");
              }}
            />
          )}

          {etapaAtual === "inserirCodigo" && (
            <CardInserirCodigo
              email={emailRecuperacao}
              voltarParaEsqueciSenha={() => {
                limparRecuperacao();
                alternarEtapa("esqueciSenha");
              }}
              aoValidar={() => alternarEtapa("trocarSenha")}
            />
          )}
          {etapaAtual === "trocarSenha" && (
            <CardTrocarSenha
              email={emailRecuperacao}
              voltarParaInserirCodigo={() => {
                limparRecuperacao();
                alternarEtapa("esqueciSenha");
              }}
              aoTrocarSucesso={() => alternarEtapa("login")}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default Autenticar;
