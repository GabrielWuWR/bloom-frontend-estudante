import { ler, alterar, proximoId } from '../../_cache/storage.js';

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
    </svg>`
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
    </svg>`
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
    </svg>`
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

const RECURSO = 'gruposAnotacoes';
const hoje = () => new Date().toLocaleDateString('en-CA');
const agora = () => new Date().toISOString();

function garantirNomeUnico(nomeDesejado, lista = [], idIgnorar = null, fallback = 'Nova anotação') {
  const nomeLimpo = (nomeDesejado || '').trim() || fallback;
  const existentes = new Set(
    lista
      .filter((item) => idIgnorar == null || String(item.id) !== String(idIgnorar))
      .map((item) => (item.nome || '').trim().toLowerCase())
      .filter(Boolean)
  );

  if (!existentes.has(nomeLimpo.toLowerCase())) return nomeLimpo;

  const base = nomeLimpo.replace(/\s*\(\d+\)$/, '').trim() || fallback;
  let contador = 1;
  while (existentes.has(`${base} (${contador})`.toLowerCase())) {
    contador++;
  }
  return `${base} (${contador})`;
}

export function obterGruposAnotacoes() {
  return ler(RECURSO, gruposIniciais);
}

export function obterOuCriarGrupoRascunhos() {
  const grupos = obterGruposAnotacoes();
  const existente = grupos.find((g) => (g.nome || '').trim().toLowerCase() === 'rascunhos');
  if (existente) {
    if (!existente.imagem) {
      return atualizarGrupoAnotacoes(existente.id, { imagem: ICONE_PADRAO_RASCUNHOS }) || existente;
    }
    return existente;
  }
  return criarGrupoAnotacoes({
    nome: 'Rascunhos',
    descricao: 'Suas anotações rápidas',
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
        conteudoTexto: (a.conteudo || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
        editado: a.editado || a.criadoEm?.slice(0, 10) || '',
      }))
    )
    .sort((a, b) => String(b.atualizadoEm || b.editado).localeCompare(String(a.atualizadoEm || a.editado)))
    .slice(0, limite);
}

export function criarGrupoAnotacoes(dados = {}) {
  let novo = null;
  alterar(RECURSO, gruposIniciais, (lista) => {
    const nomeUnico = garantirNomeUnico(dados.nome, lista, null, 'Novo grupo');
    novo = {
      id: proximoId(),
      nome: nomeUnico,
      descricao: dados.descricao || '',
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
  alterar(RECURSO, gruposIniciais, (lista) =>
    lista.map((g) => {
      if (String(g.id) !== String(id)) return g;
      const nomeValidado =
        dados.nome !== undefined
          ? garantirNomeUnico(dados.nome, lista, g.id, 'Novo grupo')
          : g.nome;
      achado = {
        ...g,
        ...dados,
        nome: nomeValidado,
        imagem: dados.imagem !== undefined ? dados.imagem || ICONE_PADRAO_GRUPO : g.imagem || ICONE_PADRAO_GRUPO,
        id: g.id,
        atualizadoEm: agora(),
      };
      return achado;
    })
  );
  return achado;
}

export function excluirGrupoAnotacoes(id) {
  let excluido = false;
  alterar(RECURSO, gruposIniciais, (lista) => {
    const nova = lista.filter((g) => String(g.id) !== String(id));
    excluido = lista.length !== nova.length;
    return nova;
  });
  return excluido;
}

export function criarAnotacao(idGrupo, dados = {}) {
  let anotacao = null;
  let adicionada = false;
  alterar(RECURSO, gruposIniciais, (lista) =>
    lista.map((g) => {
      if (String(g.id) !== String(idGrupo)) return g;
      adicionada = true;
      const existentes = g.anotacoes || [];
      const nomeUnico = garantirNomeUnico(dados.nome, existentes, null, 'Nova anotação');
      anotacao = {
        id: proximoId(),
        nome: nomeUnico,
        descricao: dados.descricao || '',
        conteudo: dados.conteudo || '<p></p>',
        imagem: dados.imagem || ICONE_PADRAO_ANOTACAO,
        criadoEm: agora(),
        atualizadoEm: agora(),
        editado: hoje(),
      };
      return { ...g, anotacoes: [...existentes, anotacao], atualizadoEm: agora() };
    })
  );
  if (!adicionada) throw new Error('Grupo de anotações não encontrado.');
  return anotacao;
}

export function atualizarAnotacao(idGrupo, idAnotacao, dados = {}) {
  let resultado = null;
  alterar(RECURSO, gruposIniciais, (lista) =>
    lista.map((g) => {
      if (String(g.id) !== String(idGrupo)) return g;
      const listaAnotacoes = g.anotacoes || [];
      return {
        ...g,
        anotacoes: listaAnotacoes.map((a) => {
          if (String(a.id) !== String(idAnotacao)) return a;
          const nomeValidado =
            dados.nome !== undefined
              ? garantirNomeUnico(dados.nome, listaAnotacoes, a.id, 'Nova anotação')
              : a.nome;
          resultado = {
            ...a,
            ...dados,
            nome: nomeValidado,
            imagem: dados.imagem !== undefined ? dados.imagem || ICONE_PADRAO_ANOTACAO : a.imagem || ICONE_PADRAO_ANOTACAO,
            id: a.id,
            atualizadoEm: agora(),
            editado: hoje(),
          };
          return resultado;
        }),
      };
    })
  );
  return resultado;
}

export function excluirAnotacao(idGrupo, idAnotacao) {
  let removida = false;
  alterar(RECURSO, gruposIniciais, (lista) =>
    lista.map((g) =>
      String(g.id) === String(idGrupo)
        ? {
            ...g,
            anotacoes: (g.anotacoes || []).filter((a) => {
              if (String(a.id) === String(idAnotacao)) {
                removida = true;
                return false;
              }
              return true;
            }),
          }
        : g
    )
  );
  return removida;
}