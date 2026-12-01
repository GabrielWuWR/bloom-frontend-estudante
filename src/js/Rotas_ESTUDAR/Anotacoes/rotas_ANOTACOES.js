import { idContaAtual, gravarSeMudou } from "../../_cache/storage.js";
let contaGrupos = null,
  notasMemoria = new Map();
import {
  prepararHtmlAnotacao,
  hidratarHtmlAnotacao,
} from "../../integracao/imagensAnotacao.js";
import { aluno, post, patch, del, urlOriginal } from "../../integracao/api.js";
import { corpoComMidia } from "../../integracao/mapeamento.js";
import { ler, alterar, proximoId } from "../../_cache/storage.js";

export const ICONE_PADRAO_ANOTACAO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="bgNota" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#4ba879"/>
          <stop offset="100%" stop-color="#255940"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bgNota)"/>
      <path d="M22 16H36L44 24V46C44 47.6569 42.6569 49 41 49H22C20.3431 49 19 47.6569 19 46V19C19 17.3431 20.3431 16 22 16Z" stroke="white" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M35 16V24H44" stroke="white" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M25 32H38M25 38H34" stroke="white" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
  );

export const ICONE_PADRAO_GRUPO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="bgGrupo" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#4ba879"/>
          <stop offset="100%" stop-color="#255940"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bgGrupo)"/>
      <path d="M16 23C16 20.7909 17.7909 19 20 19H27.5L31 23H44C46.2091 23 48 24.7909 48 27V42C48 44.2091 46.2091 46 44 46H20C17.7909 46 16 44.2091 16 42V23Z" stroke="white" stroke-width="3.2" stroke-linejoin="round"/>
    </svg>`,
  );

export const ICONE_PADRAO_RASCUNHOS =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="bgRascunho" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#4ba879"/>
          <stop offset="100%" stop-color="#255940"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bgRascunho)"/>
      <path d="M39.5 18.5L45.5 24.5L26 44H20V38L39.5 18.5Z" stroke="white" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M35 23L41 29" stroke="white" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
  );

const gruposIniciais = [
  {
    id: 1,
    nome: "Ciências da Natureza",
    imagem: ICONE_PADRAO_GRUPO,
    descricao: "Caderno focado em biologia, química e física.",
    anotacoes: [
      {
        id: 101,
        nome: "Biologia Celular",
        imagem: ICONE_PADRAO_ANOTACAO,
        descricao:
          "Resumo sobre organelas e suas funções na célula. Esta descrição é longa para testar o limite de duas linhas com reticências no final.",
        conteudo:
          "<h2>Biologia Celular</h2><p>A célula é a unidade básica estrutural e funcional de todos os organismos vivos.</p><blockquote><p>“Todas as células vêm de células preexistentes.”</p></blockquote>",
      },
      {
        id: 102,
        nome: "Química Orgânica",
        imagem: ICONE_PADRAO_ANOTACAO,
        descricao:
          "Regras de nomenclatura de hidrocarbonetos e funções oxigenadas.",
        conteudo:
          "<p>Hidrocarbonetos são compostos formados exclusivamente por carbono e hidrogênio.</p>",
      },
    ],
  },
  {
    id: 2,
    nome: "Estudos",
    imagem: ICONE_PADRAO_GRUPO,
    descricao: "Conteúdos de pesquisa do TCC",
    anotacoes: [
      {
        id: 201,
        nome: "Trigonometria",
        imagem: ICONE_PADRAO_ANOTACAO,
        descricao: "Relações trigonométricas no triângulo retângulo e ciclo.",
        conteudo:
          "<p>Estudo das relações entre os lados e os ângulos de um triângulo.</p>",
      },
      {
        id: 202,
        nome: "Geometria Espacial",
        imagem: ICONE_PADRAO_ANOTACAO,
        descricao: "Cálculo de volume e área de prismas, cilindros e esferas.",
        conteudo:
          "<p>O volume do cilindro é calculado pela área da base multiplicada pela altura.</p>",
      },
    ],
  },
];

const RECURSO = "gruposAnotacoes";
const hoje = () => new Date().toLocaleDateString("en-CA");
const agora = () => new Date().toISOString();

function garantirNomeUnico(
  nomeDesejado,
  lista = [],
  idIgnorar = null,
  fallback = "Nova anotação",
) {
  const nomeLimpo = (nomeDesejado || "").trim() || fallback;
  const existentes = new Set(
    lista
      .filter(
        (item) => idIgnorar == null || String(item.id) !== String(idIgnorar),
      )
      .map((item) => (item.nome || "").trim().toLowerCase())
      .filter(Boolean),
  );

  if (!existentes.has(nomeLimpo.toLowerCase())) return nomeLimpo;

  const base = nomeLimpo.replace(/\s*\(\d+\)$/, "").trim() || fallback;
  let contador = 1;
  while (existentes.has(`${base} (${contador})`.toLowerCase())) {
    contador++;
  }
  return `${base} (${contador})`;
}

export function obterGruposAnotacoes() {
  const id = idContaAtual();
  if (contaGrupos !== id) {
    contaGrupos = id;
    notasMemoria = new Map();
  }
  return ler(RECURSO, []).map((g) => ({
    ...g,
    anotacoes: notasMemoria.get(String(g.id)) || [],
  }));
}

export function obterOuCriarGrupoRascunhos() {
  const grupos = obterGruposAnotacoes();
  const existente = grupos.find(
    (g) => (g.nome || "").trim().toLowerCase() === "rascunhos",
  );
  if (existente) {
    if (!existente.imagem) {
      return (
        atualizarGrupoAnotacoes(existente.id, {
          imagem: ICONE_PADRAO_RASCUNHOS,
        }) || existente
      );
    }
    return existente;
  }
  return criarGrupoAnotacoes({
    nome: "Rascunhos",
    descricao: "Suas anotações rápidas",
    imagem: ICONE_PADRAO_RASCUNHOS,
  });
}

export function obterAnotacoesRecentes(limite = 5) {
  return obterGruposAnotacoes()
    .flatMap((g) =>
      (g.anotacoes || []).map((a) => ({
        ...a,
        grupoId: g.id,
        grupo: g.nome,
        conteudoTexto: (a.conteudo || "")
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
        editado: a.editado || a.criadoEm?.slice(0, 10) || "",
      })),
    )
    .sort((a, b) =>
      String(b.atualizadoEm || b.editado).localeCompare(
        String(a.atualizadoEm || a.editado),
      ),
    )
    .slice(0, limite);
}

export function criarGrupoAnotacoes(dados = {}) {
  let novo = null;
  alterar(RECURSO, [], (lista) => {
    const nomeUnico = garantirNomeUnico(dados.nome, lista, null, "Novo grupo");
    novo = {
      id: proximoId(),
      nome: nomeUnico,
      descricao: dados.descricao || "",
      imagem: dados.imagem || ICONE_PADRAO_GRUPO,
      anotacoes: [],
      criadoEm: agora(),
      atualizadoEm: agora(),
    };
    return [...lista, novo];
  });
  return novo;
}

export function atualizarGrupoAnotacoes(id, dados = {}) {
  let achado = null;
  alterar(RECURSO, [], (lista) =>
    lista.map((g) => {
      if (String(g.id) !== String(id)) return g;
      const nomeValidado =
        dados.nome !== undefined
          ? garantirNomeUnico(dados.nome, lista, g.id, "Novo grupo")
          : g.nome;
      achado = {
        ...g,
        ...dados,
        nome: nomeValidado,
        imagem:
          dados.imagem !== undefined
            ? dados.imagem || ICONE_PADRAO_GRUPO
            : g.imagem || ICONE_PADRAO_GRUPO,
        id: g.id,
        atualizadoEm: agora(),
      };
      return achado;
    }),
  );
  return achado;
}

export async function excluirGrupoAnotacoes(id) {
  const g = obterGruposAnotacoes().find((g) => String(g.id) === String(id));
  for (const a of g?.anotacoes || []) await aluno(`/anotacoes/${a.id}`, del);
  let excluido = false;
  alterar(RECURSO, [], (lista) => {
    const nova = lista.filter((g) => String(g.id) !== String(id));
    excluido = lista.length !== nova.length;
    return nova;
  });
  return excluido;
}

// Grupos personalizados não possuem CRUD no backend. Guardar só a organização visual.
export async function sincronizarAnotacoes() {
  const [d, c] = await Promise.all([
    aluno("/anotacoes"),
    aluno("/catalogos/categoriasAnotacao"),
  ]);
  const meta = ler("metaAnotacoes", {});
  let grupos = obterGruposAnotacoes().map((g) => ({ ...g, anotacoes: [] }));
  for (const categoria of c.registros) {
    if (!grupos.some((g) => String(g.id) === `categoria-${categoria.id}`))
      grupos.push({
        id: `categoria-${categoria.id}`,
        nome: categoria.nome,
        descricao: categoria.descricao || "",
        imagem: categoria.url_foto_capa || ICONE_PADRAO_GRUPO,
        anotacoes: [],
      });
  }
  for (const a of d.anotacoes) {
    const m = meta[a.id_anotacao] || {};
    let g = grupos.find((g) => String(g.id) === String(m.grupoId));
    if (!g)
      g = grupos.find((g) => g.nome === a.categoria_anotacao) || grupos[0];
    if (!g) continue;
    g.anotacoes.push({
      ...a,
      id: a.id_anotacao,
      nome: a.titulo,
      conteudo: await hidratarHtmlAnotacao(a.texto_conteudo || "<p></p>"),
      imagem: a.url_foto_capa || m.imagem || ICONE_PADRAO_ANOTACAO,
      descricao: m.descricao || "",
      atualizadoEm: a.ultima_atualizacao,
      editado: String(a.ultima_atualizacao || "").slice(0, 10),
    });
  }
  notasMemoria = new Map(grupos.map((g) => [String(g.id), g.anotacoes]));
  gravarSeMudou(
    RECURSO,
    grupos.map(({ anotacoes, ...g }) => g),
  );
  return grupos;
}
async function corpo(d, grupo, criacao) {
  const campos = {
    titulo: d.nome ?? (criacao ? "Nova anotação" : undefined),
    texto_conteudo:
      d.conteudo !== undefined
        ? await prepararHtmlAnotacao(d.conteudo)
        : criacao
          ? "<p></p>"
          : undefined,
  };
  if (criacao) {
    const c = (await aluno("/catalogos/categoriasAnotacao")).registros;
    const cat =
      c.find(
        (x) =>
          String(grupo.id) === `categoria-${x.id}` || x.nome === grupo.nome,
      ) || c[0];
    if (!cat) throw new Error("Nenhuma categoria de anotação disponível.");
    campos.id_categoria_anotacao = cat.id;
  }
  if (
    campos.titulo !== undefined &&
    (!campos.titulo.trim() || campos.titulo.trim().length > 100)
  )
    throw new Error("O título deve ter de 1 a 100 caracteres.");
  const imagem = urlOriginal(d.imagem);
  if (typeof imagem === "string" && /^https?:/.test(imagem))
    campos.url_foto_capa = imagem;
  else if (
    typeof imagem === "string" &&
    imagem.startsWith("data:image/") &&
    !imagem.startsWith("data:image/svg")
  )
    return corpoComMidia(campos, { icone: imagem });
  else if (d.imagem === null || d.imagem === ICONE_PADRAO_ANOTACAO)
    campos.url_foto_capa = null;
  return campos;
}
function meta(id, grupoId, d) {
  alterar("metaAnotacoes", {}, (m) => ({
    ...m,
    [id]: {
      ...m[id],
      grupoId,
      ...(d.descricao !== undefined ? { descricao: d.descricao } : {}),
      ...(d.imagem?.startsWith("data:image/svg") ? { imagem: d.imagem } : {}),
    },
  }));
}
export async function criarAnotacao(idGrupo, d = {}) {
  const g = obterGruposAnotacoes().find(
    (g) => String(g.id) === String(idGrupo),
  );
  if (!g) throw new Error("Grupo não encontrado.");
  const dados = {
    ...d,
    nome: garantirNomeUnico(d.nome, g.anotacoes || [], null, "Nova anotação"),
  };
  const a = (await aluno("/anotacoes", post(await corpo(dados, g, true))))
    .anotacao;
  meta(a.id_anotacao, idGrupo, dados);
  await sincronizarAnotacoes();
  return obterGruposAnotacoes()
    .flatMap((g) => g.anotacoes)
    .find((n) => n.id === a.id_anotacao);
}
export async function atualizarAnotacao(idGrupo, id, d = {}) {
  const body = await corpo(d, {}, false);
  if (
    body instanceof FormData ||
    Object.values(body).some((v) => v !== undefined)
  )
    await aluno(`/anotacoes/${id}`, patch(body));
  meta(id, idGrupo, d);
  await sincronizarAnotacoes();
  return obterGruposAnotacoes()
    .flatMap((g) => g.anotacoes)
    .find((n) => String(n.id) === String(id));
}
export async function excluirAnotacao(idGrupo, id) {
  await aluno(`/anotacoes/${id}`, del);
  alterar("metaAnotacoes", {}, (m) => {
    delete m[id];
    return m;
  });
  await sincronizarAnotacoes();
  return true;
}
