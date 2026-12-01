import {
  auth,
  post,
  patch,
  aluno,
  abrirSessao,
  encerrarSessao,
} from "../integracao/api.js";
export async function cadastrarUsuario({ nome, email, senha, telefone }) {
  email = email.trim().toLowerCase();
  const u = await auth(
    "/cadastro/aluno",
    post({ nome: nome.trim(), email, senha }),
  );
  if (telefone) {
    try {
      await abrirSessao(await auth("/login", post({ email, senha })));
      await aluno("/perfil", patch({ telefone: telefone.replace(/\D/g, "") }));
    } catch (e) {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          `bloom:telefone-pendente:${u.id}`,
          telefone.replace(/\D/g, ""),
        );
      }
      console.warn("Cadastro criado; telefone pendente de sincronização.");
    } finally {
      encerrarSessao();
    }
  }
  return true;
}
