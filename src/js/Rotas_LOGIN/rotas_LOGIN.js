import {
  auth,
  abrirSessao,
  usuarioAtual,
  encerrarSessao,
  post,
  patch,
  aluno,
  consultarSessao,
} from "../integracao/api.js";
export async function autenticarUsuario(email, senha) {
  const u = await abrirSessao(
    await auth("/login", post({ email: email.trim().toLowerCase(), senha })),
  );
  if (typeof window !== "undefined") {
    const k = `bloom:telefone-pendente:${u.id}`;
    const t = window.localStorage.getItem(k);
    if (t) {
      try {
        await aluno("/perfil", patch({ telefone: t }));
        window.localStorage.removeItem(k);
        return consultarSessao();
      } catch (e) {
        console.warn("Telefone ainda pendente.");
      }
    }
  }
  return u;
}
export const obterUsuarioLogado = usuarioAtual;
export function sairDaConta() {
  encerrarSessao();
  return true;
}
async function social(provider, token) {
  try {
    const body = {
      provider,
      [provider === "Google" ? "id_token" : "access_token"]: token,
    };
    let d;
    try {
      d = await auth("/login/social", post(body));
    } catch (e) {
      if (e.status !== 401 && e.status !== 404) throw e;
      if (
        typeof window === "undefined" ||
        !window.confirm(
          "Não foi possível entrar com esta conta social. Deseja tentar criar uma nova conta de aluno com este provedor?",
        )
      )
        throw e;
      await auth("/cadastro/social", post(body));
      d = await auth("/login/social", post(body));
    }
    return { sucesso: true, usuario: await abrirSessao(d) };
  } catch (e) {
    return { sucesso: false, mensagem: e.message };
  }
}
export const autenticarUsuarioGoogle = (token) => social("Google", token);
export const autenticarUsuarioFacebook = (token) => social("Facebook", token);
export async function cadastrarSocial(provider, token) {
  await auth(
    "/cadastro/social",
    post({
      provider,
      [provider === "Google" ? "id_token" : "access_token"]: token,
    }),
  );
  return social(provider, token);
}
