import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Cabecalho from "../../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../../components/Gerais/Icone/Icone.jsx";
import Input from "../../../../components/Gerais/Input/Input.jsx";
import OpcaoHumor from "../../../../components/Estudar/Registro_Diario/Opcao_Humor/OpcaoHumor.jsx";
import CardHistoricoAulas from "../../../../components/Instituicao/CardHistoricoAvaliacoesAula/HistoricoAvaliacaoAulas.jsx";

import iconeFolha from "../../../../img/icones/folhas/varianteTRES.svg";
import iconeFlor from "../../../../img/icones/florIcone.svg";
import iconeProtecao from "../../../../img/icones/Protecao.svg";
import iconeRelogio from "../../../../img/icones/relogioIcone.svg";
import iconeLocal from "../../../../img/icones/LocalIcone.svg";
import iconeReiniciar from "../../../../img/icones/repetirIcone.svg";
import iconeEnviar from "../../../../img/icones/iconeEnviar.svg";
import iconeChapeu from "../../../../img/icones/chapeuIcone.svg";
import iconePessoas from "../../../../img/icones/pessoasIcone.svg";
import iconeLua from "../../../../img/icones/luaIcone.svg";
import iconeOrganizacao from "../../../../img/icones/organizacaoIcone.svg";
import iconeCerebro from "../../../../img/icones/cerebroIcone.svg";
import iconePapel from "../../../../img/icones/papelIcone.svg";

import iconeMuitoBem from "../../../../img/icones/iconesHumores/muitoBem.svg";
import iconeBem from "../../../../img/icones/iconesHumores/bem.svg";
import iconeNormal from "../../../../img/icones/iconesHumores/normal.svg";
import iconeNaoMuitoBem from "../../../../img/icones/iconesHumores/naoMuitoBem.svg";
import iconeSobrecarregado from "../../../../img/icones/iconesHumores/sobrecarregado.svg";

import {
  obterInstituicaoId,
  obterAvaliacoesAulasInstituicao,
  criarAvaliacaoAulaInstituicao,
  atualizarAvaliacaoAulaInstituicao,
  excluirAvaliacaoAulaInstituicao,
} from "../../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";
import { escutarDadosOffline } from "../../../../js/_cache/storage.js";

import "./AVALIAR_AULA.css";

const LISTA_HUMORES = [
  "muitoBem",
  "bem",
  "normal",
  "naoMuitoBem",
  "sobrecarregado",
];

const OPCOES_INFLUENCIA = [
  { id: "conteudo", titulo: "Conteúdo", icone: iconeChapeu },
  { id: "colegas", titulo: "Colegas", icone: iconePessoas },
  { id: "professor", titulo: "Professor", icone: iconePessoas },
  { id: "cansaco", titulo: "Cansaço", icone: iconeLua },
  { id: "atividades", titulo: "Atividades", icone: iconeOrganizacao },
  { id: "provas", titulo: "Provas", icone: iconeCerebro },
  { id: "apresentacao", titulo: "Apresentação", icone: iconeChapeu },
  { id: "outro", titulo: "Outro", icone: iconeFlor },
];

const OPCOES_IMPACTO = [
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

const SKELETON_HISTORICO = [1, 2, 3];
const CURVA_SUAVE = [0.22, 1, 0.36, 1];

const AULA_PADRAO = {
  nome: "Sistemas operacionais",
  sigla: "SOP",
  curso: "Desenvolvimento de sistemas",
  inicio: "13:00",
  fim: "13:45",
  sala: "B09",
};

const PARADAS_COR_ESTRESSE = [
  { pos: 0, rgb: [58, 157, 108] },
  { pos: 3.5, rgb: [110, 184, 92] },
  { pos: 5.5, rgb: [226, 180, 59] },
  { pos: 7.8, rgb: [227, 125, 58] },
  { pos: 10, rgb: [214, 69, 80] },
];

function IconeCadeado() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function IconeGrafico() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="12" y1="20" x2="12" y2="9" />
      <line x1="18" y1="20" x2="18" y2="4" />
    </svg>
  );
}

