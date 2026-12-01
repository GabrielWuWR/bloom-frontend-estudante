import { auth, post } from "../integracao/api.js";
let recuperacao = null,
  geracao = 0;
export function limparRecuperacao() {
  geracao++;
  recuperacao = null;
}
export async function enviarEmail(email) {
  limparRecuperacao();
  const g = geracao;
  const normal = email.trim().toLowerCase();
  const d = await auth("/recuperar-senha", post({ email: normal }));
  if (g === geracao) recuperacao = { email: normal };
  return d;
}
export async function verificarCodigo(codigo) {
  if (!recuperacao) throw new Error("Solicite um novo código.");
  if (!/^\d{4}$/.test(codigo)) throw new Error("Informe os quatro dígitos.");
  const g = geracao;
  const d = await auth(
    "/recuperar-senha/validar-codigo",
    post({ email: recuperacao.email, codigo }),
  );
  if (g !== geracao) throw new Error("Solicitação substituída.");
  if (!d.token_redefinicao) throw new Error("Token de redefinição ausente.");
  recuperacao = {
    ...recuperacao,
    token_redefinicao: d.token_redefinicao,
    expira: Date.now() + Number(d.expires_in) * 1000,
  };
  return true;
}
export async function mudarSenha(
  nova_senha,
  confirmar_nova_senha = nova_senha,
) {
  if (!recuperacao?.token_redefinicao || Date.now() >= recuperacao.expira)
    throw new Error("Código expirado. Solicite um novo código.");
  await auth(
    "/recuperar-senha/redefinir",
    post({
      email: recuperacao.email,
      token_redefinicao: recuperacao.token_redefinicao,
      nova_senha,
      confirmar_nova_senha,
    }),
  );
  limparRecuperacao();
  return true;
}
