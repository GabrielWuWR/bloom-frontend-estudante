import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useEditor,
  EditorContent,
  ReactNodeViewRenderer,
  NodeViewWrapper,
  NodeViewContent,
} from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import Dropcursor from "@tiptap/extension-dropcursor";
import Blockquote from "@tiptap/extension-blockquote";
import "./Card_Info_Anotacao.css";

import iconeEstrela from "../../../img/icones/estrelasUm.svg";
import iconeEstrelaDois from "../../../img/icones/estrelasDois.svg";
import { ICONE_PADRAO_ANOTACAO } from "../../../js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";

const redimensionarImagemParaDataUrl = (
  arquivo,
  larguraMax = 1000,
  qualidade = 0.8,
) =>
  new Promise((resolve, reject) => {
    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        arquivo.type,
      )
    ) {
      reject(new Error("Use uma imagem JPG, PNG, WebP ou GIF."));
      return;
    }
    if (arquivo.size > 15 * 1024 * 1024) {
      reject(new Error("A imagem deve ter até 15 MB."));
      return;
    }
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Erro ao ler imagem."));
    leitor.onload = () => {
      const dataUrlOriginal = String(leitor.result);
      if (
        arquivo.type === "image/svg+xml" ||
        arquivo.type === "image/gif" ||
        arquivo.size <= 250 * 1024
      ) {
        resolve(dataUrlOriginal);
        return;
      }
      const img = new window.Image();
      img.onerror = () => resolve(dataUrlOriginal);
      img.onload = () => {
        const escala = Math.min(1, larguraMax / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", qualidade));
      };
      img.src = dataUrlOriginal;
    };
    leitor.readAsDataURL(arquivo);
  });

const SmartImageNodeView = ({ node, selected, updateAttributes }) => {
  const { src, alt, align = "center", shape = "rounded", id } = node.attrs;

  useEffect(() => {
    if (!id) {
      updateAttributes({ id: Math.random().toString(36).substring(2, 10) });
    }
  }, [id, updateAttributes]);

  return (
    <NodeViewWrapper
      as="div"
      className={`smartImage_nodeWrapper align-${align}`}
      data-drag-handle
    >
      <motion.img
        layoutId={id || src}
        layout
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 25,
        }}
        src={src}
        alt={alt || ""}
        className={`smartImage_elemento shape-${shape} ${selected ? "selecionada" : ""}`}
      />
    </NodeViewWrapper>
  );
};

const SmartImage = Image.extend({
  draggable: true,
  addOptions() {
    return {
      ...this.parent?.(),
      allowBase64: true,
    };
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-id") || null,
        renderHTML: (attributes) =>
          attributes.id ? { "data-id": attributes.id } : {},
      },
      align: {
        default: "center",
        parseHTML: (element) => element.getAttribute("data-align") || "center",
        renderHTML: (attributes) => ({ "data-align": attributes.align }),
      },
      shape: {
        default: "rounded",
        parseHTML: (element) => element.getAttribute("data-shape") || "rounded",
        renderHTML: (attributes) => ({ "data-shape": attributes.shape }),
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(SmartImageNodeView);
  },
});

const CustomQuoteNodeView = () => {
  return (
    <NodeViewWrapper className="quoteWrapperAnimado">
      <motion.blockquote
        layout
        initial={{ opacity: 0, width: "5%" }}
        animate={{ opacity: 1, width: "100%" }}
        exit={{ opacity: 0, width: "5%" }}
        transition={{ type: "spring", stiffness: 240, damping: 26 }}
        style={{ margin: "1.4rem auto" }}
      >
        <img src={iconeEstrela} className="iconeEstrelaTopLeft" alt="Estrela" />

        <div style={{ width: "100%", minWidth: "200px" }}>
          <NodeViewContent className="quoteContent" />
        </div>

        <img
          src={iconeEstrelaDois}
          className="iconeEstrelaBotRight"
          alt="Estrela"
        />
      </motion.blockquote>
    </NodeViewWrapper>
  );
};

