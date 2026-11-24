import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import OpcaoHumor from "../../../components/Estudar/Registro_Diario/Opcao_Humor/OpcaoHumor.jsx";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";
import iconeFolha from "../../../img/icones/folhas/varianteTRES.svg";
import iconeFlor from "../../../img/icones/florIcone.svg";
import iconeChapeu from "../../../img/icones/chapeuIcone.svg";
import iconeLua from "../../../img/icones/luaIcone.svg";
import iconeCerebro from "../../../img/icones/cerebroIcone.svg";
import iconeOrganizacao from "../../../img/icones/organizacaoIcone.svg";
import iconePessoas from "../../../img/icones/pessoasIcone.svg";
import iconeEnviar from "../../../img/icones/iconeEnviar.svg";
import iconeVoltar from "../../../img/icones/voltarIcone.svg";
import iconePapel from "../../../img/icones/papelIcone.svg";

import "./Registro_Diario.css";
import {
  NovaentradaDiario,
  atualizarRegistroDiario,
  excluirRegistroDiario,
  obterRegistrosDiario,
} from "../../../js/Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";
import Input from "../../../components/Gerais/Input/Input.jsx";
import CardHistoricoDiario from "../../../components/Estudar/Registro_Diario/CardHistoricoDiario/CardHistoricoDiario.jsx";

const opcoesDeImpacto = [
  { id: "sobrecarga", titulo: "Sobrecarga acadêmica", icone: iconeChapeu },
  { id: "sono", titulo: "Qualidade de sono", icone: iconeLua },
  { id: "ansiedade", titulo: "Ansiedade", icone: iconeCerebro },
  { id: "organizacao", titulo: "Organização", icone: iconeOrganizacao },
  {
    id: "pertencimento",
    titulo: "Falta de pertencimento",
    icone: iconePessoas,
  },
];

const obterRotuloData = (dataString) => {
  if (!dataString) return "Hoje";
  const dataRegistro = new Date(dataString + "T00:00:00");
  if (isNaN(dataRegistro.getTime())) return "Hoje";

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  dataRegistro.setHours(0, 0, 0, 0);

  const diffTempo = hoje.getTime() - dataRegistro.getTime();
  const diffDias = Math.round(diffTempo / (1000 * 3600 * 24));

  if (diffDias === 0) return "Hoje";
  if (diffDias === 1) return "Ontem";
  if (diffDias === 2) return "Anteontem";

  const dia = dataRegistro.getDate();
  const nomeMes = dataRegistro.toLocaleDateString("pt-BR", { month: "long" });

  return `${dia} de ${nomeMes}`;
};

