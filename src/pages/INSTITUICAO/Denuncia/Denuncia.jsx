import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";
import Input from "../../../components/Gerais/Input/Input.jsx";
import CardSuaDenuncia from "../../../components/Instituicao/CardSuaDenuncia/CardSuaDenuncia.jsx";

import iconeProtecao from "../../../img/icones/Protecao.svg";
import iconePessoas from "../../../img/icones/pessoasIcone.svg";
import iconeRelogio from "../../../img/icones/relogioIcone.svg";
import iconeOrganizacao from "../../../img/icones/organizacaoIcone.svg";
import iconeCalendario from "../../../img/icones/calendarioIcone.svg";
import iconeLocal from "../../../img/icones/LocalIcone.svg";
import iconeLapis from "../../../img/icones/iconeLapis.svg";
import iconeEnviar from "../../../img/icones/iconeEnviar.svg";

import {
  obterCatalogosDenunciaInstituicao,
  obterDenunciasInstituicao,
  enviarDenunciaInstituicao,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

import "./Denuncia.css";

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconeCarimbo = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M12 2.5a3 3 0 0 0-3 3c0 1.24.75 2.3 1.82 2.75L10 11.5H6a2 2 0 0 0-2 2v1.8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.8a2 2 0 0 0-2-2h-4l-.82-3.25A3 3 0 0 0 15 5.5a3 3 0 0 0-3-3zM5 18.2h14v2H5v-2z"/>
  </svg>
`);

const iconeAssedio = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <circle cx="12" cy="8" r="4"/>
    <path d="M4.5 20c0-3.7 3.36-6.5 7.5-6.5s7.5 2.8 7.5 6.5v1h-15v-1z"/>
  </svg>
`);

const iconeDiscriminacao = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M8.8 3.2h8a1.4 1.4 0 0 1 1.4 1.4v3.8a1.4 1.4 0 0 1-1.4 1.4h-2.4l-1.6 1.7-1.6-1.7H8.8a1.4 1.4 0 0 1-1.4-1.4V4.6a1.4 1.4 0 0 1 1.4-1.4z"/>
    <circle cx="6.2" cy="14.6" r="1.7"/>
    <circle cx="12" cy="14.1" r="1.9"/>
    <circle cx="17.8" cy="14.6" r="1.7"/>
    <path d="M3 20.5c0-1.8 1.4-3.1 3.2-3.1.8 0 1.5.2 2 .6-.5.7-.9 1.5-.9 2.5H3zm5.6 0c0-2 1.5-3.4 3.4-3.4s3.4 1.4 3.4 3.4H8.6zm8.1 0c0-1-.4-1.8-.9-2.5.5-.4 1.2-.6 2-.6 1.8 0 3.2 1.3 3.2 3.1h-4.3z"/>
  </svg>
`);

const iconeViolencia = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.2L4.2 5.6v5.5c0 5 3.3 9.5 7.8 10.7 4.5-1.2 7.8-5.7 7.8-10.7V5.6L12 2.2zm-1 5.3h2v5.8h-2V7.5zm0 7.4h2v2h-2v-2z"/>
  </svg>
`);

const iconeAmeaca = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M10.3 4.1L2.4 17.8a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 4.1a2 2 0 0 0-3.4 0zM11 9.2h2v4.8h-2V9.2zm0 6.5h2v2h-2v-2z"/>
  </svg>
`);

const iconeCyberbullying = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M8.2 2.8A2.2 2.2 0 0 0 6 5v14a2.2 2.2 0 0 0 2.2 2.2h7.6A2.2 2.2 0 0 0 18 19V5a2.2 2.2 0 0 0-2.2-2.2H8.2zm3.8 14.3a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z"/>
  </svg>
`);

const iconeOutro = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <circle cx="6.2" cy="12" r="2.1"/>
    <circle cx="12" cy="12" r="2.1"/>
    <circle cx="17.8" cy="12" r="2.1"/>
  </svg>
`);

const iconeProvas = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M6 2.8A2.2 2.2 0 0 0 3.8 5v14A2.2 2.2 0 0 0 6 21.2h12a2.2 2.2 0 0 0 2.2-2.2V8.6L14.4 2.8H6zm7.6 1.9l4.7 4.7h-4.7V4.7zM7.8 12.2h8.4v1.8H7.8v-1.8zm0 3.6h5.8v1.8H7.8v-1.8z"/>
  </svg>
`);