const SmartQuote = Blockquote.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CustomQuoteNodeView);
  },
});

const IconePasta = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
  </svg>
);
const IconeTresPontos = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="5" r="2.5" />
    <circle cx="12" cy="12" r="2.5" />
    <circle cx="12" cy="19" r="2.5" />
  </svg>
);
const IconeLixeira = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);
const IconeEditarNome = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);
const IconeTrocarFoto = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const IconeRestaurar = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </svg>
);

const IcUndo = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10.5c3.5 0 6.5 3 6.5 6.5S18 22 14.5 22" />
  </svg>
);
const IcRedo = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 14l5-5-5-5" />
    <path d="M20 9H9.5C6 9 3 12 3 15.5S6.5 22 10 22" />
  </svg>
);
const IcTexto = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="4 7 4 4 20 4 20 7" />
    <line x1="9" y1="20" x2="15" y2="20" />
    <line x1="12" y1="4" x2="12" y2="20" />
  </svg>
);
const IcBold = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
  </svg>
);
const IcItalic = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="19" y1="4" x2="10" y2="4" />
    <line x1="14" y1="20" x2="5" y2="20" />
    <line x1="15" y1="4" x2="9" y2="20" />
  </svg>
);
const IcUnderline = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3" />
    <line x1="4" y1="21" x2="20" y2="21" />
  </svg>
);
const IcLink = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);
const IcUnlink = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18.84 12.25l1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71" />
    <path d="M5.17 11.75l-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);
const IcList = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);
const IcNumList = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="10" y1="6" x2="21" y2="6" />
    <line x1="10" y1="12" x2="21" y2="12" />
    <line x1="10" y1="18" x2="21" y2="18" />
    <path d="M4 6h1v4" />
    <path d="M4 10h2" />
    <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
  </svg>
);
const IcTextLeft = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="15" y2="12" />
    <line x1="3" y1="18" x2="18" y2="18" />
  </svg>
);
const IcTextCenter = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="6" y1="12" x2="18" y2="12" />
    <line x1="4" y1="18" x2="20" y2="18" />
  </svg>
);
const IcTextRight = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="9" y1="12" x2="21" y2="12" />
    <line x1="6" y1="18" x2="21" y2="18" />
  </svg>
);
const IcTextJustify = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);
const IcImage = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const IcQuote = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14 11h3a5 5 0 0 1-5 5v3a8 8 0 0 0 8-8V7h-6v4zm-9 0h3a5 5 0 0 1-5 5v3a8 8 0 0 0 8-8V7H5v4z" />
  </svg>
);
const IcChevron = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const IcCheck = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.5"
    strokeLinecap="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IcImgLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 3h8v8H3zm10 2h8v2h-8zm0 4h8v2h-8zM3 15h18v2H3zm0 4h18v2H3z" />
  </svg>
);
const IcImgCenter = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 3h8v8H8zm-5 12h18v2H3zm2 4h14v2H5z" />
  </svg>
);
const IcImgRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13 3h8v8h-8zM3 5h8v2H3zm0 4h8v2H3zm0 6h18v2H3zm0 4h18v2H3z" />
  </svg>
);
const IcSquare = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 3h18v18H3z" />
  </svg>
);
const IcRounded = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
  </svg>
);
const IcCircle = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
  </svg>
);

