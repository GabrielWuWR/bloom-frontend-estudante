import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import LivroDiario from "../../../components/Estudar/Ver_Registro_Diario/Livro_Diario/Livro_Diario";
import CaixaMarcaPaginas from "../../../components/Estudar/Ver_Registro_Diario/Caixa_Marca_Paginas/CaixaMarcaPaginas";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";
import Input from "../../../components/Gerais/Input/Input";
import OpcaoHumor from "../../../components/Estudar/Registro_Diario/Opcao_Humor/OpcaoHumor";
import CardHistoricoDiario from "../../../components/Estudar/Registro_Diario/CardHistoricoDiario/CardHistoricoDiario.jsx";
import iconePesquisa from "../../../img/icones/Pesquisar.svg";
import iconeCalendario from "../../../img/icones/calendarioIcone.svg";
import iconeSeta from "../../../img/icones/setaEsquerdaEscuraIcone.svg";
import iconeInstituicao from "../../../img/icones/instituicaoIcone.svg";
import iconeFolha from "../../../img/icones/folhas/varianteTRES.svg";
import iconeAtualizar from "../../../img/icones/repetirIcone.svg";
import iconeLivro from "../../../img/icones/livroIcone.svg";
import iconePena from "../../../img/icones/penaIcone.svg";
import iconeEstrela from "../../../img/icones/EstrelaIcone.svg";

import {
  buscarRegistrosDiario,
  obterInstituicoes,
  obterMarcaPaginas,
  sincronizarMarcaPaginas,
  salvarMarcaPagina,
  excluirMarcaPagina,
  LISTA_HUMORES,
} from "../../../js/Rotas_ESTUDAR/Ver_Registros/rotas_VER_REGISTROS";
import { obterRegistrosDiario } from "../../../js/Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js";
import "./Ver_Registros.css";
import { escutarDadosOffline } from "../../../js/_cache/storage.js";

