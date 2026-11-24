/**
 * Compatibilidade com as rotas legadas. Nunca acessa os hosts fictícios.
 * Só as duas rotas públicas de mapas são consultadas pela rede, via fetch.
 */
function solicitar(metodo, url, corpo, opcoes = {}) {
  if (/^https?:\/\/(rota\.com|sua-api\.com)(\/|$)/i.test(url)) {
    return Promise.reject(new Error('API de desenvolvimento desativada: usando o banco local.'));
  }
  if (!/^https:\/\/(nominatim\.openstreetmap\.org|router\.project-osrm\.org)\//.test(url)) {
    return Promise.reject(new Error('Serviço externo não autorizado no modo offline.'));
  }
  if (typeof fetch !== 'function') return Promise.reject(new Error('Sem acesso à rede.'));
  return fetch(url, { method: metodo, ...opcoes, body: corpo, headers: { Accept: 'application/json', ...(opcoes.headers || {}) } })
    .then(async resposta => {
      if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);
      return { data: await resposta.json() };
    });
}
export default {
  get(url, opcoes) { return solicitar('GET', url, undefined, opcoes); },
  post(url, corpo, opcoes) { return solicitar('POST', url, corpo, opcoes); },
  put(url, corpo, opcoes) { return solicitar('PUT', url, corpo, opcoes); },
  patch(url, corpo, opcoes) { return solicitar('PATCH', url, corpo, opcoes); },
  delete(url, opcoes) { return solicitar('DELETE', url, undefined, opcoes); }
};