const ToolbarEditor = ({ editor, fileInputRef, aoAcionarBotaoLink }) => {
  const [menuAberto, setMenuAberto] = useState(null);
  const toolbarRef = useRef(null);

  useEffect(() => {
    const lidarCliqueFora = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setMenuAberto(null);
      }
    };
    document.addEventListener("mousedown", lidarCliqueFora);
    return () => document.removeEventListener("mousedown", lidarCliqueFora);
  }, []);

  if (!editor) return null;

  const alternarMenu = (nomeMenu) => {
    setMenuAberto((atual) => (atual === nomeMenu ? null : nomeMenu));
  };

  const obterIconeAlinhamentoAtual = () => {
    if (editor.isActive({ textAlign: "center" })) return <IcTextCenter />;
    if (editor.isActive({ textAlign: "right" })) return <IcTextRight />;
    if (editor.isActive({ textAlign: "justify" })) return <IcTextJustify />;
    return <IcTextLeft />;
  };

  return (
    <div className="infoAnot_toolbar" ref={toolbarRef}>
      <button
        type="button"
        className="infoAnot_btnToolbar"
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().undo().run();
        }}
        disabled={!editor.can().undo()}
        title="Desfazer"
      >
        <IcUndo />
      </button>
      <button
        type="button"
        className="infoAnot_btnToolbar"
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().redo().run();
        }}
        disabled={!editor.can().redo()}
        title="Refazer"
      >
        <IcRedo />
      </button>

      <div className="infoAnot_divisor"></div>

      <div className="infoAnot_dropdownWrapper">
        <button
          type="button"
          className={`infoAnot_btnToolbar ${editor.isActive("heading") || menuAberto === "texto" ? "ativo" : ""}`}
          onClick={() => alternarMenu("texto")}
          title="Tamanho do texto"
        >
          <IcTexto /> <IcChevron />
        </button>
        <AnimatePresence>
          {menuAberto === "texto" && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="infoAnot_dropdownMenu liquid"
            >
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().setParagraph().run();
                  setMenuAberto(null);
                }}
                className={editor.isActive("paragraph") ? "ativo" : ""}
              >
                <span className="menuTexto_normal">Texto normal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().toggleHeading({ level: 1 }).run();
                  setMenuAberto(null);
                }}
                className={
                  editor.isActive("heading", { level: 1 }) ? "ativo" : ""
                }
              >
                <span className="menuTexto_h1">Título 1</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().toggleHeading({ level: 2 }).run();
                  setMenuAberto(null);
                }}
                className={
                  editor.isActive("heading", { level: 2 }) ? "ativo" : ""
                }
              >
                <span className="menuTexto_h2">Título 2</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().toggleHeading({ level: 3 }).run();
                  setMenuAberto(null);
                }}
                className={
                  editor.isActive("heading", { level: 3 }) ? "ativo" : ""
                }
              >
                <span className="menuTexto_h3">Título 3</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="infoAnot_divisor"></div>

      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("bold") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().toggleBold().run();
        }}
        title="Negrito"
      >
        <IcBold />
      </button>
      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("italic") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().toggleItalic().run();
        }}
        title="Itálico"
      >
        <IcItalic />
      </button>
      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("underline") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().toggleUnderline().run();
        }}
        title="Sublinhado"
      >
        <IcUnderline />
      </button>
      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("link") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          aoAcionarBotaoLink();
        }}
        title="Inserir ou editar Link"
      >
        <IcLink />
      </button>

      <div className="infoAnot_divisor"></div>

      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("bulletList") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().toggleBulletList().run();
        }}
        title="Lista com marcadores"
      >
        <IcList />
      </button>
      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("orderedList") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().toggleOrderedList().run();
        }}
        title="Lista numerada"
      >
        <IcNumList />
      </button>

      <div className="infoAnot_divisor"></div>

      <div className="infoAnot_dropdownWrapper">
        <button
          type="button"
          className={`infoAnot_btnToolbar ${menuAberto === "alinhamento" ? "ativo" : ""}`}
          onClick={() => alternarMenu("alinhamento")}
          title="Alinhamento"
        >
          {obterIconeAlinhamentoAtual()} <IcChevron />
        </button>
        <AnimatePresence>
          {menuAberto === "alinhamento" && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="infoAnot_dropdownMenu liquid"
            >
              <button
                type="button"
                className={`infoAnot_itemAlinhamento ${editor.isActive({ textAlign: "left" }) ? "ativo" : ""}`}
                onClick={() => {
                  editor.chain().focus().setTextAlign("left").run();
                  setMenuAberto(null);
                }}
              >
                <IcTextLeft /> <span>Esquerda</span>
              </button>
              <button
                type="button"
                className={`infoAnot_itemAlinhamento ${editor.isActive({ textAlign: "center" }) ? "ativo" : ""}`}
                onClick={() => {
                  editor.chain().focus().setTextAlign("center").run();
                  setMenuAberto(null);
                }}
              >
                <IcTextCenter /> <span>Centro</span>
              </button>
              <button
                type="button"
                className={`infoAnot_itemAlinhamento ${editor.isActive({ textAlign: "right" }) ? "ativo" : ""}`}
                onClick={() => {
                  editor.chain().focus().setTextAlign("right").run();
                  setMenuAberto(null);
                }}
              >
                <IcTextRight /> <span>Direita</span>
              </button>
              <button
                type="button"
                className={`infoAnot_itemAlinhamento ${editor.isActive({ textAlign: "justify" }) ? "ativo" : ""}`}
                onClick={() => {
                  editor.chain().focus().setTextAlign("justify").run();
                  setMenuAberto(null);
                }}
              >
                <IcTextJustify /> <span>Justificado</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="infoAnot_divisor"></div>

      <button
        type="button"
        className="infoAnot_btnToolbar"
        onClick={() => {
          setMenuAberto(null);
          fileInputRef.current?.click();
        }}
        title="Inserir imagem do computador"
      >
        <IcImage />
      </button>
      <button
        type="button"
        className={`infoAnot_btnToolbar ${editor.isActive("blockquote") ? "ativo" : ""}`}
        onClick={() => {
          setMenuAberto(null);
          editor.chain().focus().toggleBlockquote().run();
        }}
        title="Citação destacada"
      >
        <IcQuote />
      </button>
    </div>
  );
};

