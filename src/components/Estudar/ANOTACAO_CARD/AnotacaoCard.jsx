import React from "react";
import "./AnotacaoCard.css";
import imagemFundo from "../../../img/plantasIdeias.png";
import ideiaIcone from "../../../img/icones/ideiaIcone.svg";
import Icone from "../../Gerais/Icone/Icone.jsx";

const formatarDataEdicao = (dataString) => {
  if (!dataString) return "";

  const [ano, mes, dia] = dataString.split("-").map(Number);
  const dataRegistro = new Date(ano, mes - 1, dia);

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  dataRegistro.setHours(0, 0, 0, 0);

  const diffTempo = hoje.getTime() - dataRegistro.getTime();
  const diffDias = Math.round(diffTempo / (1000 * 3600 * 24));

  if (diffDias === 0) return "hoje";
  if (diffDias === 1) return "ontem";
  if (diffDias === 2) return "anteontem";

  const nomeMes = dataRegistro.toLocaleDateString("pt-BR", { month: "long" });
  return `${dia} de ${nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)}`;
};

function AnotacaoCard({ anotacao, aoAbrir }) {
  if (!anotacao) return null;

  const dataFormatada = formatarDataEdicao(anotacao.editado);

  return (
    <div
      className="cardAnotacao liquid"
      onClick={aoAbrir}
      onKeyDown={(e) => {
        if (e.key === "Enter") aoAbrir?.();
      }}
      role={aoAbrir ? "button" : undefined}
      tabIndex={aoAbrir ? 0 : undefined}
      style={{ cursor: aoAbrir ? "pointer" : "default" }}
    >
      <img src={imagemFundo} alt="" className="cardAnotacaoImagemFundo" />

      <div className="cardAnotacaoConteudo">
        <Icone imagem={ideiaIcone} largura={"4rem"} altura={"4rem"} />

        <div className="cardAnotacaoInfo">
          <div className="cardAnotacaoCabecalho">
            <h2 className="cardAnotacaoTitulo">{anotacao.nome}</h2>

            <div className="cardAnotacaoStatusData">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 2C6.486 2 2 6.486 2 12C2 17.514 6.486 22 12 22C17.514 22 22 17.514 22 12C22 6.486 17.514 2 12 2ZM13 12.414L16.293 15.707L14.879 17.121L11 13.242V7H13V12.414Z" />
              </svg>
              <span>Editado {dataFormatada}</span>
            </div>
          </div>

          <p className="cardAnotacaoDescricao">
            {anotacao.conteudoTexto || anotacao.descricao || "Sem descrição"}
          </p>

          <div className="cardAnotacaoTag containerVerde">
            <span>{anotacao.grupo || "Idéias"}</span>
          </div>
        </div>
      </div>

      <div className="cardAnotacaoSeta">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </div>
    </div>
  );
}

export default AnotacaoCard;
