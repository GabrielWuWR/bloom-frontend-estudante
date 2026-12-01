import iconeMuitoBem from "../../../../img/icones/iconesHumores/muitoBem.svg";
import iconeBem from "../../../../img/icones/iconesHumores/bem.svg";
import iconeNormal from "../../../../img/icones/iconesHumores/normal.svg";
import iconeNaoMuitoBem from "../../../../img/icones/iconesHumores/naoMuitoBem.svg";
import iconeSobrecarregado from "../../../../img/icones/iconesHumores/sobrecarregado.svg";
import iconeCamera from "../../../../img/icones/cameraIcone.svg";
import iconeMicrofone from "../../../../img/icones/microfoneIcone.svg";

import Icone from "../../../Gerais/Icone/Icone.jsx";

import "./CardHistoricoDiario.css";

const dicionarioHumor = {
  muitoBem: { titulo: "Muito bem", icone: iconeMuitoBem },
  bem: { titulo: "Bem", icone: iconeBem },
  normal: { titulo: "Normal", icone: iconeNormal },
  naoMuitoBem: { titulo: "Não muito bem", icone: iconeNaoMuitoBem },
  sobrecarregado: { titulo: "Sobrecarregado", icone: iconeSobrecarregado },
};

function CardHistoricoDiario({ itemHistorico, aoAbrir, selecionado }) {
  if (!itemHistorico) return null;

  const dadosHumor =
    dicionarioHumor[itemHistorico.humor] || dicionarioHumor.normal;

  return (
    <div
      className="containerItemHistoricoDiario liquid"
      onClick={aoAbrir}
      onKeyDown={(e) => {
        if (e.key === "Enter") aoAbrir?.();
      }}
      role={aoAbrir ? "button" : undefined}
      tabIndex={aoAbrir ? 0 : undefined}
      style={{
        cursor: aoAbrir ? "pointer" : undefined,
        outline: selecionado ? "2px solid #52b788" : undefined,
      }}
    >
      <div className="wrapperIconeHumor liquid">
        <img
          src={dadosHumor.icone}
          alt={dadosHumor.titulo}
          className="iconeHumorHistorico"
        />
      </div>

      <div className="conteudoHistoricoDiario">
        <div className="topoConteudoHistorico">
          <h2 className="tituloHumorHistorico">{dadosHumor.titulo}</h2>
          <span className="horaHistorico">{itemHistorico.hora}</span>
        </div>

        {itemHistorico.conteudo && (
          <p className="textoConteudoHistorico">"{itemHistorico.conteudo}"</p>
        )}

        <div className="tagsMidiaHistorico">
          {itemHistorico.foto && (
            <div className="tagMidia liquid">
              <Icone
                imagem={iconeCamera}
                altura="2.5rem"
                largura="2.5rem"
                className="iconeTagMidia"
              />
              <span>Foto</span>
            </div>
          )}

          {itemHistorico.audio && (
            <div className="tagMidia liquid">
              <Icone
                imagem={iconeMicrofone}
                altura="2.5rem"
                largura="2.5rem"
                className="iconeTagMidia"
              />
              <span>Áudio</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CardHistoricoDiario;
