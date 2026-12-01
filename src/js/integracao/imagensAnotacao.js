import { aluno, post, urlOriginal, baixarMidia } from "./api.js";
import { prepararMidia } from "./midia.js";
const limiteTexto = 65535; // MySQL TEXT (bytes), não o limite de JSON.
export function validarTextoAnotacao(html) {
  if (new TextEncoder().encode(html).length > limiteTexto)
    throw new Error(
      "O conteúdo da anotação excede 65.535 bytes. Reduza o texto.",
    );
  return html;
}
export async function enviarImagemAnotacao(v) {
  const { blob, nome } = await prepararMidia(v, "imagem", "imagem");
  const form = new FormData();
  form.append("file", blob, nome);
  const r = await aluno("/arquivos/upload", {
    ...post(form),
    semHidratacao: true,
  });
  const url = r.arquivo?.url;
  if (typeof url !== "string" || !/^https?:\/\//i.test(url))
    throw new Error("A API não retornou a URL da imagem enviada.");
  return url;
}
function documento(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  return t;
}
// Nunca persistir URLs blob: elas são válidas apenas nesta aba. Migra imagens antigas em base64.
export async function prepararHtmlAnotacao(html) {
  if (!/<img\b/i.test(html)) return validarTextoAnotacao(html);
  const doc = documento(html),
    imagens = [...doc.content.querySelectorAll("img")];
  const enviados = new Map();
  for (const img of imagens) {
    let src = urlOriginal(img.getAttribute("src") || "");
    if (src.startsWith("data:")) {
      if (!enviados.has(src))
        enviados.set(src, await enviarImagemAnotacao(src));
      src = enviados.get(src);
    }
    if (!/^https?:\/\//i.test(src))
      throw new Error(
        "A anotação contém uma imagem sem URL persistente. Insira a imagem novamente.",
      );
    img.setAttribute("src", src);
  }
  return validarTextoAnotacao(doc.innerHTML);
}
export async function hidratarHtmlAnotacao(html) {
  if (typeof html !== "string" || !/<img\b/i.test(html)) return html;
  const doc = documento(html);
  await Promise.all(
    [...doc.content.querySelectorAll("img")].map(async (img) => {
      const src = img.getAttribute("src");
      if (src) img.setAttribute("src", await baixarMidia(src));
    }),
  );
  return doc.innerHTML;
}
