import { useNavigate } from "react-router-dom";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho";
import CardExercicio from "../../components/Exercicios/CardExercicio";
import "./Exercicios.css";

import desaceleraImg from "../../img/exercicios/desaceleraIMG.png";
import durmaBemImg from "../../img/exercicios/durmaBemIMG.png";
import naoEsquentaImg from "../../img/exercicios/naoEsquentaIMG.png";
import radianteImg from "../../img/exercicios/radianteIMG.png";
import aquiEAgoraImg from "../../img/exercicios/aquiEAgoraIMG.png";
import fuiLaEFizImg from "../../img/exercicios/fuiLaEFizIMG.png";

import luaIcone from "../../img/icones/luaIcone.svg";
import fogoIcone from "../../img/icones/fogoIcone.svg";
import solIcone from "../../img/icones/solIcone.svg";
import gotaIcone from "../../img/icones/aguaIcone.svg";
import RaioIcone from "../../img/icones/raioIcone.svg";

function Exercicios() {
  const navigate = useNavigate();

  return (
    <div className="paginaExercicios">
      <div className="containerSecao">
        <Cabecalho
          voltar={false}
          titulo="Exercícios"
          subtitulo="Para ajudar com emoções"
        />
      </div>

      <div className="containerConteudoExercicios">
        <div className="linhaSuperiorExercicios">
          <CardExercicio
            variante="destacado"
            titulo="Desacelera"
            descricao="Regule a ansiedade e o estresse em menos de 5 minutos."
            tempo="5 min"
            imagem={desaceleraImg}
            aoClicar={() => navigate("/exercicios/desacelera")}
          />

          <div className="colunaDireitaSuperiorExercicios">
            <CardExercicio
              variante="medio"
              icone={luaIcone}
              temaIcone="azul"
              titulo="Durma bem"
              descricao="Vença a insônia com nosso relaxamento."
              tempo="10 min"
              imagem={durmaBemImg}
              aoClicar={() => navigate("/exercicios/durmaBem")}
            />

            <CardExercicio
              variante="medio"
              icone={fogoIcone}
              temaIcone="fogo"
              titulo="Não esquenta"
              descricao="Lide melhor com momentos de raiva com esses exercícios."
              tempo="5 min"
              imagem={naoEsquentaImg}
              aoClicar={() => navigate("/exercicios/naoEsquenta")}
            />
          </div>
        </div>

        <div className="linhaInferiorExercicios">
          <CardExercicio
            variante="pequeno"
            icone={solIcone}
            temaIcone="oliva"
            titulo="Radiante"
            descricao="Do desânimo à disposição em menos de 10 minutos."
            tempo="5 min"
            imagem={radianteImg}
            aoClicar={() => navigate("/exercicios/radiante")}
          />

          <CardExercicio
            variante="pequeno"
            icone={gotaIcone}
            temaIcone="agua"
            titulo="Aqui e agora"
            descricao="4 meditações para o bem-estar no momento presente."
            tempo="5 min"
            imagem={aquiEAgoraImg}
            aoClicar={() => navigate("/exercicios/aquiEAgora")}
          />

          <CardExercicio
            variante="pequeno"
            icone={RaioIcone}
            temaIcone="verde"
            titulo="Fui lá e fiz"
            descricao="A ajuda que você precisa para não adiar nenhuma tarefa."
            tempo="5 min"
            imagem={fuiLaEFizImg}
            aoClicar={() => navigate("/exercicios/fuiLaEFiz")}
          />
        </div>
      </div>
    </div>
  );
}

export default Exercicios;
