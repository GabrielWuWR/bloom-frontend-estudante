import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho.jsx";
import { obterTodasTarefasCalendario } from "../../js/Rotas_ORGANIZAR/Rotas_CALENDARIO.js";
import { escutarDadosOffline, ler, gravar } from "../../js/_cache/storage.js";
import "./PainelOffline.css";

export default function Notificacoes() {
  const navegar = useNavigate();
  const [tarefas, setTarefas] = useState([]);
  const [lidas, setLidas] = useState(() => ler("notificacoesLidas", []));
  useEffect(() => {
    let ativa = true;
    const carregar = () =>
      obterTodasTarefasCalendario()
        .then((lista) => {
          if (ativa) setTarefas(lista);
        })
        .catch(console.error);
    carregar();
    const parar = escutarDadosOffline((recurso) => {
      if (recurso === "*" || recurso === "tarefasCalendario") carregar();
      if (recurso === "*" || recurso === "notificacoesLidas")
        setLidas(ler("notificacoesLidas", []));
    });
    return () => {
      ativa = false;
      parar();
    };
  }, []);
  const pendentes = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      hoje.getDate(),
    );
    const limite = new Date(inicio);
    limite.setDate(inicio.getDate() + 8);
    return tarefas
      .filter((t) => {
        const data = t.data && new Date(`${t.data}T12:00:00`);
        return !t.concluida && data && data < limite;
      })
      .sort((a, b) =>
        `${a.data} ${a.horario || ""}`.localeCompare(
          `${b.data} ${b.horario || ""}`,
        ),
      );
  }, [tarefas]);
  const marcarLida = (id) => {
    const novas = [...new Set([...lidas, String(id)])];
    setLidas(novas);
    gravar("notificacoesLidas", novas);
  };
  return (
    <div className="paginaGeralOffline">
      <div className="containerSecao">
        <Cabecalho voltar />
      </div>
      <main className="conteudoPainelOffline">
        <section className="cartaoPainelOffline liquid">
          <h1>Notificações</h1>
          <p>
            Compromissos pendentes ou atrasados do seu calendário, atualizados
            com os dados salvos neste navegador.
          </p>
        </section>
        {pendentes.length === 0 && (
          <section className="cartaoPainelOffline liquid">
            <p>Nenhum compromisso pendente ou atrasado encontrado.</p>
          </section>
        )}
        {pendentes.map((t) => {
          const lida = lidas.includes(String(t.id));
          return (
            <article
              key={t.id}
              className={`cartaoPainelOffline liquid ${lida ? "itemLido" : ""}`}
            >
              <p className="dataPainelOffline">
                {new Date(`${t.data}T12:00:00`).toLocaleDateString("pt-BR")}{" "}
                {t.horario || ""}{" "}
                {t.data < new Date().toLocaleDateString("en-CA")
                  ? "· Atrasada"
                  : ""}
              </p>
              <h2>{t.nome || t.titulo || "Compromisso"}</h2>
              <p>{t.descricao || "Confira esta tarefa no calendário."}</p>
              <div className="acoesPainelOffline">
                <button
                  type="button"
                  className="containerVerde"
                  onClick={() => {
                    marcarLida(t.id);
                    navegar(
                      `/estudar/calendario?data=${encodeURIComponent(t.data)}`,
                    );
                  }}
                >
                  Abrir no calendário
                </button>
                {!lida && (
                  <button
                    type="button"
                    className="liquid"
                    onClick={() => marcarLida(t.id)}
                  >
                    Marcar como lida
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
}