function RegistroDiario() {
  const navigate = useNavigate();
  const [humorSelecionado, setHumorSelecionado] = useState(null);
  const [textoDiario, setTextoDiario] = useState("");
  const [imagemDiario, setImagemDiario] = useState(null);
  const [audioDiario, setAudioDiario] = useState(null);
  const [impactosSelecionados, setImpactosSelecionados] = useState([]);

  const [params, setParams] = useSearchParams();
  const [registros, setRegistros] = useState([]);
  const [registroEmEdicao, setRegistroEmEdicao] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [notificacao, setNotificacao] = useState(null);
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);

  const formularioRef = useRef(null);
  const historicoScrollRef = useRef(null);
  const timerNotificacaoRef = useRef(null);

  const listaDeHumores = [
    "muitoBem",
    "bem",
    "normal",
    "naoMuitoBem",
    "sobrecarregado",
  ];

  const alternarImpacto = (id) => {
    setImpactosSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const exibirNotificacao = (tipo, titulo, texto) => {
    if (timerNotificacaoRef.current) clearTimeout(timerNotificacaoRef.current);
    setNotificacao({ id: Date.now(), tipo, titulo, texto });
    timerNotificacaoRef.current = setTimeout(() => {
      setNotificacao(null);
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (timerNotificacaoRef.current) clearTimeout(timerNotificacaoRef.current);
    };
  }, []);

  const carregarHistorico = async () =>
    setRegistros(await obterRegistrosDiario());

  useEffect(() => {
    carregarHistorico();
    return escutarDadosOffline((recurso) => {
      if (recurso === "registrosDiario" || recurso === "*") carregarHistorico();
    });
  }, []);

  const preencherFormulario = (registro) => {
    setRegistroEmEdicao(registro.id);
    setHumorSelecionado(registro.humor || null);
    setTextoDiario(registro.conteudo || registro.relato || "");
    setImagemDiario(registro.foto || null);
    setAudioDiario(registro.audio || null);
    setImpactosSelecionados(
      Array.isArray(registro.impactos) ? registro.impactos : [],
    );
    setParams({ registro: String(registro.id) }, { replace: true });
    formularioRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  useEffect(() => {
    const id = params.get("registro");
    if (id) {
      obterRegistrosDiario().then((lista) => {
        const selecionado = lista.find((r) => String(r.id) === id);
        if (selecionado && String(registroEmEdicao) !== id) {
          preencherFormulario(selecionado);
        }
      });
    }
  }, [params]);

  const limparFormulario = () => {
    setRegistroEmEdicao(null);
    setHumorSelecionado(null);
    setTextoDiario("");
    setImagemDiario(null);
    setAudioDiario(null);
    setImpactosSelecionados([]);
    setParams({}, { replace: true });
  };

  const arquivoParaDataUrl = (arquivo) =>
    new Promise((resolve, reject) => {
      if (arquivo == null || typeof arquivo === "string") {
        resolve(arquivo || null);
        return;
      }
      if (!(arquivo instanceof Blob)) {
        reject(new Error("Formato de mídia inválido."));
        return;
      }
      if (arquivo.size > 2 * 1024 * 1024) {
        reject(
          new Error("A mídia deve ter até 2 MB para salvar neste navegador."),
        );
        return;
      }
      const leitor = new FileReader();
      leitor.onload = () => resolve(leitor.result);
      leitor.onerror = () => reject(new Error("Não foi possível ler a mídia."));
      leitor.readAsDataURL(arquivo);
    });

  const salvarRegistro = async () => {
    if (!humorSelecionado) {
      exibirNotificacao(
        "erro",
        "Escolha um humor",
        "Selecione como você está se sentindo hoje.",
      );
      return;
    }
    if (!textoDiario.trim() && !imagemDiario && !audioDiario) {
      exibirNotificacao(
        "erro",
        "Registro vazio",
        "Escreva algo ou anexe uma foto ou áudio.",
      );
      return;
    }

    const editando = registroEmEdicao != null;
    setSalvando(true);
    try {
      const entrada = {
        humor: humorSelecionado,
        conteudo: textoDiario.trim(),
        impactos: impactosSelecionados,
        foto: await arquivoParaDataUrl(imagemDiario),
        audio: await arquivoParaDataUrl(audioDiario),
      };

      if (editando) {
        const atualizada = await atualizarRegistroDiario(
          registroEmEdicao,
          entrada,
        );
        if (!atualizada)
          throw new Error("Registro não encontrado para edição.");
      } else {
        await NovaentradaDiario(entrada);
      }

      await carregarHistorico();
      limparFormulario();

      if (!editando) {
        historicoScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }

      exibirNotificacao(
        "sucesso",
        editando ? "Alterações salvas!" : "Registro salvo!",
        editando
          ? "Seu registro foi atualizado no histórico."
          : "Seu momento já foi adicionado ao histórico.",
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

  const confirmarExclusao = async () => {
    if (registroEmEdicao == null) return;
    setSalvando(true);
    try {
      await excluirRegistroDiario(registroEmEdicao);
      await carregarHistorico();
      limparFormulario();
      setModalExcluirAberto(false);
      exibirNotificacao(
        "info",
        "Registro excluído",
        "O registro foi removido do seu histórico.",
      );
    } catch (e) {
      setModalExcluirAberto(false);
      exibirNotificacao(
        "erro",
        "Erro ao excluir",
        e.message || "Não foi possível excluir o registro.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const historicoFiltrado = [...registros].sort((a, b) =>
    `${b.data || ""}T${b.hora || "00:00"}`.localeCompare(
      `${a.data || ""}T${a.hora || "00:00"}`,
    ),
  );

  const historicoAgrupado = historicoFiltrado.reduce((grupos, item) => {
    const rotulo = obterRotuloData(item.data);
    const ultimoGrupo = grupos[grupos.length - 1];
    if (ultimoGrupo && ultimoGrupo.rotulo === rotulo) {
      ultimoGrupo.itens.push(item);
    } else {
      grupos.push({ rotulo, itens: [item] });
    }
    return grupos;
  }, []);

  const renderPopupFeedback = () =>
    createPortal(
      <div className="wrapperPopupDiario" aria-live="polite">
        <AnimatePresence mode="wait">
          {notificacao && (
            <motion.div
              key={notificacao.id}
              initial={{ opacity: 0, y: -22, scale: 0.94, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, scale: 0.94, filter: "blur(6px)" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="popupFeedbackDiario liquid"
              role="status"
            >
              <div
                className={`iconePopupDiario ${
                  notificacao.tipo === "sucesso"
                    ? "containerVerde"
                    : notificacao.tipo === "erro"
                      ? "erro"
                      : "liquid"
                }`}
              >
                {notificacao.tipo === "sucesso" && (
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
                )}
                {notificacao.tipo === "erro" && (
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
                {notificacao.tipo === "info" && (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  </svg>
                )}
              </div>

              <div className="textosPopupDiario">
                <strong>{notificacao.titulo}</strong>
                <span>{notificacao.texto}</span>
              </div>

              <button
                type="button"
                className="botaoFecharPopupDiario"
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

  const renderModalConfirmarExclusao = () =>
    createPortal(
      <AnimatePresence>
        {modalExcluirAberto && (
          <motion.div
            className="backdropModalDiario"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !salvando && setModalExcluirAberto(false)}
          >
            <motion.div
              className="modalExcluirDiario liquid"
              initial={{ opacity: 0, scale: 0.92, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, y: 10, filter: "blur(6px)" }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="iconeModalExcluirDiario">
                <svg
                  width="24"
                  height="24"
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

              <h2 className="tituloModalExcluirDiario">Excluir registro?</h2>
              <p className="descricaoModalExcluirDiario">
                Essa ação remove o registro do seu diário permanentemente e não
                pode ser desfeita.
              </p>

              <div className="acoesModalExcluirDiario">
                <button
                  type="button"
                  className="botaoSecundarioDiario liquid"
                  onClick={() => setModalExcluirAberto(false)}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="botaoConfirmarExcluirDiario"
                  onClick={confirmarExclusao}
                  disabled={salvando}
                >
                  {salvando ? "Excluindo..." : "Excluir"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    );

  return (
    <div className="paginaDiario">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoDiario">
        <div className="containerFazerRegistro liquid" ref={formularioRef}>
          <header className="cabecalhoFazerRegistro">
            <div className="grupoCabecalhoFazerRegistro">
              <Icone imagem={iconeFolha} largura={"4rem"} altura={"4rem"} />
              <div className="textosHeaderConteudoDiario">
                <h1 className="textoGradiente">
                  {registroEmEdicao != null
                    ? "Editar registro"
                    : "Como você está hoje?"}
                </h1>
                <p>
                  {registroEmEdicao != null
                    ? "Ajuste ou exclua o registro selecionado."
                    : "Conte um pouquinho do seu dia."}
                </p>
              </div>
            </div>

            <AnimatePresence>
              {registroEmEdicao != null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 10 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="badgeModoEdicao liquid"
                >
                  <span className="pontoBadgeEdicao containerVerde"></span>
                  <span>Editando</span>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <div className="parteUmDiario">
            <div className="esquerdaUmDiario">
              <div className="linhaHumores">
                {listaDeHumores.map((tipoHumor) => (
                  <OpcaoHumor
                    key={tipoHumor}
                    tipo={tipoHumor}
                    ativo={humorSelecionado === tipoHumor}
                    onClick={() => setHumorSelecionado(tipoHumor)}
                  />
                ))}
              </div>

              <div className="containerInputDia">
                <Input
                  tipo={"caixa"}
                  altura={"100%"}
                  largura={"100%"}
                  maximo={1000}
                  placeholder={
                    "Como está sendo o seu dia? o que aconteceu hoje?"
                  }
                  valor={textoDiario}
                  aoAlterar={(e) => setTextoDiario(e.target.value)}
                  classeName={"inputDi"}
                />
              </div>
            </div>

            <div className="direitaUmDiario">
              <Input
                tipo={"imagem"}
                altura={"70%"}
                largura={"100%"}
                valor={imagemDiario}
                aoAlterar={(e) => setImagemDiario(e.target.value)}
              />

              <div className="containerAudio liquid">
                <Input
                  tipo={"audio"}
                  valor={audioDiario}
                  tempoAudio={180}
                  aoAlterar={(e) => setAudioDiario(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="parteDoisDiario">
            <header className="cabecalhoFazerRegistro headerImpacto">
              <Icone imagem={iconeFlor} largura={"3rem"} altura={"3rem"} />
              <div className="textosHeaderConteudoDiario">
                <h1 className="textoGradiente textoImpacto">
                  O que mais te impactou hoje?
                </h1>
              </div>
            </header>

            <div className="containerOpcoesImpacto">
              {opcoesDeImpacto.map((opcao) => (
                <Input
                  key={opcao.id}
                  tipo="selecao"
                  titulo={opcao.titulo}
                  imagem={opcao.icone}
                  valor={impactosSelecionados.includes(opcao.id)}
                  aoAlterar={() => alternarImpacto(opcao.id)}
                />
              ))}

              <div className="containerBotaoEnviar">
                <AnimatePresence mode="popLayout">
                  {registroEmEdicao != null && (
                    <motion.div
                      key="acoes-edicao"
                      className="grupoAcoesEdicaoDiario"
                      initial={{ opacity: 0, x: 14, scale: 0.94 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 14, scale: 0.94 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <button
                        type="button"
                        className="botaoExcluirRegistroDiario liquid"
                        onClick={() => setModalExcluirAberto(true)}
                        disabled={salvando}
                        title="Excluir este registro"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                        <span>Excluir</span>
                      </button>

                      <button
                        type="button"
                        className="botaoSecundarioDiario liquid"
                        onClick={limparFormulario}
                        disabled={salvando}
                      >
                        Cancelar
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  layout
                  type="button"
                  className="botaoEnviarRegistro containerVerde"
                  onClick={salvarRegistro}
                  disabled={salvando}
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                >
                  <img src={iconeEnviar} alt="" />
                  <span>
                    {salvando
                      ? "Salvando..."
                      : registroEmEdicao != null
                        ? "Salvar alterações"
                        : "Enviar registro"}
                  </span>
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        <div className="containerHistoricoRegistro liquid">
          <header className="cabecalhoHistoricoRegistro">
            <Icone imagem={iconeVoltar} largura={"3.5rem"} altura={"3.5rem"} />
            <div className="textosHeaderConteudoDiario">
              <h1 className="textoGradiente">Seu histórico</h1>
              <p>Seus registros</p>
            </div>
          </header>

          <div className="containerHistoricoDiario" ref={historicoScrollRef}>
            <AnimatePresence mode="wait" initial={false}>
              {historicoAgrupado.length > 0 ? (
                <motion.div
                  key="timeline-registros"
                  className="conteudoTimeline"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <AnimatePresence initial={false}>
                    {historicoAgrupado.map((grupo, indiceGrupo) => (
                      <motion.div
                        key={grupo.rotulo}
                        layout
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{
                          duration: 0.3,
                          ease: [0.16, 1, 0.3, 1],
                          layout: {
                            type: "spring",
                            stiffness: 320,
                            damping: 28,
                          },
                        }}
                      >
                        <div
                          className="cabecalhoTimeline"
                          style={{
                            marginTop: indiceGrupo === 0 ? "0" : "1.2rem",
                          }}
                        >
                          <div className="marcadorData liquid containerVerde">
                            <div className="bolinhaInterna"></div>
                          </div>
                          <h3 className="textoDataTimeline">{grupo.rotulo}</h3>
                        </div>

                        <AnimatePresence initial={false}>
                          {grupo.itens.map((item, idxItem) => (
                            <motion.div
                              key={item.id || `${grupo.rotulo}-${idxItem}`}
                              layout
                              initial={{
                                opacity: 0,
                                y: -16,
                                scale: 0.94,
                                filter: "blur(5px)",
                              }}
                              animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                filter: "blur(0px)",
                              }}
                              exit={{
                                opacity: 0,
                                x: 24,
                                scale: 0.93,
                                filter: "blur(5px)",
                              }}
                              transition={{
                                duration: 0.34,
                                ease: [0.16, 1, 0.3, 1],
                                layout: {
                                  type: "spring",
                                  stiffness: 320,
                                  damping: 28,
                                },
                              }}
                              className="itemTimeline"
                            >
                              <div className="pontoTimeline liquid containerVerde"></div>
                              <CardHistoricoDiario
                                itemHistorico={item}
                                aoAbrir={() => preencherFormulario(item)}
                                selecionado={
                                  String(registroEmEdicao) === String(item.id)
                                }
                              />
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <div className="pontoFinalTimeline liquid containerVerde"></div>
                </motion.div>
              ) : (
                <motion.div
                  key="sem-registros"
                  className="caixaSemHistoricoDiario liquid"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                >
                  <Icone
                    imagem={iconePapel}
                    largura={"3.8rem"}
                    altura={"3.8rem"}
                  />
                  <div className="textosSemHistoricoDiario">
                    <h2 className="tituloSemHistoricoDiario">
                      Nenhum registro ainda
                    </h2>
                    <p className="descricaoSemHistoricoDiario">
                      Seu histórico aparecerá aqui assim que você fizer o
                      primeiro registro do seu dia.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="containerBotaoFixoTimeline">
            <button
              type="button"
              className="botaoVerTodosRegistros containerVerde"
              onClick={() => navigate("/organizar/verRegistrosDiario")}
            >
              Ver todos os registros
              <svg
                width="22"
                height="22"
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
      </div>

      {renderPopupFeedback()}
      {renderModalConfirmarExclusao()}
    </div>
  );
}

export default RegistroDiario;