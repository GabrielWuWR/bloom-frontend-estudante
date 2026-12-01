import { aluno, post, patch, del, urlOriginal } from "../../integracao/api.js";
import {
  humores,
  humorVisual,
  corpoComMidia,
} from "../../integracao/mapeamento.js";

const impactos = {
  sobrecarga: 1,
  sono: 2,
  ansiedade: 3,
  organizacao: 4,
  pertencimento: 5,
};

const impactoVisual = (v) =>
  ({
    "sobrecarga acadêmica": "sobrecarga",
    "qualidade do sono": "sono",
    "ansiedade aos estudos": "ansiedade",
    organização: "organizacao",
    pertencimento: "pertencimento",
  })[String(v).toLowerCase()];

export function diarioVisual(d) {
  const data = new Date(d.data_hora_registro);
  const local = Number.isNaN(data.getTime())
    ? String(d.data_hora_registro || "")
    : new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Sao_Paulo",
      dateStyle: "short",
      timeStyle: "short",
    }).format(data);
  return {
    ...d,
    id: d.id_diario,
    data: local.slice(0, 10),
    hora: local.slice(11, 16),
    conteudo: d.relato_do_dia || "",
    relato: d.relato_do_dia || "",
    humor: humorVisual(d.codigo_humor || d.humor),
    foto: d.fotos?.[0]?.url_foto || null,
    audio: d.audio_url || null,
    impactos: (d.fatores_impacto || []).map(impactoVisual).filter(Boolean),
    instituicaoId: d.id_instituicao ?? null,
  };
}

async function payload(d) {
  const campos = {
    relato_do_dia: d.conteudo ?? d.relato,
    id_humor: d.humor === undefined ? undefined : humores[d.humor],
    id_instituicao: d.instituicaoId,
    fatores_impacto: d.impactos?.map((i) => impactos[i]).filter(Boolean),
  };
  const arquivos = {};
  if (d.foto !== undefined) {
    if (d.foto instanceof Blob || String(d.foto).startsWith("data:")) {
      arquivos.fotos = d.foto;
      campos.fotos = [];
    } else campos.fotos = d.foto ? [urlOriginal(d.foto)] : [];
  }
  if (d.audio !== undefined) {
    if (d.audio instanceof Blob || String(d.audio).startsWith("data:"))
      arquivos.audio = d.audio;
    else campos.audio_url = urlOriginal(d.audio) || null;
  }
  return Object.keys(arquivos).length
    ? corpoComMidia(campos, arquivos)
    : campos;
}

export async function NovaentradaDiario(d) {
  return diarioVisual((await aluno("/diarios", post(await payload(d)))).diario);
}

export async function atualizarRegistroDiario(id, d) {
  return diarioVisual(
    (await aluno(`/diarios/${id}`, patch(await payload(d)))).diario,
  );
}

export async function excluirRegistroDiario(id) {
  await aluno(`/diarios/${id}`, del);
  return true;
}

export async function obterRegistrosDiario() {
  return (await aluno("/diarios")).diarios.map(diarioVisual);
}

export async function obterRegistroDiarioPorId(id) {
  return diarioVisual((await aluno(`/diarios/${id}`)).diario);
}
