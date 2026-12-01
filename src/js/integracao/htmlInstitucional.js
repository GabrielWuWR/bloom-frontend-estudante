import { baixarMidia } from "./api.js";
const permitidas = new Set(
  "p br div span strong b em i u s strike del h1 h2 h3 h4 h5 h6 ul ol li blockquote pre code hr a img sub sup".split(
    " ",
  ),
);
const descartar = new Set(
  "script style iframe object embed svg math form input button link meta template audio video".split(
    " ",
  ),
);
export async function prepararHtmlInstitucional(valor) {
  const doc = new DOMParser().parseFromString(String(valor ?? ""), "text/html");
  const destino = document.createElement("div");
  async function copiar(no, pai) {
    if (no.nodeType === 3) {
      pai.append(document.createTextNode(no.nodeValue));
      return;
    }
    if (no.nodeType !== 1) return;
    const tag = no.tagName.toLowerCase();
    if (descartar.has(tag)) return;
    if (!permitidas.has(tag)) {
      for (const filho of no.childNodes) await copiar(filho, pai);
      return;
    }
    const el = document.createElement(tag);
    const alinhar = no.style?.textAlign;
    if (["left", "center", "right", "justify"].includes(alinhar))
      el.style.textAlign = alinhar;
    if (tag === "a") {
      const h = no.getAttribute("href") || "";
      if (/^https?:\/\//i.test(h)) {
        el.href = h;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      }
    }
    if (tag === "img") {
      let src = no.getAttribute("src") || "";
      try {
        const u = new URL(src, window.location.origin);
        const m = u.pathname.match(
          /^\/v1\/bloom\/instituicao\/arquivos\/(inst_\d+_[A-Za-z0-9._-]+)$/,
        );
        if (m && !m[1].includes("_evidencia_") && !m[1].includes(".."))
          src = "/v1/bloom/estudante/arquivos/" + m[1];
      } catch {}
      if (
        !/^https?:\/\//i.test(src) &&
        !src.startsWith("/v1/bloom/estudante/arquivos/")
      )
        return;
      src = await baixarMidia(src);
      if (!src || src.startsWith("/v1/")) return;
      el.src = src;
      el.alt = no.getAttribute("alt") || "";
      el.loading = "lazy";
      el.style.maxWidth = "100%";
      el.style.height = "auto";
    }
    for (const filho of no.childNodes) await copiar(filho, el);
    pai.append(el);
  }
  for (const no of doc.body.childNodes) await copiar(no, destino);
  return destino.innerHTML;
}