const iconeClipe = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21.44 11.05l-8.49 8.49a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.5 3.5 0 0 1 4.95 4.95l-8.49 8.49a1.5 1.5 0 0 1-2.12-2.12l7.78-7.78"/>
  </svg>
`);

const iconeCadeadoFechado = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 10V7.5a4.5 4.5 0 1 1 9 0V10h1.2A2.3 2.3 0 0 1 20 12.3v6.4a2.3 2.3 0 0 1-2.3 2.3H6.3A2.3 2.3 0 0 1 4 18.7v-6.4A2.3 2.3 0 0 1 6.3 10h1.2zm2 0h5V7.5a2.5 2.5 0 0 0-5 0V10zm2.5 3.6a1.5 1.5 0 0 0-.8 2.77V18h1.6v-1.63a1.5 1.5 0 0 0-.8-2.77z"/>
  </svg>
`);

const TIPOS_DENUNCIA = [
  { id: "bullying", titulo: "Bullying", icone: iconePessoas },
  { id: "assedio", titulo: "Assédio", icone: iconeAssedio },
  { id: "discriminacao", titulo: "Discriminação", icone: iconeDiscriminacao },
  { id: "violencia", titulo: "Violência", icone: iconeViolencia },
  { id: "ameaca", titulo: "Ameaça", icone: iconeAmeaca },
  { id: "cyberbullying", titulo: "Cyberbullying", icone: iconeCyberbullying },
  { id: "outro", titulo: "Outro", icone: iconeOutro },
];

const ENVOLVIDOS_DENUNCIA = [
  { id: "alunos", titulo: "Aluno(s)" },
  { id: "professores", titulo: "Professor(es)" },
  { id: "funcionarios", titulo: "Funcionário(s)" },
  { id: "grupo", titulo: "Grupo de pessoas" },
  { id: "outra_pessoa", titulo: "Outra pessoa" },
  { id: "nao_sei", titulo: "Não sei/Prefiro não responder" },
  { id: "outros", titulo: "Outro(s)" },
];

const CARDS_SEGURANCA = [
  {
    id: "identidade",
    titulo: "Sua identidade importa",
    descricao: "Seus dados não são compartilhados com a instituição.",
    icone: iconeProtecao,
  },
  {
    id: "comunicacao",
    titulo: "Comunicação segura",
    descricao: "Você pode conversar com a equipe responsável pelo chat.",
    icone: iconeOrganizacao,
  },
  {
    id: "decisao",
    titulo: "Você decide",
    descricao: "Você pode se identificar posteriormente.",
    icone: iconePessoas,
  },
];

const SKELETON_DENUNCIAS = [1, 2, 3];

function obterDataHojeIso() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