function interpolarCorEstresse(valor) {
  const v = Math.min(10, Math.max(0, valor));

  for (let i = 0; i < PARADAS_COR_ESTRESSE.length - 1; i++) {
    const atual = PARADAS_COR_ESTRESSE[i];
    const proxima = PARADAS_COR_ESTRESSE[i + 1];

    if (v >= atual.pos && v <= proxima.pos) {
      const fator = (v - atual.pos) / (proxima.pos - atual.pos);
      const r = Math.round(
        atual.rgb[0] + (proxima.rgb[0] - atual.rgb[0]) * fator,
      );
      const g = Math.round(
        atual.rgb[1] + (proxima.rgb[1] - atual.rgb[1]) * fator,
      );
      const b = Math.round(
        atual.rgb[2] + (proxima.rgb[2] - atual.rgb[2]) * fator,
      );

      return {
        solida: `rgb(${r}, ${g}, ${b})`,
        clara: `rgba(${r}, ${g}, ${b}, 0.58)`,
        suave: `rgba(${r}, ${g}, ${b}, 0.22)`,
      };
    }
  }

  return {
    solida: "rgb(58, 157, 108)",
    clara: "rgba(58, 157, 108, 0.58)",
    suave: "rgba(58, 157, 108, 0.22)",
  };
}

function obterEstadoEstresse(valor) {
  if (valor < 2) {
    return { id: "nada", rotulo: "Nada estressante", icone: iconeMuitoBem };
  }
  if (valor < 4.5) {
    return { id: "pouco", rotulo: "Pouco estressante", icone: iconeBem };
  }
  if (valor < 6.8) {
    return { id: "moderado", rotulo: "Moderado", icone: iconeNormal };
  }
  if (valor < 8.8) {
    return {
      id: "estressante",
      rotulo: "Estressante",
      icone: iconeNaoMuitoBem,
    };
  }
  return {
    id: "muito",
    rotulo: "Muito estressante",
    icone: iconeSobrecarregado,
  };
}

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

function obterIniciais(nome = "") {
  const palavras = nome.trim().split(" ").filter(Boolean);
  if (palavras.length === 0) return "";
  if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase();
  return (palavras[0][0] + palavras[1][0]).toUpperCase();
}

