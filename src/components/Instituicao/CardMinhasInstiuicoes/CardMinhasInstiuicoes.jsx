import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import PranchaIcone from "../../../img/icones/PranchaIcone.svg";
import CertoIcone from "../../../img/icones/IconeCerto.svg";
import NotificacaoIcone from "../../../img/icones/NotificacaoIcone.svg";
import CoracaoIcone from "../../../img/icones/iconeCoracao.svg";
import PessoasIcone from "../../../img/icones/pessoasIcone.svg";
import LixoIcone from "../../../img/icones/iconeLixo.svg";
import AvisoIcone from "../../../img/icones/avisoIcone.svg";
import SetaAvancarIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";

import "./CardMinhasInstituicoes.css";

const RECURSOS = {
  apoio: { label: "Apoio psicológico", icone: CoracaoIcone },
  avaliacoes: { label: "Avaliações", icone: PranchaIcone },
  denuncias: { label: "Denúncias", icone: AvisoIcone },
};

const CURVA_SUAVE = [0.22, 1, 0.36, 1];

function obterIniciais(nome = "") {
  const palavras = nome.trim().split(" ").filter(Boolean);
  if (palavras.length === 0) return "";
  if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase();
  return (palavras[0][0] + palavras[1][0]).toUpperCase();
}

export function InstituicaoCardSkeleton() {
  return (
    <motion.article
      className="instituicao-card liquid instituicao-skeleton-card"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="instituicao-skeleton-onda" />

      <div className="instituicao-foto-moldura liquid">
        <div className="instituicao-foto-interna instituicao-skeleton-bloco" />
      </div>

      <div className="instituicao-info instituicao-skeleton-info">
        <div className="instituicao-skeleton-bloco instituicao-skeleton-titulo" />
        <div className="instituicao-skeleton-bloco instituicao-skeleton-subtitulo" />

        <div className="instituicao-recursos">
          <div className="instituicao-skeleton-bloco instituicao-skeleton-chip" />
          <div className="instituicao-skeleton-bloco instituicao-skeleton-chip-menor" />
        </div>

        <div className="instituicao-skeleton-bloco instituicao-skeleton-integrantes" />
      </div>

      <div className="instituicao-acoes">
        <div className="instituicao-acoes-icones">
          <div className="instituicao-skeleton-bloco instituicao-skeleton-icone-acao" />
          <div className="instituicao-skeleton-bloco instituicao-skeleton-icone-acao" />
        </div>

        <div className="instituicao-skeleton-bloco instituicao-skeleton-botao" />
      </div>
    </motion.article>
  );
}

function InstituicaoCard({
  instituicao,
  carregando = false,
  onAcessar,
  onNotificacoes,
  onRemover,
}) {
  const navigate = useNavigate();

  if (carregando) {
    return <InstituicaoCardSkeleton />;
  }

  if (!instituicao) return null;

  const {
    nome,
    tipo,
    local,
    integrantes = 0,
    recursos = [],
    foto,
    fundo,
  } = instituicao;

  const acessarInstituicao = () => {
    onAcessar?.(instituicao);
    navigate("/instituicao/instituicaoSobre", {
      state: { instituicao },
    });
  };

  return (
    <motion.article
      className="instituicao-card liquid"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.38, ease: CURVA_SUAVE }}
    >
      {fundo && (
        <div
          className="instituicao-fundo"
          style={{ backgroundImage: `url(${fundo})` }}
          aria-hidden="true"
        />
      )}

      <div className="instituicao-foto-moldura liquid">
        <div className="instituicao-foto-interna">
          {foto ? (
            <img src={foto} alt={nome} className="instituicao-foto-perfil" />
          ) : (
            <span className="instituicao-foto-iniciais">
              {obterIniciais(nome)}
            </span>
          )}
        </div>
      </div>

      <div className="instituicao-info">
        <div className="instituicao-titulo-linha">
          <h2 className="instituicao-nome">{nome}</h2>
          <Icone imagem={CertoIcone} largura="3.4vh" altura="3.4vh" />
        </div>

        <span className="instituicao-subtitulo">
          {tipo} • {local}
        </span>

        {recursos.length > 0 && (
          <ul className="instituicao-recursos">
            {recursos.map((chave) => {
              const recurso = RECURSOS[chave];
              if (!recurso) return null;
              return (
                <li key={chave} className="instituicao-chip liquid">
                  <Icone
                    imagem={recurso.icone}
                    largura="3.8vh"
                    altura="3.8vh"
                  />
                  <span>{recurso.label}</span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="instituicao-integrantes">
          <Icone imagem={PessoasIcone} largura="4vh" altura="4vh" />
          <strong>{Number(integrantes).toLocaleString("pt-BR")}</strong>
          <span>Integrantes</span>
        </div>
      </div>

      <div className="instituicao-acoes">
        <div className="instituicao-acoes-icones">
          <button
            type="button"
            className="instituicao-acao"
            onClick={() => onNotificacoes?.(instituicao)}
          >
            <Icone imagem={NotificacaoIcone} largura="4.5vh" altura="4.5vh" />
          </button>

          <button
            type="button"
            className="instituicao-acao"
            onClick={() => onRemover?.(instituicao)}
          >
            <Icone imagem={LixoIcone} largura="4.5vh" altura="4.5vh" />
          </button>
        </div>

        <button
          type="button"
          className="instituicao-acessar containerVerde"
          onClick={acessarInstituicao}
        >
          <span>Acessar</span>
          <img src={SetaAvancarIcone} alt="" className="iconeAcaoSeta" />
        </button>
      </div>
    </motion.article>
  );
}

export default InstituicaoCard;
