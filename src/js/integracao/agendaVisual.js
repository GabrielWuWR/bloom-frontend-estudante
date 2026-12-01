export function selecionarAgenda(aulas, agora = new Date()) {
  const data = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
  const hora = `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
  const lista = (Array.isArray(aulas) ? aulas : [])
    .filter(
      (a) =>
        a.data && a.horarioInicio && a.horarioFim && a.status !== "cancelada",
    )
    .sort((a, b) =>
      `${a.data}T${a.horarioInicio}`.localeCompare(
        `${b.data}T${b.horarioInicio}`,
      ),
    );
  const atual = lista.find(
    (a) => a.data === data && a.horarioInicio <= hora && hora < a.horarioFim,
  );
  const proxima = lista.find(
    (a) => a.data > data || (a.data === data && a.horarioInicio > hora),
  );
  const intervalo = lista
    .filter((a) => a.data === data)
    .flatMap((a) => a.intervalos || [])
    .find(
      (i) =>
        String(i.horario_inicio).slice(0, 5) <= hora &&
        hora < String(i.horario_fim).slice(0, 5),
    );
  if (!atual && intervalo)
    return {
      materia: "Intervalo",
      data,
      horarioInicio: String(intervalo.horario_inicio).slice(0, 5),
      horarioFim: String(intervalo.horario_fim).slice(0, 5),
      proximaAula: proxima,
    };
  if (atual) return { ...atual, proximaAula: proxima };
  if (proxima)
    return {
      ...proxima,
      materia: "Próxima aula: " + proxima.materia,
      proximaAula: proxima,
    };
  return null;
}