function VerRegistrosDiario() {
  const navigate = useNavigate();
  const [abaPainelDireito, setAbaPainelDireito] = useState("procurar");

  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");

  const [instituicoesDisponiveis, setInstituicoesDisponiveis] = useState([]);
  const [instituicoesSelecionadas, setInstituicoesSelecionadas] = useState([]);

  const [humorSelecionado, setHumorSelecionado] = useState([]);
  const [textoPesquisa, setTextoPesquisa] = useState("");
  const [apenasImportantes, setApenasImportantes] = useState(false);

  const [registrosFiltrados, setRegistrosFiltrados] = useState([]);
  const [pesquisaAtiva, setPesquisaAtiva] = useState(false);

  const [carregandoRegistros, setCarregandoRegistros] = useState(true);
  const [todosRegistros, setTodosRegistros] = useState([]);
  const [marcaPaginas, setMarcaPaginas] = useState([]);
  useEffect(() => {
    sincronizarMarcaPaginas()
      .then(setMarcaPaginas)
      .catch((e) => console.error(e));
  }, []);
  const [alvoDropAtivo, setAlvoDropAtivo] = useState(null);
  const [marcaPaginaEmEdicao, setMarcaPaginaEmEdicao] = useState(null);

  const livroRef = useRef(null);
  const temRegistros = todosRegistros.length > 0;

  const verificarRegistrosSalvos = useCallback(async () => {
    try {
      const lista = await obterRegistrosDiario();
      setTodosRegistros(Array.isArray(lista) ? lista : []);
    } catch {
      setTodosRegistros([]);
    } finally {
      setCarregandoRegistros(false);
    }
  }, []);

  const carregarInstituicoes = useCallback(async () => {
    const dadosApi = await obterInstituicoes();
    setInstituicoesDisponiveis(Array.isArray(dadosApi) ? dadosApi : []);
  }, []);

  useEffect(() => {
    carregarInstituicoes();
    verificarRegistrosSalvos();
  }, [carregarInstituicoes, verificarRegistrosSalvos]);

  const aplicarFiltros = useCallback(async () => {
    const parametrosFiltro = {
      texto: textoPesquisa,
      data_inicio: dataInicio || null,
      data_fim: dataFim || null,
      instituicoes:
        instituicoesSelecionadas.length > 0 ? instituicoesSelecionadas : null,
      humores: humorSelecionado.length > 0 ? humorSelecionado : null,
      apenasImportantes,
    };

    const resultadoAPI = await buscarRegistrosDiario(parametrosFiltro);

    setRegistrosFiltrados(resultadoAPI);
    setPesquisaAtiva(true);
  }, [
    textoPesquisa,
    dataInicio,
    dataFim,
    instituicoesSelecionadas,
    humorSelecionado,
    apenasImportantes,
  ]);

  useEffect(
    () =>
      escutarDadosOffline((recurso) => {
        if (recurso === "instituicoes" || recurso === "*") {
          carregarInstituicoes();
        }
        if (recurso === "marcaPaginasDiario" || recurso === "*") {
          setMarcaPaginas(obterMarcaPaginas());
        }
        if (
          recurso === "registrosDiario" ||
          recurso === "marcaPaginasDiario" ||
          recurso === "*"
        ) {
          verificarRegistrosSalvos();
          if (pesquisaAtiva) aplicarFiltros();
        }
      }),
    [
      pesquisaAtiva,
      aplicarFiltros,
      verificarRegistrosSalvos,
      carregarInstituicoes,
    ],
  );

  const formatarParaInput = (data) => {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  };

  const setFiltroHoje = () => {
    const hoje = new Date();
    const dataFormatada = formatarParaInput(hoje);
    setDataInicio(dataFormatada);
    setDataFim(dataFormatada);
  };

  const setFiltroEstaSemana = () => {
    const hoje = new Date();
    const diaSemana = hoje.getDay();
    const domingo = new Date(hoje);
    domingo.setDate(hoje.getDate() - diaSemana);
    const sabado = new Date(domingo);
    sabado.setDate(domingo.getDate() + 6);
    setDataInicio(formatarParaInput(domingo));
    setDataFim(formatarParaInput(sabado));
  };

  const setFiltroEsteMes = () => {
    const hoje = new Date();
    const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    setDataInicio(formatarParaInput(primeiroDia));
    setDataFim(formatarParaInput(ultimoDia));
  };

  const lidarComCliqueNoRegistro = (id) => {
    if (livroRef.current) {
      livroRef.current.virarParaRegistro(id);
    }
  };

  const abrirEdicaoRegistro = (item) => {
    if (item.origem === "avaliacao_aula" && item.instituicaoId != null) {
      const idInst = Number(item.instituicaoId);
      const instEncontrada = instituicoesDisponiveis.find(
        (inst) => Number(inst.id) === idInst,
      );
      const query = new URLSearchParams({
        instituicao: String(idInst),
        registro: String(item.id),
      }).toString();

      navigate(`/instituicao/avaliacaoAula?${query}`, {
        state: {
          instituicao: instEncontrada || {
            id: idInst,
            nome: item.instituicaoNome || "",
            foto: item.instituicaoLogo || "",
          },
          instituicaoId: idInst,
          aula: {
            id: item.aulaId ?? null,
            instituicaoId: idInst,
            nome: item.titulo || "",
          },
        },
      });
      return;
    }

    const query = new URLSearchParams({
      registro: String(item.id),
    }).toString();
    navigate(`/organizar/registroDiario?${query}`);
  };

  const obterAlvoDropLivro = useCallback((clientX, clientY) => {
    return livroRef.current?.obterAlvoDrop?.(clientX, clientY) || null;
  }, []);

  const lidarSalvarMarcaPagina = async (dados) => {
    await salvarMarcaPagina(dados);
    setMarcaPaginas(obterMarcaPaginas());
  };

  const lidarExcluirMarcaPagina = async (registroIdOuId) => {
    await excluirMarcaPagina(registroIdOuId);
    setMarcaPaginas(obterMarcaPaginas());
  };

  const totalMarcadosValidos = marcaPaginas.filter((mp) =>
    todosRegistros.some((r) => String(r.id) === String(mp.registroId)),
  ).length;

  return (
    <div className="paginaVerRegistros">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>
      <div className="containerConteudoVerRegistros">
        <div className="esquerdaVerRegistros liquid">
          <AnimatePresence mode="wait">
            {carregandoRegistros ? (
              <motion.div
                key="carregando-livro"
                className="caixaSemRegistrosLivro liquid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <p className="descricaoSemRegistrosLivro">
                  Carregando seus registros...
                </p>
              </motion.div>
            ) : temRegistros ? (
              <motion.div
                key="livro-diario"
                className="wrapperLivroDiario"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <LivroDiario
                  ref={livroRef}
                  marcaPaginas={marcaPaginas}
                  alvoDropAtivo={alvoDropAtivo}
                  aoEditarMarcaPagina={(mp) => setMarcaPaginaEmEdicao(mp)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="sem-registros-livro"
                className="caixaSemRegistrosLivro liquid"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="iconeSemRegistrosLivro">
                  <Icone
                    imagem={iconeLivro}
                    largura={"4.5rem"}
                    altura={"4.5rem"}
                  />
                </div>

                <div className="textosSemRegistrosLivro">
                  <h2 className="tituloSemRegistrosLivro">
                    Seu diário ainda está em branco
                  </h2>
                  <p className="descricaoSemRegistrosLivro">
                    Você ainda não tem nenhum registro salvo. Comece escrevendo
                    sobre o seu dia para preencher as páginas do seu diário.
                  </p>
                </div>

                <button
                  type="button"
                  className="botaoCriarPrimeiroRegistro containerVerde"
                  onClick={() => navigate("/organizar/registroDiario")}
                >
                  <img src={iconePena} alt="" />
                  <span>Fazer primeiro registro</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="direitaVerRegistros liquid">
          <div className="seletorAbasVerRegistros liquid">
            <motion.span
              className="indicadorAbaVerRegistros containerVerde"
              initial={false}
              animate={{
                x: abaPainelDireito === "procurar" ? "0%" : "100%",
              }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />

            <button
              type="button"
              className={`abaPainelVerRegistros ${
                abaPainelDireito === "procurar" ? "ativa" : ""
              }`}
              onClick={() => setAbaPainelDireito("procurar")}
            >
              <span className="textoAbaVerRegistros">Procurar</span>
            </button>

            <button
              type="button"
              className={`abaPainelVerRegistros ${
                abaPainelDireito === "marcadores" ? "ativa" : ""
              }`}
              onClick={() => setAbaPainelDireito("marcadores")}
            >
              <span className="textoAbaVerRegistros">
                Marca-páginas
                {totalMarcadosValidos > 0 && (
                  <span className="badgeAbaVerRegistros">
                    {totalMarcadosValidos}
                  </span>
                )}
              </span>
            </button>
          </div>

          <header className="cabecalhoVerRegistros">
            <Icone
              imagem={
                abaPainelDireito === "procurar" ? iconePesquisa : iconeEstrela
              }
              largura={"3.5rem"}
              altura={"3.5rem"}
            />
            <div className="textosHeaderConteudoVerRegistros">
              <h1 className="textoGradiente">
                {abaPainelDireito === "procurar"
                  ? "Procurar registro"
                  : "Marca-páginas"}
              </h1>
              <p>
                {abaPainelDireito === "procurar"
                  ? "Procure por um momento específico."
                  : "Marque e revisite momentos importantes."}
              </p>
            </div>
          </header>

          {/* Mantém o modal de edição acessível mesmo quando o usuário estiver na aba Procurar */}
          {abaPainelDireito === "procurar" && (
            <CaixaMarcaPaginas
              ocultarCorpo={true}
              marcaPaginas={marcaPaginas}
              registros={todosRegistros}
              desabilitado={!temRegistros}
              obterAlvoDrop={obterAlvoDropLivro}
              aoAlterarAlvoDrop={setAlvoDropAtivo}
              aoSalvarMarcaPagina={lidarSalvarMarcaPagina}
              aoExcluirMarcaPagina={lidarExcluirMarcaPagina}
              aoIrParaRegistro={lidarComCliqueNoRegistro}
              edicaoExterna={marcaPaginaEmEdicao}
              aoLimparEdicaoExterna={() => setMarcaPaginaEmEdicao(null)}
            />
          )}

          <AnimatePresence mode="wait" initial={false}>
            {abaPainelDireito === "procurar" ? (
              <motion.div
                key="conteudo-procurar"
                className="conteudoFiltrosScroll scroll-liquid"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <Input
                  tipo={"texto"}
                  placeholder={"O que você está procurando"}
                  imagem={iconePesquisa}
                  classeName={"inputPesquisaRegistro"}
                  valor={textoPesquisa}
                  aoAlterar={(e) => setTextoPesquisa(e.target.value)}
                />

                <div className="filtroApenasImportantes">
                  <Input
                    tipo="selecao"
                    titulo="Apenas registros marcados"
                    imagem={iconeEstrela}
                    valor={apenasImportantes}
                    aoAlterar={() => setApenasImportantes((prev) => !prev)}
                  />
                </div>

                <div className="containerLinha marginTopoExtra">
                  <Icone
                    imagem={iconeCalendario}
                    altura={"3rem"}
                    largura={"3rem"}
                  />
                  <p className="textoLinhaInput">Quando aconteceu?</p>
                </div>
                <div className="containerDatasPesquisa">
                  <div className="slotDataInput">
                    <Input
                      tipo={"data"}
                      titulo="De"
                      valor={dataInicio}
                      aoAlterar={(e) => setDataInicio(e.target.value)}
                    />
                  </div>
                  <img src={iconeSeta} alt="Até" className="setaDivisaoData" />
                  <div className="slotDataInput">
                    <Input
                      tipo={"data"}
                      titulo="Até"
                      valor={dataFim}
                      aoAlterar={(e) => setDataFim(e.target.value)}
                    />
                  </div>
                </div>
                <div className="containerFiltrosRapidosData">
                  <button
                    type="button"
                    className="botaoFiltroRapido liquid"
                    onClick={setFiltroHoje}
                  >
                    Hoje
                  </button>
                  <button
                    type="button"
                    className="botaoFiltroRapido liquid"
                    onClick={setFiltroEstaSemana}
                  >
                    Esta semana
                  </button>
                  <button
                    type="button"
                    className="botaoFiltroRapido liquid"
                    onClick={setFiltroEsteMes}
                  >
                    Este mês
                  </button>
                </div>
                <div className="containerLinha marginTopoExtra">
                  <Icone
                    imagem={iconeInstituicao}
                    altura={"3rem"}
                    largura={"3rem"}
                  />
                  <p className="textoLinhaInput">Foi em alguma instituição?</p>
                </div>
                <Input
                  tipo={"multiselect"}
                  placeholder="Selecione a instituição"
                  imagem={iconeInstituicao}
                  opcoes={instituicoesDisponiveis}
                  valor={instituicoesSelecionadas}
                  aoAlterar={(e) => setInstituicoesSelecionadas(e.target.value)}
                  classeName={"inputInstituicao"}
                />
                <div className="containerLinha marginTopoExtra">
                  <Icone imagem={iconeFolha} altura={"3rem"} largura={"3rem"} />
                  <p className="textoLinhaInput">
                    Como você estava se sentindo?
                  </p>
                </div>
                <div className="containerLinhaHumoresPesquisa">
                  {LISTA_HUMORES.map((tipoHumor) => (
                    <OpcaoHumor
                      key={tipoHumor}
                      tipo={tipoHumor}
                      ativo={humorSelecionado.includes(tipoHumor)}
                      onClick={() => {
                        setHumorSelecionado((prev) =>
                          prev.includes(tipoHumor)
                            ? prev.filter((h) => h !== tipoHumor)
                            : [...prev, tipoHumor],
                        );
                      }}
                    />
                  ))}
                </div>
                <div className="containerBotaoFiltrar">
                  <button
                    type="button"
                    className="botaoFiltrar containerVerde"
                    onClick={aplicarFiltros}
                  >
                    Buscar Registros
                  </button>
                </div>
                <AnimatePresence>
                  {pesquisaAtiva && (
                    <motion.div
                      className="containerResultadosPesquisa"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="containerLinha tituloResultados">
                        <Icone
                          imagem={iconeAtualizar}
                          altura={"2.5rem"}
                          largura={"2.5rem"}
                        />
                        <p className="textoLinhaInput">Registros</p>
                      </div>
                      <AnimatePresence mode="popLayout">
                        {registrosFiltrados.length > 0 ? (
                          registrosFiltrados.map((item, index) => (
                            <motion.div
                              key={item.id}
                              layout
                              initial={{ opacity: 0, y: 15, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={{
                                duration: 0.35,
                                delay: index * 0.08,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              onClick={() => lidarComCliqueNoRegistro(item.id)}
                            >
                              <CardHistoricoDiario
                                itemHistorico={item}
                                aoAbrir={() => abrirEdicaoRegistro(item)}
                              />
                            </motion.div>
                          ))
                        ) : (
                          <motion.div
                            key="vazio"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.22 }}
                            className="caixaNenhumResultadoFiltro liquid"
                          >
                            <p className="tituloNenhumResultadoFiltro">
                              {temRegistros
                                ? "Nenhum registro encontrado"
                                : "Nenhum registro salvo ainda"}
                            </p>
                            <p className="textoNenhumResultado">
                              {temRegistros
                                ? "Tente ajustar os filtros para encontrar o momento procurado."
                                : "Assim que você criar seu primeiro registro, ele aparecerá aqui."}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="conteudo-marcadores"
                className="conteudoPainelMarcadores"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <CaixaMarcaPaginas
                  marcaPaginas={marcaPaginas}
                  registros={todosRegistros}
                  desabilitado={!temRegistros}
                  obterAlvoDrop={obterAlvoDropLivro}
                  aoAlterarAlvoDrop={setAlvoDropAtivo}
                  aoSalvarMarcaPagina={lidarSalvarMarcaPagina}
                  aoExcluirMarcaPagina={lidarExcluirMarcaPagina}
                  aoIrParaRegistro={lidarComCliqueNoRegistro}
                  edicaoExterna={marcaPaginaEmEdicao}
                  aoLimparEdicaoExterna={() => setMarcaPaginaEmEdicao(null)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default VerRegistrosDiario;
