import React, {
  useRef,
  useState,
  useId,
  useEffect,
  useMemo,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import HTMLFlipBook from "react-pageflip";
import fotoLivro from "../../../../img/fotoLivro.png";
import Input from "../../../Gerais/Input/Input.jsx";
import { escutarDadosOffline } from "../../../../js/_cache/storage.js";

import {
  obterRegistrosDiario,
  obterInstituicoes,
  obterCorMarcaPagina,
} from "../../../../js/Rotas_ESTUDAR/Ver_Registros/rotas_VER_REGISTROS";

import imagemMuitoBem from "../../../../img/humoresImagens/muitoBem.png";
import imagemBem from "../../../../img/humoresImagens/bemIcone.png";
import imagemNormal from "../../../../img/humoresImagens/normalIcone.png";
import imagemNaoMuitoBem from "../../../../img/humoresImagens/naoMuitoBem.png";
import imagemSobrecarregado from "../../../../img/humoresImagens/Sobrecarregado.png";
import iconeFullScreen from "../../../../img/icones/fullIcone.svg";
import Icone from "../../../Gerais/Icone/Icone.jsx";
import "./Livro_Diario.css";

const LARGURA_PAGINA_BASE = 420;
const ALTURA_FOLHA_BASE = 580;
const ALTURA_TOPO_ABA_BASE = 30;
const ALTURA_PAGINA_TOTAL = ALTURA_FOLHA_BASE + ALTURA_TOPO_ABA_BASE;

const PROPORCAO_TOPO_ABA = ALTURA_TOPO_ABA_BASE / ALTURA_PAGINA_TOTAL;
const SELETOR_SOMBRAS_SUAVES = ".stf__outerShadow, .stf__innerShadow";

const recortarPoligonoSombra = (poligono) => {
  const pontos = [
    ...poligono.matchAll(
      /(-?(?:\d*\.)?\d+(?:e[+-]?\d+)?)px\s+(-?(?:\d*\.)?\d+(?:e[+-]?\d+)?)px/gi,
    ),
  ].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
  if (pontos.length !== 4) return null;

  const [superiorA, superiorB, inferiorB, inferiorA] = pontos;
  const avancarAtePapel = (a, b) => ({
    x: a.x + (b.x - a.x) * PROPORCAO_TOPO_ABA,
    y: a.y + (b.y - a.y) * PROPORCAO_TOPO_ABA,
  });
  const papel = [
    avancarAtePapel(superiorA, inferiorA),
    avancarAtePapel(superiorB, inferiorB),
    inferiorB,
    inferiorA,
  ];
  return `polygon(${papel.map(({ x, y }) => `${x.toFixed(4)}px ${y.toFixed(4)}px`).join(", ")})`;
};

const sincronizarSombrasPapel = (area) => {
  area.querySelectorAll(SELETOR_SOMBRAS_SUAVES).forEach((sombra) => {
    if (sombra.style.display === "none") return;
    const nativo =
      sombra.style.getPropertyValue("clip-path") ||
      sombra.style.getPropertyValue("-webkit-clip-path");
    const recorte = recortarPoligonoSombra(nativo) || "inset(100%)";
    if (sombra.style.getPropertyValue("--recorte-sombra-papel") !== recorte) {
      sombra.style.setProperty("--recorte-sombra-papel", recorte);
    }
  });
};

const sincronizarFacesMarcadores = (area) => {
  const faces = [
    ...area.querySelectorAll(
      ".marcadorFrenteFolha[data-marcador-chave], .marcadorVersoFolha[data-marcador-chave]",
    ),
  ]
    .map((el) => {
      const pagina = el.closest(".stf__item");
      if (!pagina || getComputedStyle(pagina).display === "none") return null;
      const estilo = pagina.style;
      const rotacao = (estilo.transform || estilo.webkitTransform || "").match(
        /rotate(?:Z)?\(\s*(-?[\d.]+)(rad|deg)\s*\)/i,
      );
      return {
        el,
        pagina,
        gira: !!rotacao && Math.abs(Number(rotacao[1])) > 0.00001,
      };
    })
    .filter(Boolean);

  for (const { el, pagina, gira } of faces) {
    const movel =
      !gira &&
      faces.find(
        (f) =>
          f.gira && f.el.dataset.marcadorChave === el.dataset.marcadorChave,
      );
    let recorte = "none";
    if (
      movel &&
      pagina.offsetWidth &&
      pagina.offsetHeight &&
      el.offsetWidth &&
      el.offsetHeight
    ) {
      const origem = movel.pagina;
      const nativo = origem.style.clipPath || origem.style.webkitClipPath || "";
      const pontos = [
        ...nativo.matchAll(
          /(-?(?:\d*\.)?\d+)(px|%)?\s+(-?(?:\d*\.)?\d+)(px|%)?/g,
        ),
      ];
      if (pontos.length >= 3 && origem.offsetWidth && origem.offsetHeight) {
        const largura = el.offsetWidth;
        const altura = el.offsetHeight;
        const esquerda = el.offsetLeft - largura / 2;
        const topo = el.offsetTop;
        const mesmaFace =
          origem.dataset.paginaIndex === pagina.dataset.paginaIndex;
        const poligono = pontos
          .map(([, x, ux, y, uy]) => {
            const nx =
              ux === "%" ? Number(x) / 100 : Number(x) / origem.offsetWidth;
            const ny =
              uy === "%" ? Number(y) / 100 : Number(y) / origem.offsetHeight;
            return `${((mesmaFace ? nx : 1 - nx) * pagina.offsetWidth - esquerda).toFixed(3)},${(ny * pagina.offsetHeight - topo).toFixed(3)}`;
          })
          .join(" ");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}"><rect width="100%" height="100%" fill="white"/><polygon points="${poligono}" fill="black"/></svg>`;
        recorte = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      }
    }
    if (el.style.getPropertyValue("--mascara-dobra-marcador") !== recorte) {
      el.style.setProperty("--mascara-dobra-marcador", recorte);
    }
  }
};

