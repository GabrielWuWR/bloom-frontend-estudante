import { ler, alterar, novoIdNumerico } from '../../_cache/storage.js';
import { obterMinhasInstituicoes } from '../../Rotas_INSTITUICAO/Rotas_INSTITUICAO.js';
import { obterRegistrosDiario as lerDiario } from '../Registro_DIARIO/rotas_REGISTRO_DIARIO.js';

export const LISTA_HUMORES = ['muitoBem', 'bem', 'normal', 'naoMuitoBem', 'sobrecarregado'];

export const CORES_MARCA_PAGINAS = [
  { id: 'verde', nome: 'Musgo', principal: '#388e60', clara: '#58b885', escura: '#21593b' },
  { id: 'terracota', nome: 'Terracota', principal: '#c95b49', clara: '#e48372', escura: '#8d3627' },
  { id: 'ambar', nome: 'Âmbar', principal: '#d49b35', clara: '#edc166', escura: '#946716' },
  { id: 'lago', nome: 'Lago', principal: '#3c7e91', clara: '#67acc0', escura: '#235260' },
  { id: 'lavanda', nome: 'Lavanda', principal: '#7e6aa8', clara: '#a491cb', escura: '#503f74' },
  { id: 'rosa', nome: 'Rosa', principal: '#c2637c', clara: '#e08ba2', escura: '#87394e' },
];

export function obterCorMarcaPagina(corId) {
  return CORES_MARCA_PAGINAS.find((c) => c.id === corId) || CORES_MARCA_PAGINAS[0];
}

const RECURSO_MARCA_PAGINAS = 'marcaPaginasDiario';
const POSICOES_PADRAO = [26, 44, 60, 34, 52, 22];

export function obterMarcaPaginas() {
  return ler(RECURSO_MARCA_PAGINAS, []);
}

export function salvarMarcaPagina({ registroId, nome, cor = 'verde', posicaoX }) {
  if (registroId == null) throw new Error('Registro inválido para marcar.');
  const nomeLimpo = String(nome || '').trim() || 'Momento importante';
  const agora = new Date().toISOString();
  let salvo = null;

  alterar(RECURSO_MARCA_PAGINAS, [], (lista) => {
    const existente = lista.find((m) => String(m.registroId) === String(registroId));
    if (existente) {
      salvo = {
        ...existente,
        nome: nomeLimpo,
        cor,
        posicaoX: typeof posicaoX === 'number' ? posicaoX : existente.posicaoX ?? 38,
        atualizadoEm: agora,
      };
      return lista.map((m) => (String(m.registroId) === String(registroId) ? salvo : m));
    }

    const posPadrao = POSICOES_PADRAO[lista.length % POSICOES_PADRAO.length];
    salvo = {
      id: novoIdNumerico(),
      registroId,
      nome: nomeLimpo,
      cor,
      posicaoX: typeof posicaoX === 'number' ? posicaoX : posPadrao,
      criadoEm: agora,
      atualizadoEm: agora,
    };
    return [salvo, ...lista];
  });

  return salvo;
}

export function excluirMarcaPagina(registroIdOuId) {
  let removido = false;
  alterar(RECURSO_MARCA_PAGINAS, [], (lista) => {
    const nova = lista.filter(
      (m) =>
        String(m.id) !== String(registroIdOuId) &&
        String(m.registroId) !== String(registroIdOuId)
    );
    removido = nova.length !== lista.length;
    return nova;
  });
  return removido;
}

export async function obterInstituicoes() {
  const lista = await obterMinhasInstituicoes();
  return lista.map((inst) => ({ ...inst, imagem: inst.imagem || inst.foto || '' }));
}

export async function obterRegistrosDiario() {
  return lerDiario();
}

export async function buscarRegistrosDiario(filtros = {}) {
  const registros = await lerDiario();
  const texto = String(filtros.texto || '').trim().toLocaleLowerCase();
  const listaInstituicoes = Array.isArray(filtros.instituicoes) ? filtros.instituicoes.map(String) : [];
  const listaHumores = Array.isArray(filtros.humores) ? filtros.humores : [];
  const idsMarcados = filtros.apenasImportantes
    ? new Set(obterMarcaPaginas().map((m) => String(m.registroId)))
    : null;

  return registros.filter((registro) => {
    const conteudo = String(registro.conteudo ?? registro.relato ?? '').toLocaleLowerCase();
    const data = registro.data || '';
    if (idsMarcados && !idsMarcados.has(String(registro.id))) return false;
    if (texto && !conteudo.includes(texto)) return false;
    if (filtros.data_inicio && data < filtros.data_inicio) return false;
    if (filtros.data_fim && data > filtros.data_fim) return false;
    if (listaInstituicoes.length && !listaInstituicoes.includes(String(registro.instituicaoId))) return false;
    if (listaHumores.length && !listaHumores.includes(registro.humor)) return false;
    return true;
  });
}