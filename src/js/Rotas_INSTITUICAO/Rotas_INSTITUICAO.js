import { rpc, remoto, integrado, salvarToken, snapshot, cacheSnapshot, sincronizar, tokens } from '../integracao/cliente.js';
import axios from '../_cache/axiosOffline.js';
import { ler, gravarSeMudou, novoIdNumerico, idContaAtual } from '../_cache/storage.js';

import {
  NovaentradaDiario,
  atualizarRegistroDiario,
  excluirRegistroDiario
} from '../Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js';


export const CODIGOS_PADRAO_INSTITUICOES = {
  1: {
    principal: "SENAI-2026",
    aceitos: ["SENAI-2026", "SENAI2026", "SENAI", "123"]
  },
  2: {
    principal: "ETEC-2026",
    aceitos: ["ETEC-2026", "ETEC2026", "ETEC", "456"]
  },
  3: {
    principal: "FATEC-2026",
    aceitos: ["FATEC-2026", "FATEC2026", "FATEC", "789"]
  }
};

const CATALOGO_INSTITUICOES_MOCK = [
  {
    id: 1,
    codigo: CODIGOS_PADRAO_INSTITUICOES[1].principal,
    codigosAceitos: CODIGOS_PADRAO_INSTITUICOES[1].aceitos,
    nome: "SENAI Jandira",
    tipo: "Escola técnica",
    local: "Jandira/SP",
    integrantes: 6767,
    recursos: ["apoio", "avaliacoes", "denuncias"],
    foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7I9FiEyk28-kmIYub_Asyc1Gk3k1RV-djP_y6hoAKoQ&s=10",
    fundo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhCAIRSyJqm9p_EBE_YGjHQV5Erbj0NbXH_S02WoDwuw&s=10"
  },
  {
    id: 2,
    codigo: CODIGOS_PADRAO_INSTITUICOES[2].principal,
    codigosAceitos: CODIGOS_PADRAO_INSTITUICOES[2].aceitos,
    nome: "Etec Jandira",
    tipo: "Escola técnica",
    local: "Jandira/SP",
    integrantes: 6767,
    recursos: ["apoio", "avaliacoes", "denuncias"],
    foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRPmQOCCd63t7lBLcTyPM99VrcAUYqjOclpyPS83z1tQ&s",
    fundo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQA4QvHm7tw5dhzZ7xts0kSNKOSRv4boyzQR1UL4KbCefW164UbhJNtRfU&s=10"
  },
  {
    id: 3,
    codigo: CODIGOS_PADRAO_INSTITUICOES[3].principal,
    codigosAceitos: CODIGOS_PADRAO_INSTITUICOES[3].aceitos,
    nome: "FATEC Carapicuíba",
    tipo: "Faculdade tecnológica",
    local: "Carapicuíba/SP",
    integrantes: 1840,
    recursos: ["apoio", "avaliacoes", "denuncias"],
    foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRPmQOCCd63t7lBLcTyPM99VrcAUYqjOclpyPS83z1tQ&s",
    fundo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhCAIRSyJqm9p_EBE_YGjHQV5Erbj0NbXH_S02WoDwuw&s=10"
  }
];

let MINHAS_INSTITUICOES_MOCK = JSON.parse(
  JSON.stringify(CATALOGO_INSTITUICOES_MOCK.filter((inst) => inst.id === 2))
);

let PARTICIPACAO_MOCK = {
  2: { desde: "2025-02-15", nivel: 2, pontos: 280, pontosProximoNivel: 500 }
};

let AULAS_MOCK = {
  1: [
    {
      id: 1,
      instituicaoId: 1,
      materia: "Desenvolvimento de sistemas",
      turno: "Tarde",
      horarioInicio: "13:00",
      horarioFim: "17:00",
      data: "2026-06-05",
      proximaAula: {
        nome: "Levantamento de Requisitos - (LER)",
        horarioInicio: "13:00",
        horarioFim: "13:45"
      }
    },
    {
      id: 2,
      instituicaoId: 1,
      materia: "Banco de Dados Relacional",
      turno: "Tarde",
      horarioInicio: "13:00",
      horarioFim: "17:00",
      data: "2026-06-06",
      proximaAula: {
        nome: "Modelagem Entidade-Relacionamento",
        horarioInicio: "13:00",
        horarioFim: "14:30"
      }
    }
  ],
  2: [
    {
      id: 3,
      instituicaoId: 2,
      materia: "Técnicas de Programação",
      turno: "Manhã",
      horarioInicio: "08:00",
      horarioFim: "12:00",
      data: "2026-06-08",
      proximaAula: {
        nome: "Estruturas de Dados Avançadas",
        horarioInicio: "08:00",
        horarioFim: "09:50"
      }
    }
  ]
};

let GRADE_AULAS_SEMANA_MOCK = {
  1: {
    segunda: [
      { id: 101, nome: "Sistemas Operacionais", sigla: "SOP", inicio: "13:00", fim: "13:45", sala: "B09", status: "avaliada" },
      { id: 102, nome: "Levantamento de requisitos", sigla: "LER", inicio: "13:45", fim: "14:30", sala: "B10", status: "pendente" },
      { id: 103, nome: "Programação Back-end", sigla: "PBE", inicio: "15:00", fim: "16:30", sala: "Lab 02", status: "futura" }
    ],
    terca: [
      { id: 104, nome: "Banco de Dados", sigla: "BCD", inicio: "13:00", fim: "14:30", sala: "Lab 01", status: "avaliada" },
      { id: 105, nome: "Interfaces Web", sigla: "FWE", inicio: "14:45", fim: "16:15", sala: "Lab 04", status: "pendente" }
    ],
    quarta: [
      { id: 106, nome: "Lógica de Programação", sigla: "LIMA", inicio: "13:00", fim: "14:30", sala: "B05", status: "avaliada" },
      { id: 107, nome: "Redes e IoT", sigla: "IOT", inicio: "15:00", fim: "16:30", sala: "Lab 03", status: "futura" }
    ],
    quinta: [
      { id: 108, nome: "Programação Mobile", sigla: "PDM", inicio: "13:00", fim: "14:30", sala: "Lab 02", status: "avaliada" },
      { id: 109, nome: "Testes de Software", sigla: "TSW", inicio: "14:45", fim: "16:15", sala: "B09", status: "pendente" },
      { id: 110, nome: "Projeto Integrador", sigla: "PIN", inicio: "16:15", fim: "17:00", sala: "Lab 02", status: "futura" }
    ],
    sexta: [
      { id: 111, nome: "Engenharia de Software", sigla: "ESO", inicio: "13:00", fim: "14:30", sala: "B10", status: "pendente" },
      { id: 112, nome: "Cloud Computing", sigla: "CLD", inicio: "14:45", fim: "16:30", sala: "Lab 05", status: "futura" }
    ]
  },
  2: {
    segunda: [
      { id: 201, nome: "Técnicas de Programação", sigla: "TPA", inicio: "08:00", fim: "09:40", sala: "Lab 01", status: "avaliada" },
      { id: 202, nome: "Análise de Sistemas", sigla: "APS", inicio: "10:00", fim: "11:40", sala: "Sala 04", status: "pendente" }
    ],
    terca: [
      { id: 203, nome: "Design Digital", sigla: "DD", inicio: "08:00", fim: "09:40", sala: "Lab 03", status: "avaliada" },
      { id: 204, nome: "Programação Web I", sigla: "PW1", inicio: "10:00", fim: "11:40", sala: "Lab 02", status: "futura" }
    ],
    quarta: [
      { id: 205, nome: "Banco de Dados I", sigla: "BD1", inicio: "08:00", fim: "09:40", sala: "Lab 02", status: "avaliada" },
      { id: 206, nome: "Fundamentos da Informática", sigla: "FI", inicio: "10:00", fim: "11:40", sala: "Sala 02", status: "pendente" }
    ],
    quinta: [
      { id: 207, nome: "Sistemas Embarcados", sigla: "SE", inicio: "08:00", fim: "09:40", sala: "Lab 04", status: "pendente" },
      { id: 208, nome: "Ética e Cidadania", sigla: "ECO", inicio: "10:00", fim: "11:40", sala: "Sala 05", status: "futura" }
    ],
    sexta: [
      { id: 209, nome: "Inglês Instrumental", sigla: "ING", inicio: "08:00", fim: "09:40", sala: "Sala 01", status: "avaliada" },
      { id: 210, nome: "Desenvolvimento de TCC", sigla: "TCC", inicio: "10:00", fim: "11:40", sala: "Lab 01", status: "futura" }
    ]
  }
};

let AVALIACOES_AULAS_MOCK = {
  1: [
    {
      id: 1,
      titulo: "Sistemas Operacionais",
      humor: "muitoBem",
      hora: "21:48",
      data: "2026-11-19",
      conteudo: "Aula prática muito boa sobre gerenciamento de processos no Linux!",
      foto: "sim",
      audio: "sim"
    },
    {
      id: 2,
      titulo: "Banco de Dados",
      humor: "naoMuitoBem",
      hora: "16:30",
      data: "2026-11-18",
      conteudo: "Fiquei com um pouco de dúvida na parte de normalização avançada.",
      audio: "sim"
    },
    {
      id: 3,
      titulo: "Redes e IoT",
      humor: "muitoBem",
      hora: "15:45",
      data: "2026-11-18",
      conteudo: "Conseguimos conectar o sensor no ESP32 de primeira.",
      foto: "sim"
    },
    {
      id: 4,
      titulo: "Levantamento de requisitos",
      humor: "normal",
      hora: "14:20",
      data: "2026-11-17",
      conteudo: "Organizamos o backlog e as histórias de usuário do projeto."
    }
  ],
  2: [
    {
      id: 10,
      titulo: "Técnicas de Programação",
      humor: "bem",
      hora: "11:40",
      data: "2026-11-19",
      conteudo: "Exercícios de recursividade fluíram bem melhor hoje.",
      foto: "sim"
    },
    {
      id: 11,
      titulo: "Design Digital",
      humor: "muitoBem",
      hora: "09:50",
      data: "2026-11-18",
      conteudo: "Montamos o protótipo da tela inicial no Figma em grupo.",
      audio: "sim"
    },
    {
      id: 12,
      titulo: "Sistemas Embarcados",
      humor: "sobrecarregado",
      hora: "10:15",
      data: "2026-11-16",
      conteudo: "Muita matéria acumulada para a entrega da semana."
    }
  ]
};

