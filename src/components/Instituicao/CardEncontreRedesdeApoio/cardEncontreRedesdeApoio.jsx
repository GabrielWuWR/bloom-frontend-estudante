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

const IMAGEM_FALLBACK =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#d7e4d0"/>
          <stop offset="100%" stop-color="#a8c29e"/>
        </linearGradient>
      </defs>
      <rect width="320" height="260" fill="url(#g)"/>
      <path d="M160 88c-16.5 0-30 13.5-30 30 0 21 30 50 30 50s30-29 30-50c0-16.5-13.5-30-30-30zm0 41c-6.1 0-11-4.9-11-11s4.9-11 11-11 11 4.9 11 11-4.9 11-11 11z" fill="#333e29" fill-opacity="0.65"/>
    </svg>`
  );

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
                                    aria-pressed={selecionada}
                                    onClick={() => onAbrirOrganizacao?.(organizacao)}
                                >
                                    <span className="organizacao-imagem-wrap">
                                        <img
                                            src={organizacao.imagem || IMAGEM_FALLBACK}
                                            alt={organizacao.nome}
                                            className="organizacao-imagem"
                                            loading="lazy"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = IMAGEM_FALLBACK;
                                            }}
                                        />
                                    </span>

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