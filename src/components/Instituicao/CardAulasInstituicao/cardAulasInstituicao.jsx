import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import RelogioIcone from "../../../img/icones/relogioIcone.svg";
import ChapeuIcone from "../../../img/icones/chapeuIcone.svg";
import ChapeuGraduacaoIcone from "../../../img/icones/ChapeuGraduacao.svg";
import AvancarIcone from "../../../img/icones/SetaAvancarDireitaEscura.svg";

import "./cardAulasInstituicao.css";
import Icone from "../../Gerais/Icone/Icone.jsx";

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function converterHorarioParaMinutos(horarioStr = "00:00") {
    const [h, m] = horarioStr.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
}

function formatarDataAmigavel(dataIso) {
    if (!dataIso) return "";
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const [ano, mes, dia] = dataIso.split("-").map(Number);
    if (!ano || !mes || !dia) return "";

    const dataAlvo = new Date(ano, mes - 1, dia);
    dataAlvo.setHours(0, 0, 0, 0);

    const diffDias = Math.round((dataAlvo - hoje) / (1000 * 60 * 60 * 24));

    if (diffDias === 0) return "Hoje";
    if (diffDias === 1) return "Amanhã";

    const nomeDia = DIAS_SEMANA[dataAlvo.getDay()];
    return `${nomeDia}, ${dia}`;
}

function selecionarProximaAula(aulas) {
    if (!aulas) return null;
    if (!Array.isArray(aulas)) return aulas;
    if (aulas.length === 0) return null;

    const agora = new Date();
    const hojeIso = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
    const minutosAtuais = agora.getHours() * 60 + agora.getMinutes();

    const ordenadas = [...aulas].sort((a, b) => {
        const chaveA = `${a.data || ""}T${a.horarioInicio || "00:00"}`;
        const chaveB = `${b.data || ""}T${b.horarioInicio || "00:00"}`;
        return chaveA.localeCompare(chaveB);
    });

    const proxima = ordenadas.find((item) => {
        if (!item.data) {
            return converterHorarioParaMinutos(item.horarioFim) >= minutosAtuais;
        }
        if (item.data > hojeIso) return true;
        if (item.data === hojeIso) {
            return converterHorarioParaMinutos(item.horarioFim) >= minutosAtuais;
        }
        return false;
    });

    return proxima || ordenadas[0];
}

function CardAulasInstituicaoComp({ aulas, carregando = false, onAbrirAula }) {
    const navigate = useNavigate();

    const aulaAtual = useMemo(() => selecionarProximaAula(aulas), [aulas]);

    if (carregando) {
        return (
            <div className="aulas-instituicao aulas-skeleton">
                <div className="aulas-skeleton-onda" />
                <header className="aulas-cabecalho">
                    <div className="aulas-skeleton-bloco aulas-skeleton-icone-topo" />
                    <div className="aulas-skeleton-bloco aulas-skeleton-titulo" />
                </header>
                <div className="aulas-conteudo">
                    <div className="aulas-coluna">
                        <div className="aulas-card liquid aulas-skeleton-bloco" />
                        <div className="aulas-card liquid aulas-skeleton-bloco" />
                    </div>
                    <div className="aulas-proxima liquid aulas-skeleton-bloco" />
                </div>
            </div>
        );
    }

    if (!aulaAtual) {
        return (
            <div className="aulas-instituicao">
                <header className="aulas-cabecalho">
                    <Icone imagem={ChapeuGraduacaoIcone} largura="5.4vh" altura="5.4vh" />
                    <h2 className="aulas-titulo">Aulas</h2>
                </header>
                <div className="aulas-vazio liquid">
                    <p className="aulas-card-texto">Nenhuma aula encontrada para esta instituição.</p>
                </div>
            </div>
        );
    }

    const { materia, horarioInicio, horarioFim, turno, data, proximaAula } = aulaAtual;
    const textoHorario = `${horarioInicio} - ${horarioFim}${turno ? `, ${turno}` : ""}`;
    const textoExibicaoData = formatarDataAmigavel(data);

    const abrirAvaliacao = () => {
        if (!proximaAula) return;
        onAbrirAula?.(proximaAula);
        navigate("/instituicao/avaliacaoAula", {
            state: {
                aula: proximaAula,
                materia,
                data
            }
        });
    };

    return (
        <div className="aulas-instituicao">
            <header className="aulas-cabecalho">
                <Icone imagem={ChapeuGraduacaoIcone} largura="5.4vh" altura="5.4vh" />
                <div className="aulas-titulo-linha-container">
                    <h2 className="aulas-titulo">Aulas</h2>
                    {textoExibicaoData && (
                        <span className="aulas-badge-dia liquid">{textoExibicaoData}</span>
                    )}
                </div>
            </header>

            <div className="aulas-conteudo">
                <div className="aulas-coluna">
                    <div className="aulas-card liquid">
                        <Icone imagem={ChapeuGraduacaoIcone} largura="4.4vh" altura="4.4vh" />
                        <p className="aulas-card-texto">{materia}</p>
                    </div>

                    <div className="aulas-card liquid">
                        <Icone imagem={RelogioIcone} largura="4.4vh" altura="4.4vh" />
                        <p className="aulas-card-texto">{textoHorario}</p>
                    </div>
                </div>

                <div
                    role={proximaAula ? "button" : undefined}
                    tabIndex={proximaAula ? 0 : undefined}
                    className={`aulas-proxima liquid ${proximaAula ? "aulas-proxima-interativa" : ""}`}
                    onClick={abrirAvaliacao}
                    onKeyDown={(e) => {
                        if (proximaAula && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            abrirAvaliacao();
                        }
                    }}
                >
                    <Icone imagem={ChapeuIcone} largura="4.6vh" altura="4.6vh" />

                    <div className="aulas-proxima-conteudo">
                        <span className="aulas-proxima-rotulo">Próxima aula</span>

                        {proximaAula ? (
                            <>
                                <h3 className="aulas-proxima-titulo">{proximaAula.nome}</h3>

                                <div className="aulas-proxima-horario">
                                    <Icone imagem={RelogioIcone} largura="3vh" altura="3vh" />
                                    <span>
                                        {proximaAula.horarioInicio} - {proximaAula.horarioFim}
                                    </span>
                                </div>
                            </>
                        ) : (
                            <h3 className="aulas-proxima-titulo">Nenhuma aula agendada</h3>
                        )}
                    </div>

                    {proximaAula && (
                        <div className="aulas-seta" aria-hidden="true">
                            <img src={AvancarIcone} alt="" className="aulas-seta-img" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CardAulasInstituicaoComp;