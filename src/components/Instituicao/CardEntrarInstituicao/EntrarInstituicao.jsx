import React from "react";
import { useNavigate } from "react-router-dom";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";

import PlusIcon from "../../../img/icones/maisClaroIcone.svg";
import AvancarIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";
import "./EntrarInstituicao.css";

function InstituicaoEntrar() {
  const navigate = useNavigate();

  return (
    <article className="instituicao-entrar">
      <Icone
        imagem={PlusIcon}
        largura="5.8vh"
        altura="5.8vh"
        className="instituicao-entrar-icone"
      />

      <h2 className="instituicao-entrar-titulo">
        Entrar em uma instituição
      </h2>

      <p className="instituicao-entrar-descricao">
        Receba um código de convite da sua escola, curso ou comunidade.
      </p>

      <button
        type="button"
        className="instituicao-entrar-botao containerVerde"
        onClick={() => navigate("/instituicao/inserirCodigo")}
      >
        <span>Inserir código</span>
        <img src={AvancarIcone} alt="" className="instituicao-entrar-seta" />
      </button>
    </article>
  );
}

export default InstituicaoEntrar;