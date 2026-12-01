const PREFIXO = "appEstudos:api:v1:";
const memoriaSSR = new Map();
let sessaoDaAba = null;
export const ID_CONTA_DEMONSTRACAO = "1";
const RECURSOS_CATALOGO = new Set(["musicas"]);
const RECURSOS_CONFIGURACAO = new Set(["pomodoroEstado", "pomodoroConfig"]);

export function idContaAtual() {
  const sessao = ler("sessao", null, false);
  return sessao?.id == null ? null : String(sessao.id);
}
export function ehContaDemonstracao() {
  return false;
}

function padraoDaConta(recurso, padrao) {
  if (ehContaDemonstracao() || RECURSOS_CONFIGURACAO.has(recurso))
    return padrao;
  if (RECURSOS_CATALOGO.has(recurso) && Array.isArray(padrao)) {
    return padrao.map((item) => ({ ...item, favorita: false }));
  }
  if (Array.isArray(padrao)) return [];
  if (padrao && typeof padrao === "object") return {};
  return padrao;
}

export function migrarDadosLegadosParaDemo() {
  const s = armazenamento();
  if (!s) return;
  const destino = `${PREFIXO}usuario:${ID_CONTA_DEMONSTRACAO}:`;
  const entradas = [];
  for (let i = 0; i < s.length; i++) {
    const chave = s.key(i);
    if (
      chave?.startsWith(`${PREFIXO}publico:`) ||
      chave?.startsWith(`${PREFIXO}usuario:visitante:`)
    ) {
      const recurso = chave.slice(chave.lastIndexOf(":") + 1);
      if (!["usuarios", "sessao", "recuperacao"].includes(recurso))
        entradas.push([
          recurso,
          s.getItem(chave),
          chave.includes("usuario:visitante:") ? "visitante" : "publico",
        ]);
    }
  }
  entradas.sort(
    (a, b) => Number(b[2] === "visitante") - Number(a[2] === "visitante"),
  );
  for (const [recurso, conteudo] of entradas) {
    if (conteudo == null || s.getItem(destino + recurso) != null) continue;
    try {
      JSON.parse(conteudo);
      s.setItem(destino + recurso, conteudo);
    } catch {}
  }
}

export function restaurarSessaoLegada() {
  const s = armazenamento();
  if (!s || ler("sessao", null, false)) return;
  try {
    const antigo = JSON.parse(s.getItem("usuarioBloom") || "null");
    if (antigo?.id != null && antigo?.email) {
      const { senha, senhaHash, salt, token, ...limpo } = antigo;
      gravar("sessao", limpo, false);
    }
  } catch {}
}

function armazenamento() {
  if (typeof window === "undefined") return null;
  try {
    const s = window.localStorage;
    const teste = `${PREFIXO}verificacao`;
    s.setItem(teste, "1");
    s.removeItem(teste);
    return s;
  } catch (erro) {
    throw new Error(
      "O armazenamento local está bloqueado ou indisponível. Habilite o armazenamento do navegador.",
      { cause: erro },
    );
  }
}

function chaveRecurso(recurso, privado = true) {
  if (!/^[a-zA-Z0-9_-]+$/.test(recurso))
    throw new Error("Nome de recurso inválido.");
  let escopo = "publico";
  if (privado === "turma") {
    escopo = "turma";
  } else if (privado) {
    const sessao = ler("sessao", null, false);
    escopo = `usuario:${String(sessao?.id ?? "visitante").replace(/[^\w-]/g, "_")}`;
  }
  return `${PREFIXO}${escopo}:${recurso}`;
}

export function ler(recurso, padrao = null, privado = true) {
  if (recurso === "sessao" && !privado) return sessaoDaAba;
  const chave = chaveRecurso(recurso, privado);
  const s = armazenamento();
  const conteudo = s ? s.getItem(chave) : memoriaSSR.get(chave);
  if (conteudo !== null && conteudo !== undefined) {
    try {
      return JSON.parse(conteudo);
    } catch (erro) {
      throw new Error(
        `Dados locais de "${recurso}" corrompidos. Exporte um backup antes de limpar.`,
        { cause: erro },
      );
    }
  }
  if (padrao === undefined) return undefined;
  const inicial = privado === true ? padraoDaConta(recurso, padrao) : padrao;
  gravar(recurso, inicial, privado);
  return JSON.parse(JSON.stringify(inicial));
}

