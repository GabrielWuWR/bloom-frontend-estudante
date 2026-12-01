import { aluno, post } from "./api.js";
import { ler, gravar, proximoId } from "../_cache/storage.js";
const normal = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export async function registrarExercicio(nome) {
  const d = await aluno("/exercicios");
  const ex = (d.exercicios || []).find((x) => normal(x.nome) === normal(nome));
  if (!ex) {
    gravar("exerciciosSemCatalogo", [
      ...ler("exerciciosSemCatalogo", []),
      { nome, data: new Date().toISOString() },
    ]);
    return;
  }
  const id = ex.id_exercicio ?? ex.id;
  const pend = ler("exercicioPendente", {});
  const chave = pend[id] || proximoId();
  gravar("exercicioPendente", { ...pend, [id]: chave });
  await aluno(`/exercicios/${id}/realizacoes`, {
    ...post({}),
    headers: { "Idempotency-Key": chave },
  });
  const atual = ler("exercicioPendente", {});
  delete atual[id];
  gravar("exercicioPendente", atual);
}