function Denuncia() {
  const navigate = useNavigate();

  const location = useLocation();
  const instituicaoId =
    location.state?.instituicao?.id ??
    location.state?.instituicaoId ??
    new URLSearchParams(location.search).get("instituicao");

  const [locaisDenuncia, setLocaisDenuncia] = useState([]);
  const [erroLocais, setErroLocais] = useState("");
  const [tiposCatalogo, setTiposCatalogo] = useState([]);
  const [envolvidosCatalogo, setEnvolvidosCatalogo] = useState([]);
  const [carregandoLocais, setCarregandoLocais] = useState(true);

  const [denuncias, setDenuncias] = useState([]);
  const [carregandoDenuncias, setCarregandoDenuncias] = useState(true);
  const [enviandoDenuncia, setEnviandoDenuncia] = useState(false);

  const [tiposSelecionados, setTiposSelecionados] = useState([]);
  const [dataOcorrido, setDataOcorrido] = useState(obterDataHojeIso);
  const [horarioOcorrido, setHorarioOcorrido] = useState("14:30");
  const [localOcorrido, setLocalOcorrido] = useState("");
  const [envolvidosSelecionados, setEnvolvidosSelecionados] = useState([]);
  const [relatoDenuncia, setRelatoDenuncia] = useState("");
  const [provasAnexadas, setProvasAnexadas] = useState([]);
  const [queroMeIdentificar, setQueroMeIdentificar] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarDadosDenuncia() {
      setCarregandoLocais(true);
      setCarregandoDenuncias(true);

      try {
        const [catalogosResult, denunciasResult] = await Promise.allSettled([
          obterCatalogosDenunciaInstituicao(instituicaoId),
          obterDenunciasInstituicao(instituicaoId),
        ]);

        if (ativo) {
          const listaLocais =
            catalogosResult.status === "fulfilled" ? catalogosResult.value : {};
          const listaDenuncias =
            denunciasResult.status === "fulfilled" ? denunciasResult.value : [];
          if (catalogosResult.status === "rejected")
            setErroLocais(catalogosResult.reason.message);
          else setErroLocais("");
          setLocaisDenuncia(listaLocais.locais || []);
          setTiposCatalogo(
            (listaLocais.tipos_denuncia || []).map((x) => ({
              id: x.id,
              titulo: x.nome,
              icone:
                TIPOS_DENUNCIA.find((t) => t.id === x.codigo)?.icone ||
                iconeOutro,
            })),
          );
          setEnvolvidosCatalogo(
            (listaLocais.envolvidos || []).map((x) => ({
              id: x.id,
              titulo: x.nome,
              codigo: x.codigo,
            })),
          );
          setDenuncias(Array.isArray(listaDenuncias) ? listaDenuncias : []);
        }
      } catch {
        if (ativo) {
          setLocaisDenuncia([]);
          setDenuncias([]);
        }
      } finally {
        if (ativo) {
          setCarregandoLocais(false);
          setCarregandoDenuncias(false);
        }
      }
    }

    carregarDadosDenuncia();
    return () => {
      ativo = false;
    };
  }, [instituicaoId]);

  const alternarTipo = (id) => {
    setTiposSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const alternarEnvolvido = (id) => {
    setEnvolvidosSelecionados((prev) => {
      const naoSei = envolvidosCatalogo.find((x) => x.codigo === "nao_sei")?.id;
      if (id === naoSei) return prev.includes(id) ? [] : [id];
      const semNaoSei = prev.filter((item) => item !== naoSei);
      return semNaoSei.includes(id)
        ? semNaoSei.filter((item) => item !== id)
        : [...semNaoSei, id];
    });
  };

  const podeEnviarDenuncia =
    !enviandoDenuncia &&
    tiposSelecionados.length > 0 &&
    relatoDenuncia.trim().length > 0;

  const handleEnviarDenuncia = async () => {
    if (!podeEnviarDenuncia) return;

    setEnviandoDenuncia(true);
    try {
      const novaDenuncia = await enviarDenunciaInstituicao(instituicaoId, {
        tipos: tiposSelecionados,
        data: dataOcorrido,
        horario: horarioOcorrido,
        local: localOcorrido,
        envolvidos: envolvidosSelecionados,
        relato: relatoDenuncia.trim(),
        provas: provasAnexadas,
        anonimo: !queroMeIdentificar,
      });

      if (novaDenuncia) {
        setDenuncias((prev) => [novaDenuncia, ...prev]);
      }

      setTiposSelecionados([]);
      setDataOcorrido(obterDataHojeIso());
      setHorarioOcorrido("14:30");
      setLocalOcorrido("");
      setEnvolvidosSelecionados([]);
      setRelatoDenuncia("");
      setProvasAnexadas([]);
      setQueroMeIdentificar(false);
    } catch (e) {
    } finally {
      setEnviandoDenuncia(false);
    }
  };

  const abrirDenuncia = (denuncia) => {
    navigate(
      `/instituicao/acompanhar-denuncia?instituicao=${encodeURIComponent(instituicaoId)}&denuncia=${encodeURIComponent(denuncia.id)}`,
      {
        state: { denuncia, instituicaoId, usuario: location.state?.usuario },
      },
    );
  };

  useEffect(() => {
    const aoAtualizar = (e) => {
      const { denunciaId, novasMensagens, status } = e.detail || {};
      setDenuncias((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(denunciaId)
            ? {
                ...item,
                ...(novasMensagens !== undefined ? { novasMensagens } : {}),
                ...(status === "concluida"
                  ? {
                      status: "concluida",
                      statusTexto: "Concluída",
                      descricaoStatus: "Atendimento encerrado",
                    }
                  : {}),
              }
            : item,
        ),
      );
    };

    window.addEventListener("denunciaAtualizada", aoAtualizar);
    return () => window.removeEventListener("denunciaAtualizada", aoAtualizar);
  }, []);

  return (
    <div className="paginaDenuncia">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoDenuncia">
        <section className="esquerdaDenuncia liquid">
          <header className="cabecalhoFazerDenuncia">
            <Icone imagem={iconeProtecao} largura="3.9rem" altura="3.9rem" />
            <div className="textosCabecalhoDenuncia">
              <h1>Fazer uma denúncia</h1>
              <p>
                Relate uma situação que precisa de atenção. Sua voz faz
                diferença.
              </p>
            </div>
          </header>

          <div className="secaoTipoDenuncia">
            <header className="cabecalhoSecaoDenuncia">
              <Icone imagem={iconeCarimbo} largura="2.6rem" altura="2.6rem" />
              <h2>Tipo de denúncia</h2>
            </header>

            <div className="gradeTiposDenuncia">
              {tiposCatalogo.map((tipo) => (
                <Input
                  key={tipo.id}
                  tipo="selecao"
                  titulo={tipo.titulo}
                  imagem={tipo.icone}
                  valor={tiposSelecionados.includes(tipo.id)}
                  aoAlterar={() => alternarTipo(tipo.id)}
                />
              ))}
            </div>
          </div>

          <div className="secaoQuandoDenuncia">
            <header className="cabecalhoSecaoDenuncia">
              <Icone
                imagem={iconeCalendario}
                largura="2.6rem"
                altura="2.6rem"
              />
              <h2>Quando aconteceu?</h2>
            </header>

            <div className="gradeQuandoDenuncia">
              <Input
                tipo="data"
                titulo="Data"
                placeholder="Hoje"
                imagem={iconeCalendario}
                valor={dataOcorrido}
                aoAlterar={(e) => setDataOcorrido(e.target.value)}
                classeName="inputDataDenuncia"
              />

              <Input
                tipo="horario"
                titulo="Horário aproximado"
                placeholder="14:30"
                imagem={iconeRelogio}
                valor={horarioOcorrido}
                aoAlterar={(e) => setHorarioOcorrido(e.target.value)}
                classeName="inputHorarioDenuncia"
              />
            </div>
          </div>

          <div className="secaoOndeDenuncia">
            <header className="cabecalhoSecaoDenuncia">
              <Icone imagem={iconeLocal} largura="2.6rem" altura="2.6rem" />
              <h2>Onde aconteceu</h2>
            </header>

            {erroLocais ? (
              <p role="alert">{erroLocais}</p>
            ) : !carregandoLocais && !locaisDenuncia.length ? (
              <p>
                Nenhum local foi cadastrado pela instituição. Você pode informar
                o local no relato.
              </p>
            ) : null}
            <div className="containerSelectLocalDenuncia">
              <Input
                tipo="select"
                placeholder={
                  carregandoLocais
                    ? "Carregando locais..."
                    : "Selecione o local"
                }
                imagem={iconeLocal}
                opcoes={locaisDenuncia}
                valor={localOcorrido}
                aoAlterar={(e) => setLocalOcorrido(e.target.value)}
              />
            </div>
          </div>

          <div className="secaoEnvolvidosDenuncia">
            <header className="cabecalhoSecaoDenuncia">
              <Icone imagem={iconePessoas} largura="2.6rem" altura="2.6rem" />
              <h2>Envolvidos</h2>
            </header>

            <div className="gradeEnvolvidosDenuncia">
              {envolvidosCatalogo.map((item) => (
                <Input
                  key={item.id}
                  tipo="selecao"
                  titulo={item.titulo}
                  valor={envolvidosSelecionados.includes(item.id)}
                  aoAlterar={() => alternarEnvolvido(item.id)}
                />
              ))}
            </div>
          </div>

          <div className="secaoRelatoDenuncia">
            <header className="cabecalhoSecaoDenuncia">
              <Icone imagem={iconeLapis} largura="2.6rem" altura="2.6rem" />
              <h2>Conte o que aconteceu</h2>
            </header>

            <div className="containerRelatoDenuncia">
              <Input
                tipo="caixa"
                altura="15.5rem"
                largura="100%"
                maximo={5000}
                placeholder="Conte seu relato"
                imagem={iconeLapis}
                valor={relatoDenuncia}
                aoAlterar={(e) => setRelatoDenuncia(e.target.value)}
              />
            </div>
          </div>

          <div className="secaoProvasDenuncia">
            <header className="cabecalhoSecaoDenuncia">
              <Icone imagem={iconeProvas} largura="2.6rem" altura="2.6rem" />
              <h2>Provas</h2>
            </header>

            <div className="containerProvasDenuncia">
              <Input
                tipo="arquivos"
                titulo="Anexar provas"
                descricao="Prints, fotos, áudios ou documentos que ajudem a esclarecer o ocorrido"
                placeholder="Arraste seus arquivos ou clique para selecionar"
                imagem={iconeClipe}
                maximo={4}
                valor={provasAnexadas}
                aoAlterar={(e) => setProvasAnexadas(e.target.value)}
              />
            </div>
          </div>

          <footer className="rodapeDenuncia liquid">
            <div className="infoAnonimatoRodape">
              <Icone
                imagem={queroMeIdentificar ? iconeAssedio : iconeCadeadoFechado}
                largura="3.1rem"
                altura="3.1rem"
              />

              <div className="textosAnonimatoRodape">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={queroMeIdentificar ? "identificado" : "anonimo"}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.18 }}
                  >
                    <h3>
                      {queroMeIdentificar
                        ? "Você será identificado"
                        : "Você está anônimo"}
                    </h3>
                    <p>
                      {queroMeIdentificar
                        ? "Seu nome e turma serão enviados junto com a denúncia para a equipe responsável."
                        : "Sua identidade não será revelada enquanto você se mantiver anônimo."}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="acoesRodapeDenuncia">
              <div className="pilulaIdentificarDenuncia">
                <Input
                  tipo="selecao"
                  titulo="Quero me identificar"
                  imagem={iconeAssedio}
                  valor={queroMeIdentificar}
                  aoAlterar={(e) => setQueroMeIdentificar(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="botaoEnviarDenuncia containerVerde"
                onClick={handleEnviarDenuncia}
                disabled={!podeEnviarDenuncia}
              >
                <img src={iconeEnviar} alt="" />
                <span>
                  {enviandoDenuncia ? "Enviando..." : "Fazer denúncia"}
                </span>
              </button>
            </div>
          </footer>
        </section>

        <aside className="direitaDenuncia">
          <section className="cardSegurancaDenuncia liquid">
            <header className="cabecalhoCardDireitaDenuncia">
              <Icone imagem={iconeProtecao} largura="3.2rem" altura="3.2rem" />
              <h2>Sua segurança importa</h2>
            </header>

            <ul className="listaSegurancaDenuncia">
              {CARDS_SEGURANCA.map((item) => (
                <li key={item.id} className="itemSegurancaDenuncia liquid">
                  <Icone imagem={item.icone} largura="3.1rem" altura="3.1rem" />
                  <div className="textosItemSeguranca">
                    <h3>{item.titulo}</h3>
                    <p>{item.descricao}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="cardSuasDenuncias liquid">
            <header className="cabecalhoCardDireitaDenuncia">
              <Icone
                imagem={iconeOrganizacao}
                largura="3.2rem"
                altura="3.2rem"
              />
              <div className="textosCabecalhoSuasDenuncias">
                <h2>Suas denúncias</h2>
                <p>Acompanhe o status das suas denúncias</p>
              </div>
            </header>

            <div className="listaSuasDenuncias scroll-liquid">
              {carregandoDenuncias ? (
                SKELETON_DENUNCIAS.map((item) => (
                  <div
                    key={item}
                    className="denuncia-skeleton-card liquid"
                    aria-hidden="true"
                  >
                    <div className="denuncia-skeleton-onda" />

                    <div className="denuncia-skeleton-topo">
                      <div className="denuncia-skeleton-bloco denuncia-skeleton-pill" />
                      <div className="denuncia-skeleton-bloco denuncia-skeleton-data" />
                    </div>

                    <div className="denuncia-skeleton-corpo">
                      <div className="denuncia-skeleton-bloco denuncia-skeleton-icone" />
                      <div className="denuncia-skeleton-textos">
                        <div className="denuncia-skeleton-bloco denuncia-skeleton-titulo" />
                        <div className="denuncia-skeleton-bloco denuncia-skeleton-subtitulo" />
                      </div>
                      <div className="denuncia-skeleton-bloco denuncia-skeleton-seta" />
                    </div>

                    <div className="denuncia-skeleton-rodape">
                      <div className="denuncia-skeleton-bloco denuncia-skeleton-mensagens" />
                      <div className="denuncia-skeleton-bloco denuncia-skeleton-acao" />
                    </div>
                  </div>
                ))
              ) : denuncias.length === 0 ? (
                <div className="suasDenunciasVazio liquid">
                  Você ainda não possui denúncias registradas.
                </div>
              ) : (
                denuncias.map((item) => (
                  <CardSuaDenuncia
                    key={item.id}
                    denuncia={item}
                    onClick={abrirDenuncia}
                  />
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default Denuncia;
