import React, { useEffect, useState } from "react";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho.jsx";
import { obterRegistrosDiario } from "../../js/Rotas_ESTUDAR/Registro_DIARIO/rotas_REGISTRO_DIARIO.js";
import { obterGruposAnotacoes } from "../../js/Rotas_ESTUDAR/Anotacoes/rotas_ANOTACOES.js";
import { obterTodasTarefasCalendario } from "../../js/Rotas_ORGANIZAR/Rotas_CALENDARIO.js";
import { escutarDadosOffline } from "../../js/_cache/storage.js";
import "./PainelOffline.css";

const MARCOS = [
  {
    titulo: "Começou a escrever",
    chave: "diario",
    meta: 1,
    descricao: "Faça seu primeiro registro no diário",
  },
  {
    titulo: "Sete momentos",
    chave: "diario",
    meta: 7,
    descricao: "Mantenha sete registros no seu diário",
  },
  {
    titulo: "Sua primeira ideia",
    chave: "anotacoes",
    meta: 1,
    descricao: "Crie uma anotação",
  },
  {
    titulo: "Coleção de ideias",
    chave: "anotacoes",
    meta: 10,
    descricao: "Junte dez anotações",
  },
  {
    titulo: "Primeira tarefa concluída",
    chave: "tarefas",
    meta: 1,
    descricao: "Conclua uma tarefa do calendário",
  },
  {
    titulo: "Organização em dia",
    chave: "tarefas",
    meta: 10,
    descricao: "Conclua dez tarefas do calendário",
  },
];
export default function Conquistas() {
  const [numeros, setNumeros] = useState({
    diario: 0,
    anotacoes: 0,
    tarefas: 0,
  });
  useEffect(() => {
    let ativa = true;
    const carregar = async () => {
      try {
        const [registros, tarefas] = await Promise.all([
          obterRegistrosDiario(),
          obterTodasTarefasCalendario(),
        ]);
        if (ativa)
          setNumeros({
            diario: registros.length,
            anotacoes: obterGruposAnotacoes().reduce(
              (s, g) => s + (g.anotacoes?.length || 0),
              0,
            ),
            tarefas: tarefas.filter((t) => t.concluida).length,
          });
      } catch (erro) {
        console.error("Não foi possível carregar as conquistas", erro);
      }
    };
    carregar();
    const parar = escutarDadosOffline((recurso) => {
      if (
        [
          "*",
          "registrosDiario",
          "gruposAnotacoes",
          "tarefasCalendario",
        ].includes(recurso)
      )
        carregar();
    });
    return () => {
      ativa = false;
      parar();
    };
  }, []);
  const desbloqueadas = MARCOS.filter((m) => numeros[m.chave] >= m.meta).length;
  return (
    <div className="paginaGeralOffline">
      <div className="containerSecao">
        <Cabecalho voltar />
      </div>
      <main className="conteudoPainelOffline">
        <section className="cartaoPainelOffline liquid">
          <h1>Suas conquistas</h1>
          <p>
            Marcos calculados a partir dos seus registros, anotações e tarefas
            locais — sem depender de uma API.
          </p>
          <strong>
            {desbloqueadas} de {MARCOS.length} conquistas alcançadas
          </strong>
        </section>
        <div className="gradePainelOffline">
          {MARCOS.map((m) => {
            const feitas = numeros[m.chave],
              concluida = feitas >= m.meta;
            return (
              <article
                key={m.titulo}
                className={`cartaoPainelOffline liquid ${!concluida ? "itemLido" : ""}`}
              >
                <h2>
                  {concluida ? "✓ " : ""}
                  {m.titulo}
                </h2>
                <p>{m.descricao}</p>
                <progress
                  max={m.meta}
                  value={Math.min(feitas, m.meta)}
                  style={{ width: "100%" }}
                />
                <p className="dataPainelOffline">
                  {Math.min(feitas, m.meta)} / {m.meta}
                  {concluida ? " · Concluída" : ""}
                </p>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
