import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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

import iconeMuitoBem from "../../../../img/icones/iconesHumores/muitoBem.svg";
import iconeBem from "../../../../img/icones/iconesHumores/bem.svg";
import iconeNormal from "../../../../img/icones/iconesHumores/normal.svg";
import iconeNaoMuitoBem from "../../../../img/icones/iconesHumores/naoMuitoBem.svg";
import iconeSobrecarregado from "../../../../img/icones/iconesHumores/sobrecarregado.svg";

import {
  obterInstituicaoId,
  obterAvaliacoesAulasInstituicao,
} from "../../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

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
  const dataRegistro = new Date(dataString + "T00:00:00");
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

function Avaliar_Aula() {
  const navigate = useNavigate();
  const location = useLocation();

  const aulaRecebida = location.state?.aula;
  const instituicaoState = location.state?.instituicao;
  const instituicaoId =
    instituicaoState?.id ?? aulaRecebida?.instituicaoId ?? 1;

  const aulaAtual = {
    nome: aulaRecebida?.nome || AULA_PADRAO.nome,
    sigla: aulaRecebida?.sigla || AULA_PADRAO.sigla,
    curso: aulaRecebida?.curso || location.state?.materia || AULA_PADRAO.curso,
    inicio:
      aulaRecebida?.inicio || aulaRecebida?.horarioInicio || AULA_PADRAO.inicio,
    fim: aulaRecebida?.fim || aulaRecebida?.horarioFim || AULA_PADRAO.fim,
    sala: aulaRecebida?.sala || AULA_PADRAO.sala,
  };

  const [instituicao, setInstituicao] = useState(instituicaoState || null);
  const [historico, setHistorico] = useState([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);

  const [humorSelecionado, setHumorSelecionado] = useState(null);
  const [textoAvaliacao, setTextoAvaliacao] = useState("");
  const [imagemAvaliacao, setImagemAvaliacao] = useState(null);
  const [audioAvaliacao, setAudioAvaliacao] = useState(null);
  const [nivelEstresse, setNivelEstresse] = useState(3);
  const [influenciasSelecionadas, setInfluenciasSelecionadas] = useState([]);
  const [impactosSelecionados, setImpactosSelecionados] = useState([]);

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

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      setCarregandoHistorico(true);
      try {
        const [dadosInst, listaAvaliacoes] = await Promise.all([
          instituicaoState
            ? Promise.resolve(instituicaoState)
            : obterInstituicaoId(instituicaoId),
          obterAvaliacoesAulasInstituicao(instituicaoId),
        ]);

        if (ativo) {
          setInstituicao(dadosInst || null);
          setHistorico(Array.isArray(listaAvaliacoes) ? listaAvaliacoes : []);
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
    return () => {
      ativo = false;
    };
  }, [instituicaoId, instituicaoState]);

  const historicoOrdenado = [...historico].sort((a, b) => {
    const dataA = new Date(`${a.data}T${a.hora || "00:00"}`);
    const dataB = new Date(`${b.data}T${b.hora || "00:00"}`);
    return dataB - dataA;
  });

  const handleEnviarAvaliacao = (e) => {
    e.preventDefault();
    if (!humorSelecionado) return;

    const agora = new Date();
    const dataHoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
    const horaAtual = `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;

    const novaAvaliacao = {
      id: Date.now(),
      titulo: aulaAtual.nome,
      humor: humorSelecionado,
      hora: horaAtual,
      data: dataHoje,
      conteudo: textoAvaliacao.trim(),
      foto: imagemAvaliacao ? "sim" : undefined,
      audio: audioAvaliacao ? "sim" : undefined,
      estresse: Math.round(nivelEstresse),
      influencias: influenciasSelecionadas,
      impactos: impactosSelecionados,
    };

    setHistorico((prev) => [novaAvaliacao, ...prev]);
    setHumorSelecionado(null);
    setTextoAvaliacao("");
    setImagemAvaliacao(null);
    setAudioAvaliacao(null);
    setNivelEstresse(3);
    setInfluenciasSelecionadas([]);
    setImpactosSelecionados([]);
  };

  const estadoEstresse = obterEstadoEstresse(nivelEstresse);
  const coresEstresse = interpolarCorEstresse(nivelEstresse);
  const notaEstresseInteira = Math.round(nivelEstresse);
  const porcentagemSlider = (nivelEstresse / 10) * 100;
  let ultimoRotuloMostrado = null;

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
          className="cardFormularioAvaliacao liquid"
          onSubmit={handleEnviarAvaliacao}
        >
          <header className="cabecalhoAvaliarAula">
            <Icone imagem={iconeFolha} largura="3.9rem" altura="3.9rem" />
            <div className="textosCabecalhoAvaliarAula">
              <h2>Como você se sentiu?</h2>
              <p>Sua opinião ajuda a melhorar a experiência de todos</p>
            </div>
            <span className="seloPrivacidade seloPrivacidade--metrica liquid">
              <IconeGrafico />
              <span>Humor vai na média da turma</span>
            </span>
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
              <button
                type="submit"
                className="botaoEnviarAvaliacao containerVerde"
                disabled={!humorSelecionado}
              >
                <img src={iconeEnviar} alt="" />
                <span>Enviar registro</span>
              </button>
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

          <div className="listaHistoricoAvaliacao">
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
            ) : historicoOrdenado.length === 0 ? (
              <div className="historicoAvaliacaoVazio liquid">
                Nenhuma avaliação registrada ainda.
              </div>
            ) : (
              <div className="conteudoTimeline">
                {historicoOrdenado.map((item, index) => {
                  const rotuloAtual = obterRotuloData(item.data);
                  const mostrarMarcadorData =
                    rotuloAtual !== ultimoRotuloMostrado;
                  ultimoRotuloMostrado = rotuloAtual;

                  return (
                    <React.Fragment key={item.id || index}>
                      {mostrarMarcadorData && (
                        <div
                          className="cabecalhoTimeline"
                          style={{ marginTop: index === 0 ? "0" : "1.1rem" }}
                        >
                          <div className="marcadorData liquid containerVerde">
                            <div className="bolinhaInterna" />
                          </div>
                          <h3 className="textoDataTimeline">{rotuloAtual}</h3>
                        </div>
                      )}

                      <div className="itemTimeline">
                        <div className="pontoTimeline liquid containerVerde" />
                        <CardHistoricoAulas itemHistorico={item} />
                      </div>
                    </React.Fragment>
                  );
                })}

                <div className="pontoFinalTimeline liquid containerVerde" />
              </div>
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
    </div>
  );
}

export default Avaliar_Aula;
