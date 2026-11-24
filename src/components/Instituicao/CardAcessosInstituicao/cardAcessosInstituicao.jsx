import "./cardAcessosInstituicao.css";

import RaioIcone from "../../../img/icones/raioIcone.svg";
import EstrelaIcone from "../../../img/icones/EstrelaIcone.svg";
import LacoIcone from "../../../img/icones/LacoIcone.svg";
import CalendarioIcone from "../../../img/icones/calendarioIcone.svg";
import DenunciaIcone from "../../../img/icones/DenunciaIcone.svg";
import SetaIcone from "../../../img/icones/SetaAvancarDireitaEscura.svg";

import { useNavigate, useLocation } from "react-router-dom";
import Icone from "../../Gerais/Icone/Icone.jsx";

const ACESSOS = [
    {
        id: "avaliar",
        titulo: "Avaliar aulas",
        descricao: "Sua opinião faz a diferença",
        icone: EstrelaIcone,
        rota: "/instituicao/avaliarAulas"
    },
    {
        id: "apoio",
        titulo: "Pontos de apoio",
        descricao: "Encontre ajuda perto de você",
        icone: LacoIcone,
        rota: "/instituicao/pontosApoio"
    },
    {
        id: "eventos",
        titulo: "Eventos",
        descricao: "Veja o que está acontecendo",
        icone: CalendarioIcone,
        rota: "/instituicao/noticias"
    },
    {
        id: "denuncia",
        titulo: "Denúncia",
        descricao: "Contribua para um ambiente seguro",
        icone: DenunciaIcone,
        rota: "/instituicao/denuncia"
    }
];

function CardAcessosdaInstituicao({
    instituicao,
    onAbrirAcesso,
    onAbrirEventos
}) {
    const navigate = useNavigate();
    const location = useLocation();

    const handleAbrirAcesso = (acesso) => {
        onAbrirAcesso?.(acesso);

        if (acesso.id === "eventos") {
            if (onAbrirEventos) {
                onAbrirEventos(instituicao);
                return;
            }

            const idInstituicao = Number(instituicao?.id);
            navigate(acesso.rota, {
                state: {
                    ...location.state,
                    instituicaoIdFiltro: Number.isNaN(idInstituicao)
                        ? null
                        : idInstituicao
                }
            });
            return;
        }

        navigate(acesso.rota, {
            state: {
                ...location.state,
                instituicao
            }
        });
    };

    return (
        <div className="opcoes-acessos">
            <header className="header-acessos">
                <Icone imagem={RaioIcone} largura="5.4vh" altura="5.4vh" />
                <h2 className="titulo-acessos">Acessos</h2>
            </header>

            <ul className="acessos-lista">
                {ACESSOS.map((acesso) => (
                    <li key={acesso.id} className="acesso-item liquid">
                        <button
                            type="button"
                            className="acesso-botao"
                            onClick={() => handleAbrirAcesso(acesso)}
                        >
                            <Icone imagem={acesso.icone} largura="4.8vh" altura="4.8vh" />

                            <span className="acesso-textos">
                                <span className="acesso-titulo">{acesso.titulo}</span>
                                <span className="acesso-descricao">{acesso.descricao}</span>
                            </span>

                            <img src={SetaIcone} alt="" className="acesso-seta" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default CardAcessosdaInstituicao;