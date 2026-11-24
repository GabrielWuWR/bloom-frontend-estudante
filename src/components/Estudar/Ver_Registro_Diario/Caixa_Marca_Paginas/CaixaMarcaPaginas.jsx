import React, { useState, useRef, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import Icone from "../../../Gerais/Icone/Icone.jsx";
import iconeEstrela from "../../../../img/icones/EstrelaIcone.svg";
import {
  CORES_MARCA_PAGINAS,
  obterCorMarcaPagina,
} from "../../../../js/Rotas_ESTUDAR/Ver_Registros/rotas_VER_REGISTROS";
import "./CaixaMarcaPaginas.css";

const formatarDataCurta = (dataString) => {
  if (!dataString) return "";
  const [ano, mes, dia] = dataString.split("-");
  if (!ano || !mes || !dia) return dataString;
  return `${dia}/${mes}/${ano}`;
};

export const FitaMarcaPaginaSVG = ({
  corId = "verde",
  className = "",
  mostrarCorda = true,
  compacto = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const paleta = obterCorMarcaPagina(corId);

  return (
    <svg
      className={className}
      viewBox={compacto ? "0 0 64 96" : "0 0 64 148"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={`fitaGrad-${uid}`}
          x1="0"
          y1="0"
          x2="64"
          y2={compacto ? "96" : "148"}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={paleta.clara} />
          <stop offset="52%" stopColor={paleta.principal} />
          <stop offset="100%" stopColor={paleta.escura} />
        </linearGradient>
        <linearGradient
          id={`brilhoGrad-${uid}`}
          x1="8"
          y1="14"
          x2="34"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {mostrarCorda && !compacto && (
        <path
          d="M 32 28 C 24 14, 24 4, 32 4 C 40 4, 40 14, 32 28"
          stroke={paleta.escura}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.72"
        />
      )}

      <path
        d={
          compacto
            ? "M 8 10 Q 8 2 16 2 H 48 Q 56 2 56 10 V 92 L 32 76 L 8 92 Z"
            : "M 8 24 Q 8 14 18 14 H 46 Q 56 14 56 24 V 142 L 32 122 L 8 142 Z"
        }
        fill={`url(#fitaGrad-${uid})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.4"
      />

      <path
        d={
          compacto
            ? "M 10 10 Q 10 4 16 4 H 26 V 79 L 10 89 Z"
            : "M 10 24 Q 10 16 18 16 H 27 V 125 L 10 138 Z"
        }
        fill={`url(#brilhoGrad-${uid})`}
      />

      <path
        d={
          compacto ? "M 14 10 V 80 M 50 10 V 80" : "M 14 24 V 129 M 50 24 V 129"
        }
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="1.2"
        strokeDasharray="3.5 3.5"
        strokeLinecap="round"
      />

      <circle
        cx="32"
        cy={compacto ? "18" : "30"}
        r="5.2"
        fill="rgba(255,255,255,0.22)"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="1.8"
      />
      <circle
        cx="32"
        cy={compacto ? "18" : "30"}
        r="2.4"
        fill="rgba(20,38,26,0.35)"
      />
    </svg>
  );
};

function CaixaMarcaPaginas({
  marcaPaginas = [],
  registros = [],
  desabilitado = false,
  ocultarCorpo = false,
  obterAlvoDrop,
  aoAlterarAlvoDrop,
  aoSalvarMarcaPagina,
  aoExcluirMarcaPagina,
  aoIrParaRegistro,
  edicaoExterna = null,
  aoLimparEdicaoExterna,
}) {
  const [corSelecionadaCaixa, setCorSelecionadaCaixa] = useState("verde");
  const [filtroCor, setFiltroCor] = useState("todas");
  const [arrastando, setArrastando] = useState(null);
  const [modalConfig, setModalConfig] = useState(null);
  const [nomeInput, setNomeInput] = useState("");
  const [corInput, setCorInput] = useState("verde");

  const flutuanteRef = useRef(null);
  const sombraRef = useRef(null);
  const labelSnapRef = useRef(null);
  const inputNomeRef = useRef(null);

  const mouseRef = useRef({ x: 0, y: 0 });
  const posRef = useRef({ x: 0, y: 0 });
  const anguloRef = useRef(0);
  const velAnguloRef = useRef(0);
  const escalaRef = useRef(1);
  const alvoAtualRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!edicaoExterna) return;
    const reg = registros.find(
      (r) => String(r.id) === String(edicaoExterna.registroId),
    );
    setModalConfig({
      registroId: edicaoExterna.registroId,
      registro: reg || null,
      editando: true,
    });
    setNomeInput(edicaoExterna.nome || "");
    setCorInput(edicaoExterna.cor || "verde");
    setTimeout(() => {
      inputNomeRef.current?.focus();
      inputNomeRef.current?.select();
    }, 50);
    aoLimparEdicaoExterna?.();
  }, [edicaoExterna, registros, aoLimparEdicaoExterna]);

  const abrirModalConfiguracao = (
    registroId,
    registroObj,
    corInicial,
    posicaoX,
  ) => {
    const existente = marcaPaginas.find(
      (m) => String(m.registroId) === String(registroId),
    );
    setModalConfig({
      registroId,
      registro: registroObj || null,
      editando: Boolean(existente),
      posicaoX: typeof posicaoX === "number" ? posicaoX : existente?.posicaoX,
    });
    setNomeInput(existente?.nome || "");
    setCorInput(existente?.cor || corInicial || "verde");
    setTimeout(() => {
      inputNomeRef.current?.focus();
    }, 60);
  };

  const iniciarArraste = (e, corInicial = corSelecionadaCaixa) => {
    if (desabilitado) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    e.preventDefault();
    e.stopPropagation();

    setCorSelecionadaCaixa(corInicial);
    mouseRef.current = { x: e.clientX, y: e.clientY };
    posRef.current = { x: e.clientX, y: e.clientY };
    anguloRef.current = 0;
    velAnguloRef.current = 0;
    escalaRef.current = 0.78;
    alvoAtualRef.current = null;

    setArrastando({ cor: corInicial });
  };

  useEffect(() => {
    if (!arrastando) return;

    const cursorAnterior = document.body.style.cursor;
    const userSelectAnterior = document.body.style.userSelect;
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";

    let ultimoChaveAlvo = "";

    const aoMover = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      const alvo = obterAlvoDrop ? obterAlvoDrop(e.clientX, e.clientY) : null;
      alvoAtualRef.current = alvo;

      const novaChave = alvo ? `${alvo.registroId}-${alvo.lado}` : "";
      if (novaChave !== ultimoChaveAlvo) {
        ultimoChaveAlvo = novaChave;
        aoAlterarAlvoDrop?.(alvo ? { ...alvo, cor: arrastando.cor } : null);
      }
    };

    const finalizarArraste = (e) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const alvoFinal = obterAlvoDrop
        ? obterAlvoDrop(e.clientX, e.clientY)
        : alvoAtualRef.current;

      aoAlterarAlvoDrop?.(null);
      alvoAtualRef.current = null;
      setArrastando(null);

      if (alvoFinal && alvoFinal.registroId != null) {
        abrirModalConfiguracao(
          alvoFinal.registroId,
          alvoFinal.registro,
          arrastando.cor,
          alvoFinal.posicaoX,
        );
      }
    };

    const animarFisica = () => {
      const alvo = alvoAtualRef.current;
      const mouse = mouseRef.current;
      const pos = posRef.current;

      const destinoX = alvo ? mouse.x * 0.24 + alvo.snapX * 0.76 : mouse.x;
      const destinoY = alvo ? mouse.y * 0.24 + alvo.snapY * 0.76 : mouse.y;

      const prevX = pos.x;
      const prevY = pos.y;

      pos.x += (destinoX - pos.x) * (alvo ? 0.28 : 0.34);
      pos.y += (destinoY - pos.y) * (alvo ? 0.28 : 0.34);

      const vx = pos.x - prevX;
      const vy = pos.y - prevY;

      const limiteAngulo = alvo ? 9 : 40;
      const ganho = alvo ? 0.45 : 2.15;
      const anguloAlvo = Math.max(
        -limiteAngulo,
        Math.min(limiteAngulo, vx * ganho),
      );

      const aceleracao =
        (anguloAlvo - anguloRef.current) * (alvo ? 0.22 : 0.14);
      velAnguloRef.current = (velAnguloRef.current + aceleracao) * 0.81;
      anguloRef.current += velAnguloRef.current;

      const escalaAlvo = alvo ? 0.94 : 1.06;
      escalaRef.current += (escalaAlvo - escalaRef.current) * 0.22;

      const inclinacaoFlex = Math.max(-8, Math.min(8, -vx * 0.36));
      const esticamentoY = Math.max(
        0.95,
        Math.min(1.06, 1 + Math.abs(vy) * 0.004),
      );

      if (flutuanteRef.current) {
        flutuanteRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -18%) rotate(${anguloRef.current.toFixed(2)}deg) skewX(${inclinacaoFlex.toFixed(2)}deg) scale(${escalaRef.current.toFixed(3)}, ${(escalaRef.current * esticamentoY).toFixed(3)})`;
      }

      if (sombraRef.current) {
        const sombraX = Math.max(-18, Math.min(18, -anguloRef.current * 0.35));
        const sombraY = alvo ? 6 : 16;
        const blur = alvo ? 8 : 16;
        sombraRef.current.style.filter = `drop-shadow(${sombraX.toFixed(1)}px ${sombraY}px ${blur}px rgba(18, 36, 24, ${alvo ? 0.24 : 0.34}))`;
      }

      if (labelSnapRef.current) {
        labelSnapRef.current.style.opacity = alvo ? "1" : "0";
      }

      rafRef.current = requestAnimationFrame(animarFisica);
    };

    rafRef.current = requestAnimationFrame(animarFisica);
    window.addEventListener("pointermove", aoMover);
    window.addEventListener("pointerup", finalizarArraste);
    window.addEventListener("pointercancel", finalizarArraste);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("pointerup", finalizarArraste);
      window.removeEventListener("pointercancel", finalizarArraste);
      document.body.style.cursor = cursorAnterior;
      document.body.style.userSelect = userSelectAnterior;
    };
  }, [arrastando, obterAlvoDrop, aoAlterarAlvoDrop]);

  const confirmarSalvarModal = (e) => {
    e?.preventDefault();
    if (!modalConfig) return;
    aoSalvarMarcaPagina?.({
      registroId: modalConfig.registroId,
      nome: nomeInput.trim() || "Momento importante",
      cor: corInput,
      posicaoX: modalConfig.posicaoX,
    });
    setModalConfig(null);
  };

  const confirmarRemoverModal = () => {
    if (!modalConfig) return;
    aoExcluirMarcaPagina?.(modalConfig.registroId);
    setModalConfig(null);
  };

  const marcadosComRegistro = marcaPaginas
    .map((mp) => ({
      ...mp,
      registro: registros.find((r) => String(r.id) === String(mp.registroId)),
    }))
    .filter((item) => item.registro);

  const marcadosFiltrados =
    filtroCor === "todas"
      ? marcadosComRegistro
      : marcadosComRegistro.filter((item) => item.cor === filtroCor);

  const renderMarcaPaginaFlutuante = () =>
    createPortal(
      <AnimatePresence>
        {arrastando && (
          <div className="camadaArrasteMarcaPagina">
            <div ref={flutuanteRef} className="marcaPaginaFlutuante">
              <div ref={sombraRef} className="wrapperSvgFlutuante">
                <FitaMarcaPaginaSVG
                  corId={arrastando.cor}
                  className="svgMarcaPaginaFlutuante"
                />
              </div>
              <div
                ref={labelSnapRef}
                className="dicaAcoplarFlutuante containerVerde"
                style={{ opacity: 0 }}
              >
                Solte para acoplar
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>,
      document.body,
    );

  const renderModalPersonalizar = () =>
    createPortal(
      <AnimatePresence>
        {modalConfig && (
          <motion.div
            className="backdropModalMarcaPagina"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setModalConfig(null)}
          >
            <motion.form
              className="modalMarcaPagina liquid"
              initial={{ opacity: 0, scale: 0.92, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, y: 10, filter: "blur(6px)" }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={confirmarSalvarModal}
            >
              <div className="topoModalMarcaPagina">
                <div className="previewModalMarcaPagina liquid">
                  <FitaMarcaPaginaSVG
                    corId={corInput}
                    className="svgPreviewModal"
                  />
                </div>

                <div className="cabecalhoTextosModalMP">
                  <h2 className="tituloModalMP textoGradiente">
                    {modalConfig.editando
                      ? "Editar marca-página"
                      : "Acoplar marca-página"}
                  </h2>
                  {modalConfig.registro && (
                    <p className="subtituloDataModalMP">
                      Página de {formatarDataCurta(modalConfig.registro.data)}
                    </p>
                  )}
                  {modalConfig.registro?.conteudo && (
                    <p className="trechoModalMP">
                      “{modalConfig.registro.conteudo}”
                    </p>
                  )}
                </div>
              </div>

              <div className="campoModalMP">
                <label className="labelModalMP">Nome do marca-página</label>
                <input
                  ref={inputNomeRef}
                  type="text"
                  className="inputNomeModalMP liquid"
                  placeholder="Ex.: Dia inesquecível, Conquista..."
                  maxLength={32}
                  value={nomeInput}
                  onChange={(e) => setNomeInput(e.target.value)}
                />
              </div>

              <div className="campoModalMP">
                <label className="labelModalMP">Escolha a cor</label>
                <div className="gradeCoresModalMP">
                  {CORES_MARCA_PAGINAS.map((corObj) => {
                    const ativa = corInput === corObj.id;
                    return (
                      <button
                        key={corObj.id}
                        type="button"
                        className={`bolinhaCorModalMP ${ativa ? "ativa" : ""}`}
                        style={{
                          background: `linear-gradient(135deg, ${corObj.clara} 0%, ${corObj.principal} 100%)`,
                        }}
                        onClick={() => setCorInput(corObj.id)}
                        title={corObj.nome}
                        aria-label={`Cor ${corObj.nome}`}
                      >
                        {ativa && (
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="white"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="acoesModalMP">
                {modalConfig.editando && (
                  <button
                    type="button"
                    className="botaoRemoverModalMP liquid"
                    onClick={confirmarRemoverModal}
                  >
                    Remover
                  </button>
                )}
                <button
                  type="button"
                  className="botaoCancelarModalMP liquid"
                  onClick={() => setModalConfig(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="botaoSalvarModalMP containerVerde"
                >
                  Salvar
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    );

  if (ocultarCorpo) {
    return (
      <>
        {renderMarcaPaginaFlutuante()}
        {renderModalPersonalizar()}
      </>
    );
  }

  return (
    <div className="caixaMarcaPaginasContainer">
      <div
        className={`estojoMarcaPaginas liquid ${desabilitado ? "desabilitado" : ""}`}
      >
        <div className="cabecalhoEstojoMP">
          <div className="tituloGrupoEstojoMP">
            <Icone imagem={iconeEstrela} largura="2.7rem" altura="2.7rem" />
            <div className="textosEstojoMP">
              <h3>Caixa de marca-páginas</h3>
              <p>
                {desabilitado
                  ? "Crie um registro para marcar páginas"
                  : "Segure e arraste até uma página do diário"}
              </p>
            </div>
          </div>
          <span className="contadorEstojoMP liquid">
            {marcadosComRegistro.length}
          </span>
        </div>

        <div
          className={`bandejaFitasMP ${arrastando ? "arrastando" : ""}`}
          onPointerDown={(e) => iniciarArraste(e, corSelecionadaCaixa)}
        >
          <div className="fendaInternaBandeja" />

          <div className="lequeMarcaPaginas">
            {CORES_MARCA_PAGINAS.map((corObj, idx) => {
              const anguloBase = (idx - 2.5) * 6.5;
              const deslocY = Math.abs(idx - 2.5) * 4;
              const estaSendoArrastado =
                arrastando && arrastando.cor === corObj.id;

              return (
                <div
                  key={corObj.id}
                  className={`slotFitaCaixa ${estaSendoArrastado ? "retirada" : ""}`}
                  style={{
                    transform: `translateY(${deslocY}px) rotate(${anguloBase}deg)`,
                    zIndex: idx + 1,
                  }}
                  onPointerDown={(e) => iniciarArraste(e, corObj.id)}
                  title={`Arrastar marca-página ${corObj.nome}`}
                >
                  <FitaMarcaPaginaSVG
                    corId={corObj.id}
                    compacto={true}
                    className="svgFitaNaCaixa"
                  />
                </div>
              );
            })}
          </div>

          <div className="bordaFrontalCaixa liquid">
            <span className="etiquetaCaixaMP">
              {arrastando
                ? "Solte sobre a folha desejada..."
                : "Puxe qualquer fita para marcar"}
            </span>
          </div>
        </div>
      </div>

      <div className="caixaImportantesMP liquid">
        <div className="topoImportantesMP">
          <span className="tituloImportantesMP">Registros importantes</span>

          {marcadosComRegistro.length > 0 && (
            <div className="filtrosCorImportantes">
              <button
                type="button"
                className={`pilulaFiltroCorMP ${filtroCor === "todas" ? "ativa containerVerde" : "liquid"}`}
                onClick={() => setFiltroCor("todas")}
              >
                Todos
              </button>
              {CORES_MARCA_PAGINAS.filter((c) =>
                marcadosComRegistro.some((m) => m.cor === c.id),
              ).map((corObj) => (
                <button
                  key={corObj.id}
                  type="button"
                  className={`pontoFiltroCorMP ${filtroCor === corObj.id ? "ativa" : ""}`}
                  style={{
                    background: `linear-gradient(135deg, ${corObj.clara} 0%, ${corObj.principal} 100%)`,
                  }}
                  onClick={() =>
                    setFiltroCor((atual) =>
                      atual === corObj.id ? "todas" : corObj.id,
                    )
                  }
                  title={`Filtrar por ${corObj.nome}`}
                  aria-label={`Filtrar por ${corObj.nome}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="listaImportantesMP">
          <AnimatePresence mode="popLayout">
            {marcadosFiltrados.length > 0 ? (
              marcadosFiltrados.map((item) => {
                const corObj = obterCorMarcaPagina(item.cor);
                return (
                  <motion.div
                    key={item.id || item.registroId}
                    layout
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="cardRegistroImportante liquid"
                    onClick={() => aoIrParaRegistro?.(item.registroId)}
                  >
                    <div className="miniFitaCardImportante">
                      <FitaMarcaPaginaSVG
                        corId={item.cor}
                        compacto={true}
                        className="svgMiniFitaLista"
                      />
                    </div>

                    <div className="infoCardImportante">
                      <div className="linhaTopoCardImportante">
                        <span className="nomeCardImportante" title={item.nome}>
                          {item.nome}
                        </span>
                        <span
                          className="dataCardImportante"
                          style={{ color: corObj.escura }}
                        >
                          {formatarDataCurta(item.registro?.data)}
                        </span>
                      </div>
                      <p className="trechoCardImportante">
                        {item.registro?.conteudo || "Registro com mídia"}
                      </p>
                    </div>

                    <div className="acoesCardImportante">
                      <button
                        type="button"
                        className="btnAcaoImportante liquid"
                        title="Editar marca-página"
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirModalConfiguracao(
                            item.registroId,
                            item.registro,
                            item.cor,
                          );
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="btnAcaoImportante excluir liquid"
                        title="Remover marca-página"
                        onClick={(e) => {
                          e.stopPropagation();
                          aoExcluirMarcaPagina?.(item.registroId);
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <motion.div
                key="vazio-importantes"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="vazioImportantesMP"
              >
                <p>
                  {marcadosComRegistro.length === 0
                    ? "Nenhum registro marcado ainda. Arraste uma fita acima para o livro."
                    : "Nenhum registro marcado com essa cor."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {renderMarcaPaginaFlutuante()}
      {renderModalPersonalizar()}
    </div>
  );
}

export default CaixaMarcaPaginas;