const formatarData = (dataString) => {
  if (!dataString) return "";
  const data = new Date(dataString + "T00:00:00");
  if (isNaN(data.getTime())) return dataString;
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
};

const obterDiaSemana = (dataString) => {
  if (!dataString) return "";
  const data = new Date(dataString + "T00:00:00");
  if (isNaN(data.getTime())) return "";
  const dias = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ];
  return dias[data.getDay()];
};

const obterImagemHumor = (humor) => {
  const mapaHumores = {
    muitoBem: imagemMuitoBem,
    bem: imagemBem,
    normal: imagemNormal,
    naoMuitoBem: imagemNaoMuitoBem,
    sobrecarregado: imagemSobrecarregado,
  };
  return mapaHumores[humor] || null;
};

const quebrarTextoEmPaginas = (registro) => {
  const texto = registro.conteudo;
  if (!texto) return [""];
  const temMidia =
    (registro.foto && registro.foto !== "sim") ||
    (registro.audio && registro.audio !== "sim") ||
    registro.instituicaoId ||
    registro.instituicaoLogo;
  const LIMITE_PRIMEIRA = 450;
  const LIMITE_MEIO = 600;
  const LIMITE_FIM_MIDIA = 250;

  const paginasTexto = [];
  let restante = texto;
  let index = 0;

  while (restante.length > 0) {
    let limiteAtual = index === 0 ? LIMITE_PRIMEIRA : LIMITE_MEIO;

    if (restante.length <= limiteAtual) {
      if (temMidia && restante.length > LIMITE_FIM_MIDIA) {
        limiteAtual = index === 0 ? LIMITE_PRIMEIRA : LIMITE_MEIO;
      } else {
        paginasTexto.push(restante.trim());
        break;
      }
    }

    let corte = restante.lastIndexOf(" ", limiteAtual);
    if (corte === -1 || corte === 0) corte = limiteAtual;

    paginasTexto.push(restante.slice(0, corte).trim());
    restante = restante.slice(corte).trim();
    index++;
  }

  return paginasTexto;
};

const obterParFolhaFisica = (idx, totalPaginas) => {
  if (idx <= 0) return null;
  if (idx % 2 === 1) return idx + 1 < totalPaginas ? idx + 1 : null;
  return idx - 1;
};

const GravuraFolhaSVG = ({ lado }) => {
  const idUnico = useId().replace(/:/g, "");
  const aneis = Array.from({ length: 12 }, (_, i) => i);
  const ehEsquerda = lado === "esquerda";
  const xFuro = ehEsquerda ? 396 : 13;
  return (
    <svg
      className="gravuraFolhaSvg"
      viewBox="0 0 420 580"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={`metalGrad-${idUnico}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          {ehEsquerda ? (
            <>
              <stop offset="0%" stopColor="#2d3530" />
              <stop offset="45%" stopColor="#8f9891" />
              <stop offset="100%" stopColor="#eef2ef" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#eef2ef" />
              <stop offset="55%" stopColor="#778079" />
              <stop offset="100%" stopColor="#262d28" />
            </>
          )}
        </linearGradient>
        <filter
          id={`sombraGrampo-${idUnico}`}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feDropShadow
            dx="0"
            dy="1.8"
            stdDeviation="1.2"
            floodOpacity="0.35"
          />
        </filter>
      </defs>
      {aneis.map((i) => {
        const yPos = 26 + i * 47;
        const yAro1 = yPos + 4.2;
        const yAro2 = yPos + 9.8;
        const caminhoAro1 = ehEsquerda
          ? `M 401 ${yAro1} C 408 ${yAro1 - 2.2}, 415 ${yAro1 - 2.8}, 420 ${yAro1 - 2.8}`
          : `M 0 ${yAro1 - 2.8} C 5 ${yAro1 - 2.8}, 12 ${yAro1 - 2.2}, 19 ${yAro1}`;
        const caminhoAro2 = ehEsquerda
          ? `M 401 ${yAro2} C 408 ${yAro2 - 2.2}, 415 ${yAro2 - 2.8}, 420 ${yAro2 - 2.8}`
          : `M 0 ${yAro2 - 2.8} C 5 ${yAro2 - 2.8}, 12 ${yAro2 - 2.2}, 19 ${yAro2}`;
        return (
          <g key={i}>
            <rect
              x={xFuro - 0.5}
              y={yPos - 0.5}
              width="12"
              height="15"
              rx="3"
              fill="rgba(35, 48, 38, 0.25)"
              stroke="rgba(35, 50, 38, 0.55)"
              strokeWidth="1.5"
            />
            <path
              d={caminhoAro1}
              stroke={`url(#metalGrad-${idUnico})`}
              strokeWidth="3.1"
              strokeLinecap="round"
              filter={`url(#sombraGrampo-${idUnico})`}
            />
            <path
              d={caminhoAro2}
              stroke={`url(#metalGrad-${idUnico})`}
              strokeWidth="3.1"
              strokeLinecap="round"
              filter={`url(#sombraGrampo-${idUnico})`}
            />
          </g>
        );
      })}
    </svg>
  );
};

