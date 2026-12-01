import { aluno, post, patch, del, urlOriginal } from "../integracao/api.js";
import {
  humores,
  humorVisual,
  corpoComMidia,
} from "../integracao/mapeamento.js";
import { ehContaDemonstracao } from "../_cache/storage.js";
import { ler, gravar, alterar, novoIdNumerico } from "../_cache/storage.js";
export const LIMITE_ATIVIDADES_AVISO = 20;

export const ICONE_ESTUDO_PADRAO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'/><path d='M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'/></svg>";

export const ICONE_PLANTA_PADRAO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M7 20h10'/><path d='M10 20c5.5-2.5.8-6.4 3-10'/><path d='M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z'/><path d='M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z'/></svg>";

const PADRAO_DIAS_MOCK = [
  {
    data: "2026-10-28",
    titulo: "Fechamento do Mês",
    descricao: "Revisar as metas alcançadas em outubro.",
    horario: "18:00",
    etapasConcluidas: 1,
    etapasTotais: 1,
    concluida: true,
    nivelEstresse: "bem",
    expectativaTexto: "Espero fechar as pendências tranquilo.",
    humorPosTarefa: "muitoBem",
    reflexaoPosTarefa: "Mês foi super produtivo!",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-10-31",
    titulo: "Festa de Halloween",
    descricao: "Comprar doces e arrumar a fantasia.",
    horario: "19:00",
    etapasConcluidas: 3,
    etapasTotais: 3,
    concluida: true,
    nivelEstresse: "normal",
    expectativaTexto: "Vai dar um pouco de trabalho arrumar tudo.",
    humorPosTarefa: "muitoBem",
    reflexaoPosTarefa: "Foi super divertido, valeu a pena.",
    imagem: ICONE_ESTUDO_PADRAO,
  },

  {
    data: "2026-11-01",
    titulo: "Planejamento Mensal",
    descricao: "Definir as metas de estudos para Novembro.",
    horario: "10:00",
    etapasConcluidas: 2,
    etapasTotais: 2,
    concluida: true,
    nivelEstresse: "bem",
    expectativaTexto: "Gosto de começar o mês organizado.",
    humorPosTarefa: "muitoBem",
    reflexaoPosTarefa: "Tudo planejado e anotado no Notion.",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-02",
    titulo: "Regar as plantas",
    descricao: "Regar samambaias e trocar a terra dos cactos.",
    horario: "09:00",
    etapasConcluidas: 1,
    etapasTotais: 1,
    concluida: true,
    nivelEstresse: "muitoBem",
    expectativaTexto: "Relaxante.",
    humorPosTarefa: "muitoBem",
    reflexaoPosTarefa: "Plantinhas estão lindas.",
    imagem: ICONE_PLANTA_PADRAO,
  },
  {
    data: "2026-11-04",
    titulo: "Estudar React",
    descricao: "Revisar Context API e Custom Hooks.",
    horario: "14:30",
    etapasConcluidas: 4,
    etapasTotais: 4,
    concluida: true,
    nivelEstresse: "normal",
    expectativaTexto: "Tema denso, vai exigir foco.",
    humorPosTarefa: "bem",
    reflexaoPosTarefa: "Entendi o conceito, preciso praticar mais.",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-06",
    titulo: "Lista de Cálculo II",
    descricao: "Resolver 15 exercícios de integrais duplas.",
    horario: "15:00",
    etapasConcluidas: 5,
    etapasTotais: 5,
    concluida: true,
    nivelEstresse: "sobrecarregado",
    expectativaTexto: "Cálculo sempre me deixa ansioso.",
    humorPosTarefa: "naoMuitoBem",
    reflexaoPosTarefa: "Errei muito sinal, mas terminei a lista.",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-09",
    titulo: "Leitura do capítulo 4",
    descricao: "Ler e grifar conceitos de Arquitetura de Software.",
    horario: "16:00",
    etapasConcluidas: 3,
    etapasTotais: 3,
    concluida: true,
    nivelEstresse: "bem",
    expectativaTexto: "Leitura teórica, deve ser rápida.",
    humorPosTarefa: "muitoBem",
    reflexaoPosTarefa: "Capítulo super interessante!",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-11",
    titulo: "Prova de Química",
    descricao: "Estequiometria e equilíbrio químico.",
    horario: "08:00",
    etapasConcluidas: 1,
    etapasTotais: 1,
    concluida: true,
    nivelEstresse: "sobrecarregado",
    expectativaTexto: "Estou nervoso com as fórmulas.",
    humorPosTarefa: "normal",
    reflexaoPosTarefa: "Acho que fui mediano. Deu pra salvar.",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-13",
    titulo: "Seminário de História",
    descricao: "Apresentar sobre o Brasil República.",
    horario: "19:00",
    etapasConcluidas: 2,
    etapasTotais: 2,
    concluida: true,
    nivelEstresse: "naoMuitoBem",
    expectativaTexto: "Odeio falar em público.",
    humorPosTarefa: "bem",
    reflexaoPosTarefa: "Tirei um peso das costas, a professora elogiou.",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-15",
    titulo: "Descanso e Leitura",
    descricao: "Tirar o domingo off para ler ficção.",
    horario: "10:00",
    etapasConcluidas: 1,
    etapasTotais: 1,
    concluida: true,
    nivelEstresse: "muitoBem",
    expectativaTexto: "Preciso muito desse descanso.",
    humorPosTarefa: "muitoBem",
    reflexaoPosTarefa: "Energias renovadas para a semana.",
    imagem: ICONE_ESTUDO_PADRAO,
  },

  {
    data: "2026-11-17",
    titulo: "Entrega de Artigo",
    descricao: "Revisar normas ABNT e enviar no portal.",
    horario: "23:59",
    etapasConcluidas: 2,
    etapasTotais: 4,
    concluida: false,
    nivelEstresse: "sobrecarregado",
    expectativaTexto: "O prazo está apertado e faltam as referências.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-18",
    titulo: "Aula de Inglês",
    descricao: "Conversação sobre viagens e vocabulário de aeroporto.",
    horario: "18:00",
    etapasConcluidas: 0,
    etapasTotais: 1,
    concluida: false,
    nivelEstresse: "bem",
    expectativaTexto: "Gosto das aulas de conversação.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-19",
    titulo: "Simulado Completo",
    descricao: "Fazer as 90 questões cronometrando 4 horas.",
    horario: "13:00",
    etapasConcluidas: 0,
    etapasTotais: 6,
    concluida: false,
    nivelEstresse: "sobrecarregado",
    expectativaTexto: "Vai exigir 100% da minha resistência física e mental.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-20",
    titulo: "Caminhada matinal",
    descricao: "Dar duas voltas completas no parque.",
    horario: "07:30",
    etapasConcluidas: 0,
    etapasTotais: 1,
    concluida: false,
    nivelEstresse: "muitoBem",
    expectativaTexto: "Bom para tomar sol e respirar ar puro pós-simulado.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_PLANTA_PADRAO,
  },
  {
    data: "2026-11-22",
    titulo: "Física Quântica: Lista 2",
    descricao: "Revisar efeito fotoelétrico e dualidade onda-partícula.",
    horario: "15:00",
    etapasConcluidas: 1,
    etapasTotais: 4,
    concluida: false,
    nivelEstresse: "naoMuitoBem",
    expectativaTexto: "Assunto abstrato, vai exigir muita atenção.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-24",
    titulo: "Seminário em Grupo",
    descricao: "Alinhar slides finais no Canva.",
    horario: "14:00",
    etapasConcluidas: 1,
    etapasTotais: 3,
    concluida: false,
    nivelEstresse: "bem",
    expectativaTexto: "O grupo é bom, vai ser rápido.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-26",
    titulo: "Estudar Framer Motion",
    descricao: "Implementar animações de Shared Layout.",
    horario: "16:00",
    etapasConcluidas: 0,
    etapasTotais: 5,
    concluida: false,
    nivelEstresse: "normal",
    expectativaTexto: "Quero deixar o projeto bem fluido.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-11-28",
    titulo: "Cuidar do jardim",
    descricao: "Podar as folhas secas das samambaias.",
    horario: "10:00",
    etapasConcluidas: 0,
    etapasTotais: 1,
    concluida: false,
    nivelEstresse: "muitoBem",
    expectativaTexto: "Sábado de manhã com as plantas.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_PLANTA_PADRAO,
  },

  {
    data: "2026-12-02",
    titulo: "Comprar presentes",
    descricao: "Ir ao shopping resolver os presentes de amigo secreto.",
    horario: "19:00",
    etapasConcluidas: 0,
    etapasTotais: 2,
    concluida: false,
    nivelEstresse: "normal",
    expectativaTexto: "Espero não pegar o shopping muito cheio.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-12-05",
    titulo: "Prova Final de Física",
    descricao: "Estudar leis de Newton, Termodinâmica e Óptica.",
    horario: "09:00",
    etapasConcluidas: 0,
    etapasTotais: 8,
    concluida: false,
    nivelEstresse: "sobrecarregado",
    expectativaTexto: "Última prova do semestre, focar 100%.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-12-10",
    titulo: "Entrega Projeto Final",
    descricao: "Apresentar o aplicativo funcional para a banca.",
    horario: "20:00",
    etapasConcluidas: 0,
    etapasTotais: 1,
    concluida: false,
    nivelEstresse: "sobrecarregado",
    expectativaTexto: "Muitos meses de trabalho em jogo.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_ESTUDO_PADRAO,
  },
  {
    data: "2026-12-15",
    titulo: "Arrumar malas",
    descricao: "Viagem de férias!",
    horario: "14:00",
    etapasConcluidas: 0,
    etapasTotais: 3,
    concluida: false,
    nivelEstresse: "muitoBem",
    expectativaTexto: "Melhor tarefa do ano.",
    humorPosTarefa: null,
    reflexaoPosTarefa: "",
    imagem: ICONE_PLANTA_PADRAO,
  },
];

