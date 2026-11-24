import React from "react";
import Icone from "../../../Gerais/Icone/Icone";
import iconeLixeira from "../../../../img/icones/lixeiraIcone.svg";
import "./CardHistoricoChat.css";

function CardHistoricoChat({ titulo, onClick, onDeletar }) {
  return (
    <div className="cardHistoricoChat liquid" onClick={onClick}>
      <p className="tituloCardHistorico">{titulo}</p>
      
      <button 
        className="botaoDeletarChat"
        onClick={(e) => {
            e.stopPropagation();
            onDeletar();
        }}
      >
        <Icone imagem={iconeLixeira} largura="2.5rem" altura="2.5rem" />
      </button>
    </div>
  );
}

export default CardHistoricoChat;