let REDES_APOIO_MOCK = {
  1: [
    {
      id: 1,
      nome: "Clínica BEM-ESTAR",
      especialidade: "Psicologia e psicoterapia",
      verificada: true,
      nota: 4.7,
      avaliacoes: 200,
      endereco: "Av. Carolina de Abreu Paulino, 138 - Vila São Francisco, Itapevi - SP, 06654-140",
      telefone: "(11) 4002-8922",
      email: "bem@estar.com",
      whatsapp: "11999999999",
      latitude: -23.5489,
      longitude: -46.9327,
      imagem: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: 2,
      nome: "CAPS II Jandira",
      especialidade: "Atenção psicossocial",
      verificada: true,
      nota: 4.5,
      avaliacoes: 142,
      endereco: "Rua Elton Silva, 1000 - Centro, Jandira - SP, 06600-025",
      telefone: "(11) 4707-3310",
      email: "caps@jandira.sp.gov.br",
      whatsapp: "11988887777",
      latitude: -23.5284,
      longitude: -46.9022,
      imagem: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: 3,
      nome: "Instituto Mente Viva",
      especialidade: "Psiquiatria e acompanhamento",
      verificada: true,
      nota: 4.3,
      avaliacoes: 98,
      endereco: "Av. Henriqueta Mendes Guerra, 550 - Centro, Barueri - SP, 06401-160",
      telefone: "(11) 4198-5520",
      email: "contato@menteviva.org.br",
      whatsapp: "11977776666",
      latitude: -23.5112,
      longitude: -46.8765,
      imagem: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: 4,
      nome: "Associação Amigos da Escuta",
      especialidade: "Grupo de apoio e acolhimento",
      verificada: false,
      nota: 4.8,
      avaliacoes: 76,
      endereco: "Rua Antonio Agú, 300 - Centro, Osasco - SP, 06093-000",
      telefone: "(11) 3681-4400",
      email: "escuta@amigosdaescuta.org",
      whatsapp: "11966665555",
      latitude: -23.5325,
      longitude: -46.7794,
      imagem: "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=1000&q=80"
    }
  ],
  2: [
    {
      id: 5,
      nome: "Centro de Apoio Acolher",
      especialidade: "Assistência social e psicologia",
      verificada: true,
      nota: 4.6,
      avaliacoes: 115,
      endereco: "Rua José Manoel Nicoli, 180 - Centro, Jandira - SP, 06600-040",
      telefone: "(11) 4789-2211",
      email: "acolher@redeapoio.org.br",
      whatsapp: "11955554444",
      latitude: -23.5276,
      longitude: -46.9018,
      imagem: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80"
    },
    {
      id: 6,
      nome: "Núcleo Equilíbrio Jovem",
      especialidade: "Psicoterapia estudantil",
      verificada: true,
      nota: 4.9,
      avaliacoes: 64,
      endereco: "Av. Rubens Caramez, 400 - Centro, Itapevi - SP, 06653-005",
      telefone: "(11) 4141-8890",
      email: "contato@equilibriojovem.com.br",
      whatsapp: "11944443333",
      latitude: -23.5498,
      longitude: -46.9345,
      imagem: "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=1000&q=80"
    }
  ]
};

let LOCAIS_DENUNCIA_MOCK = {
  1: [
    { id: "sala_aula", nome: "Sala de aula" },
    { id: "patio", nome: "Pátio / Área de convivência" },
    { id: "corredores", nome: "Corredores" },
    { id: "refeitorio", nome: "Refeitório / Cantina" },
    { id: "biblioteca", nome: "Biblioteca" },
    { id: "laboratorio", nome: "Laboratório de informática" },
    { id: "oficina", nome: "Oficina prática" },
    { id: "quadra", nome: "Quadra esportiva" },
    { id: "banheiro", nome: "Banheiro" },
    { id: "portaria", nome: "Entrada / Portaria" },
    { id: "online", nome: "Ambiente online" },
    { id: "outro", nome: "Outro local" }
  ],
  2: [
    { id: "sala_aula", nome: "Sala de aula" },
    { id: "patio", nome: "Pátio Central" },
    { id: "corredores", nome: "Corredores" },
    { id: "cantina", nome: "Cantina" },
    { id: "biblioteca", nome: "Biblioteca" },
    { id: "laboratorio", nome: "Laboratório de informática" },
    { id: "quadra", nome: "Quadra poliesportiva" },
    { id: "banheiro", nome: "Banheiro" },
    { id: "portaria", nome: "Entrada / Portaria" },
    { id: "online", nome: "Ambiente online" },
    { id: "outro", nome: "Outro local" }
  ]
};

let DENUNCIAS_INSTITUICAO_MOCK = {
  1: [
    {
      id: 1,
      instituicaoId: 1,
      status: "em_andamento",
      statusTexto: "Em andamento",
      titulo: "Bullying/Ameaça",
      dataHora: "01 Jul • 14:30",
      novasMensagens: 67,
      descricaoStatus: "Acompanhamento ativo com a equipe"
    },
    {
      id: 2,
      instituicaoId: 1,
      status: "concluida",
      statusTexto: "Concluída",
      titulo: "Discriminação",
      dataHora: "08 Jul • 14:30",
      novasMensagens: 0,
      descricaoStatus: "Atendimento encerrado"
    }
  ],
  2: [
    {
      id: 3,
      instituicaoId: 2,
      status: "em_andamento",
      statusTexto: "Em andamento",
      titulo: "Cyberbullying",
      dataHora: "12 Jul • 10:15",
      novasMensagens: 3,
      descricaoStatus: "Acompanhamento ativo com a equipe"
    }
  ]
};

let DETALHES_DENUNCIAS_MOCK = {
  1: {
    id: 1,
    codigo: "#02481",
    instituicaoId: 1,
    status: "em_andamento",
    statusTexto: "Em andamento",
    titulo: "Bullying/Ameaça",
    tipoTexto: "Bullying",
    quandoTexto: "Hoje • 14:30",
    ondeTexto: "Sala B04",
    envolvidosTexto: "Aluno(s) - Professor(es)",
    relato:
      "Durante a aula ontem alguns alunos fizeram comentários sobre mim, me deixando muito desconfortável. Tentei conversar depois da aula, mas a situação continuou acontecendo nos corredores e também no grupo da turma.",
    anonimo: true,
    ultimaAtualizacao: "hoje, 14:32",
    timeline: [
      { id: "enviada", titulo: "Enviada", subtitulo: "01 Jul • 14:30", estado: "concluida" },
      { id: "lida", titulo: "Lida pela equipe", subtitulo: "02 Jul • 15:30", estado: "concluida" },
      { id: "andamento", titulo: "Em andamento", subtitulo: "Etapa atual", estado: "atual" },
      { id: "encerrada", titulo: "Encerrada", subtitulo: "", estado: "pendente" }
    ],
    mensagens: [
      {
        id: 101,
        autor: "equipe",
        nomeAutor: "Equipe de apoio",
        texto:
          "Olá! Recebemos sua denúncia e estamos analisando o que aconteceu. Se precisar nos informar algo, pode nos contar aqui",
        hora: "14:32",
        lida: false
      },
      {
        id: 102,
        autor: "usuario",
        nomeAutor: "Você",
        texto:
          "Certo, obrigado pela consideração queria que essa situação fosse resolvida rápido.",
        hora: "15:00",
        lida: true
      }
    ]
  },
  2: {
    id: 2,
    codigo: "#02475",
    instituicaoId: 1,
    status: "concluida",
    statusTexto: "Encerrada",
    titulo: "Discriminação",
    tipoTexto: "Discriminação",
    quandoTexto: "08 Jul • 14:30",
    ondeTexto: "Pátio / Área de convivência",
    envolvidosTexto: "Aluno(s)",
    relato:
      "Ocorreu uma situação de discriminação durante o intervalo no pátio principal.",
    anonimo: true,
    ultimaAtualizacao: "09 Jul, 16:10",
    timeline: [
      { id: "enviada", titulo: "Enviada", subtitulo: "08 Jul • 14:30", estado: "concluida" },
      { id: "lida", titulo: "Lida pela equipe", subtitulo: "08 Jul • 15:10", estado: "concluida" },
      { id: "andamento", titulo: "Em andamento", subtitulo: "09 Jul • 09:00", estado: "concluida" },
      { id: "encerrada", titulo: "Encerrada", subtitulo: "09 Jul • 16:10", estado: "concluida" }
    ],
    mensagens: [
      {
        id: 201,
        autor: "equipe",
        nomeAutor: "Equipe de apoio",
        texto:
          "Recebemos seu relato e já tomamos as medidas junto à coordenação. Caso precise novamente, estamos à disposição.",
        hora: "16:10",
        lida: true
      }
    ]
  }
};

const MAPA_ROTULOS_TIPO_DENUNCIA = {
  bullying: "Bullying",
  assedio: "Assédio",
  discriminacao: "Discriminação",
  violencia: "Violência",
  ameaca: "Ameaça",
  cyberbullying: "Cyberbullying",
  outro: "Outro"
};

let noticias = [
  {
    id: 1,
    instituicaoId: 1,
    titulo: "Inscrições abertas para a Feira Tecnológica 2026",
    resumo:
      "Participe da maior feira de inovação e apresentação de projetos técnicos da nossa unidade.",
    conteudoCompleto:
      "A Feira Tecnológica de 2026 reunirá os melhores projetos desenvolvidos pelos estudantes ao longo do ano. Teremos exposições de automação, robótica, sistemas web e aplicativos móveis abertos para visitação da comunidade e avaliação de convidados da indústria.",
    dataPublicacao: "2026-07-06",
    dataPublicacaoTexto: "06 de Julho de 2026",
    data: "2026-07-12",
    dataEventoTexto: "12 de Julho de 2026",
    dataTexto: "06 de Julho de 2026",
    horarioInicio: "08:00",
    horarioFim: "17:00",
    local: "Ginásio Principal",
    custo: "Gratuito",
    observacoes:
      "Entrada aberta para alunos e visitantes. Recomendamos chegar com 15 minutos de antecedência para credenciamento.",
    tipo: "Tecnologia",
    categoria: "Evento",
    tags: ["Conscientizar", "Cuidar", "Palestra", "Senai", "Ajuda"],
    imagem:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    nova: true,
    curtidas: 24,
    curtidaPeloUsuario: false
  },
  {
    id: 2,
    instituicaoId: 1,
    titulo: "Palestra Magna sobre o Futuro da Indústria 4.0",
    resumo:
      "Profissionais convidados trarão tendências de automação e inteligência artificial no mercado.",
    conteudoCompleto:
      "Um encontro imperdível para entender como a inteligência artificial, o Big Data e a robótica avançada estão transformando o chão de fábrica e exigindo novas competências dos profissionais técnicos.",
    dataPublicacao: "2026-07-08",
    dataPublicacaoTexto: "08 de Julho de 2026",
    data: "2026-07-15",
    dataEventoTexto: "15 de Julho de 2026",
    dataTexto: "15 de Julho de 2026",
    horarioInicio: "14:00",
    horarioFim: "16:30",
    local: "Auditório Central",
    custo: "Gratuito",
    observacoes:
      "Vagas limitadas à capacidade do auditório. Haverá emissão de certificado de participação para os inscritos.",
    tipo: "Palestra",
    categoria: "Evento",
    tags: ["Indústria", "Inovação", "Carreira", "Tecnologia"],
    imagem:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80",
    nova: true,
    curtidas: 41,
    curtidaPeloUsuario: true
  },
  {
    id: 3,
    instituicaoId: 1,
    titulo: "Semana de Orientação para Estágios",
    resumo:
      "Dicas de elaboração de currículo e simulações de entrevistas com parceiros da indústria.",
    conteudoCompleto:
      "Venha preparar seu perfil profissional para o mercado de trabalho. Contaremos com oficinas práticas de currículo no LinkedIn e dicas valiosas de recrutadores parceiros.",
    dataPublicacao: "2026-07-14",
    dataPublicacaoTexto: "14 de Julho de 2026",
    data: "2026-07-22",
    dataEventoTexto: "22 de Julho de 2026",
    dataTexto: "22 de Julho de 2026",
    horarioInicio: "10:00",
    horarioFim: "12:00",
    local: "Sala de Reuniões B",
    custo: "Gratuito",
    observacoes:
      "Traga seu currículo atualizado em PDF ou impresso para receber feedback individual durante a oficina.",
    tipo: "Workshop",
    categoria: "Evento",
    tags: ["Estágio", "Empregabilidade", "Carreira"],
    imagem:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    nova: true,
    curtidas: 18,
    curtidaPeloUsuario: false
  },
  {
    id: 4,
    instituicaoId: 1,
    titulo: "Torneio Interclasse de Robótica e E-Sports",
    resumo:
      "Venha torcer ou competir nas modalidades de programação de robôs e games.",
    conteudoCompleto:
      "A edição deste ano do torneio interclasse traz disputas emocionantes de robótica autônoma e torneios de jogos eletrônicos estratégicos.",
    dataPublicacao: "2026-07-19",
    dataPublicacaoTexto: "19 de Julho de 2026",
    data: "2026-07-28",
    dataEventoTexto: "28 de Julho de 2026",
    dataTexto: "28 de Julho de 2026",
    horarioInicio: "13:00",
    horarioFim: "18:00",
    local: "Laboratório 03",
    custo: "Gratuito",
    observacoes:
      "Equipes devem confirmar presença com a coordenação até 1 dia antes da competição.",
    tipo: "Competição",
    categoria: "Evento",
    tags: ["Robótica", "Games", "Competição", "Esporte"],
    imagem:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    nova: false,
    curtidas: 56,
    curtidaPeloUsuario: false
  },
  {
    id: 5,
    instituicaoId: 2,
    titulo: "Semana Acadêmica e Cultural Etec",
    resumo:
      "Confira a programação completa de oficinas criativas, exibições de arte e debates.",
    conteudoCompleto:
      "A Semana Acadêmica da Etec abre espaço para a cultura, ciências e expressão artística com apresentações de teatro, música e mostras científicas.",
    dataPublicacao: "2026-07-10",
    dataPublicacaoTexto: "10 de Julho de 2026",
    data: "2026-07-18",
    dataEventoTexto: "18 de Julho de 2026",
    dataTexto: "18 de Julho de 2026",
    horarioInicio: "09:00",
    horarioFim: "16:00",
    local: "Pátio Central",
    custo: "Gratuito",
    observacoes:
      "Evento aberto para familiares e comunidade escolar. Algumas oficinas exigem inscrição prévia na secretaria.",
    tipo: "Cultural",
    categoria: "Evento",
    tags: ["Cultura", "Arte", "Educação", "Etec"],
    imagem:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
    nova: false,
    curtidas: 32,
    curtidaPeloUsuario: false
  }
];

