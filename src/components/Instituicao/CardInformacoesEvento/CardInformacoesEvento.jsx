import React from "react";
import Icone from "../../Gerais/Icone/Icone.jsx";
import "./CardInformacoesEvento.css";

import InformacaoIcone from "../../../img/icones/InformacaoIcone.svg";
import CalendarioIcone from "../../../img/icones/calendarioIcone.svg";
import RelogioIcone from "../../../img/icones/relogioIcone.svg";
import LocalIcone from "../../../img/icones/LocalIcone.svg";
import CarteiraIcone from "../../../img/icones/PranchaIcone.svg";

const svgParaDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

const iconeAvisoNormalSvg = svgParaDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FFFFFF">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
  </svg>
`);

function CardInformacoesEvento({ evento }) {
  if (!evento) return null;

  const dataFormatada = evento.dataTexto || evento.data || "A definir";
  const horarioFormatado =
    evento.horarioInicio && evento.horarioFim
      ? `${evento.horarioInicio} às ${evento.horarioFim}`
      : evento.horarioInicio || "Horário a confirmar";
  const localFormatado = evento.local || "Local a confirmar";
  const custoFormatado = evento.custo || "Gratuito";
  const observacoesFormatadas =
    evento.observacoes || evento.resumo || "Nenhuma observação informada.";

  return (
    <div className="cardInformacoesEventoAlinhado">
      <div className="cardInformacoesEvento liquid">
        <header className="cabecalhoCardInfoEvento">
          <Icone imagem={InformacaoIcone} largura="3.15rem" altura="3.15rem" />
          <div className="textosCabecalhoInfoEvento">
            <h2>Informações do evento</h2>
            <p>Detalhes importantes sobre a programação</p>
          </div>
        </header>

        <div className="listaItensInfoEvento">
          <div className="itemInfoEvento liquid">
            <Icone imagem={CalendarioIcone} largura="2.5rem" altura="2.5rem" />
            <div className="textosItemInfoEvento">
              <span className="rotuloItemInfo">Data</span>
              <span className="valorItemInfo">{dataFormatada}</span>
            </div>
          </div>

          <div className="itemInfoEvento liquid">
            <Icone imagem={RelogioIcone} largura="2.5rem" altura="2.5rem" />
            <div className="textosItemInfoEvento">
              <span className="rotuloItemInfo">Horário</span>
              <span className="valorItemInfo">{horarioFormatado}</span>
            </div>
          </div>

          <div className="itemInfoEvento liquid">
            <Icone imagem={LocalIcone} largura="2.5rem" altura="2.5rem" />
            <div className="textosItemInfoEvento">
              <span className="rotuloItemInfo">Local</span>
              <span className="valorItemInfo">{localFormatado}</span>
            </div>
          </div>

          <div className="itemInfoEvento liquid">
            <Icone imagem={CarteiraIcone} largura="2.5rem" altura="2.5rem" />
            <div className="textosItemInfoEvento">
              <span className="rotuloItemInfo">Custo</span>
              <span className="valorItemInfo">{custoFormatado}</span>
            </div>
          </div>

          <div className="itemInfoEvento liquid itemInfoEvento--observacoes">
            <Icone imagem={iconeAvisoNormalSvg} largura="2.5rem" altura="2.5rem" />
            <div className="textosItemInfoEvento">
              <span className="rotuloItemInfo">Observações</span>
              <span className="valorItemInfo valorItemInfo--bloco">
                {observacoesFormatadas}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CardInformacoesEvento;