export function gravar(recurso, dados, privado = true) {
  if (recurso === "sessao" && !privado) {
    sessaoDaAba = dados;
    return dados;
  }
  const chave = chaveRecurso(recurso, privado);
  const json = JSON.stringify(dados);
  if (json === undefined)
    throw new Error(
      `Não é possível salvar "${recurso}": dados não serializáveis.`,
    );
  const s = armazenamento();
  try {
    if (s) s.setItem(chave, json);
    else memoriaSSR.set(chave, json);
  } catch (erro) {
    throw new Error(
      `Falha ao salvar "${recurso}": armazenamento local cheio ou bloqueado.`,
      { cause: erro },
    );
  }
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("dadosOfflineAtualizados", { detail: { recurso } }),
    );
  return dados;
}

export function alterar(recurso, padrao, modificador, privado = true) {
  const atual = ler(recurso, padrao, privado);
  const novo = modificador(atual);
  gravar(recurso, novo === undefined ? atual : novo, privado);
  return novo === undefined ? atual : novo;
}

export function proximoId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

export function exportarBackupLocal() {
  const id = idContaAtual();
  if (!id) throw new Error("Entre em uma conta para exportar os dados.");
  const prefixoConta = `${PREFIXO}usuario:${id.replace(/[^\w-]/g, "_")}:`;
  const s = armazenamento();
  const dados = {};
  if (s) {
    for (let i = 0; i < s.length; i++) {
      const chave = s.key(i);
      if (chave?.startsWith(prefixoConta))
        dados[chave.slice(prefixoConta.length)] = s.getItem(chave);
    }
  } else {
    for (const [chave, valor] of memoriaSSR)
      if (chave.startsWith(prefixoConta))
        dados[chave.slice(prefixoConta.length)] = valor;
  }
  return JSON.stringify(
    {
      formato: "appEstudos-offline",
      versao: 2,
      usuarioId: id,
      exportadoEm: new Date().toISOString(),
      dados,
    },
    null,
    2,
  );
}

export function importarBackupLocal(texto, substituir = false) {
  const id = idContaAtual();
  if (!id) throw new Error("Entre em uma conta para restaurar os dados.");
  const backup = JSON.parse(texto);
  if (
    backup?.formato !== "appEstudos-offline" ||
    !backup.dados ||
    typeof backup.dados !== "object" ||
    Array.isArray(backup.dados)
  ) {
    throw new Error("Backup inválido ou incompatível.");
  }
  const prefixoConta = `${PREFIXO}usuario:${id.replace(/[^\w-]/g, "_")}:`;
  const itens = [];
  if (backup.versao === 2) {
    if (String(backup.usuarioId) !== id)
      throw new Error("Este backup pertence a outro usuário.");
    for (const [recurso, valor] of Object.entries(backup.dados)) {
      if (!/^[a-zA-Z0-9_-]+$/.test(recurso) || typeof valor !== "string")
        throw new Error("Recurso inválido no backup.");
      JSON.parse(valor);
      itens.push([prefixoConta + recurso, valor]);
    }
  } else if (backup.versao === 1) {
    for (const [chave, valor] of Object.entries(backup.dados)) {
      if (typeof valor !== "string" || !chave.startsWith(PREFIXO))
        throw new Error("Chave inválida no backup legado.");
      JSON.parse(valor);
      if (chave.startsWith(prefixoConta)) itens.push([chave, valor]);
      else if (
        id === ID_CONTA_DEMONSTRACAO &&
        (chave.startsWith(`${PREFIXO}publico:`) ||
          chave.startsWith(`${PREFIXO}usuario:visitante:`))
      ) {
        const recurso = chave.slice(chave.lastIndexOf(":") + 1);
        if (!["usuarios", "sessao", "recuperacao"].includes(recurso))
          itemsPushUnico(itens, prefixoConta + recurso, valor);
      }
    }
  } else throw new Error("Versão de backup incompatível.");
  const s = armazenamento();
  for (const [chave, valor] of itens) {
    if (!substituir && (s ? s.getItem(chave) !== null : memoriaSSR.has(chave)))
      continue;
    if (s) s.setItem(chave, valor);
    else memoriaSSR.set(chave, valor);
  }
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("dadosOfflineAtualizados", { detail: { recurso: "*" } }),
    );
  return true;
}
function itemsPushUnico(itens, chave, valor) {
  if (!itens.some(([existente]) => existente === chave))
    itens.push([chave, valor]);
}

