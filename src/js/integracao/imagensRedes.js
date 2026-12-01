const foto = new URL("../../img/redesApoio/rede.png", import.meta.url).href;

const arquivos = {
  "../../img/redesApoio/mental-0.svg": foto,
  "../../img/redesApoio/mental-1.svg": foto,
  "../../img/redesApoio/saude-0.svg": foto,
  "../../img/redesApoio/saude-1.svg": foto,
  "../../img/redesApoio/social-0.svg": foto,
  "../../img/redesApoio/social-1.svg": foto,
  "../../img/redesApoio/protecao-0.svg": foto,
  "../../img/redesApoio/protecao-1.svg": foto,
};

export function imagemRedeApoio(rede) {
  const categoria = String(rede.categoria ?? rede.categoria_nome ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  const chave = categoria.includes("mental")
    ? "mental"
    : categoria.includes("social")
      ? "social"
      : categoria.includes("protec")
        ? "protecao"
        : "saude";
  const n =
    Array.from(String(rede.id ?? rede.nome ?? "")).reduce(
      (acc, c) => (acc * 31 + c.codePointAt(0)) >>> 0,
      0,
    ) % 2;
  return arquivos[`../../img/redesApoio/${chave}-${n}.svg`];
}