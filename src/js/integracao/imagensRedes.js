const arquivos = {
  "../../img/redesApoio/mental-0.svg":
    "https://picsum.photos/seed/bloom-mental-0/800/500",
  "../../img/redesApoio/mental-1.svg":
    "https://picsum.photos/seed/bloom-mental-1/800/500",
  "../../img/redesApoio/saude-0.svg":
    "https://picsum.photos/seed/bloom-saude-0/800/500",
  "../../img/redesApoio/saude-1.svg":
    "https://picsum.photos/seed/bloom-saude-1/800/500",
  "../../img/redesApoio/social-0.svg":
    "https://picsum.photos/seed/bloom-social-0/800/500",
  "../../img/redesApoio/social-1.svg":
    "https://picsum.photos/seed/bloom-social-1/800/500",
  "../../img/redesApoio/protecao-0.svg":
    "https://picsum.photos/seed/bloom-protecao-0/800/500",
  "../../img/redesApoio/protecao-1.svg":
    "https://picsum.photos/seed/bloom-protecao-1/800/500",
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