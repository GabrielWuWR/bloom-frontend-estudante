import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../components/Gerais/Icone/Icone";
import Input from "../../../components/Gerais/Input/Input";
import iconePrancheta from "../../../img/icones/pranchetaIcone.svg";
import iconePesquisa from "../../../img/icones/Pesquisar.svg";
import iconeIdeia from "../../../img/icones/ideiaIcone.svg";
import "./Anotacoes.css";
import Card_Anotacao_Grupo from "../../../components/Estudar/Card_Anotacao_Grupo/Card_Anotacao_Grupo";
import Card_Info_Grupo from "../../../components/Estudar/Card_Info_Grupo/Card_Info_Grupo";
import Card_Info_Anotacao from "../../../components/Estudar/Card_Info_Anotacao/Card_Info_Anotacao";

import { useSearchParams } from "react-router-dom";
import {
  obterGruposAnotacoes,
  sincronizarAnotacoes,
  criarGrupoAnotacoes,
  atualizarGrupoAnotacoes,
  excluirGrupoAnotacoes,
  criarAnotacao,
  atualizarAnotacao,
  excluirAnotacao,
} from "../../../js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";

function Anotacoes() {
  const [params, setParams] = useSearchParams();
  const [grupos, setGrupos] = useState(() => obterGruposAnotacoes());
  useEffect(() => {
    sincronizarAnotacoes()
      .then(setGrupos)
      .catch((e) => window.alert(e.message));
  }, []);
  const atualizarLista = () => setGrupos(obterGruposAnotacoes());

  useEffect(
    () =>
      escutarDadosOffline((recurso) => {
        if (recurso === "gruposAnotacoes" || recurso === "*") atualizarLista();
      }),
    [],
  );

  const grupoDaUrl = params.get("grupo");
  const anotacaoDaUrl = params.get("anotacao");
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [grupoExpandido, setGrupoExpandido] = useState(
    grupoDaUrl || obterGruposAnotacoes()[0]?.id || null,
  );
  const [grupoAtivoId, setGrupoAtivoId] = useState(
    grupoDaUrl || obterGruposAnotacoes()[0]?.id || null,
  );
  const [itemSelecionado, setItemSelecionado] = useState(anotacaoDaUrl || null);
  const [modoDireita, setModoDireita] = useState(
    anotacaoDaUrl ? "anotacao" : "grupo",
  );
  const [grupoParaExcluir, setGrupoParaExcluir] = useState(null);

  const timeoutRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const selecionarGrupoParaEdicao = (idGrupo) => {
    setGrupoAtivoId(idGrupo);
    setModoDireita("grupo");
    setItemSelecionado(null);
    setParams(idGrupo ? { grupo: String(idGrupo) } : {}, { replace: true });
  };

  const mudarSelecao = (novoId, idGrupoDono) => {
    if (idGrupoDono && String(grupoExpandido) !== String(idGrupoDono)) {
      setGrupoExpandido(idGrupoDono);
    }
    if (idGrupoDono) {
      setGrupoAtivoId(idGrupoDono);
    }

    setModoDireita("anotacao");
    setParams(
      {
        grupo: String(idGrupoDono || grupoAtivoId),
        anotacao: String(novoId),
      },
      { replace: true },
    );

    if (String(itemSelecionado) === String(novoId)) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setItemSelecionado(null);

    timeoutRef.current = setTimeout(() => {
      setItemSelecionado(novoId);
    }, 220);
  };

  const atualizarDadosGrupo = (id, dados) => {
    atualizarGrupoAnotacoes(id, dados);
    atualizarLista();
  };

  const atualizarDadosAnotacao = async (id, dados) => {
    const dono = obterGruposAnotacoes().find((g) =>
      g.anotacoes?.some((a) => String(a.id) === String(id)),
    );
    const resultado = await atualizarAnotacao(
      dono?.id ?? grupoAtivoId,
      id,
      dados,
    );
    atualizarLista();
    return resultado;
  };

  const adicionarGrupo = () => {
    const grupo = criarGrupoAnotacoes();
    atualizarLista();
    setGrupoExpandido(grupo.id);
    selecionarGrupoParaEdicao(grupo.id);
  };

  const adicionarAnotacao = async (idGrupo = grupoAtivoId) => {
    const alvo = idGrupo || criarGrupoAnotacoes().id;
    let nova;
    try {
      nova = await criarAnotacao(alvo);
    } catch (e) {
      window.alert(e.message);
      return;
    }
    atualizarLista();
    setGrupoExpandido(alvo);
    mudarSelecao(nova.id, alvo);
  };

  const removerAnotacao = async (id) => {
    try {
      await excluirAnotacao(grupoAtivoId, id);
    } catch (e) {
      window.alert(e.message);
      return;
    }
    atualizarLista();
    selecionarGrupoParaEdicao(grupoAtivoId);
  };

  const solicitarExclusaoGrupo = (id) => {
    setGrupoParaExcluir(id);
  };

  const confirmarExclusaoGrupo = async () => {
    if (grupoParaExcluir == null) return;
    try {
      await excluirGrupoAnotacoes(grupoParaExcluir);
    } catch (e) {
      window.alert(e.message);
      return;
    }
    atualizarLista();
    const proximo = obterGruposAnotacoes()[0]?.id || null;
    setGrupoAtivoId(proximo);
    setGrupoExpandido(proximo);
    setModoDireita("grupo");
    setItemSelecionado(null);
    setParams(proximo ? { grupo: String(proximo) } : {}, { replace: true });
    setGrupoParaExcluir(null);
  };

  useEffect(() => {
    if (grupoDaUrl) {
      setGrupoAtivoId(grupoDaUrl);
      setGrupoExpandido(grupoDaUrl);
    }
    if (anotacaoDaUrl) {
      setItemSelecionado(anotacaoDaUrl);
      setModoDireita("anotacao");
    } else if (grupoDaUrl) {
      setItemSelecionado(null);
      setModoDireita("grupo");
    }
  }, [grupoDaUrl, anotacaoDaUrl]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const rolarParaCima = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const gruposFiltrados = grupos.filter((g) => {
    if (!termoPesquisa.trim()) return true;
    const termo = termoPesquisa.toLowerCase();
    const matchGrupo =
      (g.nome || "").toLowerCase().includes(termo) ||
      (g.descricao || "").toLowerCase().includes(termo);
    const matchAnotacao = g.anotacoes?.some(
      (a) =>
        (a.nome || "").toLowerCase().includes(termo) ||
        (a.descricao || "").toLowerCase().includes(termo),
    );
    return matchGrupo || matchAnotacao;
  });

  const grupoAtivoObj =
    grupos.find((g) => String(g.id) === String(grupoAtivoId)) || grupos[0];
  const anotacaoAtivaObj =
    grupoAtivoObj?.anotacoes?.find(
      (a) => String(a.id) === String(itemSelecionado),
    ) || grupoAtivoObj?.anotacoes?.[0];

  const renderConfirmacaoExcluirGrupo = () =>
    createPortal(
      <AnimatePresence>
        {grupoParaExcluir != null && (
          <motion.div
            className="backdropModalAnotacoes"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setGrupoParaExcluir(null)}
          >
            <motion.div
              className="modalExcluirAnotacoes liquid"
              initial={{ opacity: 0, scale: 0.94, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, y: 8, filter: "blur(6px)" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="iconeModalExcluirAnotacoes">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
              </div>
              <h2 className="tituloModalExcluirAnotacoes">Excluir grupo?</h2>
              <p className="descricaoModalExcluirAnotacoes">
                Este grupo e todas as anotações dentro dele serão removidos
                permanentemente.
              </p>
              <div className="acoesModalExcluirAnotacoes">
                <button
                  type="button"
                  className="botaoCancelarModalAnotacoes liquid"
                  onClick={() => setGrupoParaExcluir(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="botaoConfirmarModalAnotacoes"
                  onClick={confirmarExclusaoGrupo}
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    );

  return (
    <div className="paginaAnotacoes">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoAnotacoes">
        <div className="esquerdaAnotacoes liquid">
          <header className="cabecalhoSuaAnotacao">
            <Icone
              imagem={iconePrancheta}
              largura={"3.5rem"}
              altura={"3.5rem"}
            />
            <div className="textosHeaderCabecalhoSuaAnotacao">
              <h1 className="textoGradiente">Suas anotações</h1>
              <p>Seus registros</p>
            </div>
          </header>

          <Input
            tipo={"texto"}
            placeholder={"O que você está procurando?"}
            imagem={iconePesquisa}
            valor={termoPesquisa}
            aoAlterar={(e) => setTermoPesquisa(e.target.value)}
            classeName={"inputPesquisaSuaAnotacao"}
          />

          <div className="containerAnotacoesGrupos" ref={scrollContainerRef}>
            {gruposFiltrados.length > 0 ? (
              gruposFiltrados.map((grupo) => (
                <Card_Anotacao_Grupo
                  key={grupo.id}
                  anotacao={grupo}
                  itemSelecionado={itemSelecionado}
                  mudarSelecao={mudarSelecao}
                  grupoExpandido={grupoExpandido}
                  setGrupoExpandido={setGrupoExpandido}
                  aoSelecionarGrupo={selecionarGrupoParaEdicao}
                  aoFechar={rolarParaCima}
                  aoNovaAnotacao={() => adicionarAnotacao(grupo.id)}
                />
              ))
            ) : (
              <div className="caixaVaziaGruposAnotacoes liquid">
                <Icone
                  imagem={iconeIdeia}
                  largura={"3.5rem"}
                  altura={"3.5rem"}
                />
                <div className="textosVazioAnotacoes">
                  <h2 className="tituloVazioAnotacoes">
                    {termoPesquisa.trim()
                      ? "Nenhum resultado"
                      : "Nenhum grupo ainda"}
                  </h2>
                  <p className="descricaoVazioAnotacoes">
                    {termoPesquisa.trim()
                      ? "Tente buscar por outro nome ou descrição."
                      : "Crie um grupo abaixo para organizar suas ideias."}
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="botaoNovaAnotacaoFixa containerVerde"
            onClick={adicionarGrupo}
          >
            <span className="simboloMaisBotao">+</span> Novo grupo
          </button>
        </div>

        <div className="direitaAnotacoes liquid">
          <AnimatePresence mode="wait">
            {!grupoAtivoObj ? (
              <motion.div
                key="sem-grupo"
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="caixaVaziaDireitaAnotacoes liquid"
              >
                <Icone
                  imagem={iconePrancheta}
                  largura={"4.2rem"}
                  altura={"4.2rem"}
                />
                <div className="textosVazioAnotacoes">
                  <h2 className="tituloVazioAnotacoes">
                    Comece criando um grupo
                  </h2>
                  <p className="descricaoVazioAnotacoes">
                    Organize suas anotações por temas, matérias ou projetos.
                  </p>
                </div>
              </motion.div>
            ) : modoDireita === "grupo" ? (
              <motion.div
                key={`grupo-${grupoAtivoObj?.id}`}
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                style={{ height: "100%", width: "100%" }}
              >
                <Card_Info_Grupo
                  grupo={grupoAtivoObj}
                  aoSalvarGrupo={atualizarDadosGrupo}
                  aoSelecionarAnotacao={mudarSelecao}
                  aoExcluirGrupo={solicitarExclusaoGrupo}
                />
              </motion.div>
            ) : (
              <motion.div
                key={`anotacao-${anotacaoAtivaObj?.id}`}
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                style={{ height: "100%", width: "100%" }}
              >
                <Card_Info_Anotacao
                  anotacao={anotacaoAtivaObj}
                  grupoDono={grupoAtivoObj}
                  aoSalvarAnotacao={atualizarDadosAnotacao}
                  aoExcluirAnotacao={removerAnotacao}
                  aoVoltarParaGrupo={() =>
                    selecionarGrupoParaEdicao(grupoAtivoObj?.id)
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {renderConfirmacaoExcluirGrupo()}
    </div>
  );
}

export default Anotacoes;
