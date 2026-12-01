import React from "react";
import "./Continue_Onde_Parou.css";
import folhasImagem from "../../../img/plantasMomentoBloom.png";
import Icone from "../../Gerais/Icone/Icone";
import pranchetaIcone from "../../../img/icones/pranchetaIcone.svg";
import playIcone from "../../../img/icones/playIcone.svg";

function Continue_Onde_Parou({ ondeParou, aoContinuar }) {
  if (!ondeParou) return null;

  return (
    <div className="cardContinue liquid">
      <img src={folhasImagem} alt="" className="cardContinueImagemFundo" />

      <div className="cardContinueConteudo">
        <Icone imagem={pranchetaIcone} largura={"4rem"} altura={"4rem"} />

        <div className="cardContinueInfo">
          <div className="cardContinueCabecalho">
            <h2 className="cardContinueTitulo">{ondeParou.nome}</h2>

            <div className="cardContinueStatusData">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2C6.486 2 2 6.486 2 12C2 17.514 6.486 22 12 22C17.514 22 22 17.514 22 12C22 6.486 17.514 2 12 2ZM13 12.414L16.293 15.707L14.879 17.121L11 13.242V7H13V12.414Z" />
              </svg>
              <span>Editado {ondeParou.tempoEdicao}</span>
            </div>
          </div>

          <p className="cardContinueDescricao">{ondeParou.conteudo}</p>

          <div className="cardContinueTagContainer">
            <span className="cardContinueTag">{ondeParou.grupo}</span>
          </div>

          <button
            className="botaoContinuarEdicao containerVerde"
            onClick={aoContinuar}
          >
            <img src={playIcone} alt="" />
            Continuar edição
          </button>
        </div>
      </div>
    </div>
  );
}

export default Continue_Onde_Parou;