export function encerrarSessaoLocal() {
  gravar("sessao", null, false);
}

let ultimoId = 0;
export function novoIdNumerico() {
  ultimoId = Math.max(Date.now(), ultimoId + 1);
  return ultimoId;
}

export function gravarSeMudou(recurso, dados, privado = true) {
  const antigo = ler(recurso, null, privado);
  if (JSON.stringify(antigo) === JSON.stringify(dados)) return false;
  gravar(recurso, dados, privado);
  return true;
}

export function escutarDadosOffline(callback) {
  if (typeof window === "undefined") return () => {};
  const local = (evento) => callback(evento.detail?.recurso ?? "*");
  const outraAba = (evento) => {
    if (evento.key?.startsWith(PREFIXO)) callback("*");
  };
  window.addEventListener("dadosOfflineAtualizados", local);
  window.addEventListener("storage", outraAba);
  return () => {
    window.removeEventListener("dadosOfflineAtualizados", local);
    window.removeEventListener("storage", outraAba);
  };
}

export function resetConta({ turmas = false, confirmar = false } = {}) {
  if (typeof window === "undefined") return;
  if (
    confirmar &&
    !window.confirm("Resetar a conta de demonstração e voltar para o login?")
  )
    return;

  const s = armazenamento();
  if (!s) return;

  const sis = new Set(["usuarios", "sessao", "recuperacao"]);
  const prefixoDemo = `${PREFIXO}usuario:${ID_CONTA_DEMONSTRACAO}:`;
  const prefixoVisitante = `${PREFIXO}usuario:visitante:`;
  const prefixoPublico = `${PREFIXO}publico:`;
  const prefixoTurma = `${PREFIXO}turma:`;

  Object.keys(s).forEach((k) => {
    if (
      k.startsWith(prefixoDemo) ||
      k.startsWith(prefixoVisitante) ||
      (turmas && k.startsWith(prefixoTurma)) ||
      (k.startsWith(prefixoPublico) && !sis.has(k.slice(prefixoPublico.length)))
    ) {
      s.removeItem(k);
    }
  });
  s.removeItem("usuarioBloom");
  encerrarSessaoLocal();
  window.location.assign("/login");
}

if (typeof window !== "undefined") {
  window.resetConta = resetConta;

  if (!window.__atalhoResetContaRegistrado) {
    window.__atalhoResetContaRegistrado = true;
    const teclasPressionadas = new Set();

    const estaDigitando = (alvo) => {
      if (!(alvo instanceof HTMLElement)) return false;
      return (
        alvo.isContentEditable ||
        Boolean(alvo.closest('[contenteditable="true"]')) ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(alvo.tagName)
      );
    };

    window.addEventListener("keydown", (e) => {
      if (estaDigitando(e.target)) return;
      const tecla = e.key.toLowerCase();
      teclasPressionadas.add(tecla);

      if (teclasPressionadas.has("0") && teclasPressionadas.has("p")) {
        e.preventDefault();
        teclasPressionadas.clear();
        resetConta({ confirmar: true });
      }
    });

    window.addEventListener("keyup", (e) => {
      teclasPressionadas.delete(e.key.toLowerCase());
    });

    window.addEventListener("blur", () => {
      teclasPressionadas.clear();
    });
  }
}