function normalizarItemTarefa(item, idPadrao, dataPadrao) {
  const etapasTotais = Math.max(
    1,
    Number(item.etapasTotais ?? item.partesTotais ?? 1),
  );
  const etapasConcluidas = Math.min(
    etapasTotais,
    Math.max(0, Number(item.etapasConcluidas ?? item.partes ?? 0)),
  );
  const concluida =
    item.concluida !== undefined
      ? Boolean(item.concluida)
      : etapasConcluidas >= etapasTotais;

  const imagemFinal = item.imagem || item.icone || ICONE_ESTUDO_PADRAO;
  const tituloFinal = item.titulo || item.nome || "Nova tarefa";

  return {
    id: item.id || idPadrao,
    titulo: tituloFinal,
    nome: tituloFinal,
    descricao: item.descricao || "",
    horario: item.horario || "14:00",
    etapasConcluidas: concluida ? etapasTotais : etapasConcluidas,
    etapasTotais,
    partes: concluida ? etapasTotais : etapasConcluidas,
    partesTotais: etapasTotais,
    dividirEmEtapas: etapasTotais > 1,
    concluida,
    nivelEstresse: item.nivelEstresse || "bem",
    expectativaTexto: item.expectativaTexto || "",
    humorPosTarefa: item.humorPosTarefa || null,
    reflexaoPosTarefa: item.reflexaoPosTarefa || "",
    imagem: imagemFinal,
    icone: imagemFinal,
    data: item.data || dataPadrao,
  };
}

