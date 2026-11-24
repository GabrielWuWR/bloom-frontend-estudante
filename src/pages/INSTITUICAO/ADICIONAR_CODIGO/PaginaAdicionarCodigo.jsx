import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import CardSuaPrivacidade from '../../../components/Instituicao/CardSuaPrivacidade/cardSuaPrivacidade.jsx';
import OqueInstituicaoVe from '../../../components/Instituicao/CardOqueInstituicaoVe/oqueInstituicaoVe.jsx';
import EncontreInstituicao from '../../../components/Instituicao/CardEncontreInstituicao/encontreInstituicao.jsx';
import "./PaginaAdicionarCodigo.css";

function Pagina_Entrar_Instituicao() {
  return (
    <div className="paginaAdiconarInstituicao">
      
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoEncontreInstituicao">
        
        <div className="container-conteudo-cima">
          <div className="container-encontre-instituicao liquid">
            <EncontreInstituicao />
          </div>
          
          <div className="direitaAvisoPrivacidade liquid">
            <CardSuaPrivacidade />
          </div>
        </div>

        <div className="footerMensagemAcessoDados liquid">
          <OqueInstituicaoVe />
        </div>

      </div>

    </div>
  );
}

export default Pagina_Entrar_Instituicao;