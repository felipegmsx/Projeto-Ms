export function minutosDesdeMeiaNoite(horario: string): number {
  const [horas, minutos] = horario.split(":").map(Number);
  return horas * 60 + minutos;
}

export function formatarHorario(minutos: number): string {
  const horasFormatadas = String(Math.floor(minutos / 60)).padStart(2, "0");
  const minutosFormatados = String(minutos % 60).padStart(2, "0");
  return [horasFormatadas, minutosFormatados].join(":");
}
