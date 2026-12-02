import { gravar, ler } from '../_cache/storage.js';
const env = import.meta.env || {};
const AUTH = env.VITE_API_AUTH_URL || '/api-auth/v1/bloom/autenticacao';
const ALUNO = env.VITE_API_ALUNO_URL || '/api-aluno/v1/bloom/estudante';
let sessao = null, renovacao = null, geracao = 0;
let perfilAtual = null;
const midias = new Map();
const originais = new Map();
export const urlOriginal = url => originais.get(url) || url;
function limparMidias() { for (const url of originais.keys()) URL.revokeObjectURL(url); midias.clear(); originais.clear(); }
const chave = 'bloom:api:sessao:v1';
const storage = () => typeof window === 'undefined' ? null : window.sessionStorage;
try { sessao = JSON.parse(storage()?.getItem(chave) || 'null'); } catch { sessao = null; }
export class ApiError extends Error { constructor(message, status, field) { super(message); this.name = 'ApiError'; this.status = status; this.field = field; } }
export async function requisitar(base, rota, { method = 'GET', body, token, headers = {} } = {}) {
  const controlador = new AbortController(); const timer = setTimeout(() => controlador.abort(), 20000);
  try {
    const multipart = typeof FormData !== 'undefined' && body instanceof FormData;
    const resposta = await fetch(base.replace(/\/$/, '') + rota, { method, headers: { Accept: 'application/json', ...(body !== undefined && !multipart ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: body === undefined ? undefined : multipart ? body : JSON.stringify(body), signal: controlador.signal });
    const dados = await resposta.json().catch(() => null);
    if (!resposta.ok || dados?.status === false) throw new ApiError(dados?.message || `Erro HTTP ${resposta.status}.`, resposta.status, dados?.field);
    if (!dados || !Object.hasOwn(dados, 'response')) throw new ApiError('Resposta inválida da API.', 502);
    return dados.response;
  } catch (e) { if (e instanceof ApiError) throw e; throw new ApiError('Não foi possível conectar à API. Verifique a conexão.', 0); } finally { clearTimeout(timer); }
}
export const auth = (rota, opcoes) => requisitar(AUTH, rota, opcoes);
function guardar(valor) { sessao = valor; if (valor) storage()?.setItem(chave, JSON.stringify(valor)); else storage()?.removeItem(chave); }
export function encerrarSessao() { geracao++; perfilAtual = null; limparMidias(); guardar(null); gravar('sessao', null, false); if (typeof window !== 'undefined') { window.localStorage.removeItem('usuarioBloom'); window.sessionStorage.removeItem('instituicaoAtualId'); window.dispatchEvent(new Event('bloom:sessao')); } }
export function usuarioVisual(usuario) { return { ...usuario, id: usuario.id ?? usuario.id_usuario, nome: usuario.nome || usuario.nome_usuario, tipo_perfil: usuario.tipo_perfil || usuario.nome_perfil, apelido: usuario.apelido || usuario.nome || usuario.nome_usuario, foto: usuario.foto_de_perfil || usuario.foto_aluno || usuario.url_foto_perfil || usuario.foto_perfil || usuario.foto || null }; }
export function usuarioAtual() { return sessao?.access_token ? perfilAtual : null; }
function guardarTokens(dados) { const t = dados.token || dados; if (!t.access_token || !t.refresh_token) throw new ApiError('A API não retornou os tokens da sessão.', 502); guardar({ ...t, expira: Date.now() + Number(t.expires_in || 0) * 1000 }); }
export async function abrirSessao(dados) { geracao++; guardarTokens(dados); try { return await consultarSessao(); } catch (e) { encerrarSessao(); throw e; } }
async function renovar() { if (renovacao) return renovacao; const g = geracao, refresh = sessao?.refresh_token; if (!refresh) throw new ApiError('Sessão encerrada.', 401); renovacao = auth('/refresh-token', { method: 'POST', body: { refresh_token: refresh } }).then(d => { if (g !== geracao) throw new ApiError('Sessão alterada.', 401); guardarTokens(d); return sessao.access_token; }).catch(e => { if (g === geracao && [400, 401, 403].includes(e.status)) encerrarSessao(); throw e; }).finally(() => { renovacao = null; }); return renovacao; }
async function protegido(base, rota, opcoes = {}) { if (!sessao) throw new ApiError('Entre na sua conta.', 401); const g = geracao; let token = sessao.access_token; if (sessao.expira && sessao.expira <= Date.now() + 10000) token = await renovar(); try { const result = await requisitar(base, rota, { ...opcoes, token }); if (g !== geracao) throw new ApiError('Sessão alterada.', 401); return result; } catch (e) { if (e.status !== 401 || g !== geracao) throw e; token = sessao?.access_token !== token ? sessao?.access_token : await renovar(); if (!token) throw e; const result = await requisitar(base, rota, { ...opcoes, token }); if (g !== geracao) throw new ApiError('Sessão alterada.', 401); return result; } }
export async function baixarMidia(v) {
  if (typeof v !== 'string' || !sessao || typeof window === 'undefined' || !/^https?:\/\/|^\//i.test(v)) return v;
  let url; try { url = new URL(v, window.location.origin); } catch { return v; }
  const match = url.pathname.match(/^\/v1\/bloom\/estudante(\/arquivos\/[^/]+|\/denuncias\/\d+\/evidencias\/\d+)$/);
  if (!match) return v;
  const path = match[1]; if (midias.has(path)) return midias.get(path);
  const g = geracao;
  const promise = (async () => {
    const baixar = async token => { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000); try { const r = await fetch(ALUNO.replace(/\/$/, '') + path, { headers: { Authorization: `Bearer ${token}` }, signal: c.signal }); return { status: r.status, ok: r.ok, blob: r.ok ? await r.blob() : null }; } finally { clearTimeout(t); } };
    let token = sessao.access_token; if (sessao.expira <= Date.now() + 10000) token = await renovar();
    if (g !== geracao) return v;
    let r = await baixar(token);
    if (r.status === 401 && g === geracao) { token = sessao?.access_token !== token ? sessao?.access_token : await renovar(); if (token && g === geracao) r = await baixar(token); }
    if (!r.ok || g !== geracao || !r.blob?.size) return v;
    const local = URL.createObjectURL(r.blob); originais.set(local, v); return local;
  })().catch(() => v);
  midias.set(path, promise); const result = await promise; if (result === v && midias.get(path) === promise) midias.delete(path); return result;
}
async function hidratar(d) { if (typeof d === 'string') return baixarMidia(d); if (Array.isArray(d)) return Promise.all(d.map(hidratar)); if (d && typeof d === 'object') return Object.fromEntries(await Promise.all(Object.entries(d).map(async ([k, v]) => [k, await hidratar(v)]))); return d; }
const consultasEmAndamento = new Map();
export const aluno = async (rota, opcoes) => {
  const executar = async () => { const d = await protegido(ALUNO, rota, opcoes); return opcoes?.semHidratacao ? d : hidratar(d); };
  if ((opcoes?.method || 'GET').toUpperCase() !== 'GET' || opcoes?.headers || opcoes?.body !== undefined) return executar();
  const chave = `${geracao}:${rota}:${Boolean(opcoes?.semHidratacao)}`;
  if (consultasEmAndamento.has(chave)) return consultasEmAndamento.get(chave);
  const p = executar(); consultasEmAndamento.set(chave, p); try { return await p; } finally { if (consultasEmAndamento.get(chave) === p) consultasEmAndamento.delete(chave); }
};
export async function consultarSessao() { const d = await protegido(AUTH, '/me'); const u = usuarioVisual(d.usuario); if (!u.id || !['aluno', 'estudante'].includes(String(u.tipo_perfil).toLowerCase())) throw new ApiError('Esta conta não possui perfil de aluno.', 403); const perfil = (await aluno('/perfil')).aluno; const completo = usuarioVisual({ ...u, ...perfil, id: u.id, tipo_perfil: u.tipo_perfil }); perfilAtual = completo; gravar('sessao', { id: completo.id }, false); return completo; }
export async function restaurarSessao() { if (!sessao) { encerrarSessao(); return null; } try { return await consultarSessao(); } catch (e) { encerrarSessao(); return null; } }
export const post = body => ({ method: 'POST', body }); export const patch = body => ({ method: 'PATCH', body }); export const del = { method: 'DELETE' };
export const senhaValida = s => Array.from(s).length >= 8 && new TextEncoder().encode(s).length <= 72 && /\p{Lu}/u.test(s) && /\p{N}/u.test(s) && /[\p{P}\p{S}]/u.test(s);
export const regraSenha = 'Use 8 ou mais caracteres, incluindo uma letra maiúscula, um número e um símbolo (máximo de 72 bytes).';

// Perfil: atualiza somente pela API Estudante e mantém a sessão atual sincronizada.
export async function atualizarPerfilAluno(dados) {
  const anterior = usuarioAtual();
  const g = geracao;
  if (!anterior?.id_usuario || !anterior?.id_aluno) throw new ApiError('Entre novamente na sua conta.', 401);
  const resposta = await aluno('/perfil', patch(dados));
  if (g !== geracao) throw new ApiError('Sessão alterada.', 401);
  const perfil = resposta?.aluno;
  if (!perfil || String(perfil.id_usuario) !== String(anterior.id_usuario) || String(perfil.id_aluno) !== String(anterior.id_aluno)) {
    throw new ApiError('A API não retornou o perfil da conta atual.', 502);
  }
  perfilAtual = usuarioVisual({ ...anterior, ...perfil, id: anterior.id, tipo_perfil: anterior.tipo_perfil, foto: perfil.foto_de_perfil || anterior.foto });
  gravar('sessao', { id: perfilAtual.id }, false);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('dadosOfflineAtualizados', { detail: { recurso: 'sessao' } }));
  return perfilAtual;
}
