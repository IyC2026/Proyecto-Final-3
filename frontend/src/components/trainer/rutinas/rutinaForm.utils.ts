export const DIAS_SUGERIDOS = ['Día 1', 'Día 2', 'Día 3', 'Día 4', 'Día 5', 'Día 6', 'Día 7'];

export function normalizarDia(dia?: string) {
  if (!dia) return 'Día 1';
  if (DIAS_SUGERIDOS.includes(dia)) return dia;
  const num = dia.replace(/^Día\s+/i, '').trim();
  const candidato = `Día ${num}`;
  return DIAS_SUGERIDOS.includes(candidato) ? candidato : 'Día 1';
}