let comentariosNoticiasMock = {
  1: [
    {
      id: 101,
      autor: {
        nome: "Steven",
        titulo: "Banqueiro de tel aviv",
        foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSABFeukxxe5q__1qC1UCZ_yU_eVeGMiuGm2-yLVOXkRg&s=10",
        registro: "06/07/2007",
        mensagens: 67
      },
      dataISO: "2026-07-06T22:14:00",
      dataTexto: "06 de Julho de 2026, 22:14",
      texto:
        "Fico feliz em ver que estão dando atenção a um tema tão importante.",
      curtidas: 67,
      curtidoPeloUsuario: false,
      emRespostaA: null
    },
    {
      id: 102,
      autor: {
        nome: "Shadow",
        titulo: "Ouriço escuro",
        foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9p90VMnJin8_EhsEZJLH5G4IsSeD60Ubfa-JYSc0ztgDs2B7uf6mfkCA&s=10",
        registro: "14/02/2024",
        mensagens: 19
      },
      dataISO: "2026-07-06T22:40:00",
      dataTexto: "06 de Julho de 2026, 22:40",
      texto: "@Steven Sim! é essencial ter esse tipo de conversa na comunidade.",
      curtidas: 14,
      curtidoPeloUsuario: false,
      emRespostaA: {
        id: 101,
        autorNome: "Steven",
        autorFoto:
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSABFeukxxe5q__1qC1UCZ_yU_eVeGMiuGm2-yLVOXkRg&s=10",
        texto:
          "Fico feliz em ver que estão dando atenção a um tema tão importante."
      }
    },
    {
      id: 103,
      autor: {
        nome: "Lucas",
        titulo: "Cara tranquilo",
        foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIn3eAEiH29gxUQAAM-nDqCZViwx0jSlx98TKc-sfLYXsrNERGm8bfyRM&s=10",
        registro: "10/03/2023",
        mensagens: 42
      },
      dataISO: "2026-07-07T09:15:00",
      dataTexto: "07 de Julho de 2026, 09:15",
      texto:
        "Participei da edição do ano passado e foi uma das melhores experiências do curso.\n\nAlém de ver de perto os projetos de automação e robótica das outras turmas, conseguimos trocar muita ideia com profissionais convidados da indústria sobre mercado de trabalho, portfólio e oportunidades de estágio.\n\nRecomendo muito que todo mundo passe pelo ginásio logo cedo para conseguir conversar com calma em cada estande.",
      curtidas: 23,
      curtidoPeloUsuario: false,
      emRespostaA: null
    },
    {
      id: 104,
      autor: {
        nome: "Fluttershy",
        titulo: "Mestre da floresta",
        foto: "https://i.pinimg.com/736x/57/9a/61/579a6130dfe27fc77a0e1e63dc16d5d8.jpg",
        registro: "10/03/2023",
        mensagens: 42
      },
      dataISO: "2026-07-07T09:15:00",
      dataTexto: "07 de Julho de 2026, 09:15",
      texto:
        "Participei da edição do ano passado e foi uma das melhores experiências do curso.\n\nAlém de ver de perto os projetos de automação e robótica das outras turmas, conseguimos trocar muita ideia com profissionais convidados da indústria sobre mercado de trabalho, portfólio e oportunidades de estágio.\n\nRecomendo muito que todo mundo passe pelo ginásio logo cedo para conseguir conversar com calma em cada estande.",
      curtidas: 23,
      curtidoPeloUsuario: false,
      emRespostaA: null
    }
  ],
  2: [
    {
      id: 201,
      autor: {
        nome: "Beatriz",
        titulo: "Visionária Tech",
        foto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80",
        registro: "22/08/2023",
        mensagens: 31
      },
      dataISO: "2026-07-08T15:20:00",
      dataTexto: "08 de Julho de 2026, 15:20",
      texto:
        "Já garanti meu lugar no auditório! Quero muito ver como estão aplicando IA na manutenção preditiva das fábricas.",
      curtidas: 19,
      curtidoPeloUsuario: false,
      emRespostaA: null
    },
    {
      id: 202,
      autor: {
        nome: "Rafael",
        titulo: "Mestre da Automação",
        foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
        registro: "03/04/2022",
        mensagens: 54
      },
      dataISO: "2026-07-08T16:05:00",
      dataTexto: "08 de Julho de 2026, 16:05",
      texto:
        "@Beatriz Também estou animado para essa parte, principalmente pela emissão do certificado no final.",
      curtidas: 8,
      curtidoPeloUsuario: true,
      emRespostaA: {
        id: 201,
        autorNome: "Beatriz",
        autorFoto:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80",
        texto:
          "Já garanti meu lugar no auditório! Quero muito ver como estão aplicando IA na manutenção preditiva das fábricas."
      }
    }
  ],
  3: [
    {
      id: 301,
      autor: {
        nome: "Camila",
        titulo: "Foco na Carreira",
        foto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80",
        registro: "11/01/2025",
        mensagens: 12
      },
      dataISO: "2026-07-14T11:45:00",
      dataTexto: "14 de Julho de 2026, 11:45",
      texto:
        "Essa oficina de currículo e LinkedIn chegou na hora certa, estou começando a me candidatar para o primeiro estágio agora.",
      curtidas: 15,
      curtidoPeloUsuario: false,
      emRespostaA: null
    }
  ],
  4: [
    {
      id: 401,
      autor: {
        nome: "Gabriel",
        titulo: "Capitão de Equipe",
        foto: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80",
        registro: "18/05/2023",
        mensagens: 48
      },
      dataISO: "2026-07-19T18:30:00",
      dataTexto: "19 de Julho de 2026, 18:30",
      texto:
        "Nossa equipe de robótica autônoma já está ajustando os sensores no laboratório. Esse ano o troféu vem!",
      curtidas: 29,
      curtidoPeloUsuario: false,
      emRespostaA: null
    },
    {
      id: 402,
      autor: {
        nome: "Ana Paula",
        titulo: "Estrategista",
        foto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80",
        registro: "09/09/2023",
        mensagens: 27
      },
      dataISO: "2026-07-19T19:10:00",
      dataTexto: "19 de Julho de 2026, 19:10",
      texto:
        "@Gabriel Quero só ver na final do E-Sports também, nossa turma treinou pesado!",
      curtidas: 11,
      curtidoPeloUsuario: false,
      emRespostaA: {
        id: 401,
        autorNome: "Gabriel",
        autorFoto:
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80",
        texto:
          "Nossa equipe de robótica autônoma já está ajustando os sensores no laboratório. Esse ano o troféu vem!"
      }
    }
  ],
  5: [
    {
      id: 501,
      autor: {
        nome: "João Pedro",
        titulo: "Alma Artística",
        foto: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=240&q=80",
        registro: "25/02/2024",
        mensagens: 36
      },
      dataISO: "2026-07-10T14:05:00",
      dataTexto: "10 de Julho de 2026, 14:05",
      texto:
        "A apresentação de música e teatro no pátio central sempre lota! Vou chamar minha família para assistir à mostra científica também.",
      curtidas: 21,
      curtidoPeloUsuario: false,
      emRespostaA: null
    }
  ]
};

let perguntasNoticiasMock = {
  1: [
    {
      id: 901,
      dataISO: "2026-07-06T22:14:00",
      dataTexto: "06 de Julho de 2026, 22:14",
      texto:
        "Como posso ajudar um amigo que está passando por um momento difícil?",
      anonima: true
    }
  ],
  2: [
    {
      id: 902,
      dataISO: "2026-07-09T11:30:00",
      dataTexto: "09 de Julho de 2026, 11:30",
      texto:
        "A palestra sobre Indústria 4.0 terá transmissão gravada para quem não conseguir comparecer?",
      anonima: false
    }
  ],
  3: [],
  4: [],
  5: []
};

// Estado inicial imutável: usado apenas na primeira visita a cada recurso.
const BASE_INSTITUICOES_OFFLINE = {
  MINHAS_INSTITUICOES_MOCK: JSON.parse(JSON.stringify(MINHAS_INSTITUICOES_MOCK)),
  PARTICIPACAO_MOCK: JSON.parse(JSON.stringify(PARTICIPACAO_MOCK)),
  AULAS_MOCK: JSON.parse(JSON.stringify(AULAS_MOCK)),
  GRADE_AULAS_SEMANA_MOCK: JSON.parse(JSON.stringify(GRADE_AULAS_SEMANA_MOCK)),
  AVALIACOES_AULAS_MOCK: JSON.parse(JSON.stringify(AVALIACOES_AULAS_MOCK)),
  REDES_APOIO_MOCK: JSON.parse(JSON.stringify(REDES_APOIO_MOCK)),
  LOCAIS_DENUNCIA_MOCK: JSON.parse(JSON.stringify(LOCAIS_DENUNCIA_MOCK)),
  DENUNCIAS_INSTITUICAO_MOCK: JSON.parse(JSON.stringify(DENUNCIAS_INSTITUICAO_MOCK)),
  DETALHES_DENUNCIAS_MOCK: JSON.parse(JSON.stringify(DETALHES_DENUNCIAS_MOCK)),
  noticias: JSON.parse(JSON.stringify(noticias)),
  comentariosNoticiasMock: JSON.parse(JSON.stringify(comentariosNoticiasMock)),
  perguntasNoticiasMock: JSON.parse(JSON.stringify(perguntasNoticiasMock)),
};

function normalizarCodigoConvite(codigo = "") {
  return String(codigo)
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s\-_]/g, "");
}

