import React, { useState, useEffect } from "react";
import Icone from "../../Gerais/Icone/Icone";
import "./CardUltimaTarefa.css";
import iconeRepetir from "../../../img/icones/repetirIcone.svg";
import iconePlay from "../../../img/icones/playIcone.svg";
import iconeRelogio from "../../../img/icones/relogioIcone.svg";
import { useNavigate } from "react-router-dom";
import { obterUltimaAtividade } from "../../../js/Rotas_HOME/rotas_HOME.js";

function CardUltimaTarefa() {
  const navigate = useNavigate();
  const [ultimaTarefa, setUltimaTarefa] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarUltimaAtividade = async () => {
      setCarregando(true);
      try {
        const dados = await obterUltimaAtividade();
        setUltimaTarefa(dados && dados.nome ? dados : null);
      } catch {
        setUltimaTarefa(null);
      } finally {
        setCarregando(false);
      }
    };

    buscarUltimaAtividade();
  }, []);

  function vaiPara() {
    if (ultimaTarefa && ultimaTarefa.vaiPara) {
      navigate(ultimaTarefa.vaiPara);
    }
  }

  return (
    <div className="containerUltimaTarefa liquid">
      <header className="cabecalhoUltimaTarefa">
        <Icone imagem={iconeRepetir} largura={"2.8rem"} altura={"2.8rem"} />
        <div className="textosHeaderUltimaTarefa">
          <h1 className="textoGradiente">Volte de onde parou</h1>
          <p>Retome o seu foco.</p>
        </div>
      </header>

      {carregando ? (
        <div className="caixaSemRegistroUltimaTarefa liquid">
          <p className="descricaoSemRegistroUltimaTarefa">Carregando...</p>
        </div>
      ) : !ultimaTarefa ? (
        <div className="caixaSemRegistroUltimaTarefa liquid">
          <div className="iconeUltimaTarefa">
            <Icone imagem={iconeRelogio} largura={"2.8rem"} altura={"2.8rem"} />
          </div>
          <div className="textosSemRegistroUltimaTarefa">
            <h2 className="tituloSemRegistroUltimaTarefa">
              Nenhum registro ainda
            </h2>
            <p className="descricaoSemRegistroUltimaTarefa">
              Suas últimas atividades aparecerão aqui.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="conteudoUltimaTarefa liquid">
            <div className="iconeUltimaTarefa">
              <Icone
                imagem={ultimaTarefa.imagem}
                altura={"3.7rem"}
                largura={"3.7rem"}
              />
            </div>

            <div className="textosUltimaTarefa">
              <h1 className="textoGradiente" title={ultimaTarefa.nome}>
                {ultimaTarefa.nome}
              </h1>
              <p title={ultimaTarefa.textoUm}>{ultimaTarefa.textoUm}</p>
              <p className="ultimoTexto" title={ultimaTarefa.textoDois}>
                {ultimaTarefa.textoDois}
              </p>
            </div>
          </div>

          <div className="botaoUltimaTarefa containerVerde" onClick={vaiPara}>
            <img src={iconePlay} alt="" />
            <h1>Continuar</h1>
          </div>
        </>
      )}
    </div>
  );
}

export default CardUltimaTarefa;
