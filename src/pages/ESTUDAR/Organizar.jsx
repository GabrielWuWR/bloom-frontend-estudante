import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../components/Gerais/Icone/Icone";
import Input from "../../components/Gerais/Input/Input";
import OpcaoHumor from "../../components/Estudar/Registro_Diario/Opcao_Humor/OpcaoHumor";
import AnotacaoCard from "../../components/Estudar/ANOTACAO_CARD/AnotacaoCard.jsx";
import { useNavigate } from "react-router-dom";

import folhaIcone from "../../img/icones/folhas/varianteTRES.svg";
import lapisIcone from "../../img/icones/iconeLapis.svg";
import coracaoIcone from "../../img/icones/iconeCoracao.svg";
import penaIcone from "../../img/icones/penaIcone.svg";
import livroIcone from "../../img/icones/livroIcone.svg";
import papelIcone from "../../img/icones/papelIcone.svg";
import ideiaIcone from "../../img/icones/ideiaIcone.svg";
import pranchetaIcone from "../../img/icones/pranchetaIcone.svg";

import ContinueOndeParou from "../../components/Estudar/Continue_Onde_Parou/Continue_Onde_Parou.jsx";
import repetirIcone from "../../img/icones/repetirIcone.svg";

import "./Organizar.css";
import { NovaentradaDiario } from "../../js/Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js";
import {
  obterAnotacoesRecentes,
  sincronizarAnotacoes,
  obterOuCriarGrupoRascunhos,
  criarAnotacao,
} from "../../js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";
import { escutarDadosOffline } from "../../js/_cache/storage.js";

