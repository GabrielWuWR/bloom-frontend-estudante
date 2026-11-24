import React from "react";
import { useNavigate } from "react-router-dom";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho";
import Icone from "../../components/Gerais/Icone/Icone";
import CardCalendarioTarefas from "../../components/Home/CardCalendarioTarefas/CardCalendarioTarefas";
import PainelPomodoro from "../../components/Organizar/PainelPomodoro/PainelPomodoro";
import PainelMusica from "../../components/Organizar/PainelMusica/PainelMusica";
import PainelModoFoco from "../../components/Organizar/PainelModoFoco/PainelModoFoco";

import iconeFolhas from "../../img/icones/folhas/varianteTRES.svg";
import iconeTomate from "../../img/icones/pomodoroIcone.svg";
import iconeMusica from "../../img/icones/notaMusica.svg";
import iconePlantaFoco from "../../img/icones/folhas/varianteTRES.svg";

import "./Estudar.css";

function Estudar() {
  const navigate = useNavigate();

  return (
    <div className="paginaEstudar">
      <div className="containerSecao">
        <Cabecalho
          voltar={false}
          titulo="Estudo"
          subtitulo="Algumas funções para estudar"
          imagem={iconeFolhas}
        />
      </div>
      <div className="containerConteudoEstudar">
        <div className="esquerdaEstudar">
          <div className="cardSecaoEstudo liquid">
            <header className="cabecalhoCardEstudo">
              <Icone imagem={iconeTomate} largura="3.5rem" altura="3.5rem" />
              <div className="textosCardEstudo">
                <h2>Pomodoro</h2>
                <p>Concentre-se em pequenos passos.</p>
              </div>
              <button
                className="botaoAcaoEstudo containerVerde"
                onClick={() => navigate("/estudar/pomodoro")}
              >
                Abrir pomodoro
              </button>
            </header>
            <div className="conteudoInternoCardEstudo">
              <PainelPomodoro />
            </div>
          </div>

          <div className="wrapperCalendarioEstudar">
            <CardCalendarioTarefas />
          </div>
        </div>

        <div className="direitaEstudar">
          <div className="cardSecaoEstudo liquid">
            <header className="cabecalhoCardEstudo">
              <Icone imagem={iconeMusica} largura="2.8rem" altura="2.8rem" />
              <div className="textosCardEstudo">
                <h2>Música</h2>
                <p>Trilha sonora para o seu foco.</p>
              </div>
              <button 
                className="botaoAcaoEstudo containerVerde"
                onClick={() => navigate("/estudar/musicas")}
              >
                Abrir biblioteca
              </button>
            </header>
            <div className="conteudoInternoCardEstudo">
              <PainelMusica />
            </div>
          </div>

          <div className="cardSecaoEstudo liquid">
            <header className="cabecalhoCardEstudo">
              <Icone
                imagem={iconePlantaFoco}
                largura="2.8rem"
                altura="2.8rem"
              />
              <div className="textosCardEstudo">
                <h2>Modo foco</h2>
                <p>Elimine suas distrações</p>
              </div>
            </header>
            <div className="conteudoInternoCardEstudo">
              <PainelModoFoco />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Estudar;