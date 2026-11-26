import { ler, gravar, alterar, novoIdNumerico } from './storage.js';

const USUARIOS_DEMO = [
  { id: 1, email: 'gabriel@gmail.com', senha: '123', apelido: 'Gabriel', foto: 'https://i.pinimg.com/236x/e3/d9/4e/e3d94e2547bbdce409016f3260762577.jpg' },
  { id: 2, email: 'marcel@gmail.com', senha: '456', apelido: 'Marcel', foto: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVeDZYEF7Re8Dx4CcWY6KU8qXg_0_WZ5gxNnXu4BMUuiUgbRV4hBCk-U8&s=10' },
  { id: 3, email: 'leonid@gmail.com', senha: '789', apelido: 'Leonid', foto: 'https://i.pinimg.com/474x/94/0d/f7/940df75cd3996ca94ecb7df5545913ea.jpg' }
];

export async function hashSenha(senha, salt) {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Para cadastrar senhas localmente, abra o app via HTTPS ou localhost (Web Crypto).');
  }
  const texto = new TextEncoder().encode(`${salt}:${senha}`);
  const digest = await crypto.subtle.digest('SHA-256', texto);
  return Array.from(new Uint8Array(digest)).map(v => v.toString(16).padStart(2, '0')).join('');
}
export function listarUsuarios() {
  const cadastrados = ler('usuarios', [], false);
  return [...USUARIOS_DEMO.map(({ senha, ...resto }) => resto), ...cadastrados.filter(u => !USUARIOS_DEMO.some(d => d.email === u.email))];
}
export async function validarCredenciais(email, senha) {
  const normalizado = String(email || '').trim().toLowerCase();
  const cadastrado = ler('usuarios', [], false).find(u => u.email === normalizado);
  if (cadastrado?.senhaHash) {
    const hash = await hashSenha(senha, cadastrado.salt);
    return hash === cadastrado.senhaHash ? semSegredos(cadastrado) : null;
  }
  const demo = USUARIOS_DEMO.find(u => u.email === normalizado && u.senha === senha);
  return demo ? semSegredos(demo) : null;
}
export function semSegredos(usuario) {
  if (!usuario) return null;
  const { senha, senhaHash, salt, token, ...dados } = usuario;
  return dados;
}
export function criarSessao(usuario) {
  const dados = semSegredos(usuario);
  gravar('sessao', dados, false);
  return dados;
}
export function atualizarSenhaLocal(email, novaSenha, salt, senhaHash) {
  const normalizado = email.trim().toLowerCase();
  const demo = USUARIOS_DEMO.find(u => u.email === normalizado);
  alterar('usuarios', [], lista => {
    const atual = lista.find(u => u.email === normalizado);
    const dados = { ...(atual || (demo && semSegredos(demo))), salt, senhaHash };
    return atual ? lista.map(u => u.email === normalizado ? dados : u) : [...lista, dados];
  }, false);
  return true;
}
export function usuarioPorEmail(email) {
  return listarUsuarios().find(u => u.email?.toLowerCase() === String(email || '').trim().toLowerCase());
}
export function registrarUsuarioExterno(dados, provedor) {
  const email = String(dados.email || '').toLowerCase();
  let usuario = null;
  alterar('usuarios', [], usuarios => {
    const antigo = usuarios.find(u => u.email === email);
    usuario = { ...antigo, id: antigo?.id ?? `${provedor}:${dados.id || novoIdNumerico()}`, email,
      apelido: dados.apelido || antigo?.apelido || '', foto: dados.foto ?? antigo?.foto ?? null,
      provedor, ...(antigo?.senhaHash ? { salt: antigo.salt, senhaHash: antigo.senhaHash } : {}) };
    return antigo ? usuarios.map(u => u.email === email ? usuario : u) : [...usuarios, usuario];
  }, false);
  return criarSessao(usuario);
}