function enriquecerInstituicaoComCodigo(inst) {
  if (!inst) return inst;
  const padrao = CODIGOS_PADRAO_INSTITUICOES[Number(inst.id)];
  if (!padrao) return { ...inst, turmaId: inst.turmaId ?? `padrao-${inst.id}` };
  return {
    ...inst,
    turmaId: inst.turmaId ?? `padrao-${inst.id}`,
    codigo: inst.codigo || padrao.principal,
    codigosAceitos: Array.isArray(inst.codigosAceitos) && inst.codigosAceitos.length > 0
      ? inst.codigosAceitos
      : padrao.aceitos
  };
}

// Simula os convites que futuramente serão emitidos pela API da instituição.
// Não é uma tela de administração e não gera códigos seguros para produção.
export function cadastrarConviteTurmaLocal(instituicaoId, turmaId, codigo) {
  const inst = CATALOGO_INSTITUICOES_MOCK.find(i => String(i.id) === String(instituicaoId));
  const normalizado = normalizarCodigoConvite(codigo);
  if (!inst || !turmaId || !normalizado) throw new Error('Instituição, turma e código válidos são obrigatórios.');
  const convites = ler('convites', [], 'turma');
  const ocupado = [...CATALOGO_INSTITUICOES_MOCK, ...convites].some(i =>
    [i.codigo, ...(i.codigosAceitos || [])].some(c => normalizarCodigoConvite(c) === normalizado));
  if (ocupado) throw new Error('Código já cadastrado.');
  const convite = { ...inst, turmaId: String(turmaId), codigo: String(codigo).trim(), codigosAceitos: [String(codigo).trim()] };
  gravarSeMudou('convites', [...convites, convite], 'turma');
  return convite;
}

function encontrarNoCatalogoPorCodigo(codigo) {
  const codigoNormalizado = normalizarCodigoConvite(codigo);
  if (!codigoNormalizado) return null;

  const baseBusca = [
    ...CATALOGO_INSTITUICOES_MOCK,
    ...ler('convites', [], 'turma'),
    ...MINHAS_INSTITUICOES_MOCK.filter(
      (item) => !CATALOGO_INSTITUICOES_MOCK.some((cat) => Number(cat.id) === Number(item.id))
    )
  ];

  const encontrada = baseBusca.find((inst) => {
    const listaCodigos = [
      inst.codigo,
      ...(Array.isArray(inst.codigosAceitos) ? inst.codigosAceitos : [])
    ].filter(Boolean);

    return listaCodigos.some(
      (cod) => normalizarCodigoConvite(cod) === codigoNormalizado
    );
  });

  return encontrada ? JSON.parse(JSON.stringify(enriquecerInstituicaoComCodigo(encontrada))) : null;
}

function notificarAtualizacaoInstituicoes() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("instituicoesAtualizadas", {
        detail: [...MINHAS_INSTITUICOES_MOCK]
      })
    );
  }
}

// Cada código aponta para uma turma estável; aliases do código não criam turmas.
// A interface atual permite um vínculo de turma por instituição em cada conta.
function vinculoAtual(instituicaoId) {
  if (!idContaAtual()) return null;
  return MINHAS_INSTITUICOES_MOCK.find(inst => String(inst.id) === String(instituicaoId)) || null;
}

const gradeVazia = () => ({ segunda: [], terca: [], quarta: [], quinta: [], sexta: [] });

function chaveTurma(inst) {
  // Codificação sem colisões, inclusive para identificadores vindos da API futura.
  return Array.from(JSON.stringify([String(inst.id), String(inst.turmaId)]),
    c => c.codePointAt(0).toString(16)).join('-');
}

function conteudoInicialTurma(inst) {
  const id = Number(inst.id);
  const padrao = inst.turmaId === `padrao-${inst.id}`;
  const grade = padrao ? BASE_INSTITUICOES_OFFLINE.GRADE_AULAS_SEMANA_MOCK[id] : null;
  return {
    aulas: (padrao && BASE_INSTITUICOES_OFFLINE.AULAS_MOCK[id]) || [],
    grade: Object.fromEntries(Object.entries(grade || gradeVazia()).map(([dia, aulas]) => [dia,
      aulas.map(aula => ({ ...aula, status: aula.status === 'avaliada' ? 'pendente' : aula.status }))])),
    redesApoio: (padrao && BASE_INSTITUICOES_OFFLINE.REDES_APOIO_MOCK[id]) || [],
    noticias: padrao ? BASE_INSTITUICOES_OFFLINE.noticias.filter(n => Number(n.instituicaoId) === id)
      .map(({ curtidaPeloUsuario, ...n }) => n) : []
  };
}

function lerConteudoTurma(inst) {
  if(inst.integrado) {const v=cacheSnapshot(inst.id);return v ? {aulas:v.aulas,grade:v.grade,redesApoio:v.redesApoio,noticias:v.noticias} : {aulas:[],grade:gradeVazia(),redesApoio:[],noticias:[]};}
  return ler(chaveTurma(inst), conteudoInicialTurma(inst), 'turma');
}

// Ponto de integração para o futuro painel institucional/API. Não é autorização
// de administrador: no protótipo offline, qualquer script da origem tem acesso.
export function salvarConteudoTurmaLocal(instituicaoId, turmaId, alteracoes) {
  if (instituicaoId == null || !turmaId) throw new Error('Instituição e turma são obrigatórias.');
  const inst = { id: instituicaoId, turmaId };
  const anterior = lerConteudoTurma(inst);
  const novo = { ...anterior };
  for (const campo of ['aulas', 'grade', 'redesApoio', 'noticias']) {
    if (!(campo in alteracoes)) continue;
    if (campo === 'grade') {
      if (!alteracoes.grade || typeof alteracoes.grade !== 'object' || Array.isArray(alteracoes.grade)) throw new Error('Grade inválida.');
      novo.grade = Object.fromEntries(Object.entries(alteracoes.grade).map(([dia, aulas]) => [dia,
        aulas.map(aula => ({ ...aula, status: aula.status === 'avaliada' ? 'pendente' : aula.status }))]));
    } else {
      if (!Array.isArray(alteracoes[campo])) throw new Error(`Lista inválida: ${campo}`);
      novo[campo] = alteracoes[campo];
    }
  }
  novo.noticias = novo.noticias.map(({ curtidaPeloUsuario, ...n }) => ({ ...n, instituicaoId, turmaId }));
  gravarSeMudou(chaveTurma(inst), novo, 'turma');
  return novo;
}

function chaveInteracao(inst, noticiaId) {
  return `${chaveTurma(inst)}:${noticiaId}`;
}

function noticiasDaConta() {
  const estados = ler('interacoesNoticiasTurma', {}, true);
  const legadas = ler('noticiasInstituicoes', BASE_INSTITUICOES_OFFLINE.noticias, true);
  return MINHAS_INSTITUICOES_MOCK.filter(inst => vinculoAtual(inst.id)).flatMap(inst => {
    const oficiais = lerConteudoTurma(inst).noticias;
    // Preserva publicações locais anteriores apenas na conta que as criou.
    // Não promove automaticamente conteúdo particular ao catálogo compartilhado.
    const antigas = (Array.isArray(legadas) ? legadas : []).filter(n =>
      String(n.instituicaoId) === String(inst.id) && !BASE_INSTITUICOES_OFFLINE.noticias.some(b => String(b.id) === String(n.id)) &&
      !oficiais.some(b => String(b.id) === String(n.id)) && inst.turmaId === `padrao-${inst.id}`);
    return [...oficiais, ...antigas].map(n => {
      const legado = inst.turmaId === `padrao-${inst.id}` && Array.isArray(legadas) ? legadas.find(l => String(l.id) === String(n.id) && String(l.instituicaoId) === String(inst.id)) : null;
      const estado = estados[chaveInteracao(inst, n.id)] || {};
      const curtida = inst.integrado ? !!n.curtidaPeloUsuario : estado.curtidaPeloUsuario ?? legado?.curtidaPeloUsuario ?? false;
      return {
        ...n, turmaId: inst.turmaId, nova: estado.nova ?? legado?.nova ?? n.nova ?? true,
        curtidaPeloUsuario: curtida, curtidas: inst.integrado ? Number(n.curtidas)||0 : Math.max(0, (Number(n.curtidas) || 0) + Number(curtida) - Number(antigas.includes(n) && !!n.curtidaPeloUsuario))
      };
    });
  });
}

function salvarInteracaoNoticia(noticia) {
  const inst = vinculoAtual(noticia.instituicaoId);
  if (!inst) return;
  const estados = ler('interacoesNoticiasTurma', {}, true);
  estados[chaveInteracao(inst, noticia.id)] = { nova: noticia.nova, curtidaPeloUsuario: noticia.curtidaPeloUsuario };
  gravarSeMudou('interacoesNoticiasTurma', estados, true);
}

async function atualizarVinculosRemotos(){
  await sincronizar(); carregarEstadoInstituicoes();
}
function rotaPublicacao(id){const n=noticias.find(n=>String(n.id)===String(id));return n&&integrado(n.instituicaoId)?n.instituicaoId:null;}
function carregarEstadoInstituicoes() {
  const listaSalva = ler('instituicoes', BASE_INSTITUICOES_OFFLINE.MINHAS_INSTITUICOES_MOCK, true);
  MINHAS_INSTITUICOES_MOCK = Array.isArray(listaSalva)
    ? listaSalva.map(i=>({...enriquecerInstituicaoComCodigo(i),...(cacheSnapshot(i.id)?.instituicao||{})}))
    : [];
  PARTICIPACAO_MOCK = ler('participacaoInstituicoes', BASE_INSTITUICOES_OFFLINE.PARTICIPACAO_MOCK, true);
  AVALIACOES_AULAS_MOCK = ler('avaliacoesInstituicoes', BASE_INSTITUICOES_OFFLINE.AVALIACOES_AULAS_MOCK, true);
  LOCAIS_DENUNCIA_MOCK = ler('locaisDenunciaInstituicoes', BASE_INSTITUICOES_OFFLINE.LOCAIS_DENUNCIA_MOCK, true);
  DENUNCIAS_INSTITUICAO_MOCK = ler('denunciasInstituicoes', BASE_INSTITUICOES_OFFLINE.DENUNCIAS_INSTITUICAO_MOCK, true);
  DETALHES_DENUNCIAS_MOCK = ler('detalhesDenunciasInstituicoes', BASE_INSTITUICOES_OFFLINE.DETALHES_DENUNCIAS_MOCK, true);
  noticias = noticiasDaConta();
  comentariosNoticiasMock = ler('comentariosNoticias', BASE_INSTITUICOES_OFFLINE.comentariosNoticiasMock, true);
  perguntasNoticiasMock = ler('perguntasNoticias', BASE_INSTITUICOES_OFFLINE.perguntasNoticiasMock, true);
}

function persistirEstadoInstituicoes() {
  gravarSeMudou('instituicoes', MINHAS_INSTITUICOES_MOCK, true);
  gravarSeMudou('participacaoInstituicoes', PARTICIPACAO_MOCK, true);
  gravarSeMudou('avaliacoesInstituicoes', AVALIACOES_AULAS_MOCK, true);
  gravarSeMudou('locaisDenunciaInstituicoes', LOCAIS_DENUNCIA_MOCK, true);
  gravarSeMudou('denunciasInstituicoes', DENUNCIAS_INSTITUICAO_MOCK, true);
  gravarSeMudou('detalhesDenunciasInstituicoes', DETALHES_DENUNCIAS_MOCK, true);
  gravarSeMudou('comentariosNoticias', comentariosNoticiasMock, true);
  gravarSeMudou('perguntasNoticias', perguntasNoticiasMock, true);
}