function Organizar() {
  const [textoDiario, setTextoDiario] = useState("");
  const [humorSelecionado, setHumorSelecionado] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [notificacao, setNotificacao] = useState(null);
  const timerNotificacaoRef = useRef(null);

  const listaDeHumores = [
    "muitoBem",
    "bem",
    "normal",
    "naoMuitoBem",
    "sobrecarregado",
  ];
  const navigate = useNavigate();
  const [listaAnotacoes, setListaAnotacoes] = useState(() =>
    obterAnotacoesRecentes(),
  );

  useEffect(() => {
    sincronizarAnotacoes()
      .then(() => setListaAnotacoes(obterAnotacoesRecentes()))
      .catch(console.error);
  }, []);
  const exibirNotificacao = (tipo, titulo, texto) => {
    if (timerNotificacaoRef.current) clearTimeout(timerNotificacaoRef.current);
    setNotificacao({ id: Date.now(), tipo, titulo, texto });
    timerNotificacaoRef.current = setTimeout(() => {
      setNotificacao(null);
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (timerNotificacaoRef.current)
        clearTimeout(timerNotificacaoRef.current);
    };
  }, []);

  useEffect(
    () =>
      escutarDadosOffline((recurso) => {
        if (recurso === "gruposAnotacoes" || recurso === "*") {
          setListaAnotacoes(obterAnotacoesRecentes());
        }
      }),
    [],
  );

  const irParaNota = (a) =>
    navigate(
      `/organizar/anotacoes?grupo=${encodeURIComponent(
        a.grupoId,
      )}&anotacao=${encodeURIComponent(a.id)}`,
    );

  const criarNovaAnotacao = async () => {
    const grupoRascunhos = obterOuCriarGrupoRascunhos();
    let nova;
    try {
      nova = await criarAnotacao(grupoRascunhos.id);
    } catch (e) {
      window.alert(e.message);
      return;
    }
    irParaNota({ ...nova, grupoId: grupoRascunhos.id });
  };

  const registrarRapido = async () => {
    const textoLimpo = textoDiario.trim();

    if (!textoLimpo && !humorSelecionado) {
      exibirNotificacao(
        "erro",
        "Preencha o registro",
        "Escreva sobre o seu dia e selecione como está se sentindo.",
      );
      return;
    }

    if (!textoLimpo) {
      exibirNotificacao(
        "erro",
        "Escreva um relato",
        "Conte um pouquinho sobre o seu dia antes de registrar.",
      );
      return;
    }

    if (!humorSelecionado) {
      exibirNotificacao(
        "erro",
        "Escolha um humor",
        "Selecione como você está se sentindo hoje.",
      );
      return;
    }

    setSalvando(true);
    try {
      await NovaentradaDiario({
        humor: humorSelecionado,
        conteudo: textoLimpo,
        impactos: [],
      });
      setTextoDiario("");
      setHumorSelecionado(null);
      exibirNotificacao(
        "sucesso",
        "Registro feito!",
        "Seu momento foi salvo no diário com sucesso.",
      );
    } catch (e) {
      exibirNotificacao(
        "erro",
        "Não foi possível salvar",
        e.message || "Tente novamente em instantes.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const irAnotacao = function () {
    navigate("/organizar/registroDiario");
  };

  const renderPopupFeedback = () =>
    createPortal(
      <div className="wrapperPopupOrganizar" aria-live="polite">
        <AnimatePresence mode="wait">
          {notificacao && (
            <motion.div
              key={notificacao.id}
              initial={{ opacity: 0, y: -22, scale: 0.94, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, scale: 0.94, filter: "blur(6px)" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="popupFeedbackOrganizar liquid"
              role="status"
            >
              <div
                className={`iconePopupOrganizar ${
                  notificacao.tipo === "sucesso" ? "containerVerde" : "erro"
                }`}
              >
                {notificacao.tipo === "sucesso" ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                )}
              </div>

              <div className="textosPopupOrganizar">
                <strong>{notificacao.titulo}</strong>
                <span>{notificacao.texto}</span>
              </div>

              <button
                type="button"
                className="botaoFecharPopupOrganizar"
                onClick={() => setNotificacao(null)}
                aria-label="Fechar aviso"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>,
      document.body,
    );

  return (
    <div className="paginaOrganizar">
      <div className="containerSecao">
        <Cabecalho
          voltar={false}
          titulo="Organizar"
          subtitulo="Algumas funções para te ajudar"
        />
      </div>
      <div className="containerConteudoOrganizar">
        <div className="containerAvaliacaoRapida liquid">
          <header className="cabecalhoCardOrganizar">
            <Icone imagem={folhaIcone} largura={"3.5rem"} altura={"3.5rem"} />
            <div>
              <h1 className="textoGradiente">Como você está hoje?</h1>
              <p className="textoCinza">Conte um pouquinho sobre seu dia.</p>
            </div>
          </header>

          <div className="containerCaixaAvaliacao">
            <Input
              tipo={"caixa"}
              altura={"13rem"}
              largura={"100%"}
              maximo={1000}
              placeholder={"Como está sendo o seu dia? O que aconteceu hoje?"}
              valor={textoDiario}
              imagem={lapisIcone}
              aoAlterar={(e) => setTextoDiario(e.target.value)}
            />
          </div>

          <header className="cabecalhoCardOrganizar cabecalhoMenorMargin">
            <Icone imagem={coracaoIcone} largura={"3.3rem"} altura={"3.3rem"} />
            <div>
              <h1 className="textoGradiente textoMenor">
                Como está se sentindo?
              </h1>
            </div>
          </header>

          <div className="linhaHumoresAvaliacao">
            {listaDeHumores.map((tipoHumor) => (
              <OpcaoHumor
                key={tipoHumor}
                tipo={tipoHumor}
                ativo={humorSelecionado === tipoHumor}
                onClick={() => setHumorSelecionado(tipoHumor)}
              />
            ))}
          </div>

          <div className="botoesAvaliacaoRapida">
            <button
              type="button"
              className="botaoAcaoAvaliacao containerVerde"
              onClick={registrarRapido}
              disabled={salvando}
            >
              <div className="conteudoBotaoAvaliacao">
                <img src={penaIcone} alt="" />
                <h3 className="textoBotaoConteudoAvaliacao">
                  {salvando ? "Salvando..." : "Registrar"}
                </h3>
              </div>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="botaoAcaoAvaliacao liquid registroCompleto"
              onClick={irAnotacao}
            >
              <div className="conteudoBotaoAvaliacao">
                <img src={livroIcone} alt="" />
                Registro completo
              </div>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="containerAnotacoesVisualizar">
          <div className="containerAnotacoesRecentes liquid">
            <header className="cabecalhoAnotacoesRecentes">
              <div className="infoAnotacoesRecentes">
                <Icone
                  imagem={papelIcone}
                  largura={"3.5rem"}
                  altura={"3.5rem"}
                />
                <div>
                  <h1 className="textoGradiente tituloMenor">
                    Anotações recentes
                  </h1>
                  <p className="textoCinza">Seus últimos registros</p>
                </div>
              </div>

              <button
                type="button"
                className="botaoNovaAnotacao containerVerde"
                onClick={criarNovaAnotacao}
              >
                Nova anotação +
              </button>
            </header>

            <div className="listaAnotacoes">
              {listaAnotacoes.length > 0 ? (
                listaAnotacoes
                  .slice(0, 5)
                  .map((item) => (
                    <AnotacaoCard
                      key={item.id}
                      anotacao={item}
                      aoAbrir={() => irParaNota(item)}
                    />
                  ))
              ) : (
                <div className="caixaSemAnotacoes liquid">
                  <Icone
                    imagem={ideiaIcone}
                    largura={"3.8rem"}
                    altura={"3.8rem"}
                  />
                  <div className="textosSemAnotacoes">
                    <h2 className="tituloSemAnotacoes">
                      Nenhuma anotação ainda
                    </h2>
                    <p className="descricaoSemAnotacoes">
                      Crie sua primeira anotação para guardar ideias e organizar
                      seus registros.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="continueOndeParouAnotacoes liquid">
            <header className="cabecalhoAnotacoesRecentes">
              <div className="infoAnotacoesRecentes">
                <Icone
                  imagem={repetirIcone}
                  largura={"3.5rem"}
                  altura={"3.5rem"}
                />
                <div>
                  <h1 className="textoGradiente tituloMenor">
                    Continue de onde parou
                  </h1>
                  <p className="textoCinza">Retome suas anotações</p>
                </div>
              </div>
            </header>

            {listaAnotacoes[0] ? (
              <ContinueOndeParou
                ondeParou={{
                  ...listaAnotacoes[0],
                  conteudo: listaAnotacoes[0].conteudoTexto,
                  tempoEdicao: listaAnotacoes[0].editado || "recentemente",
                }}
                aoContinuar={() => irParaNota(listaAnotacoes[0])}
              />
            ) : (
              <div className="caixaSemContinue liquid">
                <Icone
                  imagem={pranchetaIcone}
                  largura={"3.5rem"}
                  altura={"3.5rem"}
                />
                <div className="textosSemContinue">
                  <h2 className="tituloSemAnotacoes">
                    Nada para retomar ainda
                  </h2>
                  <p className="descricaoSemAnotacoes">
                    Sua anotação mais recente aparecerá aqui para você continuar
                    a edição.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {renderPopupFeedback()}
    </div>
  );
}

export default Organizar;