const ClipPapelSVG = () => {
  const idUnico = useId().replace(/:/g, "");
  return (
    <svg
      className="clipPapelSvg"
      viewBox="0 0 38 86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={`clipGrad-${idUnico}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#526855" />
          <stop offset="50%" stopColor="#9ab09d" />
          <stop offset="100%" stopColor="#354738" />
        </linearGradient>
        <filter
          id={`sombraClip-${idUnico}`}
          x="-25%"
          y="-15%"
          width="150%"
          height="130%"
        >
          <feDropShadow dx="1" dy="2" stdDeviation="1.4" floodOpacity="0.3" />
        </filter>
      </defs>
      <path
        d="M 25 56 V 16 C 25 8 12 8 12 16 V 64 C 12 73 29 73 29 64 V 24 C 29 18.5 18.5 18.5 18.5 24 V 54"
        stroke={`url(#clipGrad-${idUnico})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        filter={`url(#sombraClip-${idUnico})`}
      />
    </svg>
  );
};

const MolduraFotoLivro = ({ src }) => {
  const idUnico = useId().replace(/:/g, "");
  return (
    <div
      className="wrapperPolaroidLivro"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <ClipPapelSVG />
      <div className="molduraPolaroid">
        <svg
          className="fundoMolduraSvg"
          viewBox="0 0 330 216"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              id={`polaroidBg-${idUnico}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#e5eae0" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#f2f4ed" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#d8dfd2" stopOpacity="0.96" />
            </linearGradient>
            <filter
              id={`polaroidShadow-${idUnico}`}
              x="-8%"
              y="-8%"
              width="116%"
              height="120%"
            >
              <feDropShadow
                dx="0"
                dy="8"
                stdDeviation="7"
                floodColor="#1e2d20"
                floodOpacity="0.16"
              />
            </filter>
          </defs>
          <rect
            x="4"
            y="4"
            width="322"
            height="204"
            rx="16"
            fill={`url(#polaroidBg-${idUnico})`}
            stroke="rgba(255, 255, 255, 0.9)"
            strokeWidth="2.5"
            filter={`url(#polaroidShadow-${idUnico})`}
          />
          <rect
            x="8"
            y="8"
            width="314"
            height="196"
            rx="13"
            fill="none"
            stroke="rgba(68, 104, 100, 0.12)"
            strokeWidth="1"
          />
        </svg>
        <div className="janelaFotoPolaroid">
          <img
            src={src}
            alt=""
            draggable={false}
            style={{ objectFit: "cover", width: "100%", height: "100%" }}
          />
        </div>
      </div>
    </div>
  );
};

const IlustracaoDecorativaSVG = ({ indicePagina }) => {
  const classesPosicao = [
    "doodlePosicaoDireitaMeio",
    "doodlePosicaoEsquerdaMeio",
    "doodlePosicaoInferiorDireita",
    "doodlePosicaoInferiorEsquerda",
  ];
  const classeEscolhida = classesPosicao[indicePagina % classesPosicao.length];
  return <div className={`containerDoodlePagina ${classeEscolhida}`}></div>;
};

const AdesivoInstituicaoLivro = ({ src, lado }) => {
  const isEsquerda = lado === "esquerda";
  return (
    <div
      className={`wrapperAdesivoInstituicao ${isEsquerda ? "rot-esquerda" : "rot-direita"}`}
    >
      <div className="fitaDurex fita-top-left" />
      <div className="fitaDurex fita-bottom-right" />
      <div className="conteudoAdesivo">
        <img src={src} alt="Instituição" draggable={false} />
      </div>
    </div>
  );
};

const MarcadorUnificadoSVG = ({ corId }) => {
  const uid = useId().replace(/:/g, "");
  const paleta = obterCorMarcaPagina(corId);

  return (
    <svg
      className="svgMarcadorUnificado"
      viewBox="0 0 64 80"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={`marcadorFullGrad-${uid}`}
          x1="0"
          y1="0"
          x2="0"
          y2="80"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={paleta.clara} />
          <stop offset="37.5%" stopColor={paleta.principal} />
          <stop offset="100%" stopColor={paleta.escura} />
        </linearGradient>
      </defs>

      <path
        d="M 1 11 Q 1 3 9 3 H 55 Q 63 3 63 11 V 80 L 32 66 L 1 80 Z"
        fill="rgba(16, 32, 20, 0.2)"
      />

      <path
        d="M 1 9 Q 1 1 9 1 H 55 Q 63 1 63 9 V 78 L 32 64 L 1 78 Z"
        fill={`url(#marcadorFullGrad-${uid})`}
      />

      <path
        d="M 1 30 V 9 Q 1 1 9 1 H 55 Q 63 1 63 9 V 30"
        stroke="rgba(255, 255, 255, 0.45)"
        strokeWidth="1.2"
        fill="none"
      />

      <path
        d="M 5.8 8 V 72 M 58.2 8 V 72"
        stroke="rgba(255, 255, 255, 0.34)"
        strokeWidth="1.2"
        strokeDasharray="3.2 3.2"
        strokeLinecap="round"
      />

      <line
        x1="1"
        y1="29.4"
        x2="63"
        y2="29.4"
        stroke="rgba(255, 255, 255, 0.22)"
        strokeWidth="1"
      />
      <line
        x1="1"
        y1="30.6"
        x2="63"
        y2="30.6"
        stroke="rgba(16, 32, 20, 0.22)"
        strokeWidth="1.3"
      />

      <circle cx="32" cy="8.5" r="2.7" fill="rgba(18, 36, 24, 0.3)" />
      <circle cx="32" cy="9" r="2.3" fill="rgba(255, 255, 255, 0.86)" />
    </svg>
  );
};

const AbaMarcaPaginaSVG = ({ corId }) => {
  const uid = useId().replace(/:/g, "");
  const paleta = obterCorMarcaPagina(corId);

  return (
    <svg
      className="svgAbaMarcaPagina"
      viewBox="0 0 64 31"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={`abaTopoGrad-${uid}`}
          x1="0"
          y1="0"
          x2="0"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={paleta.clara} />
          <stop offset="100%" stopColor={paleta.principal} />
        </linearGradient>
      </defs>

      <path
        d="M 1 9 Q 1 1 9 1 H 55 Q 63 1 63 9 V 31 H 1 Z"
        fill={`url(#abaTopoGrad-${uid})`}
      />
      <path
        d="M 1 30.5 V 9 Q 1 1 9 1 H 55 Q 63 1 63 9 V 30.5"
        stroke="rgba(255, 255, 255, 0.44)"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M 5.8 8 V 30.5 M 58.2 8 V 30.5"
        stroke="rgba(255, 255, 255, 0.34)"
        strokeWidth="1.2"
        strokeDasharray="3.2 3.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="8.5" r="2.7" fill="rgba(18, 36, 24, 0.3)" />
      <circle cx="32" cy="9" r="2.3" fill="rgba(255, 255, 255, 0.86)" />
    </svg>
  );
};

const Page = React.forwardRef(
  (
    {
      children,
      lado,
      indicePagina,
      marcadorFrente,
      marcadorVerso,
      aoEditarMarcaPagina,
      aoClicarMarcadorVerso,
    },
    ref,
  ) => {
    const interromperFlip = (e) => e.stopPropagation();

    return (
      <div
        className={`paginaLivro pagina-${lado}`}
        data-pagina-index={indicePagina}
        ref={ref}
      >
        {marcadorVerso && (
          <button
            type="button"
            className="marcadorVersoFolha"
            data-marcador-chave={marcadorVerso.chave}
            style={{ left: `${marcadorVerso.posVerso}%` }}
            onClick={(e) => {
              e.stopPropagation();
              aoClicarMarcadorVerso?.(marcadorVerso.registroId);
            }}
            onMouseDown={interromperFlip}
            onPointerDown={interromperFlip}
            onTouchStart={interromperFlip}
            title={`Ir para "${marcadorVerso.nome}"`}
          >
            <AbaMarcaPaginaSVG corId={marcadorVerso.cor} />
            <span className="nomeAbaUnificada">{marcadorVerso.nome}</span>
          </button>
        )}

        <div className="folhaCaderno">
          <div className="conteudoFolhaLivro">{children}</div>
        </div>

        <GravuraFolhaSVG lado={lado} />

        {marcadorFrente && (
          <button
            type="button"
            className="marcadorFrenteFolha"
            data-marcador-chave={marcadorFrente.chave}
            style={{ left: `${marcadorFrente.posX}%` }}
            onClick={(e) => {
              e.stopPropagation();
              aoEditarMarcaPagina?.(marcadorFrente);
            }}
            onMouseDown={interromperFlip}
            onPointerDown={interromperFlip}
            onTouchStart={interromperFlip}
            title={`${marcadorFrente.nome} (clique para editar)`}
          >
            <MarcadorUnificadoSVG corId={marcadorFrente.cor} />
            <span className="nomeAbaUnificada">{marcadorFrente.nome}</span>
          </button>
        )}
      </div>
    );
  },
);

const LivroDiario = forwardRef(
  ({ marcaPaginas = [], alvoDropAtivo = null, aoEditarMarcaPagina }, ref) => {
    const [registros, setRegistros] = useState([]);
    const [instituicoes, setInstituicoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [paginaAtual, setPaginaAtual] = useState(0);

    const [isUiHidden, setIsUiHidden] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [dimensoesFisicas, setDimensoesFisicas] = useState(null);
    const [animacaoRapida, setAnimacaoRapida] = useState(false);
    const [animaPosition, setAnimaPosition] = useState({
      x: 0,
      y: 0,
      scale: 1,
    });

    const bloqueioAnimacaoRef = useRef(false);
    const containerRef = useRef(null);
    const palcoRef = useRef(null);
    const areaFlipRef = useRef(null);
    const flipBookRef = useRef(null);
    const timersRef = useRef([]);
    const timerFolhearRef = useRef(null);

    const fundoAbaRefs = useRef({});
    const paginaAtualRef = useRef(0);

    useEffect(() => {
      paginaAtualRef.current = paginaAtual;
    }, [paginaAtual]);

    useEffect(() => {
      let ativo = true;

      async function carregarDados() {
        const [dadosReg, dadosInst] = await Promise.all([
          obterRegistrosDiario(),
          obterInstituicoes(),
        ]);
        if (ativo) {
          setRegistros(dadosReg);
          setInstituicoes(dadosInst);
          setCarregando(false);
        }
      }

      carregarDados();
      const pararEscuta = escutarDadosOffline((recurso) => {
        if (
          recurso === "registrosDiario" ||
          recurso === "instituicoes" ||
          recurso === "*"
        ) {
          carregarDados();
        }
      });

      return () => {
        ativo = false;
        pararEscuta?.();
      };
    }, []);

    useEffect(() => {
      return () => {
        if (timerFolhearRef.current) clearTimeout(timerFolhearRef.current);
        timersRef.current.forEach(clearTimeout);
      };
    }, []);

    const paginas = useMemo(() => {
      const listaPaginas = [];
      registros.forEach((registro) => {
        const pedacosTexto = quebrarTextoEmPaginas(registro);
        pedacosTexto.forEach((texto, indexTexto) => {
          listaPaginas.push({
            tipo: "conteudo",
            dados: registro,
            textoPagina: texto,
            mostrarCabecalho: indexTexto === 0,
            incluirMidiaNestaPagina: indexTexto === pedacosTexto.length - 1,
            idDoRegistro: registro.id,
          });
        });
      });
      if (listaPaginas.length % 2 !== 0) listaPaginas.push({ tipo: "vazia" });
      return listaPaginas;
    }, [registros]);

    const { marcadoresMapeados, mapaFrentePorPagina, mapaVersoPorPagina } =
      useMemo(() => {
        const frente = new Map();
        const verso = new Map();
        const lista = [];

        marcaPaginas.forEach((mp) => {
          const indicePagina = paginas.findIndex(
            (p) =>
              p.mostrarCabecalho &&
              String(p.idDoRegistro) === String(mp.registroId),
          );
          if (indicePagina === -1) return;

          const ladoOriginal = indicePagina % 2 === 0 ? "esquerda" : "direita";
          const posX =
            typeof mp.posicaoX === "number"
              ? mp.posicaoX
              : ladoOriginal === "esquerda"
                ? 36
                : 42;
          const parIndice = obterParFolhaFisica(indicePagina, paginas.length);
          const posVerso = Math.max(12, Math.min(88, 100 - posX));

          const item = {
            ...mp,
            chave: String(mp.id || mp.registroId),
            indicePagina,
            parIndice,
            ladoOriginal,
            posX,
            posVerso,
          };

          lista.push(item);
          frente.set(indicePagina, item);
          if (parIndice !== null) {
            verso.set(parIndice, item);
          }
        });

        return {
          marcadoresMapeados: lista,
          mapaFrentePorPagina: frente,
          mapaVersoPorPagina: verso,
        };
      }, [marcaPaginas, paginas]);

    const sincronizarPilhaFundo = useCallback(() => {
      const areaEl = areaFlipRef.current;
      if (!areaEl) return;

      sincronizarFacesMarcadores(areaEl);

      const baseEsquerda = Math.floor(paginaAtualRef.current / 2) * 2;
      const baseDireita = baseEsquerda + 1;
      const indicesAbertos = new Set([baseEsquerda, baseDireita]);
      const indicesFolhasEmGiro = new Set();
      areaEl
        .querySelectorAll(".stf__item[data-pagina-index]")
        .forEach((item) => {
          if (getComputedStyle(item).display === "none") return;
          const indice = Number(item.dataset.paginaIndex);

          const transform =
            item.style.transform || item.style.webkitTransform || "";
          const rotacao = transform.match(
            /rotate(?:Z)?\(\s*(-?[\d.]+)(rad|deg)\s*\)/i,
          );
          if (rotacao && Math.abs(Number(rotacao[1])) > 0.00001) {
            indicesFolhasEmGiro.add(indice);
          }
        });

      marcadoresMapeados.forEach((mp) => {
        const fundoEl = fundoAbaRefs.current[mp.chave];
        if (!fundoEl) return;

        const ocupaFolha = (indice) =>
          indice !== null &&
          (indicesAbertos.has(indice) || indicesFolhasEmGiro.has(indice));
        if (ocupaFolha(mp.indicePagina) || ocupaFolha(mp.parIndice)) {
          fundoEl.style.display = "none";
          return;
        }

        fundoEl.style.display = "block";
        const naEsquerda = mp.indicePagina < baseEsquerda;

        if (naEsquerda) {
          const distanciaFolhas = Math.max(
            1,
            Math.ceil((baseEsquerda - mp.indicePagina) / 2),
          );
          const posNoLado =
            mp.ladoOriginal === "esquerda" ? mp.posX : mp.posVerso;
          const posGlobal = (posNoLado / 2).toFixed(3);
          const brilho = Math.max(0.84, 1 - (distanciaFolhas - 1) * 0.035);
          const recuo = Math.min(Math.max(0, distanciaFolhas - 1) * 1.4, 5.5);

          fundoEl.style.left = `${posGlobal}%`;
          fundoEl.style.zIndex = String(100 + mp.indicePagina);
          fundoEl.style.filter = `brightness(${brilho.toFixed(2)})`;
          fundoEl.style.transform = `translateX(-50%) translateY(${recuo.toFixed(1)}px)`;
        } else {
          const distanciaFolhas = Math.max(
            1,
            Math.ceil((mp.indicePagina - baseDireita) / 2),
          );
          const posNoLado =
            mp.ladoOriginal === "direita" ? mp.posX : mp.posVerso;
          const posGlobal = (50 + posNoLado / 2).toFixed(3);
          const brilho = Math.max(0.84, 1 - (distanciaFolhas - 1) * 0.035);
          const recuo = Math.min(Math.max(0, distanciaFolhas - 1) * 1.4, 5.5);

          fundoEl.style.left = `${posGlobal}%`;
          fundoEl.style.zIndex = String(600 - mp.indicePagina);
          fundoEl.style.filter = `brightness(${brilho.toFixed(2)})`;
          fundoEl.style.transform = `translateX(-50%) translateY(${recuo.toFixed(1)}px)`;
        }
      });
    }, [marcadoresMapeados]);

    useEffect(() => {
      const area = areaFlipRef.current;
      if (carregando || !area) return;

      const sincronizar = () => {
        sincronizarSombrasPapel(area);
        sincronizarPilhaFundo();
      };
      const observer = new MutationObserver((mutacoes) => {
        const relevante = mutacoes.some(
          ({ type, target }) =>
            type === "childList" ||
            (target instanceof Element &&
              target.matches(
                ".stf__item, .stf__outerShadow, .stf__innerShadow, .stf__hardShadow, .stf__hardInnerShadow",
              )),
        );
        if (relevante) sincronizar();
      });
      observer.observe(area, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["style", "class"],
      });
      sincronizar();
      return () => observer.disconnect();
    }, [carregando, paginaAtual, paginas.length, sincronizarPilhaFundo]);

    const virarParaRegistroInterno = useCallback(
      (idAlvo) => {
        if (!flipBookRef.current || !flipBookRef.current.pageFlip()) return;

        if (timerFolhearRef.current) {
          clearTimeout(timerFolhearRef.current);
        }

        const paginaAlvoIndex = paginas.findIndex(
          (p) => String(p.idDoRegistro) === String(idAlvo),
        );
        if (paginaAlvoIndex === -1) return;

        const pageFlipInstance = flipBookRef.current.pageFlip();
        const atual = pageFlipInstance.getCurrentPageIndex();

        const paginaVisivelAtual = Math.floor(atual / 2) * 2;
        const paginaVisivelAlvo = Math.floor(paginaAlvoIndex / 2) * 2;

        if (paginaVisivelAtual === paginaVisivelAlvo) return;

        const velocidadeOriginal = 850;
        const velocidadeSuperRapida = 220;

        if (pageFlipInstance.setting) {
          pageFlipInstance.setting.flippingTime = velocidadeSuperRapida;
        }

        const irParaFrente = paginaVisivelAlvo > paginaVisivelAtual;
        let indiceTemporario = paginaVisivelAtual;

        const folhearUmaPorUma = () => {
          if (
            (irParaFrente && indiceTemporario >= paginaVisivelAlvo) ||
            (!irParaFrente && indiceTemporario <= paginaVisivelAlvo)
          ) {
            if (pageFlipInstance.setting) {
              pageFlipInstance.setting.flippingTime = velocidadeOriginal;
            }
            paginaAtualRef.current = paginaVisivelAlvo;
            setPaginaAtual(paginaVisivelAlvo);
            return;
          }

          if (irParaFrente) {
            pageFlipInstance.flipNext();
            indiceTemporario += 2;
          } else {
            pageFlipInstance.flipPrev();
            indiceTemporario -= 2;
          }

          timerFolhearRef.current = setTimeout(
            folhearUmaPorUma,
            velocidadeSuperRapida + 20,
          );
        };

        folhearUmaPorUma();
      },
      [paginas],
    );

    useImperativeHandle(
      ref,
      () => ({
        virarParaRegistro: virarParaRegistroInterno,
        obterAlvoDrop(clientX, clientY) {
          if (!areaFlipRef.current || paginas.length === 0) return null;
          const rect = areaFlipRef.current.getBoundingClientRect();

          const topoFolhaReal =
            rect.top +
            rect.height * (ALTURA_TOPO_ABA_BASE / ALTURA_PAGINA_TOTAL);

          const dentroX = clientX >= rect.left && clientX <= rect.right;
          const dentroY = clientY >= rect.top - 10 && clientY <= rect.bottom;
          if (!dentroX || !dentroY) return null;

          const metadeLargura = rect.width / 2;
          const ehEsquerda = clientX < rect.left + metadeLargura;
          const indiceBase = Math.floor(paginaAtual / 2) * 2;
          const indicePagina = ehEsquerda ? indiceBase : indiceBase + 1;
          const pagina = paginas[indicePagina];

          if (!pagina || pagina.tipo !== "conteudo" || !pagina.dados) {
            return null;
          }

          const inicioLadoX = ehEsquerda
            ? rect.left
            : rect.left + metadeLargura;
          const percentualBruto =
            ((clientX - inicioLadoX) / metadeLargura) * 100;

          const minPct = ehEsquerda ? 14 : 18;
          const maxPct = ehEsquerda ? 74 : 68;
          const posicaoX = Math.round(
            Math.max(minPct, Math.min(maxPct, percentualBruto)),
          );

          return {
            registroId: pagina.idDoRegistro,
            registro: pagina.dados,
            lado: ehEsquerda ? "esquerda" : "direita",
            paginaIndex: indicePagina,
            posicaoX,
            snapX: inicioLadoX + (posicaoX / 100) * metadeLargura,
            snapY: topoFolhaReal + 4,
          };
        },
      }),
      [paginas, paginaAtual, virarParaRegistroInterno],
    );

    const sincronizarFlipBook = useCallback(() => {
      if (areaFlipRef.current && palcoRef.current) {
        const alturaTotalArea = areaFlipRef.current.clientHeight;
        if (alturaTotalArea > 0) {
          const novaEscala = alturaTotalArea / ALTURA_PAGINA_TOTAL;
          palcoRef.current.style.setProperty(
            "--escala-folha",
            novaEscala.toFixed(4),
          );
        }
      }
      window.dispatchEvent(new Event("resize"));
      try {
        flipBookRef.current?.pageFlip()?.update?.();
      } catch {}
      requestAnimationFrame(sincronizarPilhaFundo);
    }, [sincronizarPilhaFundo]);

    useEffect(() => {
      const elementoArea = areaFlipRef.current;
      if (!elementoArea) return;
      const observer = new ResizeObserver(() => sincronizarFlipBook());
      observer.observe(elementoArea);
      const t = setTimeout(sincronizarFlipBook, 150);
      return () => {
        clearTimeout(t);
        observer.disconnect();
      };
    }, [carregando, paginas.length, sincronizarFlipBook]);

    useEffect(() => {
      if (isUiHidden) {
        document.body.classList.add("ocultar-interface-livro");
        document.body.style.overflow = "hidden";
      } else {
        document.body.classList.remove("ocultar-interface-livro");
        document.body.style.overflow = "";
      }
      return () => {
        document.body.classList.remove("ocultar-interface-livro");
        document.body.style.overflow = "";
      };
    }, [isUiHidden]);

    const calcularPosicaoTelaCheia = useCallback(() => {
      if (!containerRef.current)
        return {
          x: 0,
          y: 0,
          scale: 1,
          alturaAlvo: 0,
          larguraAlvo: 0,
          alturaOriginal: 0,
        };
      const rect = containerRef.current.getBoundingClientRect();
      const centroLivroX = rect.left + rect.width / 2;
      const centroLivroY = rect.top + rect.height / 2;
      const centroTelaX = window.innerWidth / 2;
      const centroTelaY = window.innerHeight / 2;
      const deslocamentoX = centroTelaX - centroLivroX;
      const deslocamentoY = centroTelaY - centroLivroY;
      const alturaOriginal = Math.min(rect.height, rect.width / 1.44);
      const alturaAlvo = Math.min(
        window.innerHeight * 0.92,
        (window.innerWidth * 0.92) / 1.44,
      );
      const larguraAlvo = alturaAlvo * 1.44;
      const escalaCalculada = alturaAlvo / alturaOriginal;
      return {
        x: deslocamentoX,
        y: deslocamentoY,
        scale: escalaCalculada,
        alturaAlvo,
        larguraAlvo,
        alturaOriginal,
      };
    }, []);

    const limparTimers = () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };

    const entrarFullScreen = () => {
      if (isFullScreen || bloqueioAnimacaoRef.current) return;
      bloqueioAnimacaoRef.current = true;
      limparTimers();
      setIsUiHidden(true);
      setAnimacaoRapida(false);
      timersRef.current.push(
        setTimeout(() => {
          const geo = calcularPosicaoTelaCheia();
          setAnimaPosition({ x: geo.x, y: geo.y, scale: geo.scale });
          setIsFullScreen(true);
          timersRef.current.push(
            setTimeout(() => {
              setAnimacaoRapida(true);
              const alturaFolhaGigante = geo.alturaAlvo * 0.895;
              const escalaCssGigante = alturaFolhaGigante / ALTURA_FOLHA_BASE;
              if (palcoRef.current)
                palcoRef.current.style.setProperty(
                  "--escala-folha",
                  escalaCssGigante.toFixed(4),
                );
              setDimensoesFisicas({
                width: geo.larguraAlvo,
                height: geo.alturaAlvo,
              });
              setAnimaPosition({ x: geo.x, y: geo.y, scale: 1 });
              try {
                flipBookRef.current?.pageFlip()?.update?.();
              } catch {}
              setTimeout(sincronizarPilhaFundo, 40);
              bloqueioAnimacaoRef.current = false;
            }, 800),
          );
        }, 750),
      );
    };

    const sairFullScreen = () => {
      if (!isFullScreen || bloqueioAnimacaoRef.current) return;
      bloqueioAnimacaoRef.current = true;
      limparTimers();
      const geo = calcularPosicaoTelaCheia();
      setAnimacaoRapida(true);
      const alturaFolhaOriginal = geo.alturaOriginal * 0.895;
      const escalaCssOriginal = alturaFolhaOriginal / ALTURA_FOLHA_BASE;
      if (palcoRef.current)
        palcoRef.current.style.setProperty(
          "--escala-folha",
          escalaCssOriginal.toFixed(4),
        );
      setDimensoesFisicas(null);
      setAnimaPosition({ x: geo.x, y: geo.y, scale: geo.scale });
      try {
        flipBookRef.current?.pageFlip()?.update?.();
      } catch {}
      timersRef.current.push(
        setTimeout(() => {
          setAnimacaoRapida(false);
          setAnimaPosition({ x: 0, y: 0, scale: 1 });
          setIsFullScreen(false);
          timersRef.current.push(
            setTimeout(() => {
              setIsUiHidden(false);
              sincronizarPilhaFundo();
              bloqueioAnimacaoRef.current = false;
            }, 800),
          );
        }, 50),
      );
    };

    const aoVirarPagina = (e) => {
      window.dispatchEvent(new Event("pausarTodosAudiosDiario"));
      const novoIndice =
        typeof e === "number" ? e : typeof e?.data === "number" ? e.data : null;
      if (novoIndice !== null) {
        paginaAtualRef.current = novoIndice;
        setPaginaAtual(novoIndice);
      }
      sincronizarPilhaFundo();
    };

    const aoMudarEstadoLivro = (e) => {
      window.dispatchEvent(new Event("pausarTodosAudiosDiario"));
      const estado = typeof e === "string" ? e : e?.data;
      if (estado) {
        sincronizarPilhaFundo();
      }
    };

    if (carregando)
      return <div className="containerLivro">Carregando diário...</div>;

    const corDrop = alvoDropAtivo
      ? obterCorMarcaPagina(alvoDropAtivo.cor)
      : null;

    return (
      <div className="containerLivro" ref={containerRef}>
        <div
          className={`fundoFalsoLiquid liquid ${isUiHidden ? "fundoOculto" : ""}`}
        />
        {isFullScreen && (
          <div className="fundoCliqueForaFullScreen" onClick={sairFullScreen} />
        )}

        <motion.div
          ref={palcoRef}
          className={`palcoLivroDiario ${dimensoesFisicas ? "tamanho-fisico-imediato" : ""}`}
          style={
            dimensoesFisicas
              ? {
                  width: `${dimensoesFisicas.width}px`,
                  height: `${dimensoesFisicas.height}px`,
                }
              : {}
          }
          animate={{
            x: animaPosition.x,
            y: animaPosition.y,
            scale: animaPosition.scale,
            zIndex: isFullScreen ? 9999 : 5,
          }}
          transition={{
            type: animacaoRapida ? "tween" : "duration",
            duration: animacaoRapida ? 0 : 0.6,
            stiffness: animacaoRapida ? undefined : 85,
            damping: animacaoRapida ? undefined : 18,
            mass: animacaoRapida ? undefined : 0.8,
          }}
          onClick={(e) => isFullScreen && e.stopPropagation()}
        >
          <img
            className="fotoLivro"
            src={fotoLivro}
            alt="Capa do Diário"
            draggable={false}
          />

          <div className="camadaAbasFundo">
            {marcadoresMapeados.map((mp) => (
              <button
                key={`fundo-${mp.chave}`}
                ref={(el) => {
                  fundoAbaRefs.current[mp.chave] = el;
                }}
                type="button"
                className="abaPilhaFundo"
                style={{ display: "none" }}
                onClick={(e) => {
                  e.stopPropagation();
                  virarParaRegistroInterno(mp.registroId);
                }}
                title={`Ir para "${mp.nome}"`}
              >
                <AbaMarcaPaginaSVG corId={mp.cor} />
                <span className="nomeAbaUnificada">{mp.nome}</span>
              </button>
            ))}
          </div>

          <div
            className="botaoExpandirLivro"
            onClick={(e) => {
              e.stopPropagation();
              if (isFullScreen) sairFullScreen();
              else entrarFullScreen();
            }}
          >
            <Icone imagem={iconeFullScreen} largura="3.2rem" altura="3.2rem" />
          </div>

          <div className="areaFlipBook" ref={areaFlipRef}>
            <AnimatePresence>
              {alvoDropAtivo && corDrop && (
                <motion.div
                  key={`drop-${alvoDropAtivo.lado}`}
                  className={`overlayDropMarcaPagina lado-${alvoDropAtivo.lado}`}
                  style={{
                    borderColor: corDrop.principal,
                    background: `linear-gradient(180deg, ${corDrop.clara}2e 0%, transparent 45%)`,
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                />
              )}
            </AnimatePresence>

            <HTMLFlipBook
              key={`flipbook-${paginas.length}`}
              ref={flipBookRef}
              width={LARGURA_PAGINA_BASE}
              height={ALTURA_PAGINA_TOTAL}
              size="stretch"
              minWidth={200}
              maxWidth={3000}
              minHeight={265}
              maxHeight={3200}
              drawShadow={true}
              maxShadowOpacity={0.45}
              flippingTime={850}
              showCover={false}
              usePortrait={false}
              mobileScrollSupport={false}
              swipeDistance={30}
              onFlip={aoVirarPagina}
              onChangeState={aoMudarEstadoLivro}
              className="flipBookComponente"
            >
              {paginas.map((pagina, index) => {
                const lado = index % 2 === 0 ? "esquerda" : "direita";
                const marcadorFrente = mapaFrentePorPagina.get(index) || null;
                const marcadorVerso = mapaVersoPorPagina.get(index) || null;

                if (pagina.tipo === "vazia" || !pagina.dados) {
                  return (
                    <Page
                      key={index}
                      lado={lado}
                      indicePagina={index}
                      marcadorFrente={marcadorFrente}
                      marcadorVerso={marcadorVerso}
                      aoEditarMarcaPagina={aoEditarMarcaPagina}
                      aoClicarMarcadorVerso={virarParaRegistroInterno}
                    >
                      <div className="paginaVazia"></div>
                    </Page>
                  );
                }

                const inst = instituicoes.find(
                  (i) => String(i.id) === String(pagina.dados.instituicaoId),
                );
                const imagemInstituicao =
                  inst?.imagem ||
                  inst?.foto ||
                  pagina.dados.instituicaoLogo ||
                  pagina.dados.instituicaoFoto ||
                  null;
                const fotoValida =
                  pagina.dados.foto && pagina.dados.foto !== "sim"
                    ? pagina.dados.foto
                    : null;
                const audioValido =
                  pagina.dados.audio && pagina.dados.audio !== "sim"
                    ? pagina.dados.audio
                    : null;

                return (
                  <Page
                    key={index}
                    lado={lado}
                    indicePagina={index}
                    marcadorFrente={marcadorFrente}
                    marcadorVerso={marcadorVerso}
                    aoEditarMarcaPagina={aoEditarMarcaPagina}
                    aoClicarMarcadorVerso={virarParaRegistroInterno}
                  >
                    <div className="paginaTextoUnificada">
                      <div
                        className={`blocoTextoDiario ${!pagina.mostrarCabecalho ? "paginaSemCabecalho" : ""}`}
                      >
                        {pagina.mostrarCabecalho && (
                          <header className="cabecalhoPagina">
                            <div className="textosCabecalho">
                              <div className="cabecalhoTextos">
                                <span className="dataPagina">
                                  {formatarData(pagina.dados.data)}
                                </span>
                                <span className="diaPagina">
                                  {obterDiaSemana(pagina.dados.data)}
                                </span>
                              </div>
                            </div>
                            {pagina.dados.humor && (
                              <img
                                src={obterImagemHumor(pagina.dados.humor)}
                                alt="Humor do dia"
                                className="iconeHumor"
                                draggable={false}
                              />
                            )}
                          </header>
                        )}
                        {pagina.textoPagina && (
                          <p className="textoDiario">{pagina.textoPagina}</p>
                        )}
                      </div>

                      {pagina.incluirMidiaNestaPagina && (
                        <div
                          className="blocoMidiaIntegrado"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          onTouchStart={(e) => e.stopPropagation()}
                        >
                          {fotoValida && <MolduraFotoLivro src={fotoValida} />}
                          <IlustracaoDecorativaSVG indicePagina={index} />
                          {audioValido && (
                            <div className="wrapperAudioLivro">
                              <Input
                                tipo="playerAudio"
                                valor={audioValido}
                                tempoAudio={180}
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {pagina.incluirMidiaNestaPagina && imagemInstituicao && (
                        <AdesivoInstituicaoLivro
                          src={imagemInstituicao}
                          lado={lado}
                        />
                      )}
                    </div>
                  </Page>
                );
              })}
            </HTMLFlipBook>
          </div>
        </motion.div>
      </div>
    );
  },
);

export default LivroDiario;
