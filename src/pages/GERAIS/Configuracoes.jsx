import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho.jsx";
import {
  exportarBackupLocal,
  importarBackupLocal,
  ehContaDemonstracao,
} from "../../js/_cache/storage.js";
import {
  obterUsuarioLogado,
  sairDaConta,
} from "../../js/Rotas_LOGIN/rotas_LOGIN.js";
import "./PainelOffline.css";

export default function Configuracoes() {
  const inputBackup = useRef(null);
  const navegar = useNavigate();
  const [aviso, setAviso] = useState("");
  const usuario = obterUsuarioLogado();

  const exportar = () => {
    try {
      const texto = exportarBackupLocal();
      const arquivo = new Blob([texto], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(arquivo);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bloom-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      setAviso("Backup gerado. Guarde o arquivo em um lugar seguro.");
    } catch (erro) {
      setAviso(erro.message || "Não foi possível exportar o backup.");
    }
  };

  const importar = async (evento) => {
    const arquivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!arquivo) return;
    if (
      !window.confirm(
        "Restaurar este backup? As informações existentes com as mesmas chaves serão substituídas.",
      )
    )
      return;
    try {
      if (arquivo.size > 20 * 1024 * 1024)
        throw new Error("Arquivo muito grande (limite de 20 MB).");
      importarBackupLocal(await arquivo.text(), true);
      setAviso(
        "Backup restaurado com sucesso. Recarregue as telas para revisar os dados.",
      );
    } catch (erro) {
      setAviso(erro.message || "O arquivo não é um backup válido.");
    }
  };

  const sair = () => {
    sairDaConta();
    localStorage.removeItem("usuarioBloom");
    sessionStorage.removeItem("animacaoHomeTocou");
    sessionStorage.removeItem("dadosHomeCarregados");
    navegar("/login", { replace: true });
  };

  return (
    <div className="paginaGeralOffline">
      <div className="containerSecao">
        <Cabecalho voltar titulo="Configurações" />
      </div>
      <main className="conteudoPainelOffline">
        <section className="cartaoPainelOffline liquid">
          <h1>Configurações e dados locais</h1>
          <p>
            Este modo offline salva os dados somente neste navegador. Eles não
            são sincronizados entre aparelhos.
          </p>
          <p>
            <strong>Perfil atual:</strong>{" "}
            {usuario?.apelido || usuario?.nome || usuario?.email || "Visitante"}
            {ehContaDemonstracao() ? " (demonstração)" : ""}
          </p>
        </section>
        <section className="cartaoPainelOffline liquid">
          <h2>Backup das suas informações</h2>
          <p>
            Exporte apenas os registros, anotações, tarefas e outros dados deste
            perfil. Backups de uma conta não são restaurados em outra. O arquivo
            pode conter informações pessoais: não o compartilhe.
          </p>
          <div className="acoesPainelOffline">
            <button type="button" className="containerVerde" onClick={exportar}>
              Exportar backup (.json)
            </button>
            <button
              type="button"
              className="liquid"
              onClick={() => inputBackup.current?.click()}
            >
              Importar backup
            </button>
            <input
              ref={inputBackup}
              type="file"
              accept="application/json,.json"
              style={{ display: "none" }}
              onChange={importar}
            />
          </div>
        </section>
        <section className="cartaoPainelOffline liquid">
          <h2>Sessão</h2>
          <p>
            Ao sair da conta, as informações salvas neste navegador permanecem
            para uma próxima entrada.
          </p>
          <button type="button" className="liquid" onClick={sair}>
            Sair da conta
          </button>
        </section>
        {aviso && (
          <p role="status" className="avisoPainelOffline">
            {aviso}
          </p>
        )}
      </main>
    </div>
  );
}
