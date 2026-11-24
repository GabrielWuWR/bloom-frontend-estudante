import { alterar, novoIdNumerico } from '../_cache/storage.js';

/** Cadastro apenas neste navegador. Não cria conta em servidor. */
export async function cadastrarUsuario(usuario) {
  if (!usuario?.email?.trim() || !usuario?.senha) return false;
  const email = usuario.email.trim().toLowerCase();
  const { hashSenha, usuarioPorEmail } = await import('../_cache/usuarios.js');
  if (usuarioPorEmail(email)) return false;
  const salt = novoIdNumerico().toString(36);
  const senhaHash = await hashSenha(usuario.senha, salt);
  let cadastrado = false;
  alterar('usuarios', [], lista => {
    if (lista.some(u => u.email?.toLowerCase() === email)) return lista;
    cadastrado = true;
    return [...lista, {
      id: novoIdNumerico(), nome: usuario.nome || usuario.apelido || '',
      apelido: usuario.apelido || usuario.nome || '', email,
      telefone: usuario.telefone || '', foto: usuario.foto || null,
      salt, senhaHash, criadoEm: new Date().toISOString()
    }];
  }, false);
  return cadastrado;
}
