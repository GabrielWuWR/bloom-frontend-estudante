import iconeMuitoBem from "../../../img/icones/iconesHumores/muitoBem.svg";
import iconeBem from "../../../img/icones/iconesHumores/bem.svg";
import iconeNormal from "../../../img/icones/iconesHumores/normal.svg";
import iconeNaoMuitoBem from "../../../img/icones/iconesHumores/naoMuitoBem.svg";
import iconeSobrecarregado from "../../../img/icones/iconesHumores/sobrecarregado.svg";
import iconeCamera from "../../../img/icones/cameraIcone.svg";
import iconeMicrofone from "../../../img/icones/microfoneIcone.svg";

import "./HistoricoAvaliacaoAulas.css";
import Icone from "../../../components/Gerais/Icone/Icone.jsx";

const dicionarioHumor = {
  muitoBem: { titulo: "Muito bem", icone: iconeMuitoBem },
  bem: { titulo: "Bem", icone: iconeBem },
  normal: { titulo: "Normal", icone: iconeNormal },
  naoMuitoBem: { titulo: "Não muito bem", icone: iconeNaoMuitoBem },
  sobrecarregado: { titulo: "Sobrecarregado", icone: iconeSobrecarregado },
};

function CardHistoricoAulas({ itemHistorico, aoAbrir, selecionado }) {
  if (!itemHistorico) return null;

  const dadosHumor =
    dicionarioHumor[itemHistorico.humor] || dicionarioHumor.normal;
  const tituloExibicao =
    itemHistorico.titulo || itemHistorico.materia || dadosHumor.titulo;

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
          <h2 className="tituloHumorHistorico">{tituloExibicao}</h2>
          <span className="horaHistorico">{itemHistorico.hora}</span>
        </div>

        {itemHistorico.conteudo && (
          <p className="textoConteudoHistorico">"{itemHistorico.conteudo}"</p>
        )}

        {(itemHistorico.foto || itemHistorico.audio) && (
          <div className="tagsMidiaHistorico">
            {itemHistorico.foto && (
              <div className="tagMidia liquid">
                <Icone imagem={iconeCamera} altura="2.5rem" largura="2.5rem" />
                <span>Foto</span>
              </div>
            )}

            {itemHistorico.audio && (
              <div className="tagMidia liquid">
                <Icone
                  imagem={iconeMicrofone}
                  altura="2.5rem"
                  largura="2.5rem"
                />
                <span>Áudio</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CardHistoricoAulas;