/** Provas pequenas são serializadas; arquivos grandes mantêm somente metadados. */
async function provasParaCache(provas = []) {
  const saida = [];
  for (const arquivo of provas) {
    if (!arquivo || typeof arquivo.arrayBuffer !== 'function') {
      saida.push(arquivo); continue;
    }
    const nome = arquivo.name || 'arquivo';
    const tipo = arquivo.type || 'application/octet-stream';
    const tamanho = arquivo.size || 0;
    if (tamanho > 450000 || typeof btoa !== 'function') {
      saida.push({ nome, tipo, tamanho, conteudoOmitido: true });
      continue;
    }
    const bytes = new Uint8Array(await arquivo.arrayBuffer());
    let binario = '';
    for (let i = 0; i < bytes.length; i += 8192) {
      binario += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    saida.push({ nome, tipo, tamanho, dataUrl: 'data:' + tipo + ';base64,' + btoa(binario) });
  }
  return saida;
}

function obterHoraAtualFormatada() {
  const agora = new Date();
  return `${String(agora.getHours()).padStart(2, "0")}:${String(
    agora.getMinutes()
  ).padStart(2, "0")}`;
}

function formatarDataHoraCurta(dataIso, horario) {
  const mesesCurtos = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez"
  ];
  const dataObj = dataIso ? new Date(`${dataIso}T00:00:00`) : new Date();
  const dia = String(dataObj.getDate()).padStart(2, "0");
  const mes = mesesCurtos[dataObj.getMonth()] || "Jan";
  return `${dia} ${mes} • ${horario || "00:00"}`;
}

function formatarDataHoraComentario() {
  const agora = new Date();
  const dia = String(agora.getDate()).padStart(2, "0");
  const meses = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro"
  ];
  const mes = meses[agora.getMonth()];
  const ano = agora.getFullYear();
  const hora = String(agora.getHours()).padStart(2, "0");
  const min = String(agora.getMinutes()).padStart(2, "0");
  return `${dia} de ${mes} de ${ano}, ${hora}:${min}`;
}

function normalizarTextoBusca(texto = "") {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function enriquecerNoticia(noticia) {
  const instituicao =
    MINHAS_INSTITUICOES_MOCK.find((inst) => inst.id === Number(noticia.instituicaoId)) ||
    CATALOGO_INSTITUICOES_MOCK.find((inst) => inst.id === Number(noticia.instituicaoId));

  return {
    ...noticia,
    instituicaoNome: instituicao?.nome || "Instituição",
    instituicaoFoto: instituicao?.foto || "",
    verificada: true
  };
}

function atualizarItemListaDenuncia(instituicaoId, denunciaId, alteracoes) {
  const lista = DENUNCIAS_INSTITUICAO_MOCK[Number(instituicaoId)];
  if (!Array.isArray(lista)) return;
  const idx = lista.findIndex((item) => Number(item.id) === Number(denunciaId));
  if (idx !== -1) {
    lista[idx] = { ...lista[idx], ...alteracoes };
  }
}

function notificarAtualizacaoDenuncia(detalhe) {
  window.dispatchEvent(
    new CustomEvent("denunciaAtualizada", { detail: detalhe })
  );
}

export function escutarNovasMensagensDenuncia(
  instituicaoId,
  denunciaId,
  obterUltimoId,
  aoReceberMensagens,
  intervaloMs = 5000
) {
  let ativo = true;

  const verificar = async () => {
    if (!ativo) return;
    const ultimoId = typeof obterUltimoId === "function" ? obterUltimoId() : 0;
    const novas = await obterMensagensDenuncia(instituicaoId, denunciaId, ultimoId).catch(()=>[]);
    if (ativo && Array.isArray(novas) && novas.length > 0) {
      aoReceberMensagens(novas);
    }
  };

  const timer = setInterval(verificar, intervaloMs);
  return () => {
    ativo = false;
    clearInterval(timer);
  };
}

export async function obterMinhasInstituicoes() {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length) await atualizarVinculosRemotos();


  let url = "http://sua-api.com/api/instituicoes/minhas";
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    return [...MINHAS_INSTITUICOES_MOCK];
  }
}

export async function pesquisarMinhasInstituicoes(termoBusca = "") {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length) await atualizarVinculosRemotos();


  let url = `http://sua-api.com/api/instituicoes/minhas/pesquisar?q=${encodeURIComponent(termoBusca)}`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (!termoBusca) return [...MINHAS_INSTITUICOES_MOCK];
    const termo = termoBusca.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return MINHAS_INSTITUICOES_MOCK.filter(
      (inst) =>
        inst.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(termo) ||
        inst.tipo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(termo)
    );
  }
}


function obterDataHojeISO() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function usuarioParticipaDaInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  return MINHAS_INSTITUICOES_MOCK.some(
    (inst) => Number(inst.id) === Number(instituicaoId)
  );
}

/**
 * Busca instituição por código padrão (ex: "SENAI-2026", "123", "ETEC-2026", "456", "FATEC-2026", "789").
 * Funciona mesmo após o usuário desvincular a instituição, permitindo simular a entrada novamente.
 */
export async function buscarInstituicaoPorCodigo(codigo) {
  carregarEstadoInstituicoes();
  if(typeof document!=='undefined' && /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(String(codigo).trim())) {
    const inst=await rpc('buscar',{codigo}); if(!inst)return null;
    const jaVinculada=MINHAS_INSTITUICOES_MOCK.some(i=>i.id===inst.id);return {...inst,jaVinculada,jaParticipa:jaVinculada};
  }


  let url = `http://sua-api.com/api/instituicoes/codigo/${encodeURIComponent(codigo || "")}`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const encontrada = encontrarNoCatalogoPorCodigo(codigo);
    if (!encontrada) return null;

    const jaVinculada = MINHAS_INSTITUICOES_MOCK.some(
      (inst) => Number(inst.id) === Number(encontrada.id)
    );

    return {
      ...encontrada,
      jaVinculada,
      jaParticipa: jaVinculada
    };
  }
}

/**
 * Vincula o usuário a uma instituição pelo código de convite ou objeto retornado pela busca.
 * Bloqueia caso já faça parte (só permite entrar de novo se sair antes).
 * Na primeira entrada, grava a data de hoje e inicia o nível em 0.
 */
export async function entrarInstituicaoPorCodigo(codigoOuInstituicao) {
  carregarEstadoInstituicoes();
  const codigoReal=typeof codigoOuInstituicao==='object'?codigoOuInstituicao?.codigo:codigoOuInstituicao;
  if(typeof document!=='undefined' && /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(String(codigoReal).trim())) {
    try {const inst=await rpc('entrar',{codigo:codigoReal,alunoId:idContaAtual()});if(!inst)return {sucesso:false,mensagem:'Código inválido ou expirado.'};
      const {token,...publico}=inst;salvarToken(inst.id,token);MINHAS_INSTITUICOES_MOCK=[publico,...MINHAS_INSTITUICOES_MOCK.filter(i=>i.id!==inst.id)];PARTICIPACAO_MOCK[inst.id]={desde:obterDataHojeISO(),nivel:0,pontos:0,pontosProximoNivel:100};persistirEstadoInstituicoes();notificarAtualizacaoInstituicoes();return {sucesso:true,instituicao:publico,jaVinculada:false,jaParticipa:true};
    } catch(e){return {sucesso:false,mensagem:e.message,erro:e.message};}
  }

  if (!idContaAtual()) return { sucesso: false, mensagem: "Entre em uma conta para vincular a turma." };

  const codigo =
    typeof codigoOuInstituicao === "object" && codigoOuInstituicao !== null
      ? codigoOuInstituicao.codigo
      : String(codigoOuInstituicao || "");

  let url = "http://sua-api.com/api/instituicoes/entrar";
  try {
    const resposta = await axios.post(url, { codigo });
    return resposta.data;
  } catch (error) {
    if (error.response?.status === 409) {
      const msg =
        error.response.data?.mensagem ||
        error.response.data?.erro ||
        "Você já faz parte desta instituição.";
      return {
        sucesso: false,
        jaVinculada: true,
        jaParticipa: true,
        instituicao: null,
        mensagem: msg,
        erro: msg
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 0));

    const instituicaoEncontrada = encontrarNoCatalogoPorCodigo(codigo);

    if (!instituicaoEncontrada) {
      const msg = "Código inválido ou instituição não encontrada.";
      return {
        sucesso: false,
        jaVinculada: false,
        jaParticipa: false,
        instituicao: null,
        mensagem: msg,
        erro: msg
      };
    }

    const idInstituicao = Number(instituicaoEncontrada.id);
    const existente = MINHAS_INSTITUICOES_MOCK.find(
      (inst) => Number(inst.id) === idInstituicao
    );

    if (existente) {
      const msg = "Você já faz parte desta instituição. Saia dela para poder entrar novamente.";
      return {
        sucesso: false,
        jaVinculada: true,
        jaParticipa: true,
        instituicao: existente,
        mensagem: msg,
        erro: msg
      };
    }

    const primeiraEntrada = !PARTICIPACAO_MOCK[idInstituicao];

    if (primeiraEntrada) {
      PARTICIPACAO_MOCK[idInstituicao] = {
        desde: obterDataHojeISO(),
        nivel: 0,
        pontos: 0,
        pontosProximoNivel: 100
      };
    }

    const novaVinculada = {
      ...enriquecerInstituicaoComCodigo(instituicaoEncontrada),
      integrantes: Number(instituicaoEncontrada.integrantes || 0) + 1
    };

    MINHAS_INSTITUICOES_MOCK = [novaVinculada, ...MINHAS_INSTITUICOES_MOCK];
    persistirEstadoInstituicoes();
    notificarAtualizacaoInstituicoes();

    return {
      sucesso: true,
      jaVinculada: false,
      jaParticipa: false,
      primeiraEntrada,
      instituicao: novaVinculada,
      participacao: PARTICIPACAO_MOCK[idInstituicao]
    };
  }
}

export const entrarNaInstituicao = entrarInstituicaoPorCodigo;

/**
 * Remove/desvincula o usuário de uma instituição e persiste no cache local.
 * Por padrão preserva o histórico de participação caso o usuário volte depois.
 */
export async function sairDaInstituicao(id, resetarParticipacao = false) {
  carregarEstadoInstituicoes();
  if(integrado(id)){await remoto(id,'sair');salvarToken(id,null);}


  let url = `http://sua-api.com/api/instituicoes/${id}/sair`;
  try {
    const resposta = await axios.delete(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const idNum = Number(id);
    const antes = MINHAS_INSTITUICOES_MOCK.length;
    MINHAS_INSTITUICOES_MOCK = MINHAS_INSTITUICOES_MOCK.filter(
      (item) => Number(item.id) !== idNum
    );

    if (resetarParticipacao) {
      delete PARTICIPACAO_MOCK[idNum];
    }

    persistirEstadoInstituicoes();
    notificarAtualizacaoInstituicoes();
    return antes !== MINHAS_INSTITUICOES_MOCK.length;
  }
}

export async function obterInstituicaoId(id) {
  carregarEstadoInstituicoes();
  if(integrado(id))return {...(await snapshot(id)).instituicao,jaVinculada:true,jaParticipa:true};


  let url = `http://sua-api.com/api/instituicoes/${id}`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const idNum = Number(id);
    const vinculada = MINHAS_INSTITUICOES_MOCK.find((inst) => Number(inst.id) === idNum);
    const instituicao =
      vinculada || CATALOGO_INSTITUICOES_MOCK.find((inst) => Number(inst.id) === idNum);

    if (instituicao) {
      const jaVinculada = Boolean(vinculada);
      return {
        ...instituicao,
        jaVinculada,
        jaParticipa: jaVinculada,
        email: "contato@escola.sp.gov.br",
        telefone: "(11) 4789-0000",
        verificada: true
      };
    }
    return null;
  }
}