function Card_Info_Anotacao({
  anotacao,
  grupoDono,
  aoSalvarAnotacao,
  aoVoltarParaGrupo,
  aoExcluirAnotacao,
}) {
  const [nome, setNome] = useState(anotacao?.nome || "");
  const [descricao, setDescricao] = useState(anotacao?.descricao || "");
  const [conteudo, setConteudo] = useState(anotacao?.conteudo || "<p></p>");
  const [imagemCapa, setImagemCapa] = useState(
    anotacao?.imagem || ICONE_PADRAO_ANOTACAO,
  );
  const [salvoFeedback, setSalvoFeedback] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const salvandoRef = useRef(false);

  const [popupLinkAberto, setPopupLinkAberto] = useState(false);
  const [linkInput, setLinkInput] = useState("");

  const [popoverOpcoesAberto, setPopoverOpcoesAberto] = useState(false);
  const [etapaPopover, setEtapaPopover] = useState("menu");
  const [nomeTemp, setNomeTemp] = useState("");

  const fileInputRef = useRef(null);
  const capaInputRef = useRef(null);
  const inputLinkRef = useRef(null);
  const inputRenomearRef = useRef(null);
  const opcoesWrapperRef = useRef(null);
  const ultimoIdCarregadoRef = useRef(null);

  useEffect(() => {
    if (
      anotacao &&
      String(ultimoIdCarregadoRef.current) !== String(anotacao.id)
    ) {
      setNome(anotacao.nome || "");
      setDescricao(anotacao.descricao || "");
      setConteudo(anotacao.conteudo || "<p></p>");
      setImagemCapa(anotacao.imagem || ICONE_PADRAO_ANOTACAO);
      setPopupLinkAberto(false);
      setSalvoFeedback(false);
      setPopoverOpcoesAberto(false);
      setEtapaPopover("menu");
    }
  }, [anotacao]);

  useEffect(() => {
    if (!anotacao) return;
    if (anotacao.nome && anotacao.nome !== nome) {
      setNome(anotacao.nome);
    }
    const imgSalva = anotacao.imagem || ICONE_PADRAO_ANOTACAO;
    if (imgSalva !== imagemCapa) {
      setImagemCapa(imgSalva);
    }
  }, [anotacao?.nome, anotacao?.imagem]);

  useEffect(() => {
    const fecharPopover = () => {
      setPopoverOpcoesAberto(false);
      setEtapaPopover("menu");
    };
    const fecharAoClicarFora = (e) => {
      if (
        opcoesWrapperRef.current &&
        !opcoesWrapperRef.current.contains(e.target)
      ) {
        fecharPopover();
      }
    };
    const fecharComEsc = (e) => {
      if (e.key === "Escape") {
        fecharPopover();
      }
    };
    if (popoverOpcoesAberto) {
      document.addEventListener("mousedown", fecharAoClicarFora);
      document.addEventListener("keydown", fecharComEsc);
      return () => {
        document.removeEventListener("mousedown", fecharAoClicarFora);
        document.removeEventListener("keydown", fecharComEsc);
      };
    }
  }, [popoverOpcoesAberto]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        blockquote: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      SmartImage.configure({ allowBase64: true }),
      SmartQuote,
      Dropcursor.configure({
        color: "rgba(46, 107, 78, 0.45)",
        width: 3,
        class: "smartImage_esqueletoDrag",
      }),
    ],
    content: conteudo,
    onUpdate: ({ editor }) => {
      setConteudo(editor.getHTML());
    },
    editorProps: {
      handleClick(view, pos, event) {
        const elementoLink = event.target.closest("a");
        if (elementoLink) {
          event.preventDefault();
          event.stopPropagation();

          const href = elementoLink.getAttribute("href") || "";

          if (event.ctrlKey || event.metaKey) {
            if (href) {
              const urlCompleta = /^(https?:\/\/|mailto:)/i.test(href)
                ? href
                : `https://${href}`;
              window.open(urlCompleta, "_blank", "noopener,noreferrer");
            }
            setPopupLinkAberto(false);
            return true;
          }

          setLinkInput(href);
          setPopupLinkAberto(true);
          setTimeout(() => inputLinkRef.current?.focus(), 40);
          return true;
        }

        setPopupLinkAberto(false);
        return false;
      },
    },
  });

  useEffect(() => {
    if (!editor || !anotacao) return;
    if (String(ultimoIdCarregadoRef.current) !== String(anotacao.id)) {
      ultimoIdCarregadoRef.current = anotacao.id;
      const htmlInicial = anotacao.conteudo || "<p></p>";
      if (editor.getHTML() !== htmlInicial) {
        editor.commands.setContent(htmlInicial);
      }
    }
  }, [anotacao, editor]);

  if (!anotacao) return null;

  const temAlteracoes =
    nome !== anotacao.nome ||
    descricao !== anotacao.descricao ||
    conteudo !== anotacao.conteudo ||
    imagemCapa !== (anotacao.imagem || ICONE_PADRAO_ANOTACAO);

  const exibirSalvo = () => {
    setSalvoFeedback(true);
    setTimeout(() => setSalvoFeedback(false), 1800);
  };

  const handleAcionarBotaoLink = () => {
    if (!editor) return;
    const hrefAtual = editor.getAttributes("link").href || "";
    setLinkInput(hrefAtual);

    if (!editor.isActive("link") && !editor.state.selection.empty) {
      editor.chain().focus().setLink({ href: "" }).run();
    }

    setPopupLinkAberto(true);
    setTimeout(() => inputLinkRef.current?.focus(), 40);
  };

  const handleConfirmarLink = () => {
    if (!editor) return;
    const urlLimpa = linkInput.trim();

    if (urlLimpa) {
      const urlFormatada = /^(https?:\/\/|mailto:)/i.test(urlLimpa)
        ? urlLimpa
        : `https://${urlLimpa}`;

      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: urlFormatada })
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    }
    setPopupLinkAberto(false);
  };

  const handleRemoverLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkInput("");
    setPopupLinkAberto(false);
  };

  const handleCarregarImagemPC = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo || !editor) return;

    try {
      const srcOtimizado = await redimensionarImagemParaDataUrl(arquivo);
      const idImagem = Math.random().toString(36).substring(2, 10);
      editor
        .chain()
        .focus()
        .setImage({
          src: srcOtimizado,
          align: "center",
          shape: "rounded",
          id: idImagem,
        })
        .run();
    } catch (err) {
      window.alert(err.message || "Não foi possível carregar a imagem.");
    }
  };

  const salvar = async (dados = {}) => {
    if (salvandoRef.current) return false;
    const htmlAtual = editor ? editor.getHTML() : conteudo;
    const payload = { nome, descricao, conteudo: htmlAtual, ...dados };
    if (
      dados.imagem === undefined &&
      imagemCapa !== (anotacao.imagem || ICONE_PADRAO_ANOTACAO)
    )
      payload.imagem = imagemCapa;
    salvandoRef.current = true;
    setSalvando(true);
    setSalvoFeedback(false);
    try {
      const resultado = await aoSalvarAnotacao(anotacao.id, payload);
      if (!resultado)
        throw new Error("A API não confirmou o salvamento da anotação.");
      // Não sobrescrever mudanças feitas enquanto a requisição estava em andamento.
      if (editor && !editor.isDestroyed && editor.getHTML() === htmlAtual) {
        editor.commands.setContent(resultado.conteudo || htmlAtual, {
          emitUpdate: false,
        });
        setConteudo(resultado.conteudo || htmlAtual);
      }
      if (dados.nome !== undefined) setNome(resultado.nome || dados.nome);
      if (dados.imagem !== undefined)
        setImagemCapa(resultado.imagem || ICONE_PADRAO_ANOTACAO);
      exibirSalvo();
      return true;
    } catch (e) {
      window.alert(e.message || "Não foi possível salvar a anotação.");
      return false;
    } finally {
      salvandoRef.current = false;
      setSalvando(false);
    }
  };
  const handleTrocarImagemCapa = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    try {
      const imagem = await redimensionarImagemParaDataUrl(arquivo, 512, 0.8);
      if (await salvar({ imagem })) {
        setPopoverOpcoesAberto(false);
        setEtapaPopover("menu");
      }
    } catch (err) {
      window.alert(err.message || "Não foi possível carregar a capa.");
    }
  };
  const handleRestaurarIconePadrao = async () => {
    if (await salvar({ imagem: ICONE_PADRAO_ANOTACAO })) {
      setPopoverOpcoesAberto(false);
      setEtapaPopover("menu");
    }
  };
  const abrirRenomear = () => {
    setNomeTemp(nome);
    setEtapaPopover("renomear");
    setTimeout(() => {
      inputRenomearRef.current?.focus();
      inputRenomearRef.current?.select();
    }, 30);
  };
  const handleConfirmarRenomear = async () => {
    const novoNome = nomeTemp.trim();
    if (!novoNome) return;
    if (await salvar({ nome: novoNome })) {
      setPopoverOpcoesAberto(false);
      setEtapaPopover("menu");
    }
  };
  const handleSalvarManual = () => salvar();

  const handleConfirmarExclusao = () => {
    setPopoverOpcoesAberto(false);
    setEtapaPopover("menu");
    aoExcluirAnotacao?.(anotacao.id);
  };

  const usaImagemPersonalizada =
    imagemCapa && imagemCapa !== ICONE_PADRAO_ANOTACAO;

  return (
    <div className="infoAnot_container">
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleCarregarImagemPC}
        style={{ display: "none" }}
      />

      <input
        type="file"
        accept="image/*"
        ref={capaInputRef}
        onChange={handleTrocarImagemCapa}
        style={{ display: "none" }}
      />

      <header className="infoAnot_cabecalho">
        <div className="infoAnot_topoEsquerda">
          <div className="infoAnot_imagemWrapper liquid">
            <img
              src={imagemCapa || ICONE_PADRAO_ANOTACAO}
              alt={nome || "Anotação"}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = ICONE_PADRAO_ANOTACAO;
              }}
            />
          </div>

          <div className="infoAnot_textosTopo">
            <h1 className="infoAnot_tituloPrincipal">{nome}</h1>
            <p className="infoAnot_caminho">
              <IconePasta />
              <span
                className="infoAnot_linkGrupo"
                onClick={aoVoltarParaGrupo}
                title="Voltar para configurações do grupo"
              >
                {grupoDono?.nome || "Sem grupo"}
              </span>
              <span>›</span>
              <span>{nome}</span>
            </p>
          </div>
        </div>

        <div className="infoAnot_acoesTopo">
          <AnimatePresence>
            {salvoFeedback && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="infoAnot_statusSalvo"
              >
                Salvo!
              </motion.span>
            )}
          </AnimatePresence>
          <button
            type="button"
            className={`infoAnot_botaoSalvar containerVerde ${temAlteracoes ? "destaque" : ""}`}
            onClick={handleSalvarManual}
            disabled={salvando}
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>

          <div className="infoAnot_opcoesWrapper" ref={opcoesWrapperRef}>
            <button
              type="button"
              title="Opções da anotação"
              aria-label="Opções da anotação"
              aria-expanded={popoverOpcoesAberto}
              onClick={() => {
                setPopoverOpcoesAberto((prev) => {
                  if (prev) setEtapaPopover("menu");
                  return !prev;
                });
              }}
              className="infoAnot_botaoOpcoes liquid"
            >
              <div className="infoAnot_circuloOpcoes containerVerde">
                <IconeTresPontos />
              </div>
            </button>

            <AnimatePresence>
              {popoverOpcoesAberto && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -6,
                    scale: 0.94,
                    filter: "blur(5px)",
                  }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, scale: 0.94, filter: "blur(5px)" }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="infoAnot_popoverOpcoes liquid"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {etapaPopover === "menu" && (
                      <motion.div
                        key="opcoes-menu"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="infoAnot_listaPopover"
                      >
                        <button
                          type="button"
                          className="infoAnot_itemPopover"
                          onClick={abrirRenomear}
                        >
                          <IconeEditarNome />
                          <span>Mudar nome</span>
                        </button>

                        <button
                          type="button"
                          className="infoAnot_itemPopover"
                          onClick={() => capaInputRef.current?.click()}
                        >
                          <IconeTrocarFoto />
                          <span>Mudar foto</span>
                        </button>

                        <div className="infoAnot_divisorPopover"></div>

                        <button
                          type="button"
                          className="infoAnot_itemPopoverExcluir"
                          onClick={() => setEtapaPopover("excluir")}
                        >
                          <IconeLixeira />
                          <span>Apagar anotação</span>
                        </button>
                      </motion.div>
                    )}

                    {etapaPopover === "renomear" && (
                      <motion.div
                        key="opcoes-renomear"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="infoAnot_confirmacaoPopover"
                      >
                        <p className="infoAnot_textoConfirmacaoPopover">
                          Novo nome da anotação
                        </p>
                        <input
                          ref={inputRenomearRef}
                          type="text"
                          className="infoAnot_inputRenomearPopover liquid"
                          value={nomeTemp}
                          onChange={(e) => setNomeTemp(e.target.value)}
                          placeholder="Digite o novo nome..."
                          maxLength={80}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleConfirmarRenomear();
                            }
                          }}
                        />
                        <div className="infoAnot_botoesConfirmacaoPopover">
                          <button
                            type="button"
                            className="infoAnot_btnCancelarPopover liquid"
                            onClick={() => setEtapaPopover("menu")}
                          >
                            Voltar
                          </button>
                          <button
                            type="button"
                            className="infoAnot_btnSalvarPopover containerVerde"
                            onClick={handleConfirmarRenomear}
                          >
                            Salvar
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {etapaPopover === "excluir" && (
                      <motion.div
                        key="opcoes-excluir"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="infoAnot_confirmacaoPopover"
                      >
                        <p className="infoAnot_textoConfirmacaoPopover">
                          Apagar esta anotação?
                        </p>
                        <div className="infoAnot_botoesConfirmacaoPopover">
                          <button
                            type="button"
                            className="infoAnot_btnCancelarPopover liquid"
                            onClick={() => setEtapaPopover("menu")}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className="infoAnot_btnConfirmarPopover"
                            onClick={handleConfirmarExclusao}
                          >
                            Apagar
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <div className="infoAnot_caixaDescricao liquid">
        <input
          type="text"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descrição breve da anotação..."
        />
      </div>

      <div className="infoAnot_corpoEditor liquid">
        <ToolbarEditor
          editor={editor}
          fileInputRef={fileInputRef}
          aoAcionarBotaoLink={handleAcionarBotaoLink}
        />

        <div className="infoAnot_areaTexto">
          <EditorContent editor={editor} />

          {editor && (
            <BubbleMenu
              editor={editor}
              tippyOptions={{ duration: 120, placement: "top" }}
              shouldShow={({ editor }) => editor.isActive("link")}
            >
              <AnimatePresence>
                {popupLinkAberto && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ duration: 0.16 }}
                    className="infoAnot_bubbleMenu liquid"
                  >
                    <input
                      ref={inputLinkRef}
                      type="text"
                      placeholder="Cole o link e aperte Enter..."
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleConfirmarLink();
                        } else if (e.key === "Escape") {
                          setPopupLinkAberto(false);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleConfirmarLink}
                      className="btnConfirmarLink containerVerde"
                      title="Salvar"
                    >
                      <IcCheck />
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoverLink}
                      className="btnRemoverLink"
                      title="Remover link"
                    >
                      <IcUnlink />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </BubbleMenu>
          )}

          {editor && (
            <BubbleMenu
              editor={editor}
              tippyOptions={{ duration: 150, placement: "top" }}
              shouldShow={({ editor }) => editor.isActive("image")}
            >
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="infoAnot_bubbleMenu imgBubble liquid"
              >
                <button
                  type="button"
                  className={
                    editor.getAttributes("image").align === "left"
                      ? "ativo"
                      : ""
                  }
                  title="Alinhar à esquerda do texto"
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { align: "left" })
                      .run()
                  }
                >
                  <IcImgLeft />
                </button>
                <button
                  type="button"
                  className={
                    editor.getAttributes("image").align === "center"
                      ? "ativo"
                      : ""
                  }
                  title="Centralizar em bloco"
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { align: "center" })
                      .run()
                  }
                >
                  <IcImgCenter />
                </button>
                <button
                  type="button"
                  className={
                    editor.getAttributes("image").align === "right"
                      ? "ativo"
                      : ""
                  }
                  title="Alinhar à direita do texto"
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { align: "right" })
                      .run()
                  }
                >
                  <IcImgRight />
                </button>

                <div className="infoAnot_divisor"></div>

                <button
                  type="button"
                  className={
                    editor.getAttributes("image").shape === "square"
                      ? "ativo"
                      : ""
                  }
                  title="Bordas retas"
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { shape: "square" })
                      .run()
                  }
                >
                  <IcSquare />
                </button>
                <button
                  type="button"
                  className={
                    editor.getAttributes("image").shape === "rounded"
                      ? "ativo"
                      : ""
                  }
                  title="Bordas arredondadas"
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { shape: "rounded" })
                      .run()
                  }
                >
                  <IcRounded />
                </button>
                <button
                  type="button"
                  className={
                    editor.getAttributes("image").shape === "circle"
                      ? "ativo"
                      : ""
                  }
                  title="Formato circular"
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { shape: "circle" })
                      .run()
                  }
                >
                  <IcCircle />
                </button>
              </motion.div>
            </BubbleMenu>
          )}
        </div>
      </div>
    </div>
  );
}

export default Card_Info_Anotacao;
