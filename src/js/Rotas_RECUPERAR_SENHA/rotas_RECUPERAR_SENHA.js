import { ler, gravar, novoIdNumerico } from '../_cache/storage.js';
import { usuarioPorEmail, atualizarSenhaLocal, hashSenha } from '../_cache/usuarios.js';

/** Sem backend não é possível enviar e-mail. Código de TESTE retornado ao chamador. */
export async function enviarEmail(email) {
  const usuario = usuarioPorEmail(email);
  if (!usuario) return false;
  const dadosAleatorios = new Uint32Array(1);
  if (!crypto?.getRandomValues) throw new Error('Esta função requer um contexto seguro (HTTPS/localhost).');
  crypto.getRandomValues(dadosAleatorios);
  const codigo = String(100000 + (dadosAleatorios[0] % 900000));
  gravar('recuperacao', { email: usuario.email, codigo, expiraEm: Date.now() + 10 * 60 * 1000, validado: false }, false);
  return { sucesso: true, modoOffline: true, codigoTeste: codigo, mensagem: 'Modo local: nenhum e-mail foi enviado; utilize o código de teste.' };
}
export async function verificarCodigo(codigo) {
  const dados = ler('recuperacao', null, false);
  if (!dados || Date.now() > dados.expiraEm || String(codigo).trim() !== dados.codigo) return false;
  gravar('recuperacao', { ...dados, validado: true }, false);
  return true;
}
export async function mudarSenha(novaSenha) {
  const dados = ler('recuperacao', null, false);
  if (!dados?.validado || Date.now() > dados.expiraEm || !novaSenha) return false;
  const salt = novoIdNumerico().toString(36);
  const senhaHash = await hashSenha(novaSenha, salt);
  atualizarSenhaLocal(dados.email, novaSenha, salt, senhaHash);
  gravar('recuperacao', null, false);
  return true;
}
