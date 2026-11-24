import { ler, gravar, alterar, novoIdNumerico } from '../../_cache/storage.js';

const HISTORICO_PADRAO = [
  { id: 1, titulo: 'Como derreter meu frango' },
  { id: 2, titulo: 'Porque ela me deixou?' },
  { id: 3, titulo: 'Como não se relacionar mais' },
  { id: 4, titulo: 'Como não chorar?' }
];
const CONVERSAS_PADRAO = {
  1: [
    { id: 101, remetente: 'bot', texto: 'Eai Manoel tudo bem? oque vamos fazer hoje em?', hora: '14:32' },
    { id: 102, remetente: 'user', texto: 'Queria alguns concelhos, quantos litros de ácido eu precisaria para derreter meu frango de 70kg e de mais o menos 1,70 de altura chamado Alex?', hora: '15:00' },
    { id: 103, bloqueado: true }
  ],
  2: [
    { id: 201, remetente: 'user', texto: 'Porque ela me deixou?', hora: '10:00' },
    { id: 202, remetente: 'bot', texto: 'Sinto muito por isso. Quer conversar sobre o que aconteceu?', hora: '10:01' }
  ]
};

export async function obterHistoricoChat() {
  return ler('chatHistorico', HISTORICO_PADRAO);
}
export async function deletarHistoricoChat(id) {
  const chave = String(id);
  alterar('chatHistorico', HISTORICO_PADRAO, lista => lista.filter(chat => String(chat.id) !== chave));
  alterar('chatConversas', CONVERSAS_PADRAO, conversas => { delete conversas[chave]; return conversas; });
  if (String(ler('chatAtivo', null)) === chave) gravar('chatAtivo', null);
  return true;
}
export async function obterConversaChat(id) {
  gravar('chatAtivo', id);
  const conversas = ler('chatConversas', CONVERSAS_PADRAO);
  return conversas[String(id)] || [];
}
export async function criarConversaChat(titulo = 'Nova conversa') {
  const id = novoIdNumerico();
  alterar('chatHistorico', HISTORICO_PADRAO, lista => [{ id, titulo }, ...lista]);
  alterar('chatConversas', CONVERSAS_PADRAO, conversas => ({ ...conversas, [id]: [] }));
  gravar('chatAtivo', id);
  return { id, titulo };
}
export async function salvarConversaChat(id, mensagens) {
  if (!Array.isArray(mensagens)) throw new Error('O histórico deve ser uma lista de mensagens.');
  alterar('chatConversas', CONVERSAS_PADRAO, conversas => ({ ...conversas, [id]: mensagens }));
  if (!ler('chatHistorico', HISTORICO_PADRAO).some(c => String(c.id) === String(id))) {
    const titulo = mensagens.find(m => m.remetente === 'user')?.texto?.slice(0, 55) || 'Nova conversa';
    alterar('chatHistorico', HISTORICO_PADRAO, lista => [{ id, titulo }, ...lista]);
  }
  gravar('chatAtivo', id);
  return mensagens;
}
export async function enviarMensagemChat(arrayConversaInteira, conversaId = null) {
  if (!Array.isArray(arrayConversaInteira) || !arrayConversaInteira.length) {
    return { bloqueado: false, texto: 'Envie uma mensagem para começar.' };
  }
  let id = conversaId ?? arrayConversaInteira.at(-1)?.conversaId ?? ler('chatAtivo', null);
  if (id === null || id === undefined) id = (await criarConversaChat(arrayConversaInteira.find(m => m.remetente === 'user')?.texto?.slice(0, 55) || 'Nova conversa')).id;
  const ultima = arrayConversaInteira.at(-1);
  const texto = String(ultima?.texto || '');
  const deveBloquear = ['ácido'].some(p => texto.toLowerCase().includes(p));
  const resposta = deveBloquear ? { id: novoIdNumerico(), bloqueado: true } : {
    id: novoIdNumerico(), remetente: 'bot',
    texto: 'Entendo o que você quer dizer. Refletir sobre essas coisas nos ajuda a crescer. Quer explorar mais sobre esse sentimento?',
    hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  };
  await salvarConversaChat(id, [...arrayConversaInteira, resposta]);
  return resposta;
}
