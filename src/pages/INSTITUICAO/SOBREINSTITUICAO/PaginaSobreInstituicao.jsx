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
  obterInstituicaoId,
  obterNoticiasInstituicao,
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
  const [participacao, setParticipacao] = useState(null);
  const [aulas, setAulas] = useState([]);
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

        const idAlvo = id ?? instituicaoEstado?.id ?? 1;

        let dadosInst = instituicaoEstado;
        if (dadosInst?.integrado || !dadosInst || Number(dadosInst.id) !== Number(idAlvo)) {
          dadosInst = await obterInstituicaoId(idAlvo);
        }

        const [dadosParticipacao, listaAulas, listaNoticias] =
          await Promise.all([
            obterParticipacaoInstituicao(dadosInst?.id || idAlvo),
            obterAulasInstituicao(dadosInst?.id || idAlvo),
            obterNoticiasInstituicao(dadosInst?.id || idAlvo),
          ]);

        if (ativo) {
          setInstituicaoDados(dadosInst || null);
          setParticipacao(dadosParticipacao || null);
          setAulas(Array.isArray(listaAulas) ? listaAulas : []);
          setNoticias(Array.isArray(listaNoticias) ? listaNoticias : []);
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
    const timer=setInterval(async()=>{try{const alvo=id??instituicaoEstado?.id;if(!alvo)return;const [inst,aulas,news]=await Promise.all([obterInstituicaoId(alvo),obterAulasInstituicao(alvo),obterNoticiasInstituicao(alvo)]);if(ativo){setInstituicaoDados(inst);setAulas(aulas||[]);setNoticias(news||[]);}}catch{}},5000);
    return () => {clearInterval(timer);
      ativo = false;
    };
  }, [id, instituicaoEstado]);

  const handleNotificacoes = (instituicao) => {
    console.log("Notificações de:", instituicao?.nome);
  };

  const handleRemover = (instituicao) => {
    console.log("Removendo:", instituicao?.nome);
  };

  const handleAbrirAula = (aula) => {
    console.log("Abrindo aula:", aula.nome);
  };

  const handleAbrirEvento = async (evento) => {
    if (!evento?.id) return;

    if (evento.nova) {
      setNoticias((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(evento.id)
            ? { ...item, nova: false }
            : item,
        ),
      );
      await marcarNoticiaComoLida(evento.id);
    }

    navigate(`/instituicao/noticias/detalhesNoticia/${evento.id}`, {
      state: {
        ...location.state,
        noticia: { ...evento, nova: false },
      },
    });
  };

  const handleAbrirEventosInstituicao = () => {
    const idInstituicao = Number(
      instituicaoDados?.id ?? instituicaoEstado?.id ?? id,
    );

    navigate("/instituicao/noticias", {
      state: {
        ...location.state,
        instituicaoIdFiltro: Number.isNaN(idInstituicao)
          ? null
          : idInstituicao,
      },
    });
  };

  return (
    <div className="paginaSobreInstiuicao">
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