import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ICONE_PADRAO_ANOTACAO,
  ICONE_PADRAO_GRUPO,
} from "../../../js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";
import "./Card_Anotacao_Grupo.css";

const SetaBaixo = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const SetaDireita = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

function Card_Anotacao_Grupo({
  anotacao,
  itemSelecionado,
  mudarSelecao,
  grupoExpandido,
  setGrupoExpandido,
  aoSelecionarGrupo,
  aoFechar,
  aoNovaAnotacao,
}) {
  const expandido = String(grupoExpandido) === String(anotacao.id);
  const totalIdeias = anotacao.anotacoes?.length || 0;

  const alternarExpansao = () => {
    if (aoSelecionarGrupo) {
      aoSelecionarGrupo(anotacao.id);
    }

    if (expandido) {
      setGrupoExpandido(null);

      if (aoFechar) {
        setTimeout(() => {
          aoFechar();
        }, 100);
      }
    } else {
      setGrupoExpandido(anotacao.id);
    }
  };

  return (
    <div className="cardAnotacao_container liquid">
      <div className="cardAnotacao_cabecalho" onClick={alternarExpansao}>
        <div className="cardAnotacao_iconeImg liquid">
          <img
            src={anotacao.imagem || ICONE_PADRAO_GRUPO}
            alt={anotacao.nome || "Grupo"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = ICONE_PADRAO_GRUPO;
            }}
          />
        </div>

        <div className="cardAnotacao_infoTexto">
          <h2 className="cardAnotacao_strokeBold cardAnotacao_titulo">
            {anotacao.nome}
          </h2>
          <p className="cardAnotacao_descricaoGrupo">{anotacao.descricao}</p>
        </div>

        <div className="cardAnotacao_acoes">
          <span className="cardAnotacao_badge cardAnotacao_strokeBold liquid">
            {totalIdeias} {totalIdeias === 1 ? "ideia" : "ideias"}
          </span>
          <div className="cardAnotacao_setaCor">
            <motion.div
              initial={false}
              animate={{ rotate: expandido ? 180 : 0 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SetaBaixo />
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expandido && (
          <motion.div
            key="conteudo"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="cardAnotacao_wrapperAnimacao"
          >
            <div className="cardAnotacao_conteudo">
              {anotacao.anotacoes?.map((item) => {
                const isAtivo = String(itemSelecionado) === String(item.id);

                return (
                  <div
                    key={item.id}
                    className="cardAnotacao_item"
                    onClick={() => mudarSelecao(item.id, anotacao.id)}
                  >
                    <AnimatePresence>
                      {isAtivo && (
                        <motion.div
                          className="cardAnotacao_item_bg liquid"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        />
                      )}
                    </AnimatePresence>

                    <div className="cardAnotacao_item_conteudo">
                      <div className="cardAnotacao_iconeImgPequeno liquid">
                        <img
                          src={item.imagem || ICONE_PADRAO_ANOTACAO}
                          alt={item.nome || "Anotação"}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = ICONE_PADRAO_ANOTACAO;
                          }}
                        />
                      </div>

                      <div className="cardAnotacao_infoTexto">
                        <h3 className="cardAnotacao_strokeBold cardAnotacao_tituloItem">
                          {item.nome}
                        </h3>
                        <p className="cardAnotacao_descricao">
                          {item.descricao}
                        </p>
                      </div>

                      <div className="cardAnotacao_setaWrapper">
                        <AnimatePresence>
                          {isAtivo && (
                            <motion.div
                              className="cardAnotacao_setaCor"
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -5 }}
                              transition={{ duration: 0.25 }}
                            >
                              <SetaDireita />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  aoNovaAnotacao?.();
                }}
                className="cardAnotacao_botaoNovo containerVerde"
              >
                <span className="cardAnotacao_strokeBold cardAnotacao_maisIcone">
                  +
                </span>
                <span className="cardAnotacao_strokeBold cardAnotacao_textoBotao">
                  Nova idéia
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Card_Anotacao_Grupo;
