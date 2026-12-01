import { imagemRedeApoio } from "../integracao/imagensRedes.js";
import { midiaLocal, prepararEvidencia } from "../integracao/midia.js";
import { aluno, post, patch, del, usuarioAtual } from "../integracao/api.js";
import {
  humores,
  humorVisual,
  corpoComMidia,
} from "../integracao/mapeamento.js";
import {
  ler,
  gravar,
  gravarSeMudou,
  proximoId,
  idContaAtual,
} from "../_cache/storage.js";
const enc = encodeURIComponent;
const query = (path, params = {}) => {
  const q = new URLSearchParams(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== "",
    ),
  );
  return path + (q.size ? "?" + q : "");
};
const instQuery = (p, id) => query(p, { instituicao_id: exigirId(id) });
const obj = (d, k) => d?.[k] ?? d?.dados?.[k] ?? d;
function lista(d, ...keys) {
  if (Array.isArray(d)) return d;
  for (const k of [...keys, "itens", "dados", "resultados"]) {
    const v = d?.[k];
    if (Array.isArray(v)) return v;
    if (v && typeof v === "object" && v !== d) {
      const a = lista(v, ...keys);
      if (a.length) return a;
    }
  }
  return [];
}
const idIgual = (a, b) => String(a) === String(b);
const inst = (x) => {
  const a = x.instituicao || x;
  return {
    ...a,
    id: a.id ?? a.id_instituicao,
    nome: a.nome,
    tipo: a.tipo_instituicao ?? "Instituição de ensino",
    foto: a.logo_url,
    fundo: a.banner_capa_url,
    cidade: a.cidade_uf,
    localizacao: a.cidade_uf,
    vinculoId: x.participacao?.id_matricula ?? x.vinculo?.id_matricula,
    jaVinculada: true,
    jaParticipa: true,
    integrado: true,
  };
};
const dataISO = (x) => {
  const v = String(x ?? "");
  return /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : "";
};
const bool = (x) => x === true || x === 1 || x === "1" || x === "true";
const permissao = (x) => (x == null ? undefined : bool(x));
const moeda = (x) =>
  Number(x || 0) > 0
    ? Number(x).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : "Gratuito";
const hora = (x) => String(x ?? "").slice(0, 5);
const dataTexto = (x) => {
  if (!x) return "";
  const d = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(String(x)) ? `${x}T12:00:00` : x,
  );
  return Number.isNaN(d.getTime()) ? String(x) : d.toLocaleDateString("pt-BR");
};
const exigirId = (id) => {
  if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0)
    throw new Error("Selecione uma instituição ou registro válido.");
  return Number(id);
};
const textoLista = (x) =>
  Array.isArray(x) ? x.map((v) => v.nome ?? v).join(", ") : String(x ?? "");
let vinculos = [],
  conta = null;
