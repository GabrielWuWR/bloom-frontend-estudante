import { validarCredenciais, criarSessao, registrarUsuarioExterno } from '../_cache/usuarios.js';
import { encerrarSessaoLocal, ler } from '../_cache/storage.js';

export async function autenticarUsuario(email, senha) {
  const usuario = await validarCredenciais(email, senha);
  return usuario ? criarSessao(usuario) : false;
}

export function obterUsuarioLogado() {
  return ler('sessao', null, false);
}

export function sairDaConta() {
  encerrarSessaoLocal();
  return true;
}

const emailsGooglePermitidos = ['gabriel5678uo@gmail.com', 'marcel.google@gmail.com', 'leonid.google@gmail.com'];
const emailsFacebookPermitidos = ['gabriel5678uo@facebook.com', 'marcel.facebook@gmail.com', 'leonid.facebook@gmail.com'];

/** Tokens OAuth precisam continuar válidos no provedor: não são simulados. */
export async function autenticarUsuarioGoogle(token) {
  if (!token) return { sucesso: false, mensagem: 'Token ausente.' };
  try {
    const resposta = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!resposta.ok) throw new Error('Token Google inválido.');
    const dados = await resposta.json();
    if (!dados?.email || !emailsGooglePermitidos.includes(dados.email.toLowerCase())) {
      return { sucesso: false, mensagem: 'Usuário não autorizado na verificação estática.' };
    }
    const usuario = registrarUsuarioExterno({ id: dados.sub, email: dados.email, apelido: dados.name, foto: dados.picture }, 'google');
    return { sucesso: true, usuario };
  } catch {
    return { sucesso: false, mensagem: 'Não foi possível validar o token com o Google.' };
  }
}

export async function autenticarUsuarioFacebook(token) {
  if (!token) return { sucesso: false, mensagem: 'Token ausente.' };
  try {
    const url = `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${encodeURIComponent(token)}`;
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error('Token Facebook inválido.');
    const dados = await resposta.json();
    if (!dados?.email || !emailsFacebookPermitidos.includes(dados.email.toLowerCase())) {
      return { sucesso: false, mensagem: 'Usuário não autorizado na verificação estática.' };
    }
    const usuario = registrarUsuarioExterno({ id: dados.id, email: dados.email, apelido: dados.name, foto: dados.picture?.data?.url }, 'facebook');
    return { sucesso: true, usuario };
  } catch {
    return { sucesso: false, mensagem: 'Não foi possível validar o token com o Facebook.' };
  }
}
