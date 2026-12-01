import React, { useState, useEffect } from "react";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import CardBibliotecaMusicas from "../../../components/Organizar/Musicas/CardBibliotecaMusicas/CardBibliotecaMusicas";
import CardPlayerMusica from "../../../components/Organizar/Musicas/CardPlayerMusica/CardPlayerMusica";
import {
  obterMusicasBiblioteca,
  alternarFavoritoMusica,
} from "../../../js/Rotas_ORGANIZAR/Rotas_MUSICAS";
import "./Musicas.css";

function Musicas() {
  const [musicas, setMusicas] = useState([]);
  const [musicaAtivaId, setMusicaAtivaId] = useState(null);
  const [estaTocando, setEstaTocando] = useState(false);

  useEffect(() => {
    obterMusicasBiblioteca({ aoAvisar: (msg) => window.alert(msg) })
      .then((dados) => {
        if (dados && dados.length > 0) {
          setMusicas(dados);
          setMusicaAtivaId(dados[0].id);
        }
      })
      .catch((e) => window.alert(e.message));
  }, []);

  const musicaAtiva =
    musicas.find((m) => m.id === musicaAtivaId) || musicas[0] || null;

  const lidarPlayPauseMusica = (musicaClicada) => {
    if (musicaAtivaId === musicaClicada.id) {
      setEstaTocando((prev) => !prev);
    } else {
      setMusicaAtivaId(musicaClicada.id);
      setEstaTocando(true);
    }
  };

  const lidarProximaMusica = (modoAleatorio = false) => {
    if (musicas.length === 0) return;
    if (modoAleatorio && musicas.length > 1) {
      const candidatas = musicas.filter((m) => m.id !== musicaAtivaId);
      const sorteada =
        candidatas[Math.floor(Math.random() * candidatas.length)];
      setMusicaAtivaId(sorteada.id);
    } else {
      const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
      const proximoIdx = (idxAtual + 1) % musicas.length;
      setMusicaAtivaId(musicas[proximoIdx].id);
    }
    setEstaTocando(true);
  };

  const lidarMusicaAnterior = () => {
    if (musicas.length === 0) return;
    const idxAtual = musicas.findIndex((m) => m.id === musicaAtivaId);
    const anteriorIdx = (idxAtual - 1 + musicas.length) % musicas.length;
    setMusicaAtivaId(musicas[anteriorIdx].id);
    setEstaTocando(true);
  };

  const lidarToggleFavorito = async (musicaId) => {
    const musicaAlvo = musicas.find((m) => m.id === musicaId);
    if (!musicaAlvo) return;

    const novoStatus = !musicaAlvo.favorita;

    setMusicas((prev) =>
      prev.map((m) => (m.id === musicaId ? { ...m, favorita: novoStatus } : m)),
    );

    try {
      await alternarFavoritoMusica(musicaId, novoStatus);
    } catch (error) {
      setMusicas((prev) =>
        prev.map((m) =>
          m.id === musicaId ? { ...m, favorita: !novoStatus } : m,
        ),
      );
      window.alert(error.message);
    }
  };

  return (
    <div className="paginaMusicas">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerConteudoMusicas">
        <div className="esquerdaMusicas liquid">
          <CardBibliotecaMusicas
            musicas={musicas}
            musicaTocandoId={musicaAtivaId}
            estaTocando={estaTocando}
            onPlayPauseMusica={lidarPlayPauseMusica}
            onToggleFavorito={lidarToggleFavorito}
          />
        </div>

        <div className="direitaMusicas liquid">
          <CardPlayerMusica
            musica={musicaAtiva}
            estaTocando={estaTocando}
            onPlayPause={() => setEstaTocando((prev) => !prev)}
            onErroAudio={() => setEstaTocando(false)}
            onProxima={lidarProximaMusica}
            onAnterior={lidarMusicaAnterior}
            onToggleFavorito={lidarToggleFavorito}
          />
        </div>
      </div>
    </div>
  );
}

export default Musicas;
