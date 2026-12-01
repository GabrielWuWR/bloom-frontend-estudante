import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import "../../ESTUDAR/ANOTACOES/Anotacoes.css";
import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";

import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import "./PaginaSobreInstituicao.css";
import CardBannerInstituicao from "../../../components/Instituicao/CardBannerInstituicao/cardBannerInstituicao.jsx";
import CardProximosEventos from "../../../components/Instituicao/CardProximosEventos/cardProximosEventos.jsx";
import CardAcessosdaInstituicao from "../../../components/Instituicao/CardAcessosInstituicao/cardAcessosInstituicao.jsx";
import CardSuaParticipacao from "../../../components/Instituicao/CardSuaParticipacao/cardSuaParticipacao.jsx";
import CardAulasInstituicaoComp from "../../../components/Instituicao/CardAulasInstituicao/cardAulasInstituicao.jsx";

import {
  sairDaInstituicao,
  obterInstituicaoId,
  obterProximosEventosInstituicao,
  obterParticipacaoInstituicao,
  obterAulasInstituicao,
  marcarNoticiaComoLida,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

function Pagina_SobreInstituicao() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const instituicaoEstado = location.state?.instituicao;

  const [instituicaoDados, setInstituicaoDados] = useState(
    instituicaoEstado || null,
  );
  const [sairAlvo, setSairAlvo] = useState(null),
    [saindo, setSaindo] = useState(false),
    [erroSaida, setErroSaida] = useState("");
  const [participacao, setParticipacao] = useState(null);
  const [aulas, setAulas] = useState([]);
  const [falhaAulas, setFalhaAulas] = useState(false),
    [falhaEventos, setFalhaEventos] = useState(false);
  const [noticias, setNoticias] = useState([]);

  const [carregandoBanner, setCarregandoBanner] = useState(!instituicaoEstado);
  const [carregandoParticipacao, setCarregandoParticipacao] = useState(true);
  const [carregandoAulas, setCarregandoAulas] = useState(true);
  const [carregandoNoticias, setCarregandoNoticias] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarDadosPagina() {
      try {
        setCarregandoBanner(true);
        setCarregandoParticipacao(true);
        setCarregandoAulas(true);
        setCarregandoNoticias(true);

        const idAlvo = id ?? instituicaoEstado?.id ?? null;

        let dadosInst = instituicaoEstado;
        if (
          dadosInst?.integrado ||
          !dadosInst ||
          Number(dadosInst.id) !== Number(idAlvo)
        ) {
          dadosInst = await obterInstituicaoId(idAlvo);
        }

        const resultados = await Promise.allSettled([
          obterParticipacaoInstituicao(dadosInst?.id || idAlvo),
          obterAulasInstituicao(dadosInst?.id || idAlvo),
          obterProximosEventosInstituicao(dadosInst?.id || idAlvo),
        ]);
        if (ativo) {
          setFalhaAulas(resultados[1].status === "rejected");
          setFalhaEventos(resultados[2].status === "rejected");
          setInstituicaoDados(dadosInst);
          if (resultados[0].status === "fulfilled")
            setParticipacao(resultados[0].value);
          if (resultados[1].status === "fulfilled")
            setAulas(resultados[1].value);
          if (resultados[2].status === "fulfilled")
            setNoticias(resultados[2].value);
          resultados
            .filter((x) => x.status === "rejected")
            .forEach((x) =>
              console.warn("Bloom: recurso institucional", x.reason?.message),
            );
        }
      } catch (erro) {
        console.error(
          "Erro ao carregar dados da página sobre instituição:",
          erro,
        );
        if (ativo && instituicaoEstado) {
          setInstituicaoDados(instituicaoEstado);
        }
      } finally {
        if (ativo) {
          setCarregandoBanner(false);
          setCarregandoParticipacao(false);
          setCarregandoAulas(false);
          setCarregandoNoticias(false);
        }
      }
    }

    carregarDadosPagina();
    let atualizando = false;
    const timer = setInterval(async () => {
      if (atualizando || document.hidden) return;
      atualizando = true;
      try {
        const alvo = id ?? instituicaoEstado?.id;
        if (!alvo) return;
        const rs = await Promise.allSettled([
          obterInstituicaoId(alvo),
          obterAulasInstituicao(alvo),
          obterProximosEventosInstituicao(alvo),
        ]);
        if (ativo) {
          setFalhaAulas(rs[1].status === "rejected");
          setFalhaEventos(rs[2].status === "rejected");
          if (rs[0].status === "fulfilled") setInstituicaoDados(rs[0].value);
          if (rs[1].status === "fulfilled") setAulas(rs[1].value);
          if (rs[2].status === "fulfilled") setNoticias(rs[2].value);
        }
      } finally {
        atualizando = false;
      }
    }, 20000);
    return () => {
      clearInterval(timer);
      ativo = false;
    };
  }, [id, instituicaoEstado]);

  const handleNotificacoes = (instituicao) => {
    console.log("Notificações de:", instituicao?.nome);
  };

  const handleRemover = (instituicao) => {
    if (instituicao?.id) {
      setErroSaida("");
      setSairAlvo(instituicao);
    }
  };
  const fechar = () => {
    if (!saindo) setSairAlvo(null);
  };
  const confirmarSaida = async () => {
    if (!sairAlvo || saindo) return;
    setSaindo(true);
    try {
      await sairDaInstituicao(sairAlvo.id);
      setSairAlvo(null);
      navigate("/instituicao", { replace: true });
    } catch (e) {
      setErroSaida(e.message);
    } finally {
      setSaindo(false);
    }
  };

  const handleAbrirAula = (aula) => {
    navigate("/instituicao/avaliarAulas", {
      state: { ...location.state, instituicao: instituicaoDados },
    });
  };

  const handleAbrirEvento = async (evento) => {
    if (!evento?.id) return;

    if (!evento.somenteEvento && evento.nova) {
      setNoticias((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(evento.id)
            ? { ...item, nova: false }
            : item,
        ),
      );
      try {
        await marcarNoticiaComoLida(evento.id);
      } catch {}
    }

    navigate(
      `/instituicao/noticias/detalhesNoticia/${evento.id}${evento.somenteEvento ? "?evento=1" : ""}`,
      {
        state: {
          ...location.state,
          noticia: { ...evento, nova: false },
        },
      },
    );
  };

  const handleAbrirEventosInstituicao = () => {
    const idInstituicao = Number(
      instituicaoDados?.id ?? instituicaoEstado?.id ?? id,
    );

    navigate("/instituicao/noticias", {
      state: {
        ...location.state,
        instituicaoIdFiltro: Number.isNaN(idInstituicao) ? null : idInstituicao,
      },
    });
  };

  return (
    <div className="paginaSobreInstiuicao">
      {createPortal(
        <AnimatePresence>
          {sairAlvo && (
            <motion.div
              className="backdropModalAnotacoes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={fechar}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="tituloSairInstituicao"
                className="modalExcluirAnotacoes liquid"
                initial={{ scale: 0.94, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="iconeModalExcluirAnotacoes" aria-hidden="true">
                  !
                </div>
                <h2
                  className="tituloModalExcluirAnotacoes"
                  id="tituloSairInstituicao"
                >
                  Sair da instituição?
                </h2>
                <p className="descricaoModalExcluirAnotacoes">
                  Você realmente deseja sair de {sairAlvo.nome}? Seu vínculo
                  será encerrado e você perderá acesso aos recursos
                  institucionais vinculados.
                </p>
                {erroSaida && <p role="alert">{erroSaida}</p>}
                <div className="acoesModalExcluirAnotacoes">
                  <button
                    autoFocus
                    type="button"
                    className="botaoCancelarModalAnotacoes liquid"
                    onClick={fechar}
                    disabled={saindo}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="botaoConfirmarModalAnotacoes"
                    onClick={confirmarSaida}
                    disabled={saindo}
                  >
                    {saindo ? "Saindo..." : "Sair"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoBannerInstituicao">
        <CardBannerInstituicao
          instituicao={instituicaoDados}
          carregando={carregandoBanner}
          onNotificacoes={handleNotificacoes}
          onRemover={handleRemover}
        />
      </div>

      <div className="container-SobreInstituicao-conteudo">
        <div className="containerSuaParticipacaoAulas">
          <div className="containerParticipacaoAulas liquid">
            <CardSuaParticipacao
              participacao={participacao}
              carregando={carregandoParticipacao}
            />
          </div>
          <div className="container-AulasInstituicao liquid">
            <CardAulasInstituicaoComp
              aulas={aulas}
              falha={falhaAulas}
              carregando={carregandoAulas}
              onAbrirAula={handleAbrirAula}
            />
          </div>
        </div>

        <div className="ContainerAcessoEProximosRegistros">
          <div className="containerAcessos liquid">
            <CardAcessosdaInstituicao
              instituicao={instituicaoDados}
              onAbrirEventos={handleAbrirEventosInstituicao}
            />
          </div>
          <div className="ContainerProximosRegistros liquid">
            <CardProximosEventos
              eventos={noticias}
              falha={falhaEventos}
              carregando={carregandoNoticias}
              onAbrirEvento={handleAbrirEvento}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pagina_SobreInstituicao;
