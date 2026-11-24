import { useState } from "react";

import "./cardEncontreRedesdeApoio.css";

import PessoasIcone from "../../../img/icones/pessoasIcone.svg";
import EstrelaIcone from "../../../img/icones/EstrelaIcone.svg";
import LocalizacaoIcone from "../../../img/icones/LocalIcone.svg";
import AvancarIcone from "../../../img/icones/SetaAvancarDireitaEscura.svg";
import LupaIcone from "../../../img/icones/Pesquisar.svg";

import Icone from "../../Gerais/Icone/Icone.jsx";
import Input from "../../Gerais/Input/Input.jsx";

const SKELETON_REDES = [1, 2, 3, 4];

function semAcento(texto = "") {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function CardEncontreRedesdeApoio({
    organizacoes = [],
    organizacaoSelecionadaId,
    carregando = false,
    onAbrirOrganizacao
}) {
    const [busca, setBusca] = useState("");

    const termo = semAcento(busca.trim());

    const filtradas = organizacoes.filter((organizacao) =>
        semAcento(`${organizacao.nome} ${organizacao.especialidade || ""}`).includes(termo)
    );

    function aoDigitar(eventoOuValor) {
        const texto =
            eventoOuValor?.target !== undefined
                ? eventoOuValor.target.value
                : eventoOuValor;
        setBusca(texto || "");
    }

    return (
        <div className="redes-apoio">
            <header className="redes-apoio-cabecalho">
                <Icone imagem={PessoasIcone} largura="3.8rem" altura="3.8rem" />

                <div className="redes-apoio-textos">
                    <h2 className="redes-apoio-titulo">Redes de apoio</h2>
                    <p className="redes-apoio-subtitulo">
                        Encontre organizações para te apoiar.
                    </p>
                </div>
            </header>

            <div className="redes-apoio-campo">
                <Input
                    tipo="texto"
                    placeholder="O que você está procurando?"
                    imagem={LupaIcone}
                    valor={busca}
                    aoAlterar={aoDigitar}
                />
            </div>

            {carregando ? (
                <ul className="redes-apoio-lista">
                    {SKELETON_REDES.map((item) => (
                        <li key={item} className="organizacao-item liquid redes-skeleton-card">
                            <div className="redes-skeleton-onda" />
                            <div className="organizacao-botao">
                                <div className="redes-skeleton-bloco redes-skeleton-img" />
                                <div className="organizacao-textos">
                                    <div className="redes-skeleton-bloco redes-skeleton-nome" />
                                    <div className="redes-skeleton-bloco redes-skeleton-esp" />
                                    <div className="redes-skeleton-bloco redes-skeleton-meta" />
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : filtradas.length === 0 ? (
                <div className="redes-apoio-vazio-box liquid">
                    <p className="redes-apoio-vazio">Nenhuma organização encontrada.</p>
                </div>
            ) : (
                <ul className="redes-apoio-lista">
                    {filtradas.map((organizacao) => {
                        const selecionada = organizacao.id === organizacaoSelecionadaId;

                        return (
                            <li
                                key={organizacao.id}
                                className={`organizacao-item liquid ${
                                    selecionada ? "organizacao-item--ativa" : ""
                                }`}
                            >
                                <button
                                    type="button"
                                    className="organizacao-botao"
                                    onClick={() => onAbrirOrganizacao?.(organizacao)}
                                >
                                    <img
                                        src={organizacao.imagem}
                                        alt={organizacao.nome}
                                        className="organizacao-imagem"
                                    />

                                    <span className="organizacao-textos">
                                        <span className="organizacao-nome">
                                            {organizacao.nome}
                                        </span>
                                        <span className="organizacao-especialidade">
                                            {organizacao.especialidade}
                                        </span>

                                        <span className="organizacao-metadados">
                                            {organizacao.nota != null && (
                                                <span className="organizacao-meta">
                                                    <Icone
                                                        imagem={EstrelaIcone}
                                                        largura="2.1rem"
                                                        altura="2.1rem"
                                                    />
                                                    <span className="organizacao-meta-texto">
                                                        {Number(organizacao.nota).toLocaleString("pt-BR", {
                                                            minimumFractionDigits: 1,
                                                            maximumFractionDigits: 1
                                                        })}
                                                    </span>
                                                </span>
                                            )}

                                            {organizacao.distanciaKm != null && (
                                                <span className="organizacao-meta">
                                                    <Icone
                                                        imagem={LocalizacaoIcone}
                                                        largura="2.1rem"
                                                        altura="2.1rem"
                                                    />
                                                    <span className="organizacao-meta-texto">
                                                        {Number(organizacao.distanciaKm).toLocaleString("pt-BR")} km
                                                    </span>
                                                </span>
                                            )}
                                        </span>
                                    </span>

                                    <img src={AvancarIcone} alt="" className="organizacao-seta" />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default CardEncontreRedesdeApoio;