export async function obterParticipacaoInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();

  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/participacao`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const idNum = Number(instituicaoId);
    const estaVinculado = MINHAS_INSTITUICOES_MOCK.some(
      (inst) => Number(inst.id) === idNum
    );

    if (!estaVinculado) return null;

    if (!PARTICIPACAO_MOCK[idNum]) {
      PARTICIPACAO_MOCK[idNum] = {
        desde: obterDataHojeISO(),
        nivel: 0,
        pontos: 0,
        pontosProximoNivel: 100
      };
      persistirEstadoInstituicoes();
    }

    return PARTICIPACAO_MOCK[idNum];
  }
}

export async function obterAulasInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return (await snapshot(instituicaoId)).aulas;


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/aulas`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const inst = vinculoAtual(instituicaoId);
    if (!inst) return [];
    return (lerConteudoTurma(inst).aulas || []).map((aula) => ({
      ...aula,
      instituicaoId: Number(inst.id),
      proximaAula: aula.proximaAula
        ? { ...aula.proximaAula, instituicaoId: Number(inst.id) }
        : aula.proximaAula,
    }));
  }
}

function avaliacoesDoVinculo(inst) {
  const idNum = Number(inst.id);
  return (AVALIACOES_AULAS_MOCK[idNum] || []).filter((av) => {
    const mesmaTurma =
      String(av.turmaId ?? `padrao-${idNum}`) === String(inst.turmaId);
    const mesmaInstituicao =
      av.instituicaoId == null || Number(av.instituicaoId) === idNum;
    return mesmaTurma && mesmaInstituicao;
  });
}

export async function obterGradeAulasInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId)){const v=await snapshot(instituicaoId),inst=v.instituicao;const aval=avaliacoesDoVinculo(inst);return Object.fromEntries(Object.entries(v.grade).map(([dia,aulas])=>[dia,aulas.map(a=>({...a,instituicaoId:inst.id,instituicaoNome:inst.nome,instituicaoFoto:inst.foto,instituicaoFundo:inst.fundo,status:aval.some(av=>String(av.aulaId)===String(a.id)&&av.data===obterDataHojeISO())?'avaliada':a.status}))]));}


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/grade-aulas`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const inst = vinculoAtual(instituicaoId);
    if (!inst) return gradeVazia();
    const idNum = Number(inst.id);
    const grade = lerConteudoTurma(inst).grade;
    const avaliacoes = avaliacoesDoVinculo(inst);
    return Object.fromEntries(
      Object.entries(grade).map(([dia, aulas]) => [
        dia,
        aulas.map((aula) => ({
          ...aula,
          instituicaoId: idNum,
          instituicaoNome: inst.nome,
          instituicaoFoto: inst.foto,
          instituicaoFundo: inst.fundo,
          status: avaliacoes.some((av) =>
            av.aulaId != null
              ? String(av.aulaId) === String(aula.id)
              : av.titulo === aula.nome,
          )
            ? "avaliada"
            : aula.status,
        })),
      ]),
    );
  }
}

export async function obterAvaliacoesAulasInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();

  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/avaliacoes-aulas`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const inst = vinculoAtual(instituicaoId);
    return inst ? avaliacoesDoVinculo(inst) : [];
  }
}

export async function criarAvaliacaoAulaInstituicao(instituicaoId, dados) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId) && (AVALIACOES_AULAS_MOCK[Number(instituicaoId)]||[]).some(a=>String(a.aulaId)===String(dados.aulaId)&&a.data===(dados.data||obterDataHojeISO())))throw new Error('Esta aula já foi avaliada nesta data.');

  const idNum = Number(instituicaoId);
  const inst =
    vinculoAtual(idNum) ||
    MINHAS_INSTITUICOES_MOCK.find((i) => Number(i.id) === idNum) ||
    CATALOGO_INSTITUICOES_MOCK.find((i) => Number(i.id) === idNum);

  const dataHoje = dados.data || obterDataHojeISO();
  const horaAtual = dados.hora || obterHoraAtualFormatada();
  const conteudo = (dados.conteudo ?? dados.relato ?? "").trim();
  const foto = dados.foto && dados.foto !== "sim" ? dados.foto : null;
  const audio = dados.audio && dados.audio !== "sim" ? dados.audio : null;
  const instituicaoLogo =
    inst?.foto || inst?.imagem || dados.instituicaoLogo || "";
  const instituicaoNome = inst?.nome || dados.instituicaoNome || "";

  const registroDiario = await NovaentradaDiario({
    titulo: dados.titulo || "",
    humor: dados.humor || "normal",
    data: dataHoje,
    hora: horaAtual,
    conteudo,
    relato: conteudo,
    foto,
    audio,
    estresse: dados.estresse ?? null,
    influencias: Array.isArray(dados.influencias) ? dados.influencias : [],
    impactos: Array.isArray(dados.impactos) ? dados.impactos : [],
    instituicaoId: idNum,
    instituicaoNome,
    instituicaoLogo,
    aulaId: dados.aulaId ?? null,
    origem: "avaliacao_aula",
  });

  const novaAvaliacao = {
    id: novoIdNumerico(),
    registroDiarioId: registroDiario.id,
    instituicaoId: idNum,
    turmaId: inst?.turmaId ?? `padrao-${idNum}`,
    aulaId: dados.aulaId ?? null,
    titulo: dados.titulo || "",
    sigla: dados.sigla || "",
    curso: dados.curso || "",
    humor: dados.humor || "normal",
    hora: horaAtual,
    data: dataHoje,
    conteudo,
    foto,
    audio,
    estresse: dados.estresse ?? 3,
    influencias: Array.isArray(dados.influencias) ? dados.influencias : [],
    impactos: Array.isArray(dados.impactos) ? dados.impactos : [],
    instituicaoNome,
    instituicaoLogo,
  };

  try {
    await axios.post(
      `http://sua-api.com/api/instituicoes/${idNum}/avaliacoes-aulas`,
      novaAvaliacao
    );
  } catch { }

  if(integrado(idNum)) {try {await remoto(idNum,'avaliacaoSalvar',{dados:novaAvaliacao});}catch(e){await excluirRegistroDiario(registroDiario.id);throw e;}}
  if (!Array.isArray(AVALIACOES_AULAS_MOCK[idNum])) {
    AVALIACOES_AULAS_MOCK[idNum] = [];
  }
  AVALIACOES_AULAS_MOCK[idNum] = [
    novaAvaliacao,
    ...AVALIACOES_AULAS_MOCK[idNum],
  ];
  persistirEstadoInstituicoes();

  return novaAvaliacao;
}

export async function atualizarAvaliacaoAulaInstituicao(
  instituicaoId,
  avaliacaoId,
  dados
) {
  carregarEstadoInstituicoes();
  const idNum = Number(instituicaoId);
  const lista = AVALIACOES_AULAS_MOCK[idNum] || [];
  const existente = lista.find(
    (item) => String(item.id) === String(avaliacaoId)
  );
  if (!existente) return null;

  const conteudo = (
    dados.conteudo ??
    dados.relato ??
    existente.conteudo ??
    ""
  ).trim();
  const foto = dados.foto && dados.foto !== "sim" ? dados.foto : null;
  const audio = dados.audio && dados.audio !== "sim" ? dados.audio : null;

  const atualizada = {
    ...existente,
    humor: dados.humor ?? existente.humor,
    conteudo,
    foto,
    audio,
    estresse: dados.estresse ?? existente.estresse ?? 3,
    influencias: Array.isArray(dados.influencias)
      ? dados.influencias
      : existente.influencias || [],
    impactos: Array.isArray(dados.impactos)
      ? dados.impactos
      : existente.impactos || [],
  };

  try {
    await axios.put(
      `http://sua-api.com/api/instituicoes/${idNum}/avaliacoes-aulas/${avaliacaoId}`,
      atualizada
    );
  } catch { }

  if(integrado(idNum)) await remoto(idNum,'avaliacaoSalvar',{dados:atualizada});
  AVALIACOES_AULAS_MOCK[idNum] = lista.map((item) =>
    String(item.id) === String(avaliacaoId) ? atualizada : item
  );
  persistirEstadoInstituicoes();

  if (existente.registroDiarioId != null) {
    await atualizarRegistroDiario(existente.registroDiarioId, {
      humor: atualizada.humor,
      conteudo: atualizada.conteudo,
      relato: atualizada.conteudo,
      foto: atualizada.foto,
      audio: atualizada.audio,
      estresse: atualizada.estresse,
      influencias: atualizada.influencias,
      impactos: atualizada.impactos,
      instituicaoId: idNum,
      instituicaoNome: atualizada.instituicaoNome,
      instituicaoLogo: atualizada.instituicaoLogo,
    });
  }

  return atualizada;
}

export async function excluirAvaliacaoAulaInstituicao(
  instituicaoId,
  avaliacaoId
) {
  carregarEstadoInstituicoes();
  const idNum = Number(instituicaoId);
  const lista = AVALIACOES_AULAS_MOCK[idNum] || [];
  const existente = lista.find(
    (item) => String(item.id) === String(avaliacaoId)
  );
  if (!existente) return false;

  try {
    await axios.delete(
      `http://sua-api.com/api/instituicoes/${idNum}/avaliacoes-aulas/${avaliacaoId}`
    );
  } catch { }

  if(integrado(idNum)) await remoto(idNum,'avaliacaoExcluir',{avaliacaoId});
  AVALIACOES_AULAS_MOCK[idNum] = lista.filter(
    (item) => String(item.id) !== String(avaliacaoId)
  );
  persistirEstadoInstituicoes();

  if (existente.registroDiarioId != null) {
    await excluirRegistroDiario(existente.registroDiarioId);
  }

  return true;
}

export async function obterFeedNoticias(termoBusca = "", instituicoesIds = []) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length) await atualizarVinculosRemotos();


  const params = new URLSearchParams();
  if (termoBusca.trim()) params.append("q", termoBusca.trim());
  if (Array.isArray(instituicoesIds) && instituicoesIds.length > 0) {
    params.append("instituicoes", instituicoesIds.join(","));
  }

  const queryString = params.toString();
  let url = `http://sua-api.com/api/instituicoes/noticias/feed${queryString ? `?${queryString}` : ""
    }`;

  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    let lista = noticias.map(enriquecerNoticia);

    if (Array.isArray(instituicoesIds) && instituicoesIds.length > 0) {
      const conjuntoIds = new Set(instituicoesIds.map(Number));
      lista = lista.filter((item) => conjuntoIds.has(Number(item.instituicaoId)));
    }

    if (!termoBusca.trim()) return lista;

    const termo = normalizarTextoBusca(termoBusca.trim());
    return lista.filter(
      (item) =>
        normalizarTextoBusca(item.titulo).includes(termo) ||
        normalizarTextoBusca(item.resumo).includes(termo) ||
        normalizarTextoBusca(item.instituicaoNome).includes(termo) ||
        normalizarTextoBusca(item.categoria).includes(termo)
    );
  }
}

