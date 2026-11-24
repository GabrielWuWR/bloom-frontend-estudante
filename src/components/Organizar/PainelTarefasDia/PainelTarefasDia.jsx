import React from 'react';
import Icone from "../../Gerais/Icone/Icone";
import iconeCheck from "../../../img/icones/checkIcone.svg";
import './PainelTarefasDia.css';

function PainelTarefasDia() {
  return (
    <div className="painelTarefasWrapper">
      <header className="cabecalhoPainelTarefas">
        <div className="tituloTarefasInterno">
           <Icone imagem={iconeCheck} largura="1.6rem" altura="1.6rem" />
           <h3>Tarefas do dia</h3>
        </div>
        <button className="botaoNovaTarefa containerVerde">
           Nova tarefa +
        </button>
      </header>

      <div className="listaDeTarefas scroll-liquid">
         
         <div className="itemTarefaList liquid">
            <div className="circuloStatusVazioTarefa"></div>
            <div className="conteudoDetalheTarefa">
               <span className="nomeTarefaList">Dar comida pro cachorro</span>
               <div className="barraProgressoTarefa">
                  <div className="progressoPreenchido" style={{width: "80%"}}></div>
               </div>
            </div>
            <div className="controlesTarefa">
               <button className="btnAjusteTarefa">-</button>
               <span className="textoFracaoTarefa">4/5</span>
               <button className="btnAjusteTarefa">+</button>
            </div>
         </div>

         <div className="itemTarefaList liquid tarefaConcluida">
            <div className="circuloStatusCheioTarefa containerVerde">
                <Icone imagem={iconeCheck} largura="1.2rem" altura="1.2rem" />
            </div>
            <div className="conteudoDetalheTarefa">
               <span className="nomeTarefaList">Chorar</span>
               <div className="barraProgressoTarefa">
                  <div className="progressoPreenchido" style={{width: "100%"}}></div>
               </div>
            </div>
            <div className="controlesTarefa">
               <span className="textoFracaoTarefa">5/5</span>
            </div>
         </div>

      </div>
    </div>
  );
}

export default PainelTarefasDia;