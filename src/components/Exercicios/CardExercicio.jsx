import Icone from "../Gerais/Icone/Icone.jsx";
import relogioIcone from "../../img/icones/relogioIcone.svg";
import EstrelaIcone from "../../img/icones/EstrelaIcone.svg";
import SetaAvancarDireitaEscura from "../../img/icones/SetaAvancarDireitaEscura.svg";
import "./CardExercicio.css";

function CardExercicio({
  variante = "pequeno",
  icone,
  temaIcone = "verde",
  titulo,
  descricao,
  tempo,
  imagem,
  aoClicar,
}) {
  const ehDestaque = variante === "destacado";
  const tamanhoIcone = variante === "medio" ? "3.45rem" : "2.85rem";
  const tamanhoRelogio = ehDestaque ? "1.7rem" : "1.6rem";

  return (
    <button
      type="button"
      className={`cardExercicioBase liquid cardExercicio--${variante}`}
      onClick={aoClicar}
    >
      <div className="camadaImagemCardExercicio" aria-hidden="true">
        {imagem && (
          <img src={imagem} alt="" className="imagemFundoCardExercicio" />
        )}
        <div className="suavizacaoTextoCardExercicio" />
      </div>

      {ehDestaque ? (
        <div className="conteudoCardDestaque">
          <span className="badgeDestaqueExercicio">
            <img
              src={EstrelaIcone}
              alt=""
              className="iconeBadgeDestaque"
              aria-hidden="true"
            />
            <span>Destaque</span>
          </span>

          <h2 className="tituloCardExercicio">{titulo}</h2>
          <p className="descricaoCardExercicio">{descricao}</p>

          {tempo && (
            <span className="pillTempoExercicio pillTempoExercicio--destaque">
              <Icone
                imagem={relogioIcone}
                largura={tamanhoRelogio}
                altura={tamanhoRelogio}
                className="iconeRelogioExercicio"
              />
              <span>{tempo}</span>
            </span>
          )}

          <span className="botaoComecarExercicio">
            <span>Começar</span>
            <img
              src={SetaAvancarDireitaEscura}
              alt=""
              className="setaComecarExercicio"
              aria-hidden="true"
            />
          </span>
        </div>
      ) : (
        <div className="conteudoCardPadrao">
          <div className="grupoInternoCardPadrao">
            {icone && (
              <Icone
                imagem={icone}
                largura={tamanhoIcone}
                altura={tamanhoIcone}
                className={`iconeExercicioCard iconeExercicio--${temaIcone}`}
              />
            )}

            <div className="colunaTextosCardExercicio">
              <h3 className="tituloCardExercicio">{titulo}</h3>
              <p className="descricaoCardExercicio">{descricao}</p>

              {tempo && (
                <span className="pillTempoExercicio">
                  <Icone
                    imagem={relogioIcone}
                    largura={tamanhoRelogio}
                    altura={tamanhoRelogio}
                    className="iconeRelogioExercicio"
                  />
                  <span>{tempo}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </button>
  );
}

export default CardExercicio;