export async function obterNoticiasInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length) await atualizarVinculosRemotos();


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/noticias`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    return noticias
      .filter((n) => Number(n.instituicaoId) === Number(instituicaoId))
      .map(enriquecerNoticia);
  }
}

export async function obterNoticiaPorId(noticiaId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length) await atualizarVinculosRemotos();


  let url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const encontrada = noticias.find((n) => Number(n.id) === Number(noticiaId));
    if (!encontrada) return null;
    return enriquecerNoticia(encontrada);
  }
}

export async function alternarCurtidaNoticia(noticiaId) {
  carregarEstadoInstituicoes();
  if(typeof document!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst){const resultado=await remoto(inst,'noticiaCurtir',{noticiaId});await snapshot(inst);return resultado;}if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}
  try {

    let url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/curtir`;
    try {
      const resposta = await axios.post(url);
      return resposta.data;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const noticia = noticias.find(
        (item) => Number(item.id) === Number(noticiaId)
      );
      if (!noticia) return null;

      noticia.curtidaPeloUsuario = !noticia.curtidaPeloUsuario;
      noticia.curtidas += noticia.curtidaPeloUsuario ? 1 : -1;
      salvarInteracaoNoticia(noticia);

      return {
        id: noticia.id,
        curtidas: noticia.curtidas,
        curtidaPeloUsuario: noticia.curtidaPeloUsuario
      };
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function marcarNoticiaComoLida(noticiaId) {
  carregarEstadoInstituicoes();
  try {

    let url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/lida`;
    try {
      await axios.patch(url);
    } catch (error) { }

    const noticia = noticias.find(
      (item) => Number(item.id) === Number(noticiaId)
    );
    if (noticia) {
      noticia.nova = false;
      salvarInteracaoNoticia(noticia);
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function obterComentariosNoticia(noticiaId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'comentarios',{...{},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}


  const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/comentarios`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const chave = Number(noticiaId);
    const lista = comentariosNoticiasMock[chave] || [];
    return lista.map((item) => ({ ...item }));
  }
}

export async function publicarComentarioNoticia(
  noticiaId,
  texto,
  emRespostaA = null,
  usuarioLogado = null
) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'comentarioCriar',{...{texto,emRespostaA,usuario:usuarioLogado},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}

  try {

    const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/comentarios`;

    const nomeReal =
      usuarioLogado?.nome ||
      usuarioLogado?.apelido ||
      usuarioLogado?.nomeUsuario ||
      usuarioLogado?.username ||
      "Usuário";
    const fotoUsuario =
      usuarioLogado?.foto ||
      usuarioLogado?.imagem ||
      usuarioLogado?.avatar ||
      "";
    const tituloUsuario =
      usuarioLogado?.titulo || usuarioLogado?.tituloEquipado || "Estudante";

    const payload = {
      texto,
      emRespostaAId: emRespostaA?.id || null,
      autorId: usuarioLogado?.id ?? null,
      autorNome: nomeReal,
      autorFoto: fotoUsuario,
      autorTitulo: tituloUsuario
    };

    try {
      const resposta = await axios.post(url, payload);
      return {
        ...resposta.data,
        ehDoUsuarioLogado: true
      };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const chave = Number(noticiaId);
      const listaAtual = comentariosNoticiasMock[chave] || [];

      const novoComentario = {
        id: novoIdNumerico(),
        ehDoUsuarioLogado: true,
        autor: {
          id: usuarioLogado?.id ?? "usuario-logado",
          nome: nomeReal,
          titulo: tituloUsuario,
          foto: fotoUsuario,
          registro: usuarioLogado?.registro || "12/03/2025",
          mensagens: (usuarioLogado?.mensagens ?? 0) + 1
        },
        dataISO: new Date().toISOString(),
        dataTexto: formatarDataHoraComentario(),
        texto,
        curtidas: 0,
        curtidoPeloUsuario: false,
        emRespostaA: emRespostaA || null
      };

      comentariosNoticiasMock[chave] = [novoComentario, ...listaAtual];
      return novoComentario;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function alternarCurtidaComentario(noticiaId, comentarioId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'comentarioCurtir',{...{comentarioId},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}

  try {

    const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/comentarios/${comentarioId}/curtir`;
    try {
      const resposta = await axios.post(url);
      return resposta.data;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const chave = Number(noticiaId);
      const lista = comentariosNoticiasMock[chave];
      if (!lista) return null;

      const comentario = lista.find(
        (item) => Number(item.id) === Number(comentarioId)
      );
      if (!comentario) return null;

      comentario.curtidoPeloUsuario = !comentario.curtidoPeloUsuario;
      comentario.curtidas += comentario.curtidoPeloUsuario ? 1 : -1;

      return {
        id: comentario.id,
        curtidas: comentario.curtidas,
        curtidoPeloUsuario: comentario.curtidoPeloUsuario
      };
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function obterPerguntasNoticia(noticiaId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'perguntas',{...{},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}


  const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/perguntas`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const chave = Number(noticiaId);
    const lista = perguntasNoticiasMock[chave] || [];
    return lista.map((item) => ({ ...item }));
  }
}

export async function enviarPerguntaNoticia(
  noticiaId,
  { texto, anonima = false, usuarioLogado = null }
) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'perguntaCriar',{...{dados:{texto,anonima,usuarioLogado}},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}

  try {

    const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/perguntas`;

    const nomeReal =
      usuarioLogado?.nome ||
      usuarioLogado?.apelido ||
      usuarioLogado?.nomeUsuario ||
      usuarioLogado?.username ||
      "Usuário";

    const payload = {
      texto,
      anonima: Boolean(anonima),
      autorId: anonima ? null : (usuarioLogado?.id ?? null),
      autorNome: anonima ? null : nomeReal
    };

    try {
      const resposta = await axios.post(url, payload);
      return resposta.data;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const chave = Number(noticiaId);
      const listaAtual = perguntasNoticiasMock[chave] || [];

      const novaPergunta = {
        id: novoIdNumerico(),
        dataISO: new Date().toISOString(),
        dataTexto: formatarDataHoraComentario(),
        texto,
        anonima: Boolean(anonima)
      };

      perguntasNoticiasMock[chave] = [novaPergunta, ...listaAtual];
      return novaPergunta;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function editarPerguntaNoticia(
  noticiaId,
  perguntaId,
  { texto, anonima = false, usuarioLogado = null }
) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'perguntaEditar',{...{perguntaId,dados:{texto,anonima,usuarioLogado}},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}

  try {

    const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/perguntas/${perguntaId}`;

    const nomeReal =
      usuarioLogado?.nome ||
      usuarioLogado?.apelido ||
      usuarioLogado?.nomeUsuario ||
      usuarioLogado?.username ||
      "Usuário";

    const payload = {
      texto,
      anonima: Boolean(anonima),
      autorId: anonima ? null : (usuarioLogado?.id ?? null),
      autorNome: anonima ? null : nomeReal
    };

    try {
      const resposta = await axios.put(url, payload);
      return resposta.data;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const chave = Number(noticiaId);
      const lista = perguntasNoticiasMock[chave];
      if (!lista) return { id: perguntaId, texto, anonima: Boolean(anonima), editada: true };

      const encontrada = lista.find(
        (item) => Number(item.id) === Number(perguntaId)
      );
      if (!encontrada) return null;

      encontrada.texto = texto;
      encontrada.anonima = Boolean(anonima);
      encontrada.editada = true;

      return { ...encontrada };
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function apagarPerguntaNoticia(noticiaId, perguntaId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'perguntaExcluir',{...{perguntaId},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}

  try {

    const url = `http://sua-api.com/api/instituicoes/noticias/${noticiaId}/perguntas/${perguntaId}`;
    try {
      await axios.delete(url);
      return true;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const chave = Number(noticiaId);
      if (perguntasNoticiasMock[chave]) {
        perguntasNoticiasMock[chave] = perguntasNoticiasMock[chave].filter(
          (item) => Number(item.id) !== Number(perguntaId)
        );
      }
      return true;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function obterLocaisDenunciaInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return (await snapshot(instituicaoId)).locais;


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/locais`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    return LOCAIS_DENUNCIA_MOCK[Number(instituicaoId)] || LOCAIS_DENUNCIA_MOCK[1];
  }
}

export async function obterDenunciasInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return (await snapshot(instituicaoId)).denuncias;


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/minhas`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    return [...(DENUNCIAS_INSTITUICAO_MOCK[Number(instituicaoId)] || [])];
  }
}

export async function obterDetalhesDenuncia(instituicaoId, denunciaId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'denunciaDetalhe',{denunciaId});

  try {

    let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/${denunciaId}`;
    try {
      const resposta = await axios.get(url);
      return resposta.data;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 0));

      if (DETALHES_DENUNCIAS_MOCK[Number(denunciaId)]) {
        return {
          ...DETALHES_DENUNCIAS_MOCK[Number(denunciaId)],
          mensagens: [...DETALHES_DENUNCIAS_MOCK[Number(denunciaId)].mensagens],
          timeline: [...DETALHES_DENUNCIAS_MOCK[Number(denunciaId)].timeline]
        };
      }

      const lista = DENUNCIAS_INSTITUICAO_MOCK[Number(instituicaoId)] || [];
      const resumo = lista.find((d) => Number(d.id) === Number(denunciaId));
      if (!resumo) return null;

      const novoDetalhe = {
        id: resumo.id,
        codigo: `#${String(resumo.id).slice(-5).padStart(5, "0")}`,
        instituicaoId: Number(instituicaoId),
        status: resumo.status,
        statusTexto: resumo.statusTexto,
        titulo: resumo.titulo,
        tipoTexto: resumo.titulo,
        quandoTexto: resumo.dataHora,
        ondeTexto: resumo.local || "Não informado",
        envolvidosTexto:
          Array.isArray(resumo.envolvidos) && resumo.envolvidos.length > 0
            ? resumo.envolvidos.join(" - ")
            : "Não informado",
        relato: resumo.relato || "Relato registrado pelo estudante.",
        anonimo: resumo.anonimo ?? true,
        ultimaAtualizacao: `hoje, ${obterHoraAtualFormatada()}`,
        timeline: [
          { id: "enviada", titulo: "Enviada", subtitulo: resumo.dataHora, estado: "concluida" },
          { id: "lida", titulo: "Lida pela equipe", subtitulo: "Aguardando leitura", estado: "atual" },
          { id: "andamento", titulo: "Em andamento", subtitulo: "", estado: "pendente" },
          { id: "encerrada", titulo: "Encerrada", subtitulo: "", estado: "pendente" }
        ],
        mensagens: []
      };

      DETALHES_DENUNCIAS_MOCK[Number(denunciaId)] = novoDetalhe;
      return novoDetalhe;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function enviarDenunciaInstituicao(instituicaoId, dadosDenuncia) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'denunciaCriar',{dados:{...dadosDenuncia,provas:await provasParaCache(dadosDenuncia.provas)}});

  try {

    let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias`;

    const formData = new FormData();
    formData.append("tipos", JSON.stringify(dadosDenuncia.tipos || []));
    formData.append("data", dadosDenuncia.data || "");
    formData.append("horario", dadosDenuncia.horario || "");
    formData.append("local", dadosDenuncia.local || "");
    formData.append("envolvidos", JSON.stringify(dadosDenuncia.envolvidos || []));
    formData.append("relato", dadosDenuncia.relato || "");
    formData.append("anonimo", String(Boolean(dadosDenuncia.anonimo)));

    (dadosDenuncia.provas || []).forEach((arquivo) => {
      formData.append("provas", arquivo);
    });

    try {
      const resposta = await axios.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return resposta.data;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 0));

      const tituloGerado =
        (dadosDenuncia.tipos || [])
          .map((id) => MAPA_ROTULOS_TIPO_DENUNCIA[id] || id)
          .join("/") || "Denúncia";

      const novaDenuncia = {
        id: novoIdNumerico(),
        instituicaoId: Number(instituicaoId),
        status: "em_andamento",
        statusTexto: "Em andamento",
        titulo: tituloGerado,
        dataHora: formatarDataHoraCurta(dadosDenuncia.data, dadosDenuncia.horario),
        novasMensagens: 0,
        descricaoStatus: "Acompanhamento ativo com a equipe",
        ...dadosDenuncia
      };

      const idNum = Number(instituicaoId);
      if (!DENUNCIAS_INSTITUICAO_MOCK[idNum]) {
        DENUNCIAS_INSTITUICAO_MOCK[idNum] = [];
      }
      DENUNCIAS_INSTITUICAO_MOCK[idNum].unshift(novaDenuncia);
      DETALHES_DENUNCIAS_MOCK[Number(novaDenuncia.id)] = {
        id: novaDenuncia.id,
        codigo: `#${String(novaDenuncia.id).slice(-5)}`,
        instituicaoId: idNum,
        status: novaDenuncia.status,
        statusTexto: novaDenuncia.statusTexto,
        titulo: novaDenuncia.titulo,
        tipoTexto: novaDenuncia.titulo,
        quandoTexto: novaDenuncia.dataHora,
        ondeTexto: novaDenuncia.local || 'Não informado',
        envolvidosTexto: (novaDenuncia.envolvidos || []).join(' - ') || 'Não informado',
        relato: novaDenuncia.relato || '',
        provas: novaDenuncia.provas || [],
        anonimo: Boolean(novaDenuncia.anonimo),
        ultimaAtualizacao: `hoje, ${obterHoraAtualFormatada()}`,
        timeline: [
          { id: 'enviada', titulo: 'Enviada', subtitulo: novaDenuncia.dataHora, estado: 'concluida' },
          { id: 'lida', titulo: 'Lida pela equipe', subtitulo: 'Aguardando leitura', estado: 'atual' },
          { id: 'andamento', titulo: 'Em andamento', subtitulo: '', estado: 'pendente' },
          { id: 'encerrada', titulo: 'Encerrada', subtitulo: '', estado: 'pendente' }
        ],
        mensagens: []
      };

      return novaDenuncia;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function identificarNaDenuncia(
  instituicaoId,
  denunciaId,
  usuario = {}
) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'denunciaIdentificar',{denunciaId,usuario});

  try {

    let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/${denunciaId}/identificar`;
    try {
      const resposta = await axios.patch(url, { usuario });
      return resposta.data;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 0));

      const hora = obterHoraAtualFormatada();
      const mensagemSistema = {
        id: novoIdNumerico(),
        autor: "sistema",
        tipoEvento: "identificacao",
        titulo: "Você se identificou",
        texto: usuario?.apelido
          ? `${usuario.apelido} • Sua identidade foi compartilhada com a equipe de apoio.`
          : "Sua identidade foi compartilhada com a equipe de apoio.",
        fotoUsuario: usuario?.foto || null,
        hora,
        lida: true
      };

      const detalhe = DETALHES_DENUNCIAS_MOCK[Number(denunciaId)];
      if (detalhe) {
        detalhe.anonimo = false;
        detalhe.ultimaAtualizacao = `hoje, ${hora}`;
        detalhe.mensagens.push(mensagemSistema);
      }

      return {
        anonimo: false,
        ultimaAtualizacao: `hoje, ${hora}`,
        mensagemSistema
      };
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function encerrarDenuncia(instituicaoId, denunciaId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'denunciaEncerrar',{denunciaId});

  try {

    let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/${denunciaId}/encerrar`;
    try {
      const resposta = await axios.patch(url);
      return resposta.data;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      const hora = obterHoraAtualFormatada();
      const detalhe = DETALHES_DENUNCIAS_MOCK[Number(denunciaId)];

      if (detalhe) {
        detalhe.status = "concluida";
        detalhe.statusTexto = "Encerrada";
        detalhe.ultimaAtualizacao = `hoje, ${hora}`;
        detalhe.timeline = detalhe.timeline.map((etapa) =>
          etapa.id === "encerrada"
            ? { ...etapa, subtitulo: `Hoje • ${hora}`, estado: "concluida" }
            : { ...etapa, estado: "concluida" }
        );
      }

      atualizarItemListaDenuncia(instituicaoId, denunciaId, {
        status: "concluida",
        statusTexto: "Concluída",
        descricaoStatus: "Atendimento encerrado"
      });
      notificarAtualizacaoDenuncia({ instituicaoId, denunciaId, status: "concluida" });

      return detalhe;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function obterMensagensDenuncia(instituicaoId, denunciaId, ultimoId = 0) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'mensagens',{denunciaId,ultimoId});


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/${denunciaId}/mensagens?apos=${ultimoId}`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    const detalhe = DETALHES_DENUNCIAS_MOCK[Number(denunciaId)];
    if (!detalhe) return [];
    return detalhe.mensagens.filter((msg) => Number(msg.id) > Number(ultimoId));
  }
}

export async function enviarMensagemDenuncia(instituicaoId, denunciaId, texto) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'mensagemEnviar',{denunciaId,texto});

  try {

    let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/${denunciaId}/mensagens`;
    try {
      const resposta = await axios.post(url, { texto });
      return resposta.data;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 0));

      const hora = obterHoraAtualFormatada();
      const novaMensagem = {
        id: novoIdNumerico(),
        autor: "usuario",
        nomeAutor: "Você",
        texto: texto.trim(),
        hora,
        lida: true
      };

      const detalhe = DETALHES_DENUNCIAS_MOCK[Number(denunciaId)];
      if (detalhe) {
        detalhe.mensagens.push(novaMensagem);
        detalhe.ultimaAtualizacao = `hoje, ${hora}`;
      }

      return novaMensagem;
    }

  } finally { persistirEstadoInstituicoes(); }
}

