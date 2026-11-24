import React from "react";
import Icone from "../../../Gerais/Icone/Icone";
import "./CardAcaoChatbot.css";
import iconeSetaDireita from "../../../../img/icones/SetaAvancarDireitaEscura.svg"; 

function CardAcaoChatbot({ titulo, subtitulo, icone, onClick }) {
  return (
    <div className="cardAcaoChatbot liquid" onClick={onClick}>
      <Icone imagem={icone} largura="4rem" altura="4rem" />
      
      <div className="textosCardAcao">
        <h3>{titulo}</h3>
        <p>{subtitulo}</p>
      </div>
      
      <div className="setaCardAcao">
        <img src={iconeSetaDireita}  alt="" />
      </div>
    </div>
  );
}

export default CardAcaoChatbot;