const caminho = "/calendario/compromissos";
function visual(c) {
  const data = String(c.data_e_hora || "");
  return normalizarItemTarefa(
    {
      ...c,
      id: c.id_compromisso,
      data: data.slice(0, 10),
      horario: data.slice(11, 16),
      etapasTotais: Math.max(1, c.total_etapas),
      etapasConcluidas: c.etapas_concluidas,
      concluida: !!c.concluido_em,
      nivelEstresse: humorVisual(c.humor_antes),
      expectativaTexto: c.expectativa,
      humorPosTarefa: c.humor_depois ? humorVisual(c.humor_depois) : null,
      reflexaoPosTarefa: c.experiencia,
      imagem: ler("iconesCalendario", {})[c.id_compromisso] || c.icone_url,
    },
    c.id_compromisso,
    data.slice(0, 10),
  );
}
async function listar(query = "") {
  return (await aluno(caminho + query)).compromissos.map(visual);
}
export async function obterTarefasCalendarioMes(ano, mes) {
  const inicio = `${ano}-${String(mes).padStart(2, "0")}-01`;
  const fim = `${ano}-${String(mes).padStart(2, "0")}-${new Date(ano, mes, 0).getDate()}`;
  const tarefas = await listar(`?inicio=${inicio}&fim=${fim}`);
  return {
    tarefas,
    totalRegistradasMes: tarefas.length,
    totalConcluidasMes: tarefas.filter((t) => t.concluida).length,
  };
}
export const obterTodasTarefasCalendario = () => listar();
export async function obterResumoSemanaReal() {
  const hoje = new Date();
  const inicio = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate() - ((hoje.getDay() + 6) % 7),
  );
  const fim = new Date(
    inicio.getFullYear(),
    inicio.getMonth(),
    inicio.getDate() + 7,
  );
  const tarefas = await obterTodasTarefasCalendario();
  const semana = tarefas.filter((t) => {
    const data = new Date(`${t.data}T12:00:00`);
    return data >= inicio && data < fim;
  });
  return {
    atividadesSemanaReal: semana.length
      ? Math.round(
          (semana.filter((t) => t.concluida).length / semana.length) * 100,
        )
      : 0,
  };
}

