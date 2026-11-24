/** Letras usadas no lugar de fotos ausentes, sem gravar uma imagem fictícia. */
export function iniciaisDoUsuario(usuario) {
  const nome = String(usuario?.nome || usuario?.apelido || usuario?.name || '').trim();
  const palavras = nome.split(/\s+/).filter(Boolean);
  if (palavras.length >= 2) return (palavras[0][0] + palavras[palavras.length - 1][0]).toLocaleUpperCase('pt-BR');
  const unica = palavras[0] || String(usuario?.email || '').split('@')[0] || 'BU';
  return Array.from(unica).slice(0, 2).join('').toLocaleUpperCase('pt-BR');
}

export function fotoDoUsuario(usuario) {
  const foto = usuario?.foto || usuario?.imagem || usuario?.avatar || null;
  return typeof foto === 'string' && foto.trim() ? foto : null;
}
