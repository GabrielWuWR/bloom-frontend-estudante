import "./CardSuaDenuncia.css";

function IconeCaso({ concluida }) {
  if (concluida) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.2L4.2 5.6v5.5c0 5 3.3 9.5 7.8 10.7 4.5-1.2 7.8-5.7 7.8-10.7V5.6L12 2.2zm3.7 7.5l-4.5 4.7a1 1 0 0 1-1.44 0l-2-2.05 1.44-1.4 1.28 1.32 3.78-3.95 1.44 1.38z"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M4.5 4.5A2.5 2.5 0 0 0 2 7v8.5A2.5 2.5 0 0 0 4.5 18H7v3l4.2-3h8.3a2.5 2.5 0 0 0 2.5-2.5V7a2.5 2.5 0 0 0-2.5-2.5h-15zm3.3 5h8.4v1.8H7.8V9.5zm0 3.4h5.6v1.8H7.8v-1.8z" />
    </svg>
  );
}

function IconeChatMini() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8.5L4 21.5V18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    </svg>
  );
}

function CardSuaDenuncia({ denuncia, onClick }) {
  const concluida = denuncia.status === "concluida";
  const qtdMensagens = Number(denuncia.novasMensagens) || 0;
  const temNovasMensagens = qtdMensagens > 0;

  const textoMensagens = temNovasMensagens
    ? `${qtdMensagens} ${qtdMensagens === 1 ? "nova mensagem" : "novas mensagens"}`
    : "Nenhuma nova mensagem";

  const subtituloEstado =
    denuncia.descricaoStatus ||
    (concluida
      ? "Atendimento encerrado"
      : "Acompanhamento ativo com a equipe");

  return (
    <button
      type="button"
      className={`cardSuaDenuncia liquid ${
        concluida ? "cardSuaDenuncia--concluida" : "cardSuaDenuncia--andamento"
      }`}
      onClick={() => onClick?.(denuncia)}
    >
      <div className="topoCardSuaDenuncia">
        <span
          className={`pillStatusSuaDenuncia ${
            concluida
              ? "pillStatusSuaDenuncia--concluida"
              : "pillStatusSuaDenuncia--andamento"
          }`}
        >
          <span className="pontoStatusSuaDenuncia" aria-hidden="true" />
          <span>{denuncia.statusTexto}</span>
        </span>

        <span className="dataCardSuaDenuncia">{denuncia.dataHora}</span>
      </div>

      <div className="corpoCardSuaDenuncia">
        <div
          className={`iconeCasoSuaDenuncia liquid ${
            concluida ? "concluida" : "andamento"
          }`}
        >
          <IconeCaso concluida={concluida} />
        </div>

        <div className="textosCasoSuaDenuncia">
          <span className="tituloCardSuaDenuncia" title={denuncia.titulo}>
            {denuncia.titulo}
          </span>
          <span className="subtituloCardSuaDenuncia">{subtituloEstado}</span>
        </div>

        <span className="botaoSetaSuaDenuncia liquid" aria-hidden="true">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
      </div>

      <div className="rodapeCardSuaDenuncia">
        <span
          className={`badgeMensagensSuaDenuncia ${
            temNovasMensagens ? "containerVerdeClaro ativo" : ""
          }`}
        >
          <IconeChatMini />
          <span>{textoMensagens}</span>
        </span>

        <span className="labelChatSuaDenuncia">
          {concluida ? "Ver resumo" : "Abrir chat"}
        </span>
      </div>
    </button>
  );
}

export default CardSuaDenuncia;