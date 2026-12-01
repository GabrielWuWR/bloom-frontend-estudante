import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import "./cardInformacoesRedeApoio.css";

import VerificadoIcone from "../../../img/icones/IconeCerto.svg";
import EstrelaIcone from "../../../img/icones/EstrelaIcone.svg";
import TelefoneIcone from "../../../img/icones/telefoneIcone.svg";
import WhatsAppIcone from "../../../img/icones/WhatsApp.svg";
import LocalizacaoIcone from "../../../img/icones/LocalIcone.svg";
import EmailIcone from "../../../img/icones/emailIcone.svg";
import CopiarIcone from "../../../img/icones/CopiarIcone.svg";
import AvancarIcone from "../../../img/icones/setaAvancarBrancaIcone.svg";

import Icone from "../../Gerais/Icone/Icone.jsx";
import {
  geocodificarEndereco,
  obterRotaMapa,
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

const IMAGEM_FALLBACK =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#d7e4d0"/>
          <stop offset="100%" stop-color="#a8c29e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <circle cx="400" cy="210" r="56" fill="#ffffff" fill-opacity="0.35"/>
      <path d="M400 178c-17.6 0-32 14.4-32 32 0 22 32 54 32 54s32-32 32-54c0-17.6-14.4-32-32-32zm0 44c-6.6 0-12-5.4-12-12s5.4-12 12-12 12 5.4 12 12-5.4 12-12 12z" fill="#333e29" fill-opacity="0.65"/>
    </svg>`,
  );

function soNumeros(texto = "") {
  return texto.replace(/\D/g, "");
}

function criarIconeUsuario() {
  return L.divIcon({
    className: "mapa-marcador-usuario-wrapper",
    html: `<span class="mapa-marcador-usuario"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function criarIconeDestino() {
  return L.divIcon({
    className: "mapa-marcador-destino-wrapper",
    html: `
            <svg viewBox="0 0 24 32" width="26" height="34" fill="none">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 8.5 12 20 12 20s12-11.5 12-20C24 5.37 18.63 0 12 0z" fill="#e53935"/>
                <circle cx="12" cy="11.5" r="4.5" fill="#ffffff"/>
            </svg>
        `,
    iconSize: [26, 34],
    iconAnchor: [13, 34],
  });
}

function CardInformacoesRedeApoio({
  organizacao,
  localizacaoUsuario,
  carregando = false,
}) {
  const mapaContainerRef = useRef(null);
  const mapaInstanciaRef = useRef(null);
  const camadaDinamicaRef = useRef(null);
  const primeiraVisualizacaoMapaRef = useRef(true);
  const timerCopiadoRef = useRef(null);

  const [copiado, setCopiado] = useState("");
  const [distanciaRealKm, setDistanciaRealKm] = useState(null);
  const [coordenadasDestino, setCoordenadasDestino] = useState(null);
  const [bannerState, setBannerState] = useState({
    atual: organizacao?.banner || organizacao?.imagem || IMAGEM_FALLBACK,
    anterior: null,
    chave: organizacao?.id ?? "inicial",
  });

  // Limpa aviso de "Copiado!" e atualiza banner com crossfade suave ao trocar de rede
  useEffect(() => {
    setCopiado("");
    if (timerCopiadoRef.current) {
      clearTimeout(timerCopiadoRef.current);
      timerCopiadoRef.current = null;
    }

    if (!organizacao) return;

    const novaImagem =
      organizacao.banner || organizacao.imagem || IMAGEM_FALLBACK;
    setBannerState((prev) => {
      if (prev.chave === organizacao.id && prev.atual === novaImagem) {
        return prev;
      }
      return {
        anterior: prev.chave !== "inicial" ? prev.atual : null,
        atual: novaImagem,
        chave: organizacao.id,
      };
    });
  }, [organizacao]);

  useEffect(() => {
    if (!bannerState.anterior) return;
    const timer = setTimeout(() => {
      setBannerState((prev) => ({ ...prev, anterior: null }));
    }, 520);
    return () => clearTimeout(timer);
  }, [bannerState.anterior, bannerState.chave]);

  useEffect(() => {
    let ativo = true;

    async function resolverDestino() {
      if (!organizacao) {
        setCoordenadasDestino(null);
        return;
      }

      if (organizacao.latitude != null && organizacao.longitude != null) {
        setCoordenadasDestino({
          lat: Number(organizacao.latitude),
          lng: Number(organizacao.longitude),
        });
        return;
      }

      const geo = await geocodificarEndereco(organizacao.endereco);
      if (ativo) {
        setCoordenadasDestino(geo);
      }
    }

    resolverDestino();
    return () => {
      ativo = false;
    };
  }, [organizacao]);

  useEffect(() => {
    if (carregando || !mapaContainerRef.current || !coordenadasDestino) return;

    if (!mapaInstanciaRef.current) {
      mapaInstanciaRef.current = L.map(mapaContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19 },
      ).addTo(mapaInstanciaRef.current);

      camadaDinamicaRef.current = L.layerGroup().addTo(
        mapaInstanciaRef.current,
      );
      primeiraVisualizacaoMapaRef.current = true;
    }

    let ativo = true;

    async function desenharRota() {
      const mapa = mapaInstanciaRef.current;
      const camada = camadaDinamicaRef.current;
      if (!mapa || !camada) return;

      camada.clearLayers();

      const pontoDestino = [coordenadasDestino.lat, coordenadasDestino.lng];
      L.marker(pontoDestino, { icon: criarIconeDestino() }).addTo(camada);

      if (localizacaoUsuario?.lat != null && localizacaoUsuario?.lng != null) {
        const pontoOrigem = [localizacaoUsuario.lat, localizacaoUsuario.lng];
        L.marker(pontoOrigem, { icon: criarIconeUsuario() }).addTo(camada);

        const rota = await obterRotaMapa(
          localizacaoUsuario,
          coordenadasDestino,
        );
        if (!ativo) return;

        const pontosLinha =
          rota?.coordenadas?.length > 1
            ? rota.coordenadas
            : [pontoOrigem, pontoDestino];

        if (rota?.distanciaKm != null) {
          setDistanciaRealKm(rota.distanciaKm);
        } else {
          setDistanciaRealKm(organizacao?.distanciaKm ?? null);
        }

        const linha = L.polyline(pontosLinha, {
          color: "#2b6cb0",
          weight: 3.5,
          opacity: 0.9,
          dashArray: "7, 7",
        }).addTo(camada);

        if (primeiraVisualizacaoMapaRef.current) {
          mapa.fitBounds(linha.getBounds(), { padding: [26, 26] });
          primeiraVisualizacaoMapaRef.current = false;
        } else {
          mapa.flyToBounds(linha.getBounds(), {
            padding: [26, 26],
            duration: 0.75,
            easeLinearity: 0.25,
          });
        }
      } else {
        setDistanciaRealKm(organizacao?.distanciaKm ?? null);
        if (primeiraVisualizacaoMapaRef.current) {
          mapa.setView(pontoDestino, 15);
          primeiraVisualizacaoMapaRef.current = false;
        } else {
          mapa.flyTo(pontoDestino, 15, { duration: 0.75 });
        }
      }

      setTimeout(() => {
        mapa.invalidateSize();
      }, 120);
    }

    desenharRota();

    return () => {
      ativo = false;
    };
  }, [carregando, coordenadasDestino, localizacaoUsuario, organizacao]);

  useEffect(() => {
    return () => {
      if (timerCopiadoRef.current) {
        clearTimeout(timerCopiadoRef.current);
      }
      if (mapaInstanciaRef.current) {
        mapaInstanciaRef.current.remove();
        mapaInstanciaRef.current = null;
        camadaDinamicaRef.current = null;
        primeiraVisualizacaoMapaRef.current = true;
      }
    };
  }, []);

  if (carregando) {
    return (
      <div className="info-rede info-rede-skeleton">
        <div className="info-skeleton-onda" />
        <div className="info-skeleton-bloco info-skeleton-banner" />
        <div className="info-rede-corpo">
          <div className="info-rede-esquerda">
            <div className="info-skeleton-bloco info-skeleton-titulo" />
            <div className="info-skeleton-bloco info-skeleton-subtitulo" />
            <div className="info-skeleton-bloco info-skeleton-campo" />
            <div className="info-skeleton-bloco info-skeleton-campo" />
            <div className="info-skeleton-bloco info-skeleton-campo" />
          </div>
          <div className="info-rede-direita">
            <div className="info-skeleton-bloco info-skeleton-mapa" />
            <div className="info-skeleton-bloco info-skeleton-botao" />
            <div className="info-skeleton-bloco info-skeleton-botao" />
          </div>
        </div>
      </div>
    );
  }

  if (!organizacao) {
    return (
      <div className="info-rede info-rede-vazia">
        <p className="info-rede-vazia-texto">
          Selecione uma rede de apoio para visualizar as informações.
        </p>
      </div>
    );
  }

  const {
    id,
    nome,
    especialidade,
    verificada,
    nota,
    avaliacoes,
    distanciaKm,
    endereco,
    telefone,
    email,
    whatsapp,
  } = organizacao;

  const distanciaExibida = distanciaRealKm ?? distanciaKm;

  const campos = [
    {
      chave: "endereco",
      rotulo: "Endereço",
      valor: endereco,
      icone: LocalizacaoIcone,
    },
    {
      chave: "telefone",
      rotulo: "Telefone",
      valor: telefone,
      icone: TelefoneIcone,
    },
    { chave: "email", rotulo: "E-mail", valor: email, icone: EmailIcone },
  ].filter((campo) => campo.valor);

  async function copiar(chave, texto) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(chave);
      if (timerCopiadoRef.current) clearTimeout(timerCopiadoRef.current);
      timerCopiadoRef.current = setTimeout(() => setCopiado(""), 1500);
    } catch (erro) {
      console.error("Não foi possível copiar:", erro);
    }
  }

  const destinoQuery = coordenadasDestino
    ? `${coordenadasDestino.lat},${coordenadasDestino.lng}`
    : encodeURIComponent(endereco || nome);

  const origemQuery =
    localizacaoUsuario?.lat != null && localizacaoUsuario?.lng != null
      ? `&origin=${localizacaoUsuario.lat},${localizacaoUsuario.lng}`
      : "";

  const linkMaps = `https://www.google.com/maps/dir/?api=1${origemQuery}&destination=${destinoQuery}`;
  const linkWhatsapp = whatsapp ? `https://wa.me/55${soNumeros(whatsapp)}` : "";

  return (
    <div className="info-rede">
      <div className="info-rede-banner-wrap">
        {bannerState.anterior && (
          <img
            src={bannerState.anterior}
            alt=""
            referrerPolicy="no-referrer"
            aria-hidden="true"
            className="info-rede-banner info-rede-banner--anterior"
          />
        )}
        <img
          key={bannerState.chave}
          src={bannerState.atual}
          alt={
            organizacao.foto_commons
              ? `Foto associada a ${nome}`
              : `Imagem de ${nome}`
          }
          referrerPolicy="no-referrer"
          className="info-rede-banner info-rede-banner--atual"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = IMAGEM_FALLBACK;
          }}
        />
        <div className="info-rede-banner-sombra" aria-hidden="true" />
      </div>

      {organizacao.foto_commons && (
        <small style={{ overflowWrap: "anywhere" }}>
          Foto:{" "}
          <a
            href={organizacao.foto_commons.pagina}
            target="_blank"
            rel="noreferrer"
          >
            {organizacao.foto_commons.autor}
          </a>{" "}
          ·{" "}
          <a
            href={organizacao.foto_commons.licenca_url}
            target="_blank"
            rel="noreferrer"
          >
            {organizacao.foto_commons.licenca}
          </a>{" "}
          · Wikimedia Commons (imagem redimensionada)
        </small>
      )}
      <div className="info-rede-corpo">
        <div className="info-rede-esquerda">
          {organizacao.fonte_dados === "openstreetmap" && (
            <small>
              Dados:{" "}
              <a
                href="https://www.geoapify.com/"
                target="_blank"
                rel="noreferrer"
              >
                Geoapify
              </a>{" "}
              ·{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                © OpenStreetMap contributors
              </a>
              . Confirme os dados antes de procurar atendimento.
            </small>
          )}
          <div className="info-rede-titulo-linha">
            <div className="texto-troca-mascara">
              <h2
                key={`nome-${id}`}
                className="info-rede-nome texto-troca"
                style={{ "--atraso": "0ms" }}
              >
                {nome}
              </h2>
            </div>

            {verificada && (
              <span
                key={`verificada-${id}`}
                className="info-rede-verificada texto-troca-pop"
                style={{ "--atraso": "70ms" }}
                title="Organização verificada"
              >
                <Icone
                  imagem={VerificadoIcone}
                  largura="2.4rem"
                  altura="2.4rem"
                />
              </span>
            )}
          </div>

          <div className="texto-troca-mascara">
            <p
              key={`esp-${id}`}
              className="info-rede-especialidade texto-troca"
              style={{ "--atraso": "55ms" }}
            >
              {especialidade}
            </p>
          </div>

          <div className="info-rede-metadados">
            {nota != null && (
              <span className="info-rede-meta">
                <Icone imagem={EstrelaIcone} largura="2.2rem" altura="2.2rem" />
                <span
                  key={`nota-${id}`}
                  className="info-rede-meta-texto texto-troca"
                  style={{ "--atraso": "100ms" }}
                >
                  {Number(nota).toLocaleString("pt-BR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </span>
                {avaliacoes != null && (
                  <span
                    key={`aval-${id}`}
                    className="info-rede-avaliacoes texto-troca"
                    style={{ "--atraso": "125ms" }}
                  >
                    ({avaliacoes}) Avaliações do Bloom
                  </span>
                )}
              </span>
            )}

            {nota == null && (
              <span className="info-rede-meta-texto">
                Ainda sem avaliações no Bloom
              </span>
            )}
            {distanciaExibida != null && (
              <span className="info-rede-meta">
                <Icone
                  imagem={LocalizacaoIcone}
                  largura="2.2rem"
                  altura="2.2rem"
                />
                <span
                  key={`dist-${id}-${distanciaExibida}`}
                  className="info-rede-meta-texto texto-troca"
                  style={{ "--atraso": "135ms" }}
                >
                  {Number(distanciaExibida).toLocaleString("pt-BR")} km
                </span>
              </span>
            )}
          </div>

          {organizacao.descricao && (
            <p style={{ overflowWrap: "anywhere" }}>{organizacao.descricao}</p>
          )}
          <ul className="info-rede-campos">
            {campos.map((campo, indice) => (
              <li key={campo.chave} className="info-card liquid">
                <Icone imagem={campo.icone} largura="3.1rem" altura="3.1rem" />

                <div className="info-card-textos">
                  <span className="info-card-rotulo">{campo.rotulo}</span>
                  <div className="texto-troca-mascara">
                    <span
                      key={`${id}-${campo.chave}`}
                      className="info-card-valor texto-troca"
                      style={{ "--atraso": `${145 + indice * 60}ms` }}
                    >
                      {campo.valor}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="info-copiar"
                  onClick={() => copiar(campo.chave, campo.valor)}
                  aria-label={`Copiar ${campo.rotulo}`}
                >
                  {copiado === campo.chave && (
                    <span className="info-copiado">Copiado!</span>
                  )}
                  <img src={CopiarIcone} alt="" className="info-copiar-img" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="info-rede-direita">
          <div className="info-rede-mapa liquid">
            <div ref={mapaContainerRef} className="info-rede-mapa-canvas" />

            {distanciaExibida != null && (
              <span
                key={`badge-dist-${id}-${distanciaExibida}`}
                className="info-rede-mapa-distancia liquid texto-troca-pop"
                style={{ "--atraso": "120ms" }}
              >
                {Number(distanciaExibida).toLocaleString("pt-BR")} km
              </span>
            )}
          </div>

          <a
            href={linkMaps}
            target="_blank"
            rel="noopener noreferrer"
            className="info-botao liquid"
          >
            <Icone imagem={LocalizacaoIcone} largura="2.2rem" altura="2.2rem" />
            <span className="info-botao-texto">Abrir no Maps</span>
          </a>

          {linkWhatsapp && (
            <a
              href={linkWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="info-botao info-botao-verde containerVerde"
            >
              <img
                src={WhatsAppIcone}
                alt=""
                className="info-botao-icone info-icone-branco"
              />
              <span>Falar no Whatsapp</span>
              <img src={AvancarIcone} alt="" className="info-botao-seta" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default CardInformacoesRedeApoio;
