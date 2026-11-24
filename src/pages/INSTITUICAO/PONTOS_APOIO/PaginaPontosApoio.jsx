import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Cabecalho from "../../../components/Gerais/Cabecalho/Cabecalho";
import "./PaginaPontosApoio.css";

import CardEncontreRedesdeApoio from "../../../components/Instituicao/CardEncontreRedesdeApoio/cardEncontreRedesdeApoio.jsx";
import CardInformacoesRedeApoio from "../../../components/Instituicao/cardInformacoesRedesdeApoio/cardInformacoesRedeApoio.jsx";

import { obterRedesApoioInstituicao } from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

const LOCALIZACAO_PADRAO = { lat: -23.5284, lng: -46.9022 };

function calcularDistanciaKm(origem, destino) {
  if (!origem || !destino?.lat || !destino?.lng) return null;
  const R = 6371;
  const dLat = ((destino.lat - origem.lat) * Math.PI) / 180;
  const dLng = ((destino.lng - origem.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((origem.lat * Math.PI) / 180) *
      Math.cos((destino.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

function Pagina_Pontos_de_Apoio() {
  const { id } = useParams();
  const location = useLocation();

  const instituicaoId = id ?? location.state?.instituicao?.id ?? 1;

  const [organizacoes, setOrganizacoes] = useState([]);
  const [organizacaoSelecionada, setOrganizacaoSelecionada] = useState(null);
  const [localizacaoUsuario, setLocalizacaoUsuario] = useState(LOCALIZACAO_PADRAO);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocalizacaoUsuario({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      },
      () => {
        setLocalizacaoUsuario(LOCALIZACAO_PADRAO);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  useEffect(() => {
    let ativo = true;

    async function carregarRedes() {
      setCarregando(true);
      try {
        const lista = await obterRedesApoioInstituicao(instituicaoId);
        if (ativo) {
          const itens = Array.isArray(lista) ? lista : [];
          setOrganizacoes(itens);
          setOrganizacaoSelecionada(itens[0] || null);
        }
      } catch {
        if (ativo) {
          setOrganizacoes([]);
          setOrganizacaoSelecionada(null);
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarRedes();
    return () => {
      ativo = false;
    };
  }, [instituicaoId]);

  const organizacoesComDistancia = organizacoes.map((org) => {
    const distanciaCalculada =
      org.latitude != null && org.longitude != null
        ? calcularDistanciaKm(localizacaoUsuario, {
            lat: org.latitude,
            lng: org.longitude
          })
        : org.distanciaKm;

    return {
      ...org,
      distanciaKm: distanciaCalculada ?? org.distanciaKm
    };
  });

  const selecionadaAtualizada =
    organizacoesComDistancia.find((org) => org.id === organizacaoSelecionada?.id) ||
    organizacoesComDistancia[0] ||
    null;

  return (
    <div className="paginaPontosDeApoio">
      <div className="containerSecao">
        <Cabecalho voltar={true} />
      </div>

      <div className="containerApoio">
        <div className="esquerdaApoio liquid">
          <CardEncontreRedesdeApoio
            organizacoes={organizacoesComDistancia}
            organizacaoSelecionadaId={selecionadaAtualizada?.id}
            carregando={carregando}
            onAbrirOrganizacao={setOrganizacaoSelecionada}
          />
        </div>

        <div className="direitaApoio liquid">
          <CardInformacoesRedeApoio
            organizacao={selecionadaAtualizada}
            localizacaoUsuario={localizacaoUsuario}
            carregando={carregando}
          />
        </div>
      </div>
    </div>
  );
}

export default Pagina_Pontos_de_Apoio;