export async function marcarMensagensDenunciaComoLidas(instituicaoId, denunciaId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return remoto(instituicaoId,'mensagemLer',{denunciaId});

  try {

    let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/denuncias/${denunciaId}/mensagens/lidas`;
    try {
      await axios.patch(url);
    } catch (error) { }

    const detalhe = DETALHES_DENUNCIAS_MOCK[Number(denunciaId)];
    if (detalhe) {
      detalhe.mensagens = detalhe.mensagens.map((msg) => ({ ...msg, lida: true }));
    }

    atualizarItemListaDenuncia(instituicaoId, denunciaId, { novasMensagens: 0 });
    notificarAtualizacaoDenuncia({ instituicaoId, denunciaId, novasMensagens: 0 });

  } finally { persistirEstadoInstituicoes(); }
}

export async function obterRedesApoioInstituicao(instituicaoId) {
  carregarEstadoInstituicoes();
  if(integrado(instituicaoId))return (await snapshot(instituicaoId)).redesApoio;


  let url = `http://sua-api.com/api/instituicoes/${instituicaoId}/redes-apoio`;
  try {
    const resposta = await axios.get(url);
    return resposta.data;
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const inst = vinculoAtual(instituicaoId);
    if (!inst) return [];

    const salvas = lerConteudoTurma(inst).redesApoio || [];
    const basePadrao = BASE_INSTITUICOES_OFFLINE.REDES_APOIO_MOCK[Number(inst.id)] || [];

    return salvas.map((rede) => {
      if (rede.imagem) return rede;
      const padrao = basePadrao.find((item) => Number(item.id) === Number(rede.id));
      return padrao?.imagem ? { ...rede, imagem: padrao.imagem } : rede;
    });
  }
}

export async function geocodificarEndereco(endereco) {
  if (!endereco) return null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(endereco)}`;
    const resposta = await axios.get(url);
    if (Array.isArray(resposta.data) && resposta.data.length > 0) {
      return {
        lat: Number(resposta.data[0].lat),
        lng: Number(resposta.data[0].lon)
      };
    }
  } catch {
    return null;
  }
  return null;
}

export async function obterRotaMapa(origem, destino) {
  if (!origem || !destino) return null;
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origem.lng},${origem.lat};${destino.lng},${destino.lat}?overview=full&geometries=geojson`;
    const resposta = await axios.get(url);
    const rota = resposta.data?.routes?.[0];
    if (!rota) return null;

    return {
      distanciaKm: Number((rota.distance / 1000).toFixed(1)),
      coordenadas: rota.geometry.coordinates.map(([lng, lat]) => [lat, lng])
    };
  } catch {
    return null;
  }
}

/** Métodos de manutenção local, úteis quando as telas precisarem de CRUD completo. */
export async function salvarInstituicaoLocal(instituicao) {
  carregarEstadoInstituicoes();
  const item = enriquecerInstituicaoComCodigo({
    ...instituicao,
    id: instituicao.id ?? novoIdNumerico()
  });
  MINHAS_INSTITUICOES_MOCK = [
    ...MINHAS_INSTITUICOES_MOCK.filter(i => String(i.id) !== String(item.id)),
    item
  ];
  persistirEstadoInstituicoes();
  notificarAtualizacaoInstituicoes();
  return item;
}

export async function excluirInstituicaoLocal(id) {
  carregarEstadoInstituicoes();
  const antes = MINHAS_INSTITUICOES_MOCK.length;
  MINHAS_INSTITUICOES_MOCK = MINHAS_INSTITUICOES_MOCK.filter(i => String(i.id) !== String(id));
  persistirEstadoInstituicoes();
  notificarAtualizacaoInstituicoes();
  return antes !== MINHAS_INSTITUICOES_MOCK.length;
}

export async function salvarNoticiaLocal(noticia) {
  carregarEstadoInstituicoes();
  const inst = vinculoAtual(noticia.instituicaoId);
  if (inst?.integrado) throw new Error("Publicações da instituição são gerenciadas no painel administrativo.");
  if (!inst) throw new Error('Instituição não vinculada.');
  const { curtidaPeloUsuario, ...conteudo } = noticia;
  const item = { ...conteudo, id: noticia.id ?? novoIdNumerico(), turmaId: inst.turmaId, curtidas: noticia.curtidas ?? 0 };
  const lista = lerConteudoTurma(inst).noticias;
  salvarConteudoTurmaLocal(inst.id, inst.turmaId, { noticias: [...lista.filter(n => String(n.id) !== String(item.id)), item] });
  // Se for uma publicação privada antiga editada explicitamente, não duplicar.
  const legado = ler('noticiasInstituicoes', [], true);
  if (Array.isArray(legado)) gravarSeMudou('noticiasInstituicoes', legado.filter(n => String(n.id) !== String(item.id)), true);
  return enriquecerNoticia({ ...item, curtidaPeloUsuario: false });
}

export async function excluirNoticiaLocal(id) {
  carregarEstadoInstituicoes();
  const noticia = noticias.find(n => String(n.id) === String(id));
  if (!noticia) return false;
  const inst = vinculoAtual(noticia.instituicaoId);
  if (!inst) return false;
  const lista = lerConteudoTurma(inst).noticias;
  salvarConteudoTurmaLocal(inst.id, inst.turmaId, { noticias: lista.filter(n => String(n.id) !== String(id)) });
  const legado = ler('noticiasInstituicoes', [], true);
  if (Array.isArray(legado)) gravarSeMudou('noticiasInstituicoes', legado.filter(n => String(n.id) !== String(id)), true);
  delete comentariosNoticiasMock[String(id)];
  delete perguntasNoticiasMock[String(id)];
  persistirEstadoInstituicoes();
  return true;
}

export async function excluirComentarioNoticia(noticiaId, comentarioId) {
  carregarEstadoInstituicoes();
  if(typeof window!=='undefined' && Object.keys(tokens()).length){await atualizarVinculosRemotos();const inst=rotaPublicacao(noticiaId);if(inst)return remoto(inst,'comentarioExcluir',{...{comentarioId},noticiaId});if(Number(noticiaId)>10000)throw new Error('Publicação indisponível.');}

  const lista = comentariosNoticiasMock[String(noticiaId)] || [];
  comentariosNoticiasMock[String(noticiaId)] = lista.filter(c => String(c.id) !== String(comentarioId));
  persistirEstadoInstituicoes();
  return lista.length !== comentariosNoticiasMock[String(noticiaId)].length;
}