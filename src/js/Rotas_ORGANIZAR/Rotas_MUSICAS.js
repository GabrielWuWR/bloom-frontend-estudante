import { ler, alterar } from "../_cache/storage.js";

const TEMPO_ATRASO = 0;
const atrasar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MUSICAS_MOCK = [
  {
    id: 1,
    titulo: "Better days",
    artista: "By calmpivara",
    duracao: "6:12",
    categoria: "estudar",
    favorita: true,
    capa: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    titulo: "Morning dew",
    artista: "By calmpivara",
    duracao: "7:05",
    categoria: "estudar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    titulo: "Forest whisper",
    artista: "By DjCapivara",
    duracao: "5:44",
    categoria: "estudar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    id: 4,
    titulo: "Quiet river",
    artista: "By calmpivara",
    duracao: "5:02",
    categoria: "estudar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  },

  {
    id: 5,
    titulo: "Starlight lullaby",
    artista: "By nightcapy",
    duracao: "5:53",
    categoria: "dormir",
    favorita: true,
    capa: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
  },
  {
    id: 6,
    titulo: "Soft rain",
    artista: "By calmpivara",
    duracao: "6:08",
    categoria: "dormir",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
  },
  {
    id: 7,
    titulo: "Midnight breeze",
    artista: "By nightcapy",
    duracao: "7:20",
    categoria: "dormir",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3"
  },
  {
    id: 8,
    titulo: "Deep clouds",
    artista: "By calmpivara",
    duracao: "5:26",
    categoria: "dormir",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
  },

  {
    id: 9,
    titulo: "Sunlit grove",
    artista: "By DjCapivara",
    duracao: "4:00",
    categoria: "energizar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3"
  },
  {
    id: 10,
    titulo: "Golden hour",
    artista: "By calmpivara",
    duracao: "6:24",
    categoria: "energizar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3"
  },
  {
    id: 11,
    titulo: "Fresh bloom",
    artista: "By DjCapivara",
    duracao: "5:17",
    categoria: "energizar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3"
  },
  {
    id: 12,
    titulo: "Clear horizon",
    artista: "By calmpivara",
    duracao: "5:25",
    categoria: "energizar",
    favorita: false,
    capa: "https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=400&auto=format&fit=crop",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3"
  }
];

export async function obterMusicasBiblioteca() {
  return ler('musicas', MUSICAS_MOCK);
}

export async function alternarFavoritoMusica(musicaId, novoStatusFavorito) {
  let nova = null;
  alterar('musicas', MUSICAS_MOCK, lista => lista.map(musica => {
    if (String(musica.id) !== String(musicaId)) return musica;
    nova = { ...musica, favorita: Boolean(novoStatusFavorito) };
    return nova;
  }));
  return nova ? { status: 'sucesso', id: nova.id, favorita: nova.favorita } : { status: 'nao-encontrada', id: musicaId };
}
