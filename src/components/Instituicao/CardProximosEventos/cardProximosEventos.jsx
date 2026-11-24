import "./cardProximosEventos.css";

import CalendarioIcone from "../../../img/icones/calendarioIcone.svg";
import SetaIcone from "../../../img/icones/SetaAvancarDireitaEscura.svg";

import Icone from "../../Gerais/Icone/Icone.jsx";

const MESES_ABREV = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

function extrairDiaMes(dataIso, diaProp, mesProp) {
    if (diaProp && mesProp) {
        return { dia: diaProp, mes: mesProp };
    }
    if (!dataIso) return { dia: "--", mes: "" };

    const [, mes, dia] = dataIso.split("-").map(Number);
    const nomeMes = MESES_ABREV[mes - 1] || "";
    return { dia: dia || "--", mes: nomeMes };
}

function CardProximosEventos({ eventos = [], carregando = false, onAbrirEvento }) {
    if (carregando) {
        return (
            <div className="proximos-eventos eventos-skeleton">
                <div className="eventos-skeleton-onda" />
                <header className="proximos-eventos-cabecalho">
                    <div className="eventos-skeleton-bloco" style={{ width: "5.4vh", height: "5.4vh", borderRadius: "50%" }} />
                    <div className="eventos-skeleton-bloco" style={{ width: "45%", height: "1.6rem" }} />
                </header>
                <div className="proximos-eventos-lista" style={{ gap: "1.2vh" }}>
                    <div className="evento-item liquid eventos-skeleton-bloco" style={{ height: "8.5vh" }} />
                    <div className="evento-item liquid eventos-skeleton-bloco" style={{ height: "8.5vh" }} />
                </div>
            </div>
        );
    }

    return (
        <div className="proximos-eventos">
            <header className="proximos-eventos-cabecalho">
                <Icone imagem={CalendarioIcone} largura="5.4vh" altura="5.4vh" />
                <h2 className="proximos-eventos-titulo">Próximos eventos</h2>
            </header>

            {eventos.length === 0 ? (
                <div className="proximos-eventos-vazio-container liquid">
                    <p className="proximos-eventos-vazio">Nenhum evento por enquanto.</p>
                </div>
            ) : (
                <ul className="proximos-eventos-lista">
                    {eventos.map((evento) => {
                        const { dia, mes } = extrairDiaMes(evento.data, evento.dia, evento.mes);

                        return (
                            <li key={evento.id} className="evento-item liquid">
                                <button
                                    type="button"
                                    className="evento-botao"
                                    onClick={() => onAbrirEvento?.(evento)}
                                    aria-label={`Abrir ${evento.titulo}`}
                                >
                                    <div className="evento-data liquid">
                                        <strong className="evento-dia">{dia}</strong>
                                        <span className="evento-mes">{mes}</span>
                                    </div>

                                    <div className="evento-info">
                                        <div className="evento-titulo-linha">
                                            <h3 className="evento-titulo">{evento.titulo}</h3>

                                            {evento.tipo && (
                                                <span className="evento-tipo liquid">
                                                    {evento.tipo}
                                                </span>
                                            )}
                                        </div>

                                        <p className="evento-detalhes">
                                            {evento.horarioInicio} - {evento.horarioFim}
                                            {evento.local && ` • ${evento.local}`}
                                        </p>
                                    </div>

                                    <span className="evento-seta" aria-hidden="true">
                                        <img src={SetaIcone} alt="" className="evento-seta-img" />
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default CardProximosEventos;