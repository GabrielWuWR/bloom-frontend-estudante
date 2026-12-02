import {
  sairDaConta,
  obterUsuarioLogado,
} from "../../../../js/Rotas_LOGIN/rotas_LOGIN.js";
import {
  iniciaisDoUsuario,
  fotoDoUsuario,
} from "../../../../js/_cache/perfil.js";
import { useState, useEffect, useRef, useId } from "react";
import { atualizarPerfilAluno } from "../../../../js/integracao/api.js";
import { useNavigate } from "react-router-dom";
import "./PerfilCard.css";
import "../../../../css/global.css";
import Icone from "../../Icone/Icone";
import iconeCalendario from "../../../../img/icones/calendarioIcone.svg";
import iconeRelogio from "../../../../img/icones/relogioIcone.svg";

function Relogio() {
  const [horaAtual, setHoraAtual] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setHoraAtual(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <h1>
      {horaAtual.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </h1>
  );
}

function PerfilCard({ foto }) {
  const navigate = useNavigate();
  const [usuarioSalvo, setUsuarioSalvo] = useState(
    () => obterUsuarioLogado() || {},
  );
  const dialogRef = useRef(null);
  const avatarRef = useRef(null);
  const salvandoRef = useRef(false);
  const contaEditorRef = useRef(null);
  const tituloId = useId();
  const [modo, setModo] = useState("menu");
  const [campos, setCampos] = useState({
    apelido: "",
    telefone: "",
    biografia: "",
  });
  const [arquivos, setArquivos] = useState({});
  const [previas, setPrevias] = useState({});
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const urls = {};
    for (const [campo, arquivo] of Object.entries(arquivos)) {
      if (arquivo) urls[campo] = URL.createObjectURL(arquivo);
    }
    setPrevias(urls);
    return () => Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
  }, [arquivos]);

  function fecharOpcoes() {
    if (salvandoRef.current) return;
    dialogRef.current?.close();
  }

  function abrirOpcoes() {
    if (!obterUsuarioLogado()) return;
    setModo("menu");
    setErro("");
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      const rect = avatarRef.current?.getBoundingClientRect();
      if (rect) {
        dialog.style.setProperty(
          "--perfil-menu-direita",
          `${Math.max(16, window.innerWidth - rect.right)}px`,
        );
        dialog.style.setProperty(
          "--perfil-menu-topo",
          `${Math.max(16, Math.min(rect.bottom + 10, window.innerHeight - 280))}px`,
        );
      }
      dialog.showModal();
    }
  }

  function abrirEditor() {
    const atual = obterUsuarioLogado();
    if (!atual) return;
    contaEditorRef.current = String(atual.id_usuario);
    setCampos({
      apelido: atual.apelido || "",
      telefone: atual.telefone || "",
      biografia: atual.biografia || "",
    });
    setArquivos({});
    setErro("");
    setModo("editar");
  }

  function escolherArquivo(campo, evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    if (
      !/\.(jpe?g|png|webp|gif)$/i.test(arquivo.name) ||
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        arquivo.type,
      ) ||
      arquivo.size === 0 ||
      arquivo.size > 15 * 1024 * 1024
    ) {
      setErro("Escolha uma imagem JPG, PNG, WEBP ou GIF de até 15 MB.");
      evento.target.value = "";
      setArquivos((anterior) => ({ ...anterior, [campo]: null }));
      return;
    }
    setErro("");
    setArquivos((anterior) => ({ ...anterior, [campo]: arquivo }));
  }

  async function salvarPerfil(evento) {
    evento.preventDefault();
    if (salvandoRef.current) return;
    const atual = obterUsuarioLogado();
    if (!atual || String(atual.id_usuario) !== contaEditorRef.current) {
      setErro("A sessão mudou. Feche e abra o editor novamente.");
      return;
    }
    const dados = new FormData();
    for (const [campo, valor] of Object.entries(campos)) {
      if (valor !== (atual[campo] || "")) dados.append(campo, valor.trim());
    }
    for (const [campo, arquivo] of Object.entries(arquivos)) {
      if (arquivo) dados.append(campo, arquivo);
    }
    if ([...dados.keys()].length === 0) {
      fecharOpcoes();
      return;
    }
    salvandoRef.current = true;
    setSalvando(true);
    setErro("");
    try {
      const atualizado = await atualizarPerfilAluno(dados);
      setUsuarioSalvo(atualizado);
      setFotoFalhou(false);
      dialogRef.current?.close();
    } catch (e) {
      setErro(e.message || "Não foi possível atualizar o perfil.");
    } finally {
      salvandoRef.current = false;
      setSalvando(false);
    }
  }

  const [fotoFalhou, setFotoFalhou] = useState(false);
  useEffect(() => {
    const carregar = () => {
      setUsuarioSalvo(obterUsuarioLogado() || {});
      setFotoFalhou(false);
    };
    const ouvir = (e) => {
      if (e.detail?.recurso === "sessao" || e.detail?.recurso === "*")
        carregar();
    };
    window.addEventListener("dadosOfflineAtualizados", ouvir);
    window.addEventListener("bloom:sessao", carregar);
    return () => {
      window.removeEventListener("dadosOfflineAtualizados", ouvir);
      window.removeEventListener("bloom:sessao", carregar);
    };
  }, []);

  const fotoFinal =
    fotoDoUsuario(usuarioSalvo) || (foto && !usuarioSalvo?.id ? foto : null);
  const letrasPerfil = iniciaisDoUsuario(usuarioSalvo);
  const fotoExibida =
    previas.foto_de_perfil || (fotoFinal && !fotoFalhou ? fotoFinal : null);
  const bannerExibido = previas.url_banner || usuarioSalvo.url_banner || "";

  const handleSair = () => {
    sairDaConta();
    localStorage.removeItem("usuarioBloom");
    sessionStorage.removeItem("animacaoHomeTocou");
    sessionStorage.removeItem("dadosHomeCarregados");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const escutarTeclado = (e) => {
      const pressionouAltS = e.altKey && e.key.toLowerCase() === "s";
      const pressionouCmdS = e.metaKey && e.key.toLowerCase() === "s";

      if (pressionouAltS || pressionouCmdS) {
        e.preventDefault();
        handleSair();
      }
    };

    window.addEventListener("keydown", escutarTeclado);
    return () => window.removeEventListener("keydown", escutarTeclado);
  }, []);

  const dataAtual = new Date();
  const dia = String(dataAtual.getDate()).padStart(2, "0");
  const mes = dataAtual
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "");
  const mesCapitalizado = mes.charAt(0).toUpperCase() + mes.slice(1);
  const ano = dataAtual.getFullYear();
  const dataFormatada = `${dia} ${mesCapitalizado} ${ano}`;

  let diaSemana = dataAtual.toLocaleDateString("pt-BR", { weekday: "long" });
  diaSemana = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);

  return (
    <div className="containerPerfil liquid">
      <div className="containerPerfilDados">
        <div className="itemPerfilContainer">
          <Icone
            imagem={iconeCalendario}
            largura={"2.5rem"}
            altura={"2.5rem"}
          />
          <div className="itemPerfil">
            <h1>{dataFormatada}</h1>
            <p>{diaSemana}</p>
          </div>
        </div>
        <div className="itemPerfilContainer hora">
          <Icone imagem={iconeRelogio} largura={"2.5rem"} altura={"2.5rem"} />
          <div className="itemPerfil">
            <Relogio />
          </div>
        </div>
      </div>

      <button
        type="button"
        ref={avatarRef}
        className="iconeFotoPerfil liquid perfil-aluno-gatilho"
        aria-label="Opções do perfil"
        aria-haspopup="dialog"
        onClick={abrirOpcoes}
      >
        {fotoFinal && !fotoFalhou ? (
          <img
            src={fotoFinal}
            alt="Foto do perfil"
            referrerPolicy="no-referrer"
            onError={() => setFotoFalhou(true)}
          />
        ) : (
          <span
            className="iniciaisFotoPerfil"
            role="img"
            aria-label={`Perfil de ${usuarioSalvo.nome || usuarioSalvo.apelido || "usuário"}`}
          >
            {letrasPerfil}
          </span>
        )}
        <span
          className="statusUserContainer"
          style={{ zIndex: 3 }}
          aria-hidden="true"
        />
      </button>

      <dialog
        ref={dialogRef}
        className={`perfil-aluno-dialog perfil-aluno-dialog--${modo}`}
        aria-labelledby={tituloId}
        onCancel={(e) => {
          if (salvandoRef.current) e.preventDefault();
        }}
        onClose={() => {
          setArquivos({});
          setErro("");
          setModo("menu");
          avatarRef.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) fecharOpcoes();
        }}
      >
        <div className="perfil-aluno-painel liquid">
          <header className="perfil-aluno-cabecalho">
            <div className="perfil-aluno-cabecalho-textos">
              <h2 id={tituloId}>
                {modo === "editar" ? "Editar perfil" : "Minha conta"}
              </h2>
              {modo === "editar" && (
                <p>Personalize como você aparece no Bloom</p>
              )}
            </div>

            <button
              type="button"
              className="perfil-aluno-fechar liquid"
              aria-label="Fechar"
              onClick={fecharOpcoes}
              disabled={salvando}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M7 7L17 17M17 7L7 17"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </header>

          {modo === "menu" ? (
            <div className="perfil-aluno-menu">
              <div className="perfil-aluno-menu-resumo liquid">
                <div className="perfil-aluno-menu-avatar">
                  {fotoFinal && !fotoFalhou ? (
                    <img
                      src={fotoFinal}
                      alt="Foto do perfil"
                      referrerPolicy="no-referrer"
                      onError={() => setFotoFalhou(true)}
                    />
                  ) : (
                    <span className="iniciaisFotoPerfil">{letrasPerfil}</span>
                  )}
                </div>

                <div className="perfil-aluno-menu-dados">
                  <strong>
                    {usuarioSalvo.apelido || usuarioSalvo.nome || "Estudante"}
                  </strong>
                  {usuarioSalvo.email && <span>{usuarioSalvo.email}</span>}
                </div>
              </div>

              <div className="perfil-aluno-menu-acoes">
                <button
                  type="button"
                  className="perfil-aluno-menu-botao liquid"
                  onClick={abrirEditor}
                >
                  <span
                    className="perfil-aluno-menu-icone containerVerde"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M4 20h4l10.5-10.5a2.12 2.12 0 0 0-3-3L5 17v3Z"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="perfil-aluno-menu-texto">
                    <strong>Editar perfil</strong>
                    <small>Foto, banner e informações</small>
                  </span>
                </button>

                <button
                  type="button"
                  className="perfil-aluno-menu-botao perfil-aluno-menu-botao--sair liquid"
                  onClick={() => {
                    fecharOpcoes();
                    handleSair();
                  }}
                >
                  <span
                    className="perfil-aluno-menu-icone perfil-aluno-menu-icone--sair"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="perfil-aluno-menu-texto">
                    <strong>Sair da conta</strong>
                    <small>Encerrar sessão atual</small>
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <form className="perfil-aluno-form" onSubmit={salvarPerfil}>
              <div className="perfil-aluno-midia liquid">
                <div className="perfil-aluno-banner-caixa">
                  {bannerExibido ? (
                    <img
                      className="perfil-aluno-banner"
                      src={bannerExibido}
                      alt="Banner do perfil"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="perfil-aluno-banner-placeholder">
                      Adicione um banner ao seu perfil
                    </span>
                  )}

                  <label className="perfil-aluno-upload-banner liquid">
                    <input
                      type="file"
                      className="perfil-aluno-input-arquivo"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => escolherArquivo("url_banner", e)}
                      disabled={salvando}
                    />
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="12"
                        cy="13"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                    </svg>
                    Alterar banner
                  </label>
                </div>

                <div className="perfil-aluno-identidade">
                  <div className="perfil-aluno-previa liquid">
                    {fotoExibida ? (
                      <img
                        src={fotoExibida}
                        alt="Foto do perfil"
                        referrerPolicy="no-referrer"
                        onError={() => {
                          if (!previas.foto_de_perfil) setFotoFalhou(true);
                        }}
                      />
                    ) : (
                      <span className="iniciaisFotoPerfil">{letrasPerfil}</span>
                    )}
                  </div>

                  <div className="perfil-aluno-identidade-texto">
                    <strong>{usuarioSalvo.nome || "Estudante"}</strong>
                    {usuarioSalvo.email && <span>{usuarioSalvo.email}</span>}
                  </div>

                  <label className="perfil-aluno-upload-foto liquid">
                    <input
                      type="file"
                      className="perfil-aluno-input-arquivo"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => escolherArquivo("foto_de_perfil", e)}
                      disabled={salvando}
                    />
                    Alterar foto
                  </label>
                </div>
              </div>

              <div className="perfil-aluno-grade">
                <label className="perfil-aluno-campo">
                  <span>Apelido</span>
                  <input
                    className="liquid"
                    value={campos.apelido}
                    maxLength={50}
                    placeholder="Como prefere ser chamado"
                    onChange={(e) =>
                      setCampos((c) => ({ ...c, apelido: e.target.value }))
                    }
                    disabled={salvando}
                  />
                </label>

                <label className="perfil-aluno-campo">
                  <span>Telefone</span>
                  <input
                    className="liquid"
                    type="tel"
                    value={campos.telefone}
                    maxLength={15}
                    placeholder="(00) 00000-0000"
                    onChange={(e) =>
                      setCampos((c) => ({ ...c, telefone: e.target.value }))
                    }
                    disabled={salvando}
                  />
                </label>
              </div>

              <label className="perfil-aluno-campo">
                <span className="perfil-aluno-campo-topo">
                  <span>Biografia</span>
                  <small>{campos.biografia.length}/255</small>
                </span>
                <textarea
                  className="liquid"
                  rows={3}
                  maxLength={255}
                  placeholder="Conte um pouco sobre você..."
                  value={campos.biografia}
                  onChange={(e) =>
                    setCampos((c) => ({ ...c, biografia: e.target.value }))
                  }
                  disabled={salvando}
                />
              </label>

              {erro && (
                <p className="perfil-aluno-erro liquid" role="alert">
                  {erro}
                </p>
              )}

              <div className="perfil-aluno-acoes">
                <button
                  type="button"
                  className="perfil-aluno-botao-cancelar liquid"
                  disabled={salvando}
                  onClick={() => {
                    setArquivos({});
                    setErro("");
                    setModo("menu");
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="perfil-aluno-botao-salvar containerVerde"
                  disabled={salvando}
                >
                  {salvando ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}

export default PerfilCard;