// Contrato dos middlewares uploadMidia e armazenamentoService (APIAluno).
const limite = 15 * 1024 * 1024;
const imagemTipos = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const audioTipos = {
  "audio/mpeg": ["mp3", "audio/mpeg"],
  "audio/mp3": ["mp3", "audio/mpeg"],
  "audio/mp4": ["m4a", "audio/mp4"],
  "audio/x-m4a": ["m4a", "audio/mp4"],
  "audio/m4a": ["m4a", "audio/mp4"],
  "application/mp4": ["m4a", "audio/mp4"],
  "audio/wav": ["wav", "audio/wav"],
  "audio/x-wav": ["wav", "audio/wav"],
  "audio/ogg": ["ogg", "audio/ogg"],
  "application/ogg": ["ogg", "audio/ogg"],
};
const mime = (b) =>
  String(b.type || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
export const midiaLocal = (v) =>
  v instanceof Blob || (typeof v === "string" && v.startsWith("data:"));
async function lerBlob(v) {
  if (v instanceof Blob) return v;
  if (typeof v === "string" && v.startsWith("data:"))
    return (await fetch(v)).blob();
  throw new Error("Arquivo de mídia inválido.");
}
function verificarTamanho(b) {
  if (!b.size) throw new Error("O arquivo está vazio.");
  if (b.size > limite)
    throw new Error(
      "Cada arquivo pode ter no máximo 15 MB (ou o limite configurado no servidor).",
    );
}
// PCM 16-bit, mono, 24 kHz: 3 minutos ocupam aproximadamente 8,64 MB.
export function codificarWav(buffer, taxa = 24000) {
  const n = Math.max(1, Math.round((buffer.length * taxa) / buffer.sampleRate));
  if (44 + n * 2 > limite)
    throw new Error("O áudio convertido excede o limite de upload.");
  const bytes = new ArrayBuffer(44 + n * 2),
    d = new DataView(bytes);
  const texto = (off, s) => {
    for (let i = 0; i < s.length; i++) d.setUint8(off + i, s.charCodeAt(i));
  };
  texto(0, "RIFF");
  d.setUint32(4, 36 + n * 2, true);
  texto(8, "WAVE");
  texto(12, "fmt ");
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);
  d.setUint16(22, 1, true);
  d.setUint32(24, taxa, true);
  d.setUint32(28, taxa * 2, true);
  d.setUint16(32, 2, true);
  d.setUint16(34, 16, true);
  texto(36, "data");
  d.setUint32(40, n * 2, true);
  const canais = Array.from({ length: buffer.numberOfChannels }, (_, i) =>
    buffer.getChannelData(i),
  );
  for (let i = 0; i < n; i++) {
    const pos = (i * buffer.sampleRate) / taxa,
      a = Math.min(buffer.length - 1, Math.floor(pos)),
      b = Math.min(buffer.length - 1, a + 1),
      f = pos - a;
    let v = 0;
    for (const canal of canais) v += canal[a] * (1 - f) + canal[b] * f;
    v = Math.max(-1, Math.min(1, v / canais.length));
    d.setInt16(44 + i * 2, Math.round(v * (v < 0 ? 32768 : 32767)), true);
  }
  return new Blob([bytes], { type: "audio/wav" });
}
async function converterWav(blob) {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Audio)
    throw new Error(
      "Este navegador não consegue converter o áudio. Utilize um navegador atualizado.",
    );
  const ctx = new Audio();
  try {
    return codificarWav(await ctx.decodeAudioData(await blob.arrayBuffer()));
  } catch (e) {
    throw new Error(
      "Não foi possível converter a gravação para WAV: " + e.message,
    );
  } finally {
    await ctx.close().catch(() => {});
  }
}
export async function prepararMidia(v, tipo, campo = "arquivo") {
  let blob = await lerBlob(v);
  verificarTamanho(blob);
  let ext, contentType;
  if (tipo === "audio") {
    const formato = audioTipos[mime(blob)];
    if (formato) [ext, contentType] = formato;
    else {
      blob = await converterWav(blob);
      ext = "wav";
      contentType = "audio/wav";
    }
  } else {
    ext = imagemTipos[mime(blob)];
    contentType = mime(blob) === "image/jpg" ? "image/jpeg" : mime(blob);
    if (!ext)
      throw new Error(
        "Formato de imagem não permitido. Use JPG, PNG, WebP ou GIF.",
      );
  }
  verificarTamanho(blob);
  if (blob.type !== contentType) blob = new Blob([blob], { type: contentType });
  return { blob, nome: `${campo}.${ext}` };
}
export async function prepararEvidencia(v) {
  const b = await lerBlob(v);
  verificarTamanho(b);
  const t = mime(b);
  if (t.startsWith("image/")) return prepararMidia(b, "imagem", "evidencia");
  if (t.startsWith("audio/") || t === "application/ogg") {
    const a = await prepararMidia(b, "audio", "evidencia");
    if (a.blob.type === "audio/ogg") {
      const wav = await converterWav(a.blob);
      return { blob: wav, nome: "evidencia.wav" };
    }
    return a;
  }
  if (t === "application/pdf" || t === "video/mp4")
    return {
      blob: b,
      nome: t === "application/pdf" ? "evidencia.pdf" : "evidencia.mp4",
    };
  throw new Error(
    "Evidência não permitida. Use JPG, PNG, WebP, GIF, PDF, MP4, MP3, M4A ou WAV.",
  );
}