function vinculosAtuais() {
  return conta === idContaAtual() ? vinculos : [];
}
const evento = () => {
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent("instituicoesAtualizadas"));
};
export async function obterMinhasInstituicoes() {
  const id = idContaAtual();
  const dados = lista(
    await aluno("/instituicoes"),
    "instituicoes",
    "vinculos",
  ).map(inst);
  if (id === idContaAtual()) {
    conta = id;
    vinculos = dados;
  }
  return dados;
}
export async function pesquisarMinhasInstituicoes(t = "") {
  const normal = (s) =>
    String(s ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  return (await obterMinhasInstituicoes()).filter((x) =>
    normal(`${x.nome} ${x.tipo}`).includes(normal(t)),
  );
}
export function usuarioParticipaDaInstituicao(id) {
  return vinculosAtuais().some((x) => idIgual(x.id, id));
}
export async function buscarInstituicaoPorCodigo(codigo) {
  try {
    const d = await aluno("/instituicoes/codigo/" + enc(codigo.trim()));
    if (!d?.codigo_valido || !d.instituicao) return null;
    const x = inst(d);
    const ja = usuarioParticipaDaInstituicao(x.id);
    return {
      ...x,
      curso: d.curso?.nome,
      turma: d.turma?.nome,
      codigo,
      jaVinculada: ja,
      jaParticipa: ja,
    };
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}
export async function entrarInstituicaoPorCodigo(c) {
  const codigo = typeof c === "string" ? c : (c?.codigo ?? c?.codigoConvite);
  if (!codigo) throw new Error("Código institucional obrigatório.");
  const d = await aluno("/instituicoes/vinculos", post({ codigo }));
  const id = d.vinculo?.id_instituicao;
  if (!id) throw new Error("Resposta de vínculo inválida.");
  const dados = await obterMinhasInstituicoes();
  evento();
  return {
    ...d,
    sucesso: true,
    instituicao:
      dados.find((x) => idIgual(x.id, id)) ?? (await obterInstituicaoId(id)),
  };
}
export const entrarNaInstituicao = entrarInstituicaoPorCodigo;
export async function sairDaInstituicao(id) {
  const c = await contexto(id);
  const matricula = c.participacao?.id_matricula;
  if (!matricula)
    throw new Error("A API não informou o identificador da matrícula.");
  const r = await aluno("/instituicoes/vinculos/" + enc(matricula), del);
  if (!r.vinculo) throw new Error("Vínculo não encerrado.");
  await obterMinhasInstituicoes();
  evento();
  return true;
}
const contexto = (id) => aluno(`/instituicoes/${enc(exigirId(id))}/contexto`);
export async function obterInstituicaoId(id) {
  return inst(await contexto(id));
}
export async function obterParticipacaoInstituicao(id) {
  const p = (await contexto(id)).participacao ?? {};
  return {
    ...p,
    desde: p.data_ingresso,
    dataIngresso: dataTexto(p.data_ingresso),
    nivel: p.nivel_atual,
    pontos: p.pontos_atuais,
    pontosProximoNivel: p.pontos_proximo_nivel,
  };
}
const aula = (x, id) => ({
  ...x,
  id:
    x.id_aula_ocorrencia ??
    x.id ??
    `grade-${x.id_materia_turma}-${dataISO(x.data_aula)}`,
  nome: x.disciplina,
  materia: x.disciplina,
  sigla: x.sigla,
  horario: hora(x.horario_inicio),
  horarioInicio: hora(x.horario_inicio),
  horarioFim: hora(x.horario_fim),
  inicio: hora(x.horario_inicio),
  fim: hora(x.horario_fim),
  instituicaoId: x.id_instituicao ?? id,
  curso: x.curso?.nome ?? x.curso ?? "",
  sala: x.sala?.nome ?? x.sala ?? "",
  status: x.status_avaliacao ?? "futura",
  avaliavel: x.avaliavel ?? true,
  data: dataISO(x.data_aula),
});
const isoLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const diaChave = (d) =>
  ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"][
    new Date(d + "T12:00:00").getDay()
  ];
export async function obterAulasInstituicao(
  id,
  inicio = isoLocal(new Date()),
  fim = isoLocal(new Date(Date.now() + 14 * 86400000)),
) {
  return lista(
    await aluno(
      query("/academico/aulas", { id_instituicao: exigirId(id), inicio, fim }),
    ),
    "aulas",
  ).map((x) => aula(x, id));
}
// A API devolve ocorrências reais e horários previstos, sem ressuscitar aulas canceladas.
export async function obterGradeAulasInstituicao(
  id,
  referencia = isoLocal(new Date()),
) {
  const segunda = new Date(referencia + "T12:00:00");
  segunda.setDate(segunda.getDate() - ((segunda.getDay() + 6) % 7));
  const sexta = new Date(segunda);
  sexta.setDate(segunda.getDate() + 4);
  const r = { segunda: [], terca: [], quarta: [], quinta: [], sexta: [] };
  for (const x of await obterAulasInstituicao(
    id,
    isoLocal(segunda),
    isoLocal(sexta),
  )) {
    const k = diaChave(x.data);
    if (r[k]) r[k].push(x);
  }
  return r;
}
export async function obterGradeRecorrenteInstituicao(id) {
  const r = { segunda: [], terca: [], quarta: [], quinta: [], sexta: [] };
  for (const x of lista(
    await aluno(instQuery("/academico/grade-horaria", id)),
    "grade_horaria",
  ))
    for (const d of x.dias ?? []) {
      const k = String(d.nome)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .split("-")[0];
      if (r[k]) r[k].push(aula(x, id));
    }
  return r;
}
const impactos = {
  sobrecarga: 1,
  sono: 2,
  ansiedade: 3,
  organizacao: 4,
  pertencimento: 5,
};
const influencias = {
  conteudo: 1,
  colegas: 2,
  professor: 3,
  cansaco: 4,
  atividades: 5,
  provas: 6,
  apresentacao: 7,
  outro: 8,
};
const reverso = (o, id) =>
  Object.keys(o).find((k) => Number(o[k]) === Number(id));
function avaliacao(x, id) {
  const a = x.avaliacao ?? x,
    u = x.aula ?? {},
    m = x.midias ?? {},
    i = x.indicadores ?? {};
  const meta = ler("referenciasAvaliacoes", {})[a.id] ?? {};
  return {
    ...a,
    id: a.id,
    instituicaoId: id,
    aulaId: u.id_aula ?? meta.aulaId ?? null,
    id_materia_turma: u.id_materia_turma,
    titulo: u.disciplina,
    sigla: u.sigla,
    curso: u.turma,
    humor: humorVisual(a.humor?.codigo ?? a.humor?.nome),
    data: String(a.data_aula ?? "").slice(0, 10),
    hora: String(a.criada_em ?? "").slice(11, 16),
    conteudo: a.relato,
    foto: m.fotos?.[0]?.url,
    audio: m.audio_url,
    estresse: a.nivel_estresse,
    influencias: (i.influencias_aula ?? [])
      .map((z) => reverso(influencias, z.id))
      .filter(Boolean),
    impactos: (i.impactos_dia ?? [])
      .map((z) => reverso(impactos, z.id))
      .filter(Boolean),
  };
}
export async function obterAvaliacoesAulasInstituicao(id) {
  return lista(
    await aluno(
      query("/avaliacoes/aulas", { instituicao_id: exigirId(id), limite: 100 }),
    ),
    "avaliacoes",
  ).map((x) => avaliacao(x, id));
}
async function payload(d, novo) {
  const campos = {
    aula_id: novo ? exigirId(d.aulaId) : undefined,
    anonimo: d.anonimo,
    humor_selecionado: humores[d.humor],
    relato_texto: d.conteudo ?? d.relato,
    nivel_estresse: d.estresse,
    influencias_aula: d.influencias?.map((k) => influencias[k]).filter(Boolean),
    impactos_dia: d.impactos?.map((k) => impactos[k]).filter(Boolean),
    idempotency_key: novo ? proximoId() : undefined,
  };
  return corpoComMidia(campos, {
    foto_arquivo: midiaLocal(d.foto) ? d.foto : undefined,
    audio_arquivo: midiaLocal(d.audio) ? d.audio : undefined,
  });
}
async function salvarAvaliacao(id, aid, d) {
  const ret = await aluno(
    "/avaliacoes/aulas" + (aid ? "/" + enc(aid) : ""),
    aid ? patch(await payload(d, false)) : post(await payload(d, true)),
  );
  const result = avaliacao(ret.detalhe ?? ret, id);
  if (result.id && d.aulaId && !result.aulaId) {
    gravarSeMudou("referenciasAvaliacoes", {
      ...ler("referenciasAvaliacoes", {}),
      [result.id]: { aulaId: d.aulaId },
    });
    result.aulaId = d.aulaId;
  }
  return result;
}
export const criarAvaliacaoAulaInstituicao = (id, d) =>
  salvarAvaliacao(id, null, d);
export const atualizarAvaliacaoAulaInstituicao = (id, aid, d) =>
  salvarAvaliacao(id, aid, d);
export async function excluirAvaliacaoAulaInstituicao(id, aid) {
  await aluno("/avaliacoes/aulas/" + enc(aid), del);
  return true;
}
const noticia = (x) => ({
  ...x,
  id: x.id,
  titulo: x.titulo,
  nome: x.titulo,
  conteudo: x.conteudo,
  conteudoCompleto: x.conteudo,
  resumo: x.previa_conteudo ?? x.descricao,
  imagem: x.imagem_capa_url ?? x.imagem_banner_url,
  instituicaoId: x.instituicao?.id,
  instituicaoNome: x.instituicao?.nome,
  instituicaoFoto: x.instituicao?.logo_url,
  instituicaoEmail: x.instituicao?.email,
  instituicaoTelefone: x.instituicao?.telefone,
  verificada: x.instituicao?.verificada,
  curtidas: Number(x.total_curtidas ?? 0),
  curtidaPeloUsuario: Boolean(x.curtido_pelo_usuario),
  nova: Boolean(x.nova),
  dataPublicacao: x.publicado_em ?? x.data_comunicado ?? x.criado_em,
  data: dataISO(x.data_evento ?? x.data_comunicado ?? x.publicado_em),
  dataTexto: dataTexto(x.publicado_em ?? x.data_comunicado),
  horarioInicio: hora(x.horario_inicio),
  horarioFim: hora(x.horario_fim),
  categoria: x.tipo,
  permitirComentarios: permissao(x.permitir_comentarios),
  permitirPerguntas: bool(x.permitir_perguntas_anonimas),
});
const pub = (id) => "/feed/publicacoes/" + enc(id);
export async function obterFeedNoticias(t = "", ids = []) {
  return lista(
    await aluno(
      query("/feed", {
        termo_busca: t,
        instituicoes_selecionadas_ids: ids?.length
          ? JSON.stringify(ids.map(exigirId))
          : undefined,
        limite: 100,
      }),
    ),
    "publicacoes",
  ).map(noticia);
}
export const obterNoticiasInstituicao = (id) => obterFeedNoticias("", [id]);
const eventoVisual = (e, id) => ({
  ...e,
  id: e.id,
  eventoId: e.id,
  titulo: e.titulo,
  nome: e.titulo,
  tipo: e.tipo,
  categoria: e.tipo,
  data: dataISO(e.data_evento),
  dataTexto: dataTexto(e.data_evento),
  horarioInicio: hora(e.horario_inicio),
  horarioFim: hora(e.horario_fim),
  imagem: e.imagem_url,
  resumo: e.descricao,
  conteudoCompleto: e.descricao,
  local: e.local,
  instituicaoId: e.instituicao?.id ?? id,
  instituicaoNome: e.instituicao?.nome,
  instituicaoFoto: e.instituicao?.logo_url,
  verificada: e.instituicao?.verificada,
  custo: moeda(e.custo),
  somenteEvento: true,
  permitirComentarios: false,
  permitirPerguntas: false,
});
export async function obterEventosInstituicao(id) {
  return lista(
    await aluno(
      query("/eventos", {
        instituicao_id: exigirId(id),
        inicio: isoLocal(new Date()),
        limite: 100,
      }),
    ),
    "eventos",
  ).map((e) => eventoVisual(e, id));
}
export async function obterEventoInstituicao(id) {
  const d = await aluno("/eventos/" + enc(exigirId(id)));
  if (!d.evento) throw new Error("Evento não localizado.");
  return eventoVisual(d.evento, d.evento.instituicao?.id);
}
export async function obterProximosEventosInstituicao(id) {
  const comunicados = await obterNoticiasInstituicao(id);
  const hoje = isoLocal(new Date());
  const agora = new Date();

  const proximos = await Promise.all(
    comunicados.map(async (comunicado) => {
      const tipo = String(comunicado.tipo ?? comunicado.categoria ?? "")
        .trim()
        .toLowerCase();

      const ehEvento = tipo === "eventos" || tipo === "evento";

      const item = {
        ...comunicado,
        data: dataISO(comunicado.data_comunicado ?? comunicado.data),
        ehEvento,
        somenteEvento: false,
        horarioInicio: "",
        horarioFim: "",
      };

      if (ehEvento) {
        let detalhes = comunicado;

        if (!comunicado.horarioInicio || !comunicado.horarioFim) {
          try {
            detalhes = await obterNoticiaPorId(comunicado.id);
          } catch {
            // Preserva o comunicado caso os detalhes
            // estejam temporariamente indisponíveis.
          }
        }

        item.horarioInicio = hora(
          detalhes.horarioInicio ?? detalhes.horario_inicio,
        );

        item.horarioFim = hora(detalhes.horarioFim ?? detalhes.horario_fim);
      }

      if (!item.data || item.data < hoje) {
        return null;
      }

      if (ehEvento && item.horarioFim) {
        const termino = new Date(`${item.data}T${item.horarioFim}:00`);

        if (!Number.isNaN(termino.getTime()) && termino <= agora) {
          return null;
        }
      }

      return item;
    }),
  );

  return Array.from(
    new Map(
      proximos.filter(Boolean).map((item) => [String(item.id), item]),
    ).values(),
  ).sort((a, b) => {
    return `${a.data}T${a.horarioInicio || "00:00"}`.localeCompare(
      `${b.data}T${b.horarioInicio || "00:00"}`,
    );
  });
}
export async function obterNoticiaPorId(id) {
  const d = await aluno(pub(id));
  if (!d.publicacao) throw new Error("Publicação não localizada.");
  const e = d.evento ?? {};
  return {
    ...noticia({ ...d.publicacao, instituicao: d.instituicao }),
    evento: d.evento,
    horarioInicio: hora(e.horario_inicio ?? d.publicacao.horario_inicio),
    horarioFim: hora(e.horario_fim ?? d.publicacao.horario_fim),
    local: e.local,
    custo: moeda(e.custo),
    data: dataISO(
      e.data_evento ??
        d.publicacao.data_comunicado ??
        d.publicacao.publicado_em,
    ),
    dataTexto: dataTexto(
      e.data_evento ??
        d.publicacao.data_comunicado ??
        d.publicacao.publicado_em,
    ),
  };
}
export async function alternarCurtidaNoticia(id) {
  const n = (await obterFeedNoticias()).find((x) => idIgual(x.id, id));
  if (!n) throw new Error("Publicação não localizada no feed.");
  await aluno(pub(id) + "/curtida", n.curtidaPeloUsuario ? del : post({}));
  return (await obterFeedNoticias()).find((x) => idIgual(x.id, id));
}
export async function marcarNoticiaComoLida(id) {
  await aluno(pub(id) + "/visualizacao", post({}));
}
const comentario = (x) => ({
  ...x,
  ...(bool(x.anonimo)
    ? { autor: { nome: "Estudante anônimo" }, autorId: null }
    : {}),
  id: x.id ?? x.id_comentario,
  texto: x.conteudo ?? x.texto,
  autor: bool(x.anonimo)
    ? { nome: "Estudante anônimo", foto: null }
    : {
        ...x.autor,
        nome: x.autor?.nome ?? x.nome_autor_exibido,
        foto: x.autor?.avatar_url,
        titulo: x.autor?.apelido_ou_titulo,
        registro: dataTexto(x.autor?.data_registro),
      },
  autorNome: bool(x.anonimo)
    ? "Estudante anônimo"
    : (x.autor?.nome ?? x.nome_autor_exibido),
  autorId: bool(x.anonimo) ? null : x.autor?.id,
  emRespostaA: x.id_comentario_pai,
  curtidas: Number(x.total_curtidas ?? 0),
  curtidoPeloUsuario: bool(x.curtido_pelo_usuario),
  dataISO: x.criado_em ?? x.criada_em ?? x.data_hora,
  dataTexto: dataTexto(x.criado_em ?? x.criada_em ?? x.data_hora),
});
function interacoes(d) {
  return lista(d.interacoes ?? d, "itens").map((x) => ({
    ...x,
    id: x.id ?? x.id_comentario,
    tipo: String(x.tipo ?? x.tipo_interacao ?? "").toLowerCase(),
  }));
}
function comentariosPublicos(itens) {
  const mapa = new Map(itens.map((x) => [String(x.id), x]));
  return itens
    .filter((x) => {
      let a = x;
      const vistos = new Set();
      while (a) {
        if (a.tipo !== "comentario" || vistos.has(String(a.id))) return false;
        vistos.add(String(a.id));
        if (a.id_comentario_pai == null) return true;
        a = mapa.get(String(a.id_comentario_pai));
      }
      return false;
    })
    .map(comentario);
}
export async function obterComentariosNoticia(id) {
  return comentariosPublicos(interacoes(await aluno(pub(id) + "/interacoes")));
}
export async function publicarComentarioNoticia(id, texto, pai = null) {
  const pid = pai?.id ?? pai;
  const rota = pid
    ? `/feed/comentarios/${enc(pid)}/respostas`
    : pub(id) + "/comentarios";
  const antes = await obterComentariosNoticia(id).catch(() => null);
  const ids = new Set((antes || []).map((x) => String(x.id)));
  let d;
  try {
    d = await aluno(rota, post({ conteudo: texto }));
  } catch (e) {
    // Não repetir POST após erro ambíguo: o servidor pode ter gravado o comentário.
    if (antes && (!e.status || e.status >= 500)) {
      const u = usuarioAtual();
      const depois = await obterComentariosNoticia(id).catch(() => []);
      const achados = depois.filter(
        (x) =>
          !ids.has(String(x.id)) &&
          x.texto === texto &&
          String(x.emRespostaA ?? "") === String(pid ?? "") &&
          u?.id_aluno != null &&
          String(x.autor?.id) === String(u.id_aluno),
      );
      if (achados.length === 1) return achados[0];
    }
    if (!e.status || e.status >= 500)
      throw new Error(
        "Não foi possível confirmar o envio. Atualize os comentários antes de reenviar. " +
          e.message,
      );
    throw e;
  }
  const criado = d.resposta ?? d.comentario;
  if (!criado?.id)
    throw new Error(
      "Envio sem identificador confirmado. Atualize antes de reenviar.",
    );
  // Falha na leitura posterior não transforma um POST confirmado em falha de envio.
  const u = usuarioAtual();
  return (
    (await obterComentariosNoticia(id).catch(() => [])).find((x) =>
      idIgual(x.id, criado.id),
    ) ??
    comentario({
      ...criado,
      conteudo: criado.conteudo ?? texto,
      id_comentario_pai: criado.id_comentario_pai ?? pid,
      autor: { id: u?.id_aluno, nome: u?.nome, avatar_url: u?.foto },
      ehDoUsuarioLogado: true,
    })
  );
}
export async function alternarCurtidaComentario(id, cid) {
  const antes = (await obterComentariosNoticia(id)).find((x) =>
    idIgual(x.id, cid),
  );
  if (!antes) throw new Error("Comentário não localizado.");
  await aluno(
    `/feed/comentarios/${enc(cid)}/curtida`,
    antes.curtidoPeloUsuario ? del : post({}),
  );
  return (
    (await obterComentariosNoticia(id).catch(() => [])).find((x) =>
      idIgual(x.id, cid),
    ) ?? {
      ...antes,
      curtidoPeloUsuario: !antes.curtidoPeloUsuario,
      curtidas: Math.max(
        0,
        antes.curtidas + (antes.curtidoPeloUsuario ? -1 : 1),
      ),
    }
  );
}
export async function excluirComentarioNoticia(id, cid) {
  await aluno("/feed/comentarios/" + enc(cid), del);
  return true;
}
const pergunta = (x) => ({
  ...x,
  id: x.id ?? x.id_pergunta,
  texto: x.texto ?? x.conteudo,
  anonima: bool(x.anonima ?? x.anonimo),
  dataISO: x.dataISO ?? x.criada_em ?? x.criado_em,
  dataTexto: dataTexto(x.criada_em ?? x.criado_em),
});
export async function obterPerguntasNoticia(id) {
  const d = await aluno(pub(id) + "/minhas-perguntas");
  const proprias = lista(d, "minhas_perguntas").map(pergunta);
  let todas = [];
  try {
    todas = interacoes(await aluno(pub(id) + "/interacoes"));
  } catch {}
  return proprias.map((p) => ({
    ...p,
    respostas: todas
      .filter((x) => String(x.id_comentario_pai) === String(p.id))
      .map(comentario),
    resposta_instituicao: p.resposta_instituicao,
  }));
}
export async function enviarPerguntaNoticia(id, { texto, anonima }) {
  return pergunta(
    obj(
      await aluno(
        pub(id) + "/perguntas",
        post({ conteudo: texto, anonima: Boolean(anonima) }),
      ),
      "pergunta",
    ),
  );
}
export async function editarPerguntaNoticia() {
  throw new Error("A API não oferece edição de perguntas enviadas.");
}
export async function apagarPerguntaNoticia() {
  throw new Error("A API não oferece exclusão de perguntas enviadas.");
}
const dn = (id) => "/denuncias/" + enc(exigirId(id));
const mensagem = (x) => ({
  ...x,
  id: x.id,
  texto: x.conteudo,
  autor:
    { instituicao: "equipe", estudante: "usuario", sistema: "sistema" }[
      x.remetente_tipo
    ] ?? x.remetente_tipo,
  hora: String(x.enviada_em ?? "").slice(11, 16),
});
const denuncia = (x) => {
  const tipo = textoLista(x.categoria_resumo ?? x.tipos);
  return {
    ...x,
    id: x.id,
    codigo: x.protocolo,
    titulo: tipo || x.protocolo,
    tipoTexto: tipo,
    status:
      x.status_chat === "encerrada"
        ? "concluida"
        : (x.status_codigo ?? x.status),
    statusTexto: x.status,
    dataHora: dataTexto(x.data_hora),
    anonimo: bool(x.anonima),
    novasMensagens: Number(x.novas_mensagens_count ?? 0),
    relato: x.relato_completo,
    quandoTexto: [dataTexto(x.data_ocorrencia), hora(x.horario_aproximado)]
      .filter(Boolean)
      .join(" às "),
    ondeTexto: x.local,
    envolvidosTexto: textoLista(x.envolvidos),
    evidencias: x.evidencias ?? [],
    mensagens: [],
  };
};
export async function obterCatalogosDenunciaInstituicao(id) {
  const d = await aluno(instQuery("/denuncias/catalogos", id));
  return d.catalogos ?? { locais: [], tipos_denuncia: [], envolvidos: [] };
}
export async function obterLocaisDenunciaInstituicao(id) {
  return (await obterCatalogosDenunciaInstituicao(id)).locais;
}
export async function obterDenunciasInstituicao(id) {
  return lista(await aluno(instQuery("/denuncias", id)), "denuncias").map(
    denuncia,
  );
}
export async function obterDetalhesDenuncia(id, did) {
  const data = await aluno(dn(exigirId(did)));
  if (!data.denuncia) throw new Error("Denúncia não localizada.");
  const d = denuncia(data.denuncia),
    chat = await aluno(dn(did) + "/mensagens");
  d.mensagens = lista(chat, "mensagens").map(mensagem);
  d.ultimaAtualizacao = dataTexto(chat.chat?.ultima_atualizacao);
  d.timeline = (data.historico_status ?? []).map((h, i, a) => ({
    id: `${h.codigo}-${i}`,
    titulo: h.titulo,
    subtitulo: dataTexto(h.data_hora),
    estado:
      i === a.length - 1 && d.status !== "concluida" ? "atual" : "concluida",
  }));
  return d;
}
export async function enviarDenunciaInstituicao(id, d) {
  const f = new FormData();
  const dados = {
    instituicao_id: exigirId(id),
    tipos_denuncia: d.tipos,
    data_ocorrencia: d.data,
    horario_aproximado: d.horario,
    local_id: d.local || undefined,
    envolvidos: d.envolvidos,
    conteudo: d.relato,
    anonima: Boolean(d.anonimo),
  };
  for (const [k, v] of Object.entries(dados))
    if (v !== undefined && v !== null)
      f.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
  if ((d.provas ?? []).length > 4)
    throw new Error("A API aceita até quatro evidências.");
  for (const arquivo of d.provas ?? []) {
    const { blob, nome } = await prepararEvidencia(arquivo);
    f.append("arquivos", blob, nome);
  }
  const r = await aluno("/denuncias", post(f));
  if (!r.denuncia?.id) throw new Error("Denúncia não confirmada.");
  return (
    (await obterDenunciasInstituicao(id)).find((x) =>
      idIgual(x.id, r.denuncia.id),
    ) ?? denuncia(r.denuncia)
  );
}
export async function identificarNaDenuncia(id, did) {
  const r = await aluno(dn(did) + "/identificar", patch({}));
  if (!r.identificacao?.identificada)
    throw new Error("Identificação não confirmada.");
  return obterDetalhesDenuncia(id, did).catch(() => ({
    id: did,
    anonimo: false,
    identificacaoConfirmada: true,
  }));
}
export async function encerrarDenuncia(id, did) {
  await aluno(dn(did) + "/encerrar", patch({}));
  return obterDetalhesDenuncia(id, did);
}
export async function obterMensagensDenuncia(id, did, ultimo = 0) {
  return lista(
    await aluno(query(dn(did) + "/mensagens", { apos: ultimo || undefined })),
    "mensagens",
  )
    .map(mensagem)
    .filter((x) => !ultimo || Number(x.id) > Number(ultimo));
}
export async function enviarMensagemDenuncia(id, did, texto) {
  return mensagem(
    obj(
      await aluno(
        dn(did) + "/mensagens",
        post({ conteudo: texto, client_message_id: proximoId() }),
      ),
      "mensagem",
    ),
  );
}
// GET de mensagens já registra a leitura no banco institucional.
export async function marcarMensagensDenunciaComoLidas() {
  return true;
}
export function escutarNovasMensagensDenuncia(
  id,
  did,
  ultimo,
  receber,
  intervalo = 5000,
) {
  let ativo = true,
    ocupado = false;
  const t = setInterval(async () => {
    if (ocupado) return;
    ocupado = true;
    try {
      const m = await obterMensagensDenuncia(id, did, ultimo());
      if (ativo && m.length) receber(m);
    } catch {
    } finally {
      ocupado = false;
    }
  }, intervalo);
  return () => {
    ativo = false;
    clearInterval(t);
  };
}
const redeVisual = (x) => ({
  ...x,
  id: x.id,
  nome: x.nome,
  imagem:
    x.foto_commons?.url ||
    x.foto_thumb_url ||
    x.banner_url ||
    imagemRedeApoio(x),
  banner:
    x.foto_commons?.url ||
    x.banner_url ||
    x.foto_thumb_url ||
    imagemRedeApoio(x),
  imagemIlustrativa: !(x.foto_commons?.url || x.foto_thumb_url || x.banner_url),
  nota: Number(x.total_avaliacoes) > 0 ? Number(x.avaliacao_media) : null,
  avaliacoes: Number(x.total_avaliacoes ?? 0),
  distanciaKm: x.distancia_km,
  whatsapp: x.whatsapp_numero,
  site: x.url_site_ou_rede_social,
});
export async function obterRedesApoioInstituicao(id) {
  return lista(
    await aluno(
      query("/redes-apoio", { instituicao_id: exigirId(id), limite: 100 }),
    ),
    "redes_apoio",
  ).map(redeVisual);
}
export async function obterRedeApoio(id) {
  const d = await aluno("/redes-apoio/" + enc(exigirId(id)));
  if (!d.rede_apoio) throw new Error("Rede de apoio não localizada.");
  return redeVisual(d.rede_apoio);
}
export async function obterMinhaAvaliacaoRede(id) {
  const d = await aluno(
    "/redes-apoio/" + enc(exigirId(id)) + "/minha-avaliacao",
  );
  return d.avaliacao ?? null;
}
export async function avaliarRede(id, nota, comentario) {
  return aluno(
    "/redes-apoio/" + enc(exigirId(id)) + "/avaliacoes",
    post({ nota: Number(nota), comentario: comentario || null }),
  );
}
export async function geocodificarEndereco(endereco) {
  if (!endereco) return null;
  try {
    const d = await (
      await fetch(
        "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
          enc(endereco),
      )
    ).json();
    return d[0] ? { lat: Number(d[0].lat), lng: Number(d[0].lon) } : null;
  } catch {
    return null;
  }
}
export async function obterRotaMapa(o, d) {
  if (!o || !d) return null;
  try {
    const r = (
      await (
        await fetch(
          `https://router.project-osrm.org/route/v1/driving/${o.lng},${o.lat};${d.lng},${d.lat}?overview=full&geometries=geojson`,
        )
      ).json()
    ).routes?.[0];
    return r
      ? {
          distanciaKm: Number((r.distance / 1000).toFixed(1)),
          coordenadas: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        }
      : null;
  } catch {
    return null;
  }
}
