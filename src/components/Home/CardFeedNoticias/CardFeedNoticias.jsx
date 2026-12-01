import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Icone from "../../Gerais/Icone/Icone";
import "./CardFeedNoticias.css";
import iconeJornal from "../../../img/icones/jornalIcone.svg";
import CardNoticia from "./CardNoticia/CardNoticia";
import iconeSeta from "../../../img/icones/setaAvancarBrancaIcone.svg";

import {
  obterFeedNoticias,
  marcarNoticiaComoLida,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

function CardFeedNoticias() {
  const [listaNoticias, setListaNoticias] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let ativo = true;

    const buscarDados = async () => {
      setCarregando(true);
      try {
        const dados = await obterFeedNoticias();
        if (ativo) {
          setListaNoticias(Array.isArray(dados) ? dados : []);
        }
      } catch {
        if (ativo) setListaNoticias([]);
      } finally {
        if (ativo) setCarregando(false);
      }
    };

    buscarDados();
    return () => {
      ativo = false;
    };
  }, []);

  const handleAbrirNoticia = async (noticia) => {
    if (!noticia?.id) return;

    if (noticia.nova) {
      setListaNoticias((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(noticia.id)
            ? { ...item, nova: false }
            : item,
        ),
      );
      await marcarNoticiaComoLida(noticia.id);
    }

    navigate(`/instituicao/noticias/detalhesNoticia/${noticia.id}`, {
      state: {
        ...location.state,
        noticia: { ...noticia, nova: false },
      },
    });
  };

  function irTodasNoticias() {
    navigate("/instituicao/noticias", {
      state: { ...location.state },
    });
  }

  return (
    <div className="containerFeedNoticias liquid">
      <div className="wrapperNoticias">
        <header className="headerFeedNoticias">
          <Icone imagem={iconeJornal} altura={"3rem"} largura={"3rem"} />
          <div className="textosNoticiaHeader">
            <h1 className="textoGradiente">Notícias</h1>
            <p>Novidades para você</p>
          </div>
        </header>

        <div className="containerPreviewNoticia">
          {carregando ? (
            <div className="carregandoNoticias">
              <p>Buscando novidades...</p>
            </div>
          ) : listaNoticias.length > 0 ? (
            listaNoticias.map((noticia) => (
              <CardNoticia
                key={noticia.id}
                noticia={noticia}
                onAbrir={handleAbrirNoticia}
              />
            ))
          ) : (
            <div className="semNoticias">
              <p>Nenhuma nova notícia no momento.</p>
            </div>
          )}
        </div>
      </div>

      <div
        className="botaoVerTodasNoticias containerVerde"
        onClick={irTodasNoticias}
      >
        <h1>Ver todas</h1>
        <img src={iconeSeta} alt="Seta Avançar" />
      </div>
    </div>
  );
}

export default CardFeedNoticias;
