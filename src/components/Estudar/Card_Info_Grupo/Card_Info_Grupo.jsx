import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Input from "../../Gerais/Input/Input";
import Icone from "../../Gerais/Icone/Icone";
import lapisIcone from "../../../img/icones/iconeLapis.svg";
import papelIcone from "../../../img/icones/papelIcone.svg";
import {
  ICONE_PADRAO_ANOTACAO,
  ICONE_PADRAO_GRUPO,
} from "../../../js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";
import "./Card_Info_Grupo.css";

const IconePasta = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
  </svg>
);

const IconeTresPontos = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

const IconeCamera = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

const SetaDireita = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

function Card_Info_Grupo({
  grupo,
  aoSalvarGrupo,
  aoSelecionarAnotacao,
  aoExcluirGrupo,
}) {
  const [nome, setNome] = useState(grupo?.nome || "");
  const [descricao, setDescricao] = useState(grupo?.descricao || "");
  const [imagemPreview, setImagemPreview] = useState(
    grupo?.imagem || ICONE_PADRAO_GRUPO,
  );
  const [salvoFeedback, setSalvoFeedback] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (grupo) {
      setNome(grupo.nome || "");
      setDescricao(grupo.descricao || "");
      setImagemPreview(grupo.imagem || ICONE_PADRAO_GRUPO);
      setSalvoFeedback(false);
    }
  }, [grupo]);

  if (!grupo) return null;

  const temAlteracoes =
    nome !== grupo.nome ||
    descricao !== grupo.descricao ||
    imagemPreview !== (grupo.imagem || ICONE_PADRAO_GRUPO);

  const handleCliqueImagem = () => {
    fileInputRef.current?.click();
  };

  const handleTrocarImagem = (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = () => {
      const dataUrl = String(leitor.result);
      if (arquivo.type === "image/svg+xml" || arquivo.size <= 200 * 1024) {
        setImagemPreview(dataUrl);
        return;
      }
      const img = new window.Image();
      img.onerror = () => setImagemPreview(dataUrl);
      img.onload = () => {
        const escala = Math.min(1, 512 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setImagemPreview(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = dataUrl;
    };
    leitor.readAsDataURL(arquivo);
  };

  const handleSalvarManual = () => {
    aoSalvarGrupo(grupo.id, {
      nome: nome.trim() || grupo.nome,
      descricao,
      imagem: imagemPreview || ICONE_PADRAO_GRUPO,
    });
    setSalvoFeedback(true);
    setTimeout(() => setSalvoFeedback(false), 1800);
  };

  const totalAnotacoes = grupo.anotacoes?.length || 0;

  return (
    <div className="infoGrupo_container">
      <header className="infoGrupo_cabecalho">
        <div className="infoGrupo_topoEsquerda">
          <div
            className="infoGrupo_imagemWrapper liquid"
            onClick={handleCliqueImagem}
          >
            <img
              src={imagemPreview || ICONE_PADRAO_GRUPO}
              alt={nome || "Grupo"}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = ICONE_PADRAO_GRUPO;
              }}
            />
            <div className="infoGrupo_overlayCamera">
              <IconeCamera />
            </div>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleTrocarImagem}
              style={{ display: "none" }}
            />
          </div>

          <div className="infoGrupo_textosTopo">
            <h1 className="infoGrupo_tituloPrincipal">{nome || grupo.nome}</h1>
            <p className="infoGrupo_caminho">
              <IconePasta />
              <span>{grupo.nome}</span>
              <span>•</span>
              <span>
                {totalAnotacoes}{" "}
                {totalAnotacoes === 1 ? "anotação" : "anotações"}
              </span>
            </p>
          </div>
        </div>

        <div className="infoGrupo_acoesTopo">
          <AnimatePresence>
            {salvoFeedback && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="infoGrupo_statusSalvo"
              >
                Salvo com sucesso!
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            className={`infoGrupo_botaoSalvar containerVerde ${temAlteracoes ? "destaque" : ""}`}
            onClick={handleSalvarManual}
          >
            Salvar
          </button>

          <button
            type="button"
            title="Excluir grupo"
            aria-label="Excluir grupo"
            onClick={() => aoExcluirGrupo?.(grupo.id)}
            className="infoGrupo_botaoOpcoes liquid"
          >
            <div className="infoGrupo_circuloOpcoes containerVerde">
              <IconeTresPontos />
            </div>
          </button>
        </div>
      </header>

      <div className="infoGrupo_secaoInputs">
        <div className="infoGrupo_campoBloco">
          <label className="infoGrupo_labelCampo">Nome do grupo</label>
          <Input
            tipo={"texto"}
            placeholder={"Digite o nome do grupo..."}
            valor={nome}
            aoAlterar={(e) => setNome(e.target.value)}
            imagem={lapisIcone}
            classeName={"infoGrupo_inputCustom"}
          />
        </div>

        <div className="infoGrupo_campoBloco">
          <label className="infoGrupo_labelCampo">Descrição do grupo</label>
          <Input
            tipo={"caixa"}
            altura={"7.8rem"}
            largura={"100%"}
            maximo={1000}
            placeholder={"Descreva os conteúdos ou objetivos deste grupo..."}
            valor={descricao}
            imagem={lapisIcone}
            aoAlterar={(e) => setDescricao(e.target.value)}
            classeName={"infoGrupo_inputCustom"}
          />
        </div>
      </div>

      <div className="infoGrupo_corpoAnotacoes liquid">
        <div className="infoGrupo_barraTopoLista">
          <div className="infoGrupo_tituloComIcone">
            <Icone imagem={papelIcone} largura="2.6rem" altura="2.6rem" />
            <div>
              <h2 className="infoGrupo_subtituloLista">Anotações do grupo</h2>
              <p className="infoGrupo_apoioLista">
                Clique em um registro para abrir o editor
              </p>
            </div>
          </div>

          <span className="infoGrupo_badgeQuantidade liquid">
            {totalAnotacoes} {totalAnotacoes === 1 ? "ideia" : "ideias"}
          </span>
        </div>

        <div className="infoGrupo_listaCards">
          {grupo.anotacoes?.map((anotacao) => (
            <div
              key={anotacao.id}
              className="infoGrupo_cardAnotacao liquid"
              onClick={() => aoSelecionarAnotacao(anotacao.id, grupo.id)}
            >
              <div className="infoGrupo_cardImg liquid">
                <img
                  src={anotacao.imagem || ICONE_PADRAO_ANOTACAO}
                  alt={anotacao.nome || "Anotação"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = ICONE_PADRAO_ANOTACAO;
                  }}
                />
              </div>

              <div className="infoGrupo_cardTexto">
                <h3>{anotacao.nome}</h3>
                <p>{anotacao.descricao}</p>
              </div>

              <div className="infoGrupo_cardSeta">
                <SetaDireita />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Card_Info_Grupo;
