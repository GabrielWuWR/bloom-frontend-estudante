export const humores = {
  muitoBem: 1,
  bem: 2,
  normal: 3,
  naoMuitoBem: 4,
  sobrecarregado: 6,
};
export function humorVisual(v) {
  const s = String(v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s_]/g, "");
  return (
    {
      muitobem: "muitoBem",
      bem: "bem",
      regular: "normal",
      normal: "normal",
      atencao: "naoMuitoBem",
      naomuitobem: "naoMuitoBem",
      alerta: "sobrecarregado",
      sobrecarregado: "sobrecarregado",
    }[s] || "normal"
  );
}
import { prepararMidia } from "./midia.js";
export async function corpoComMidia(campos, arquivos) {
  const form = new FormData();
  for (const [k, v] of Object.entries(campos))
    if (v !== undefined)
      form.append(
        k,
        v === null
          ? "null"
          : typeof v === "object"
            ? JSON.stringify(v)
            : String(v),
      );
  for (const [k, v] of Object.entries(arquivos))
    for (const item of Array.isArray(v) ? v : [v]) {
      if (item == null || item === "") continue;
      const { blob, nome } = await prepararMidia(
        item,
        k.includes("audio") ? "audio" : "imagem",
        k,
      );
      form.append(k, blob, nome);
    }
  return form;
}