async function salvar(d, editar) {
  const campos = {
    titulo: d.titulo || d.nome,
    data_e_hora: `${d.data} ${d.horario || "14:00"}:00`,
    descricao: d.descricao || "",
    expectativa: d.expectativaTexto || "",
    id_humor_antes: humores[d.nivelEstresse] || 2,
  };
  const imagem = d.imagem || d.icone;
  const upload =
    imagem &&
    typeof imagem === "string" &&
    imagem.startsWith("data:image/") &&
    !imagem.startsWith("data:image/svg");
  const iconeLocal =
    typeof imagem === "string" &&
    (imagem.startsWith("data:image/svg") ||
      (/^https?:/.test(imagem) &&
        !urlOriginal(imagem).includes("/v1/bloom/estudante/arquivos/")));
  let c = (
    await aluno(
      editar ? `${caminho}/${d.id}` : caminho,
      editar
        ? patch(
            upload ? await corpoComMidia(campos, { icone: imagem }) : campos,
          )
        : post(
            upload ? await corpoComMidia(campos, { icone: imagem }) : campos,
          ),
    )
  ).compromisso;
  const id = c.id_compromisso;
  const etapas = Array.isArray(c.etapas) ? [...c.etapas] : [];
  const total = Math.max(0, Number(d.etapasTotais ?? d.partesTotais ?? 1));
  const concluidas = Math.min(
    total,
    Math.max(0, Number(d.etapasConcluidas ?? d.partes ?? 0)),
  );
  while (etapas.length < total) {
    const r = await aluno(`${caminho}/${id}/etapas`, post({}));
    const etapa = r.etapa;
    if (!etapa) throw new Error("A API não retornou a etapa criada.");
    etapas.push(etapa);
  }
  while (etapas.length > total) {
    const e = etapas.pop();
    await aluno(`${caminho}/${id}/etapas/${e.id_etapa}`, del);
  }
  for (let i = 0; i < etapas.length; i++) {
    const e = etapas[i];
    if (Boolean(e.concluida) !== i < concluidas)
      await aluno(
        `${caminho}/${id}/etapas/${e.id_etapa}`,
        patch({ concluida: i < concluidas }),
      );
  }
  if (d.concluida && !c.concluido_em)
    await aluno(
      `${caminho}/${id}/concluir`,
      post({
        experiencia: d.reflexaoPosTarefa || "",
        id_humor_depois: humores[d.humorPosTarefa] || null,
      }),
    );
  if (upload)
    alterar("iconesCalendario", {}, (m) => {
      delete m[id];
      return m;
    });
  else if (iconeLocal)
    alterar("iconesCalendario", {}, (m) => ({ ...m, [id]: imagem }));
  c = (await aluno(`${caminho}/${id}`)).compromisso;
  return visual(c);
}
export const salvarTarefaCalendario = (d) => salvar(d, !!d.id);
export const atualizarTarefaCalendario = (d) => salvar(d, true);
export async function excluirTarefaCalendario(id) {
  await aluno(`${caminho}/${id}`, del);
  return true;
}
