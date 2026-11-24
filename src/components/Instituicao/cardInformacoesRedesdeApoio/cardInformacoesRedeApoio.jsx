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

  const [copiado, setCopiado] = useState("");
  const [distanciaRealKm, setDistanciaRealKm] = useState(null);
  const [coordenadasDestino, setCoordenadasDestino] = useState(null);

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

        mapa.fitBounds(linha.getBounds(), { padding: [26, 26] });
      } else {
        setDistanciaRealKm(organizacao?.distanciaKm ?? null);
        mapa.setView(pontoDestino, 15);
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
      if (mapaInstanciaRef.current) {
        mapaInstanciaRef.current.remove();
        mapaInstanciaRef.current = null;
        camadaDinamicaRef.current = null;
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
    imagem,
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
      setTimeout(() => setCopiado(""), 1500);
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
      <img
        src={imagem}
        alt={`Fachada de ${nome}`}
        className="info-rede-banner"
      />

      <div className="info-rede-corpo">
        <div className="info-rede-esquerda">
          <div className="info-rede-titulo-linha">
            <h2 className="info-rede-nome">{nome}</h2>

            {verificada && (
              <span
                className="info-rede-verificada"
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

          <p className="info-rede-especialidade">{especialidade}</p>

          <div className="info-rede-metadados">
            {nota != null && (
              <span className="info-rede-meta">
                <Icone imagem={EstrelaIcone} largura="2.2rem" altura="2.2rem" />
                <span className="info-rede-meta-texto">
                  {Number(nota).toLocaleString("pt-BR", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </span>
                {avaliacoes != null && (
                  <span className="info-rede-avaliacoes">
                    ({avaliacoes}) Avaliações
                  </span>
                )}
              </span>
            )}

            {distanciaExibida != null && (
              <span className="info-rede-meta">
                <Icone
                  imagem={LocalizacaoIcone}
                  largura="2.2rem"
                  altura="2.2rem"
                />
                <span className="info-rede-meta-texto">
                  {Number(distanciaExibida).toLocaleString("pt-BR")} km
                </span>
              </span>
            )}
          </div>

          <ul className="info-rede-campos">
            {campos.map((campo) => (
              <li key={campo.chave} className="info-card liquid">
                <Icone imagem={campo.icone} largura="3.1rem" altura="3.1rem" />

                <div className="info-card-textos">
                  <span className="info-card-rotulo">{campo.rotulo}</span>
                  <span className="info-card-valor">{campo.valor}</span>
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
              <span className="info-rede-mapa-distancia liquid">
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
