import { aluno, post, del } from "../integracao/api.js";
import { idContaAtual } from "../_cache/storage.js";
let faixas = new Map(),
  conta = null;
const normal = (v) =>
  String(v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
const alternativas = {
  estudar: "instrumental",
  dormir: "piano",
  energizar: "pop",
};
function mapaAtual() {
  const id = idContaAtual();
  if (conta !== id) {
    faixas = new Map();
    conta = id;
  }
  return faixas;
}
function visual(f, c) {
  const segundos = Math.max(0, Math.floor(Number(f.duracao_segundos) || 0));
  return {
    ...f,
    id: String(f.id_jamendo),
    titulo: f.titulo || "Sem título",
    artista: f.artista || "Artista não informado",
    categoria: normal(c?.nome || f.categoria_musica),
    categorias: [normal(c?.nome || f.categoria_musica)].filter(Boolean),
    id_categoria_musica: c?.id ?? null,
    duracao: `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`,
    audio: f.referencia_audio,
    favorita: f.favorita === true || f.favorita === 1 || f.favorita === "1",
  };
}
function juntar(map, f) {
  if (!f.id_jamendo || !f.audio) return;
  const anterior = map.get(f.id);
  if (!anterior) {
    map.set(f.id, f);
    return;
  }
  const dados = f.favorita ? { ...anterior, ...f } : { ...f, ...anterior };
  map.set(f.id, {
    ...dados,
    categorias: [...new Set([...anterior.categorias, ...f.categorias])],
    favorita: anterior.favorita || f.favorita,
    id_musica: f.id_musica || anterior.id_musica,
  });
}
function buscar(c, termo) {
  const q = new URLSearchParams({
    id_categoria_musica: String(c.id),
    limit: "30",
  });
  if (termo) q.set("q", termo);
  return aluno("/musicas/buscar?" + q);
}
export async function obterMusicasBiblioteca({ aoAvisar } = {}) {
  const map = mapaAtual(),
    id = conta;
  const [catRes, favRes] = await Promise.allSettled([
    aluno("/musicas/categorias"),
    aluno("/musicas/favoritas"),
  ]);
  const avisos = [];
  const categorias =
    catRes.status === "fulfilled" ? catRes.value.categorias : [];
  if (!Array.isArray(categorias))
    throw new Error("A API retornou um catálogo de categorias inválido.");
  if (catRes.status === "rejected")
    avisos.push("Categorias: " + catRes.reason.message);
  else if (!categorias.length)
    avisos.push(
      "O banco não possui categorias de música cadastradas. Confira os inserts da APIAluno.",
    );
  const resultados = await Promise.allSettled(
    categorias.map(async (c) => {
      const r = await buscar(c);
      let lista = Array.isArray(r.faixas) ? r.faixas : [];
      // O filtro fuzzytags pode não retornar faixas. A busca por termo usa o mesmo endpoint e mantém o filtro de licenças do servidor.
      if (
        !lista.some((f) => f.referencia_audio) &&
        alternativas[normal(c.nome)]
      )
        lista = (await buscar(c, alternativas[normal(c.nome)])).faixas || [];
      return lista.map((f) =>
        visual(
          f,
          f.favorita
            ? categorias.find(
                (x) => normal(x.nome) === normal(f.categoria_musica),
              ) || c
            : c,
        ),
      );
    }),
  );
  const novo = new Map();
  resultados.forEach((r, i) => {
    if (r.status === "fulfilled") r.value.forEach((f) => juntar(novo, f));
    else avisos.push(`${categorias[i].nome}: ${r.reason.message}`);
  });
  if (favRes.status === "fulfilled") {
    for (const f of favRes.value.favoritas || []) {
      const c = categorias.find(
        (x) => normal(x.nome) === normal(f.categoria_musica),
      );
      juntar(novo, visual({ ...f, favorita: true }, c));
    }
  } else avisos.push("Favoritas: " + favRes.reason.message);
  if (id !== idContaAtual() || map !== mapaAtual())
    throw new Error("Sessão alterada durante o carregamento das músicas.");
  if (!novo.size && avisos.length) throw new Error(avisos.join("\n"));
  if (!novo.size)
    avisos.push(
      "A API não retornou faixas reproduzíveis. Confira a Jamendo, o filtro de licenças e as categorias no banco.",
    );
  if (avisos.length) aoAvisar?.(avisos.join("\n"));
  // Substitui o catálogo somente após confirmação de que pertence à sessão atual.
  map.clear();
  for (const [k, v] of novo) map.set(k, v);
  return [...map.values()];
}
export async function alternarFavoritoMusica(id, status) {
  const map = mapaAtual(),
    f = map.get(String(id));
  if (!f) throw new Error("Música não encontrada.");
  if (status) {
    if (!f.id_categoria_musica)
      throw new Error("Categoria da música indisponível.");
    const r = await aluno(
      "/musicas/favoritas",
      post({
        id_jamendo: f.id_jamendo,
        id_categoria_musica: f.id_categoria_musica,
      }),
    );
    const favorita = r.favorita ?? r.musica;
    if (favorita?.id_musica) f.id_musica = favorita.id_musica;
  } else {
    let idBanco = f.id_musica;
    if (!idBanco) {
      const d = await aluno("/musicas/favoritas");
      idBanco = d.favoritas.find(
        (x) => String(x.id_jamendo) === String(id),
      )?.id_musica;
    }
    if (!idBanco)
      throw new Error(
        "A API não encontrou o identificador do favorito. Atualize a biblioteca.",
      );
    await aluno(`/musicas/favoritas/${idBanco}`, del);
    f.id_musica = null;
  }
  f.favorita = !!status;
  return { status: "sucesso", id, favorita: !!status };
}
