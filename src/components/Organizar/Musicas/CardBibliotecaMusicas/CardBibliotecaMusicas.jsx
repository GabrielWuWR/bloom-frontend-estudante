import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./CardBibliotecaMusicas.css";

import Icone from "../../../Gerais/Icone/Icone";
import Input from "../../../Gerais/Input/Input";
import CardItemMusica from "./CardItemMusica/CardItemMusica";

import iconeMusica from "../../../../img/icones/notaMusica.svg";
import iconePesquisa from "../../../../img/icones/Pesquisar.svg";
import iconeLivro from "../../../../img/icones/iconeEstudar.svg";
import iconeLua from "../../../../img/icones/luaIcone.svg";
import iconeRaio from "../../../../img/icones/folhas/varianteTRES.svg";
import iconeCoracao from "../../../../img/icones/coracaoIcone.svg";

const CATEGORIAS_CONFIG = [
  {
    id: "favoritas",
    titulo: "Favoritas",
    subtitulo: "Suas trilhas sonoras preferidas.",
    icone: iconeCoracao,
  },
  {
    id: "estudar",
    titulo: "Estudar",
    subtitulo: "Músicas para ouvir enquanto estuda.",
    icone: iconeLivro,
  },
  {
    id: "dormir",
    titulo: "Dormir",
    subtitulo: "Músicas para dar sono.",
    icone: iconeLua,
  },
  {
    id: "energizar",
    titulo: "Energizar",
    subtitulo: "Músicas para elevar sua disposição.",
    icone: iconeRaio,
  },
];

function CardBibliotecaMusicas({
  musicas = [],
  musicaTocandoId,
  estaTocando,
  onPlayPauseMusica,
  onToggleFavorito,
}) {
  const [termoBusca, setTermoBusca] = useState("");
  const [categoriaExpandida, setCategoriaExpandida] = useState(null);

  const musicasFiltradas = useMemo(() => {
    const termo = termoBusca.trim().toLowerCase();
    if (!termo) return musicas;
    return musicas.filter(
      (m) =>
        m.titulo.toLowerCase().includes(termo) ||
        m.artista.toLowerCase().includes(termo),
    );
  }, [musicas, termoBusca]);

  const obterMusicasDaSecao = (categoriaId) => {
    if (categoriaId === "favoritas") {
      return musicasFiltradas.filter((m) => m.favorita);
    }
    return musicasFiltradas.filter((m) => m.categoria === categoriaId);
  };

  const alternarVerTodas = (id) => {
    document
      .querySelector(".corpoCategoriasMusicas")
      ?.scrollTo({ top: 0, behavior: "smooth" });
    setCategoriaExpandida((prev) => (prev === id ? null : id));
  };

  const categoriasParaExibir = categoriaExpandida
    ? CATEGORIAS_CONFIG.filter((c) => c.id === categoriaExpandida)
    : CATEGORIAS_CONFIG;

  return (
    <div className="cardBibliotecaMusicas">
      <header className="headerBibliotecaMusicas">
        <Icone imagem={iconeMusica} largura="3.6rem" altura="3.6rem" />
        <div className="textosHeaderBiblioteca">
          <h2>Músicas</h2>
          <p>Trilha sonora para o seu foco.</p>
        </div>
      </header>

      <div className="barraPesquisaMusicas">
        <Input
          tipo="texto"
          placeholder="Oque você está procurando?"
          valor={termoBusca}
          aoAlterar={(e) => setTermoBusca(e.target.value)}
          imagem={iconePesquisa}
          classeName="inputBuscaMusicas"
        />
      </div>

      <div className="corpoCategoriasMusicas scroll-liquid">
        <AnimatePresence mode="wait">
          {categoriasParaExibir.map((cat) => {
            const listaSecao = obterMusicasDaSecao(cat.id);
            const estaExpandida = categoriaExpandida === cat.id;
            const itensVisiveis = estaExpandida
              ? listaSecao
              : listaSecao.slice(0, 4);

            if (
              listaSecao.length === 0 &&
              termoBusca.trim() !== "" &&
              cat.id !== "favoritas"
            ) {
              return null;
            }

            return (
              <motion.section
                key={cat.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="secaoCategoriaMusica"
              >
                <div className="headerSecaoCategoria">
                  <div className="esquerdaSecaoCategoria">
                    <Icone imagem={cat.icone} largura="3rem" altura="3rem" />
                    <div className="textosSecaoCategoria">
                      <h3>{cat.titulo}</h3>
                      <p>{cat.subtitulo}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btnVerTodasCategoria containerVerde"
                    onClick={() => alternarVerTodas(cat.id)}
                  >
                    <span>{estaExpandida ? "Voltar" : "Ver todas"}</span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        transform: estaExpandida
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.25s ease",
                      }}
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {itensVisiveis.length > 0 ? (
                    <motion.div
                      key="grade-musicas"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="gradeCardsMusica"
                    >
                      {itensVisiveis.map((musica) => (
                        <CardItemMusica
                          key={`${cat.id}-${musica.id}`}
                          musica={musica}
                          estaTocando={
                            estaTocando && musicaTocandoId === musica.id
                          }
                          onPlayPause={onPlayPauseMusica}
                          onToggleFavorito={onToggleFavorito}
                        />
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="aviso-vazio"
                      initial={{ opacity: 0, scale: 0.85, filter: "blur(4px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 0.85, filter: "blur(4px)" }}
                      transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 20,
                      }}
                      className="avisoCategoriaVazia liquid"
                    >
                      <p>
                        {cat.id === "favoritas"
                          ? "Nenhuma música favorita ainda. Clique no coração de uma música para salvá-la aqui."
                          : "Nenhuma música encontrada nesta categoria."}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.section>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default CardBibliotecaMusicas;