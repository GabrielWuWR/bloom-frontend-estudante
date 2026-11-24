import React from "react";
import { useNavigate } from "react-router-dom";
import "./PainelModoFoco.css";
import plantaModoFoco from "../../../img/plantaModoFoco.png";
import enfeiteModoFoco from "../../../img/enfeiteModoFoco.png";
import iconePlay from "../../../img/icones/playIcone.svg";

function PainelModoFoco() {
  const navigate = useNavigate();

  return (
    <div className="painelFocoContainer liquid">
      <img src={plantaModoFoco} alt="" className="plantaGrandeFoco" />

      <div className="textosAcoesFoco">
        <h3>Pronto para se concentrar?</h3>
        <p>Entre no modo foco e crie o ambiente perfeito para seus estudos.</p>

        <button
          type="button"
          className="btnIniciarFoco containerVerde"
          onClick={() => navigate("/estudar/modoFoco")}
        >
          <img src={iconePlay} alt="" />
          <span>Iniciar modo foco</span>
        </button>
      </div>

      <img src={enfeiteModoFoco} alt="" className="enfeitePequenoFoco" />
    </div>
  );
}

export default PainelModoFoco;