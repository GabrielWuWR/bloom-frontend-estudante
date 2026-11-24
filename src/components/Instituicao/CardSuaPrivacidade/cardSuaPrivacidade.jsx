import './cardSuaPrivacidade.css';
import PessoasIcone from '../../../img/icones/pessoasIcone.svg';
import ProtecaoIcone from '../../../img/icones/Protecao.svg';
import Icone from '../../../components/Gerais/Icone/Icone.jsx';

function CardSuaPrivacidade() {
    return (
        <div className="card-privacidade">
            <div className="card-privacidade-topo">
                <Icone
                    imagem={ProtecaoIcone}
                    largura="9.5vh"
                    altura="9.5vh"
                    className="card-privacidade-icone"
                />

                <div className="card-privacidade-textos">
                    <h2 className="card-privacidade-titulo">
                        Sua privacidade<br />continua sendo sua
                    </h2>

                    <p className="card-privacidade-descricao">
                        Ao entrar em uma instituição, sua área pessoal continua sendo privada. 
                        A instituição recebe apenas informações gerais e agregadas da comunidade, 
                        sem identificar você individualmente.
                    </p>
                </div>
            </div>

            <div className="card-privacidade-aviso liquid">
                <div className="card-privacidade-aviso-icone">
                    <Icone
                        imagem={PessoasIcone}
                        largura="5.6vh"
                        altura="5.6vh"
                    />
                </div>
                <p className="card-privacidade-aviso-texto">
                    Não compartilhamos <strong>seus dados pessoais individualmente.</strong>
                </p>
            </div>
        </div>
    );
}

export default CardSuaPrivacidade;