const arquivoParaDataUrl = (arquivo) =>
  new Promise((resolve, reject) => {
    if (arquivo == null || arquivo === "sim") {
      resolve(null);
      return;
    }
    if (typeof arquivo === "string") {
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

function Avaliar_Aula() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();

  const aulaRecebida = location.state?.aula;
  const instituicaoState = location.state?.instituicao;

  const idCandidato =
    instituicaoState?.id ??
    location.state?.instituicaoId ??
    aulaRecebida?.instituicaoId ??
    params.get("instituicao") ??
    sessionStorage.getItem("instituicaoAtualId") ??
    1;

  const instituicaoId = Number.isFinite(Number(idCandidato))
    ? Number(idCandidato)
    : 1;

  const aulaAtual = {
    id: aulaRecebida?.id ?? null,
    nome: aulaRecebida?.nome || AULA_PADRAO.nome,
    sigla: aulaRecebida?.sigla || AULA_PADRAO.sigla,
    curso: aulaRecebida?.curso || location.state?.materia || AULA_PADRAO.curso,
    inicio:
      aulaRecebida?.inicio || aulaRecebida?.horarioInicio || AULA_PADRAO.inicio,
    fim: aulaRecebida?.fim || aulaRecebida?.horarioFim || AULA_PADRAO.fim,
    sala: aulaRecebida?.sala || AULA_PADRAO.sala,
  };

  const [instituicao, setInstituicao] = useState(
    instituicaoState?.foto ? instituicaoState : null,
  );
  const [historico, setHistorico] = useState([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);

  const [humorSelecionado, setHumorSelecionado] = useState(null);
  const [textoAvaliacao, setTextoAvaliacao] = useState("");
  const [imagemAvaliacao, setImagemAvaliacao] = useState(null);
  const [audioAvaliacao, setAudioAvaliacao] = useState(null);
  const [nivelEstresse, setNivelEstresse] = useState(3);
  const [influenciasSelecionadas, setInfluenciasSelecionadas] = useState([]);
  const [impactosSelecionados, setImpactosSelecionados] = useState([]);

  const [registroEmEdicao, setRegistroEmEdicao] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [notificacao, setNotificacao] = useState(null);
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);

  const formularioRef = useRef(null);
  const historicoScrollRef = useRef(null);
  const timerNotificacaoRef = useRef(null);

  const alternarInfluencia = (id) => {
    setInfluenciasSelecionadas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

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

  const recarregarHistorico = async (idAlvo = instituicaoId) => {
    const lista = await obterAvaliacoesAulasInstituicao(idAlvo);
    const filtrada = (Array.isArray(lista) ? lista : []).filter(
      (item) =>
        item.instituicaoId == null ||
        Number(item.instituicaoId) === Number(idAlvo),
    );
    setHistorico(filtrada);
  };

  useEffect(() => {
    let ativo = true;

    sessionStorage.setItem("instituicaoAtualId", String(instituicaoId));
    setHistorico([]);
    setRegistroEmEdicao(null);
    setCarregandoHistorico(true);

    async function carregarDados() {
      try {
        const precisaBuscarInst =
          !instituicaoState ||
          Number(instituicaoState.id) !== instituicaoId ||
          !instituicaoState.foto ||
          !instituicaoState.nome;

        const [dadosInst, listaAvaliacoes] = await Promise.all([
          precisaBuscarInst
            ? obterInstituicaoId(instituicaoId)
            : Promise.resolve(instituicaoState),
          obterAvaliacoesAulasInstituicao(instituicaoId),
        ]);

        if (ativo) {
          setInstituicao(dadosInst || null);
          const filtrada = (
            Array.isArray(listaAvaliacoes) ? listaAvaliacoes : []
          ).filter(
            (item) =>
              item.instituicaoId == null ||
              Number(item.instituicaoId) === instituicaoId,
          );
          setHistorico(filtrada);
        }
      } catch {
        if (ativo) {
          setHistorico([]);
        }
      } finally {
        if (ativo) {
          setCarregandoHistorico(false);
        }
      }
    }

    carregarDados();

    const pararEscuta = escutarDadosOffline((recurso) => {
      if (recurso === "avaliacoesInstituicoes" || recurso === "*") {
        recarregarHistorico(instituicaoId);
      }
    });

    return () => {
      ativo = false;
      pararEscuta?.();
    };
  }, [instituicaoId, instituicaoState]);

  const preencherFormulario = (registro) => {
    setRegistroEmEdicao(registro.id);
    setHumorSelecionado(registro.humor || null);
    setTextoAvaliacao(registro.conteudo || registro.relato || "");
    setImagemAvaliacao(
      registro.foto && registro.foto !== "sim" ? registro.foto : null,
    );
    setAudioAvaliacao(
      registro.audio && registro.audio !== "sim" ? registro.audio : null,
    );
    setNivelEstresse(
      typeof registro.estresse === "number" ? registro.estresse : 3,
    );
    setInfluenciasSelecionadas(
      Array.isArray(registro.influencias) ? registro.influencias : [],
    );
    setImpactosSelecionados(
      Array.isArray(registro.impactos) ? registro.impactos : [],
    );
    setParams(
      (anterior) => {
        const novo = new URLSearchParams(anterior);
        novo.set("instituicao", String(instituicaoId));
        novo.set("registro", String(registro.id));
        return novo;
      },
      { replace: true },
    );
    formularioRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const idParam = params.get("registro");
    if (!idParam || historico.length === 0) return;
    const selecionado = historico.find(
      (r) => String(r.id) === idParam || String(r.registroDiarioId) === idParam,
    );
    if (selecionado && String(registroEmEdicao) !== String(selecionado.id)) {
      preencherFormulario(selecionado);
    }
  }, [params, historico]);

  const limparFormulario = () => {
    setRegistroEmEdicao(null);
    setHumorSelecionado(null);
    setTextoAvaliacao("");
    setImagemAvaliacao(null);
    setAudioAvaliacao(null);
    setNivelEstresse(3);
    setInfluenciasSelecionadas([]);
    setImpactosSelecionados([]);
    setParams(
      (anterior) => {
        const novo = new URLSearchParams(anterior);
        novo.delete("registro");
        return novo;
      },
      { replace: true },
    );
  };

  const handleEnviarAvaliacao = async (e) => {
    e?.preventDefault?.();

    if (!humorSelecionado) {
      exibirNotificacao(
        "erro",
        "Escolha um humor",
        "Selecione como você se sentiu nessa aula.",
      );
      return;
    }

    const editando = registroEmEdicao != null;
    setSalvando(true);

    try {
      const dadosEntrada = {
        aulaId: aulaAtual.id,
        titulo: aulaAtual.nome,
        sigla: aulaAtual.sigla,
        curso: aulaAtual.curso,
        humor: humorSelecionado,
        conteudo: textoAvaliacao.trim(),
        foto: await arquivoParaDataUrl(imagemAvaliacao),
        audio: await arquivoParaDataUrl(audioAvaliacao),
        estresse: Math.round(nivelEstresse),
        influencias: influenciasSelecionadas,
        impactos: impactosSelecionados,
        instituicaoNome: instituicao?.nome || "",
        instituicaoLogo: instituicao?.foto || instituicao?.imagem || "",
      };

      if (editando) {
        const atualizada = await atualizarAvaliacaoAulaInstituicao(
          instituicaoId,
          registroEmEdicao,
          dadosEntrada,
        );
        if (!atualizada) {
          throw new Error("Registro não encontrado para edição.");
        }
      } else {
        await criarAvaliacaoAulaInstituicao(instituicaoId, dadosEntrada);
      }

      await recarregarHistorico();
      limparFormulario();

      if (!editando) {
        historicoScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }

      exibirNotificacao(
        "sucesso",
        editando ? "Alterações salvas!" : "Registro salvo!",
        editando
          ? "Sua avaliação foi atualizada no histórico e no diário."
          : "Sua avaliação foi adicionada ao histórico e ao seu diário.",
      );
    } catch (erro) {
      exibirNotificacao(
        "erro",
        "Não foi possível salvar",
        erro.message || "Tente novamente em instantes.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = async () => {
    if (registroEmEdicao == null) return;
    setSalvando(true);
    try {
      await excluirAvaliacaoAulaInstituicao(instituicaoId, registroEmEdicao);
      await recarregarHistorico();
      limparFormulario();
      setModalExcluirAberto(false);
      exibirNotificacao(
        "info",
        "Registro excluído",
        "A avaliação foi removida do seu histórico e do diário.",
      );
    } catch (erro) {
      setModalExcluirAberto(false);
      exibirNotificacao(
        "erro",
        "Erro ao excluir",
        erro.message || "Não foi possível excluir o registro.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const historicoOrdenado = [...historico].sort((a, b) =>
    `${b.data || ""}T${b.hora || "00:00"}`.localeCompare(
      `${a.data || ""}T${a.hora || "00:00"}`,
    ),
  );

  const historicoAgrupado = historicoOrdenado.reduce((grupos, item) => {
    const rotulo = obterRotuloData(item.data);
    const ultimoGrupo = grupos[grupos.length - 1];
    if (ultimoGrupo && ultimoGrupo.rotulo === rotulo) {
      ultimoGrupo.itens.push(item);
    } else {
      grupos.push({ rotulo, itens: [item] });
    }
    return grupos;
  }, []);

  const estadoEstresse = obterEstadoEstresse(nivelEstresse);
  const coresEstresse = interpolarCorEstresse(nivelEstresse);
  const notaEstresseInteira = Math.round(nivelEstresse);
  const porcentagemSlider = (nivelEstresse / 10) * 100;

  const renderPopupFeedback = () =>
    createPortal(
      <div className="wrapperPopupAvaliacao" aria-live="polite">
        <AnimatePresence mode="wait">
          {notificacao && (
            <motion.div
              key={notificacao.id}
              initial={{ opacity: 0, y: -22, scale: 0.94, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, scale: 0.94, filter: "blur(6px)" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="popupFeedbackAvaliacao liquid"
              role="status"
            >
              <div
                className={`iconePopupAvaliacao ${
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

              <div className="textosPopupAvaliacao">
                <strong>{notificacao.titulo}</strong>
                <span>{notificacao.texto}</span>
              </div>

              <button
                type="button"
                className="botaoFecharPopupAvaliacao"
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
            className="backdropModalAvaliacao"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !salvando && setModalExcluirAberto(false)}
          >
            <motion.div
              className="modalExcluirAvaliacao liquid"
              initial={{ opacity: 0, scale: 0.92, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, y: 10, filter: "blur(6px)" }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="iconeModalExcluirAvaliacao">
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

              <h2 className="tituloModalExcluirAvaliacao">Excluir registro?</h2>
              <p className="descricaoModalExcluirAvaliacao">
                Essa ação remove a avaliação do seu histórico e do seu diário
                permanentemente e não pode ser desfeita.
              </p>

              <div className="acoesModalExcluirAvaliacao">
                <button
                  type="button"
                  className="botaoSecundarioAvaliacao liquid"
                  onClick={() => setModalExcluirAberto(false)}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="botaoConfirmarExcluirAvaliacao"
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
    <div className="paginaAvaliarAula">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoAvaliarAula">
        <section className="cardInfoAulaAvaliacao liquid">
          {instituicao?.fundo && (
            <div
              className="cardInfoAulaFundo"
              style={{ backgroundImage: `url(${instituicao.fundo})` }}
              aria-hidden="true"
            />
          )}

          <div className="cardInfoAulaConteudo">
            <div className="cardInfoAulaAnelFoto liquid">
              <div className="cardInfoAulaFotoInterna">
                {instituicao?.foto || instituicao?.fundo ? (
                  <img
                    src={instituicao?.foto || instituicao?.fundo}
                    alt={instituicao?.nome || aulaAtual.nome}
                    className="cardInfoAulaFoto"
                  />
                ) : (
                  <span className="cardInfoAulaFotoIniciais">
                    {obterIniciais(instituicao?.nome || aulaAtual.nome)}
                  </span>
                )}
              </div>
            </div>

            <div className="cardInfoAulaDetalhes">
              <div className="cardInfoAulaTopoLinha">
                <h1 className="cardInfoAulaTitulo">{aulaAtual.nome}</h1>
                {aulaAtual.sigla && (
                  <span className="cardInfoAulaSigla liquid">
                    {aulaAtual.sigla}
                  </span>
                )}
              </div>

              <p className="cardInfoAulaSubtitulo">
                {instituicao?.nome ? `${instituicao.nome} • ` : ""}
                {aulaAtual.curso}
              </p>

              <div className="cardInfoAulaChips">
                <span className="cardInfoAulaChip liquid">
                  <Icone
                    imagem={iconeRelogio}
                    largura="2.1rem"
                    altura="2.1rem"
                  />
                  <span>
                    {aulaAtual.inicio} - {aulaAtual.fim}
                  </span>
                </span>

                {aulaAtual.sala && (
                  <span className="cardInfoAulaChip liquid">
                    <Icone
                      imagem={iconeLocal}
                      largura="2.1rem"
                      altura="2.1rem"
                    />
                    <span>Sala {aulaAtual.sala}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="cardAvisoAvaliacao liquid">
          <div className="cardAvisoTopo">
            <Icone imagem={iconeProtecao} largura="3.2rem" altura="3.2rem" />
            <h2 className="cardAvisoTitulo">Sua avaliação é anônima</h2>
          </div>

          <p className="cardAvisoDescricao">
            A instituição vê apenas a <strong>média geral da sua turma</strong>{" "}
            e nunca sabe quem respondeu. Seu relato, foto e áudio ficam{" "}
            <strong>apenas com você</strong>.
          </p>
        </aside>

        <form
          ref={formularioRef}
          className="cardFormularioAvaliacao liquid"
          onSubmit={handleEnviarAvaliacao}
        >
          <header className="cabecalhoAvaliarAula">
            <Icone imagem={iconeFolha} largura="3.9rem" altura="3.9rem" />
            <div className="textosCabecalhoAvaliarAula">
              <h2>
                {registroEmEdicao != null
                  ? "Editar avaliação"
                  : "Como você se sentiu?"}
              </h2>
              <p>
                {registroEmEdicao != null
                  ? "Ajuste ou exclua o registro selecionado."
                  : "Sua opinião ajuda a melhorar a experiência de todos"}
              </p>
            </div>

            <div className="cabecalhoAvaliarAulaBadges">
              <AnimatePresence>
                {registroEmEdicao != null && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, x: 10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9, x: 10 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="badgeModoEdicaoAvaliacao liquid"
                  >
                    <span className="pontoBadgeEdicaoAvaliacao containerVerde" />
                    <span>Editando</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <span className="seloPrivacidade seloPrivacidade--metrica liquid">
                <IconeGrafico />
                <span>Humor vai na média da turma</span>
              </span>
            </div>
          </header>

          <div className="parteUmAvaliarAula">
            <div className="esquerdaUmAvaliarAula">
              <div className="linhaHumoresAvaliacao">
                {LISTA_HUMORES.map((tipoHumor) => (
                  <OpcaoHumor
                    key={tipoHumor}
                    tipo={tipoHumor}
                    ativo={humorSelecionado === tipoHumor}
                    onClick={() => setHumorSelecionado(tipoHumor)}
                  />
                ))}
              </div>

              <div className="containerInputAvaliacao">
                <Input
                  tipo="caixa"
                  altura="100%"
                  largura="100%"
                  maximo={1000}
                  placeholder="Como foi a aula?"
                  valor={textoAvaliacao}
                  aoAlterar={(e) =>
                    setTextoAvaliacao(
                      e?.target !== undefined ? e.target.value : e,
                    )
                  }
                  classeName="inputDi"
                />
              </div>
            </div>

            <div className="direitaUmAvaliarAula">
              <div className="containerImagemAvaliacao">
                <Input
                  tipo="imagem"
                  altura="100%"
                  largura="100%"
                  valor={imagemAvaliacao}
                  aoAlterar={(e) =>
                    setImagemAvaliacao(
                      e?.target !== undefined ? e.target.value : e,
                    )
                  }
                />
              </div>

              <div className="containerAudioAvaliacao liquid">
                <Input
                  tipo="audio"
                  valor={audioAvaliacao}
                  tempoAudio={180}
                  aoAlterar={(e) =>
                    setAudioAvaliacao(
                      e?.target !== undefined ? e.target.value : e,
                    )
                  }
                />
              </div>
            </div>
          </div>

          <div className="faixaPrivacidadePessoal liquid">
            <span className="faixaPrivacidadeIcone">
              <IconeCadeado />
            </span>
            <p className="faixaPrivacidadeTexto">
              <strong>Espaço só seu:</strong> o relato escrito, a foto e o áudio
              ficam salvos apenas no seu histórico pessoal — a instituição nunca
              tem acesso a eles.
            </p>
          </div>

          <div
            className="parteDoisAvaliarAula"
            style={{
              "--cor-estresse": coresEstresse.solida,
              "--cor-estresse-clara": coresEstresse.clara,
              "--cor-estresse-suave": coresEstresse.suave,
            }}
          >
            <header className="cabecalhoEstresse">
              <Icone imagem={iconeFlor} largura="2.9rem" altura="2.9rem" />
              <div className="textosCabecalhoEstresse">
                <h3>Quão estressante essa aula foi para você?</h3>
                <p>Arraste a barra de 0 (nada) até 10 (muito estressante)</p>
              </div>
              <span className="seloPrivacidade seloPrivacidade--metrica liquid">
                <IconeGrafico />
                <span>Média anônima da turma</span>
              </span>
            </header>

            <div className="blocoControleEstresse">
              <div className="sliderEstresseArea">
                <div className="sliderEstresseTrilhaWrapper">
                  <div className="sliderEstresseTrilha liquid">
                    <div
                      className="sliderEstressePreenchimento sliderEstresseCorVidro"
                      style={{ width: `${porcentagemSlider}%` }}
                    />
                  </div>

                  <div
                    className="sliderEstresseThumb sliderEstresseCorVidro"
                    style={{ left: `${porcentagemSlider}%` }}
                    aria-hidden="true"
                  >
                    <span className="sliderEstresseThumbNucleo" />
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.05}
                    value={nivelEstresse}
                    onChange={(e) => setNivelEstresse(Number(e.target.value))}
                    className="sliderEstresseInputNativo"
                    aria-label="Nível de estresse de 0 a 10"
                    aria-valuetext={`${notaEstresseInteira} de 10, ${estadoEstresse.rotulo}`}
                  />
                </div>

                <div className="sliderEstresseLegendas">
                  <span>0 • Nada estressante</span>
                  <span>10 • Muito estressante</span>
                </div>
              </div>

              <div className="cardIndicadorEstresse liquid">
                <div className="indicadorEstresseFoto liquid">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={estadoEstresse.id}
                      src={estadoEstresse.icone}
                      alt={estadoEstresse.rotulo}
                      className="indicadorEstresseImg"
                      initial={{ opacity: 0, scale: 0.72, rotate: -8 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.72, rotate: 8 }}
                      transition={{ duration: 0.24, ease: CURVA_SUAVE }}
                    />
                  </AnimatePresence>
                </div>

                <div className="indicadorEstresseTextos">
                  <div className="indicadorEstresseValorLinha">
                    <span className="indicadorEstresseNumeroJanela">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={notaEstresseInteira}
                          className="indicadorEstresseNumero"
                          initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -6, filter: "blur(2px)" }}
                          transition={{ duration: 0.18, ease: CURVA_SUAVE }}
                        >
                          {notaEstresseInteira}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <span className="indicadorEstresseMaximo">/10</span>
                  </div>

                  <div className="indicadorEstresseRotuloJanela">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={estadoEstresse.id}
                        className="indicadorEstresseRotulo"
                        initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -6, filter: "blur(2px)" }}
                        transition={{ duration: 0.22, ease: CURVA_SUAVE }}
                      >
                        {estadoEstresse.rotulo}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="parteTresAvaliarAula">
            <header className="cabecalhoSecaoOpcoes">
              <Icone imagem={iconePessoas} largura="2.9rem" altura="2.9rem" />
              <h3>O que mais te influenciou na aula?</h3>
              <span className="seloPrivacidade seloPrivacidade--metrica liquid">
                <IconeGrafico />
                <span>Média anônima da turma</span>
              </span>
            </header>

            <div className="containerOpcoesAvaliacao">
              {OPCOES_INFLUENCIA.map((opcao) => (
                <Input
                  key={opcao.id}
                  tipo="selecao"
                  titulo={opcao.titulo}
                  imagem={opcao.icone}
                  valor={influenciasSelecionadas.includes(opcao.id)}
                  aoAlterar={() => alternarInfluencia(opcao.id)}
                />
              ))}
            </div>
          </div>

          <div className="parteQuatroAvaliarAula">
            <header className="cabecalhoSecaoOpcoes">
              <Icone imagem={iconeFlor} largura="2.9rem" altura="2.9rem" />
              <h3>O que mais te impactou hoje?</h3>
              <span className="seloPrivacidade seloPrivacidade--metrica liquid">
                <IconeGrafico />
                <span>Média anônima da turma</span>
              </span>
            </header>

            <div className="containerOpcoesAvaliacao">
              {OPCOES_IMPACTO.map((opcao) => (
                <Input
                  key={opcao.id}
                  tipo="selecao"
                  titulo={opcao.titulo}
                  imagem={opcao.icone}
                  valor={impactosSelecionados.includes(opcao.id)}
                  aoAlterar={() => alternarImpacto(opcao.id)}
                />
              ))}
            </div>

            <div className="avisoEnvioAnonimo liquid">
              <span className="avisoEnvioAnonimoIcone">
                <IconeCadeado />
              </span>
              <span>
                Sua identidade nunca é revelada. Apenas as métricas entram na
                média da sala.
              </span>
            </div>

            <div className="containerBotaoEnviarAvaliacao">
              <AnimatePresence mode="popLayout">
                {registroEmEdicao != null && (
                  <motion.div
                    key="acoes-edicao-avaliacao"
                    className="grupoAcoesEdicaoAvaliacao"
                    initial={{ opacity: 0, x: 14, scale: 0.94 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 14, scale: 0.94 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <button
                      type="button"
                      className="botaoExcluirAvaliacao liquid"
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
                      className="botaoSecundarioAvaliacao liquid"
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
                type="submit"
                className="botaoEnviarAvaliacao containerVerde"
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
        </form>

        <aside className="cardHistoricoAvaliacao liquid">
          <header className="cabecalhoHistoricoAvaliacao">
            <Icone imagem={iconeReiniciar} largura="3.1rem" altura="3.1rem" />
            <div className="textosCabecalhoHistorico">
              <h2>Seu histórico</h2>
              <p>Seus registros privados</p>
            </div>
          </header>

          <div className="listaHistoricoAvaliacao" ref={historicoScrollRef}>
            {carregandoHistorico ? (
              <div className="conteudoTimeline avaliacao-skeleton-wrapper">
                <div className="cabecalhoTimeline">
                  <div className="marcadorData liquid containerVerde">
                    <div className="bolinhaInterna" />
                  </div>
                  <div className="avaliacao-skeleton-bloco avaliacao-skeleton-data" />
                </div>

                {SKELETON_HISTORICO.map((item) => (
                  <div className="itemTimeline" key={item}>
                    <div className="pontoTimeline liquid containerVerde" />
                    <div className="avaliacao-skeleton-card liquid">
                      <div className="avaliacao-skeleton-onda" />
                      <div className="avaliacao-skeleton-bloco avaliacao-skeleton-icone" />
                      <div className="avaliacao-skeleton-linhas">
                        <div className="avaliacao-skeleton-bloco avaliacao-skeleton-titulo" />
                        <div className="avaliacao-skeleton-bloco avaliacao-skeleton-texto" />
                        <div className="avaliacao-skeleton-bloco avaliacao-skeleton-tag" />
                      </div>
                    </div>
                  </div>
                ))}

                <div className="pontoFinalTimeline liquid containerVerde" />
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                {historicoAgrupado.length > 0 ? (
                  <motion.div
                    key="timeline-avaliacoes"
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
                              marginTop: indiceGrupo === 0 ? "0" : "1.1rem",
                            }}
                          >
                            <div className="marcadorData liquid containerVerde">
                              <div className="bolinhaInterna" />
                            </div>
                            <h3 className="textoDataTimeline">
                              {grupo.rotulo}
                            </h3>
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
                                <div className="pontoTimeline liquid containerVerde" />
                                <CardHistoricoAulas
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

                    <div className="pontoFinalTimeline liquid containerVerde" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="sem-avaliacoes"
                    className="caixaSemHistoricoAvaliacao liquid"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Icone imagem={iconePapel} largura="3.5rem" altura="3.5rem" />
                    <div className="textosSemHistoricoAvaliacao">
                      <h3 className="tituloSemHistoricoAvaliacao">
                        Nenhum registro ainda
                      </h3>
                      <p className="descricaoSemHistoricoAvaliacao">
                        Suas avaliações aparecerão aqui assim que você enviar a
                        primeira.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>

          <div className="containerBotaoFixoAvaliacao">
            <button
              type="button"
              className="botaoVerTodosAvaliacao containerVerde"
              onClick={() => navigate("/organizar/verRegistrosDiario")}
            >
              <span>Ver todos os registros</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </aside>
      </div>

      {renderPopupFeedback()}
      {renderModalConfirmarExclusao()}
    </div>
  );
}

export default Avaliar_Aula;