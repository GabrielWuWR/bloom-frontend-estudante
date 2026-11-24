import "./CardNoticia.css";
import iconeSeta from "../../../../img/icones/setaEsquerdaEscuraIcone.svg";

function formatarDataRelativa(dataString, horaString) {
  try {
    if (!dataString) return "";

    const dataNoticiaZerada = new Date(`${dataString}T00:00:00`);
    if (isNaN(dataNoticiaZerada.getTime())) return "";

    const dataAtualZerada = new Date();
    dataAtualZerada.setHours(0, 0, 0, 0);

    const diferencaTempo =
      dataNoticiaZerada.getTime() - dataAtualZerada.getTime();
    const diferencaDias = Math.round(diferencaTempo / (1000 * 3600 * 24));

    const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
    const sufixoHora = horaString ? `, ${horaString}` : "";

    if (diferencaDias === 0) {
      return `Hoje${sufixoHora}`;
    } else if (diferencaDias === -1) {
      return `Ontem${sufixoHora}`;
    } else if (diferencaDias === -2) {
      return `Anteontem${sufixoHora}`;
    } else if (diferencaDias > -7 && diferencaDias < 0) {
      return `${rtf.format(diferencaDias, "day")}${sufixoHora}`;
    } else {
      const dataFormatada = dataNoticiaZerada.toLocaleDateString("pt-BR");
      return `${dataFormatada}${sufixoHora}`;
    }
  } catch {
    return "";
  }
}

function obterPrimeiroNome(texto = "") {
  const limpo = String(texto).trim();
  if (!limpo) return "Instituição";
  return limpo.split(/\s+/)[0];
}

function CardNoticia({ noticia, onAbrir }) {
  const tituloNoticia = noticia.titulo || noticia.nome || "";
  const nomeInstituicaoCompleto =
    noticia.instituicaoNome || noticia.instituicao || "Instituição";
  const primeiroNomeInstituicao = obterPrimeiroNome(nomeInstituicaoCompleto);
  const horaNoticia = noticia.horarioInicio || noticia.hora || "";
  const dataExibicao = formatarDataRelativa(
    noticia.data || noticia.dataPublicacao,
    horaNoticia,
  );

  return (
    <div
      className="containerNoticia liquid"
      onClick={() => onAbrir?.(noticia)}
    >
      <img
        className="fotoNoticia"
        src={noticia.imagem}
        alt={tituloNoticia}
      />

      <div className="conteudoNoticia">
        <div className="cimaNoticia">
          <div className="nomeInstituicao" title={nomeInstituicaoCompleto}>
            <p>{primeiroNomeInstituicao}</p>
          </div>
          <h1 className="dataNoticia">{dataExibicao}</h1>
        </div>

        <h1 className="noticiaNome" title={tituloNoticia}>
          {tituloNoticia}
        </h1>
      </div>

      <img className="setaNoticia" src={iconeSeta} alt="Ir para notícia" />
    </div>
  );
}

export default CardNoticia;