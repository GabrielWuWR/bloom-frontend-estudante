import './oqueInstituicaoVe.css';
import OlhoIcone from '../../../img/icones/olhoBrancoIcone.svg';
import Icone from '../../../components/Gerais/Icone/Icone.jsx';

function OqueInstituicaoVe() {
    return (
        <div className="oque-instituicao-ve">
            <Icone
                imagem={OlhoIcone}
                largura="5.5vh"
                altura="5.5vh"
                className="oque-instituicao-ve-icone"
            />
            <div className="oque-instituicao-ve-textos">
                <h3 className="oque-instituicao-ve-titulo">
                    O que a instituição vê?
                </h3>
                <p className="oque-instituicao-ve-descricao">
                    Apenas dados gerais da comunidade, não seu perfil individual.
                </p>
            </div>
        </div>
    );
}

export default OqueInstituicaoVe;