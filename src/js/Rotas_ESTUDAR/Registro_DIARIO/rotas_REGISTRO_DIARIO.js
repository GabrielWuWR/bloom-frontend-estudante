import { ler, gravar, alterar, novoIdNumerico } from '../../_cache/storage.js';

// Dados de demonstração utilizados somente na primeira abertura de cada perfil.
export const historicoExemplo = [
  {
    id: 1,
    data: "2026-07-06",
    conteudo:
      "Vi meu amigo Manoel hoje, amo esse cara! Já fazia muito tempo que não nos falávamos. O que mais me surpreendeu foi o fato dele ter me dito que perdeu sua caneta azul. Todo dia ele sempre ia pra escola com sua caneta azul e uma amarela, ele ficou no portão na saída gritando para todos ouvirem: “Quem encontrou minha caneta azul devolva ela”. Mas enfim, hoje o relato foi mais curto, amanhã provavelmente vou escrever mais, boa noite.",
    foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTf6Jx_UiCXxmZuxVbS_e-ODTtju-Mr4TDsGAlN7JII5g&s",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    humor: "bem"
  },
  {
    id: 2,
    data: "2026-07-05",
    conteudo:
      "Hoje o dia foi bem mais tranquilo. Fiquei em casa o dia todo estudando React, entendendo melhor sobre hooks customizados e otimização de performance com useMemo e useCallback. Aproveitei também para estruturar e dar uma boa avançada na parte visual do meu diário virtual. À tarde fiz uma pausa para tomar um café e assistir a alguns vídeos de arquitetura de software. Estou gostando bastante de ver o projeto tomar forma e funcionar exatamente como eu imaginava na minha cabeça.",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    humor: "normal"
  },
  {
    id: 3,
    data: "2026-07-04",
    conteudo:
      "Fui ao parque municipal no final da tarde e tirei várias fotos legais da paisagem e do pôr do sol. O céu estava com um tom alaranjado incrível.",
    foto: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80",
    humor: "naoMuitoBem"
  },
  {
    id: 4,
    data: "2026-07-03",
    conteudo:
      "Dia extremamente longo e produtivo no trabalho. Tivemos uma reunião de alinhamento estratégico pela manhã que durou quase três horas. Parecia que não ia acabar nunca, mas conseguimos definir metas muito claras para o próximo trimestre. Depois do almoço, fui direto resolver algumas pendências no banco e aproveitei para passar na livraria do shopping. Queria comprar aquele livro de ficção científica que todo mundo está comentando, mas infelizmente estava em falta na prateleira. Voltei para casa cansado, mas com a sensação de dever cumprido.",
    foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtaRbScu12x3qSZgbEBYuE9Dvz2SSfMXPBgKEpgc4_xiXs9NCL-bzuAnHj&s=10",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    humor: "sobrecarregado"
  },
  {
    id: 5,
    data: "2026-07-02",
    conteudo:
      "Domingo costuma ser um dia mais calmo, mas hoje decidi me desafiar na cozinha. Tentei fazer aquela receita complexa de massa fresca do zero que vi na internet semana passada. O resultado final ficou até surpreendentemente bom, com direito a molho rústico de tomate fresco e manjericão, embora eu tenha sujado absolutamente todas as panelas da pia e quase incendiado o pano de prato por distração. Depois passei o resto da noite deitado no sofá maratonando aquela série policial.",
    humor: "bem"
  },
  {
    id: 6,
    data: "2026-07-01",
    conteudo: "MISANTROPIA",
    foto: "https://st4.depositphotos.com/1268628/25712/i/1600/depositphotos_257129052-stock-photo-creepy-monster-in-abandoned-sewer.jpg",
    humor: "sobrecarregado"
  }
];


function listaAtual() {
  return ler('registrosDiario', historicoExemplo);
}

export async function NovaentradaDiario(entrada) {
  if (!entrada || typeof entrada !== 'object') throw new Error('Entrada do diário inválida.');
  const agora = new Date();
  const novo = {
    ...entrada,
    id: novoIdNumerico(),
    data: entrada.data || `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`,
    hora: entrada.hora || agora.toTimeString().slice(0, 5),
    conteudo: entrada.conteudo ?? entrada.relato ?? '',
    relato: entrada.relato ?? entrada.conteudo ?? '',
    humor: entrada.humor || 'normal',
    instituicaoId: entrada.instituicaoId ?? null
  };
  alterar('registrosDiario', historicoExemplo, registros => [novo, ...registros]);
  return novo;
}

export async function atualizarRegistroDiario(id, dados) {
  let atualizado = null;
  alterar('registrosDiario', historicoExemplo, registros => registros.map(r => {
    if (String(r.id) !== String(id)) return r;
    atualizado = {
      ...r, ...dados, id: r.id,
      conteudo: dados.conteudo ?? dados.relato ?? r.conteudo,
      relato: dados.relato ?? dados.conteudo ?? r.relato ?? r.conteudo
    };
    return atualizado;
  }));
  return atualizado;
}

export async function excluirRegistroDiario(id) {
  let excluido = false;
  alterar('registrosDiario', historicoExemplo, registros => {
    const restantes = registros.filter(r => String(r.id) !== String(id));
    excluido = restantes.length !== registros.length;
    return restantes;
  });
  return excluido;
}

export async function obterRegistrosDiario() {
  return listaAtual().sort((a,b) => (b.data || '').localeCompare(a.data || '') || String(b.hora || '').localeCompare(a.hora || ''));
}

export async function obterRegistroDiarioPorId(id) {
  return listaAtual().find(r => String(r.id) === String(id)) || null;
}
