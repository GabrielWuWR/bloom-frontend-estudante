import CalendarioIcone from "../../../img/icones/calendarioIcone.svg";
import FolhaIcone from "../../../img/icones/folhaBrancaIcone.svg";
import EstrelaIcone from "../../../img/icones/EstrelaIcone.svg";

import "./cardSuaParticipacao.css";

import Icone from "../../Gerais/Icone/Icone.jsx";

const MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

function formatarDesde(data) {
    if (!data) return "";
    const [somenteData] = String(data).split("T");
    const [ano, mes, dia] = somenteData.split("-");

    if (!ano || !mes) return "";

    if (dia) {
        return `${dia.padStart(2, "0")}/${mes.padStart(2, "0")}/${ano}`;
    }

    const nomeDoMes = MESES[Number(mes) - 1];
    return nomeDoMes ? `${nomeDoMes} ${ano}` : "";
}

function CardSuaParticipacao({ participacao, carregando = false }) {
    if (carregando) {
        return (
            <div className="sua-participacao participacao-skeleton">
                <div className="participacao-skeleton-onda" />
                <header className="participacao-cabecalho">
                    <div className="participacao-skeleton-bloco" style={{ width: "5.4vh", height: "5.4vh", borderRadius: "50%" }} />
                    <div className="participacao-skeleton-bloco" style={{ width: "45%", height: "1.6rem" }} />
                </header>
                <div className="participacao-cards">
                    <div className="participacao-card liquid participacao-skeleton-bloco" />
                    <div className="participacao-card liquid participacao-skeleton-bloco" />
                </div>
            </div>
        );
    }

    if (!participacao) return null;

    const { desde } = participacao;
    const nivel = participacao.nivel ?? 0;
    const pontos = participacao.pontos ?? 0;
    const pontosProximoNivel = participacao.pontosProximoNivel ?? 100;

    const porcentagemBruta =
        pontosProximoNivel > 0 ? (pontos / pontosProximoNivel) * 100 : 0;

    const porcentagem = Math.min(100, Math.max(0, porcentagemBruta));

    return (
        <div className="sua-participacao">
            <header className="participacao-cabecalho">
                <Icone imagem={FolhaIcone} largura="5.4vh" altura="5.4vh" />
                <h2 className="participacao-titulo">Sua participação</h2>
            </header>

            <div className="participacao-cards">
                <div className="participacao-card liquid">
                    <Icone imagem={CalendarioIcone} largura="4.8vh" altura="4.8vh" />

                    <div className="participacao-conteudo">
                        <h3 className="participacao-card-titulo">
                            Desde {formatarDesde(desde)}
                        </h3>
                        <p className="participacao-texto">
                            Você faz parte dessa instituição desde essa data.
                        </p>
                    </div>
                </div>

                <div className="participacao-card liquid">
                    <Icone imagem={EstrelaIcone} largura="4.8vh" altura="4.8vh" />

                    <div className="participacao-conteudo">
                        <h3 className="participacao-card-titulo">Seu nível</h3>

                        <div className="nivel-linha">
                            <span className="nivel-numero">{nivel}</span>
                            <span className="nivel-pontos">
                                {pontos.toLocaleString("pt-BR")} de{" "}
                                {pontosProximoNivel.toLocaleString("pt-BR")} pts
                            </span>
                        </div>

                        <div
                            className="barra-nivel"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={pontosProximoNivel}
                            aria-valuenow={pontos}
                        >
                            <div
                                className="barra-nivel-preenchimento containerVerdeClaro"
                                style={{ width: `${porcentagem}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CardSuaParticipacao;