import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho";
import "./Pagina_BASE.css";

function Pagina_BASE() {
  return (
    <div className="paginaVerRegistros">
      <div className="containerSecao">
        <Cabecalho
          voltar={true}
          titulo="TITULO"
          subtitulo="SUBTITULO"
        />
      </div>

      <div className="containerConteudoVerRegistros">

        <div className="esquerdaVerRegistros liquid">
          
        </div>

        <div className="direitaVerRegistros liquid">
          
        </div>

      </div>
    </div>
  );
}

export default Pagina_BASE;