import "./cardBannerInstituicao.css";

import EscolaIcone from "../../../img/icones/escolaIcone.svg";
import Emailicone from "../../../img/icones/emailIcone.svg";
import LocalIcone from "../../../img/icones/LocalIcone.svg";
import TelefoneIcone from "../../../img/icones/telefoneIcone.svg";
import NotificacaoIcone from "../../../img/icones/NotificacaoIcone.svg";
import LixoIcone from "../../../img/icones/iconeLixo.svg";
import CertoIcone from "../../../img/icones/IconeCerto.svg";

import Icone from "../../Gerais/Icone/Icone.jsx";

function obterIniciais(nome = "") {
    const palavras = nome.trim().split(" ").filter(Boolean);
    if (palavras.length === 0) return "";
    if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase();
    return (palavras[0][0] + palavras[1][0]).toUpperCase();
}

function CardBannerInstituicao({
    instituicao,
    carregando = false,
    onNotificacoes,
    onRemover
}) {
    if (carregando) {
        return (
            <article className="banner-instituicao liquid banner-skeleton">
                <div className="banner-skeleton-onda" />
                <div className="banner-conteudo">
                    <div className="banner-anel-foto liquid">
                        <div className="banner-foto-interna banner-skeleton-bloco" />
                    </div>
                    <div className="banner-info banner-skeleton-info">
                        <div className="banner-skeleton-bloco banner-skeleton-titulo" />
                        <div className="banner-skeleton-bloco banner-skeleton-tipo" />
                        <div className="banner-contatos">
                            <div className="banner-skeleton-bloco banner-skeleton-chip" />
                            <div className="banner-skeleton-bloco banner-skeleton-chip" />
                            <div className="banner-skeleton-bloco banner-skeleton-chip" />
                        </div>
                    </div>
                </div>
            </article>
        );
    }

    if (!instituicao) return null;

    const {
        nome = "Instituição",
        tipo,
        local,
        email,
        telefone,
        verificada = true,
        foto,
        fundo
    } = instituicao;

    return (
        <article className="banner-instituicao liquid">
            {fundo && (
                <div
                    className="banner-fundo"
                    style={{ backgroundImage: `url(${fundo})` }}
                    aria-hidden="true"
                />
            )}

            <div className="banner-conteudo">
                <div className="banner-anel-foto liquid">
                    <div className="banner-foto-interna">
                        {foto ? (
                            <img
                                src={foto}
                                alt={`Foto de ${nome}`}
                                className="banner-foto-img"
                            />
                        ) : (
                            <span className="banner-foto-iniciais">
                                {obterIniciais(nome)}
                            </span>
                        )}
                    </div>
                </div>

                <div className="banner-info">
                    <div className="banner-nome-linha">
                        <h2 className="banner-nome">{nome}</h2>

                        {verificada && (
                            <span className="banner-verificada" title="Instituição verificada">
                                <Icone imagem={CertoIcone} largura="2.2rem" altura="2.2rem" />
                            </span>
                        )}
                    </div>

                    {tipo && (
                        <div className="banner-tipo liquid">
                            <Icone imagem={EscolaIcone} largura="2.5rem" altura="2.5rem" />
                            <span>{tipo}</span>
                        </div>
                    )}

                    <ul className="banner-contatos">
                        {local && (
                            <li className="banner-chip liquid">
                                <Icone imagem={LocalIcone} largura="2.5rem" altura="2.5rem" />
                                <span>{local}</span>
                            </li>
                        )}

                        {email && (
                            <li className="banner-chip liquid">
                                <Icone imagem={Emailicone} largura="2.5rem" altura="2.5rem" />
                                <span>{email}</span>
                            </li>
                        )}

                        {telefone && (
                            <li className="banner-chip liquid">
                                <Icone imagem={TelefoneIcone} largura="2.5rem" altura="2.5rem" />
                                <span>{telefone}</span>
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            <div className="banner-acoes-capsula liquid">
                <button
                    type="button"
                    className="banner-acao"
                    onClick={() => onNotificacoes?.(instituicao)}
                    aria-label={`Notificações de ${nome}`}
                >
                    <Icone imagem={NotificacaoIcone} largura="3rem" altura="3rem" />
                </button>

                <button
                    type="button"
                    className="banner-acao"
                    onClick={() => onRemover?.(instituicao)}
                    aria-label={`Remover ${nome}`}
                >
                    <Icone imagem={LixoIcone} largura="3rem" altura="3rem" />
                </button>
            </div>
        </article>
    );
}

export default CardBannerInstituicao;