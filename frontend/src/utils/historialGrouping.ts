import { EntrenamientoRealizado } from '../types/domain';

export type AgrupacionHistorial = 'ninguna' | 'semana' | 'mes' | 'anio';

function inicioDeSemana(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Lunes como inicio de semana
  d.setDate(d.getDate() + diff);
  return d;
}

export function obtenerSemanaLunesADomingo(fecha: Date): { key: string; titulo: string } {
  const lunes = inicioDeSemana(fecha);
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  const key = `${lunes.getFullYear()}-${String(lunes.getMonth() + 1).padStart(2, '0')}-${String(lunes.getDate()).padStart(2, '0')}`;
  const dateFormat: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  };
  const titulo = `Lun ${lunes.toLocaleDateString('es-AR', dateFormat)} al Dom ${domingo.toLocaleDateString('es-AR', dateFormat)}`;
  return { key, titulo };
}

function capitalizar(texto: string): string {
  return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : texto;
}

export function agruparHistorial(
  historial: EntrenamientoRealizado[],
  agrupacion: AgrupacionHistorial,
): Array<{ key: string; titulo: string; sesiones: EntrenamientoRealizado[] }> {
  if (agrupacion === 'ninguna') {
    return historial.length > 0
      ? [{ key: 'todas', titulo: '', sesiones: historial }]
      : [];
  }

  const grupos = new Map<string, { titulo: string; sesiones: EntrenamientoRealizado[] }>();

  for (const h of historial) {
    const fecha = new Date(h.fecha);
    let key = '';
    let titulo = '';

    if (agrupacion === 'anio') {
      const year = fecha.getFullYear();
      key = String(year);
      titulo = `Año ${year}`;
    } else if (agrupacion === 'mes') {
      const year = fecha.getFullYear();
      const month = String(fecha.getMonth() + 1).padStart(2, '0');
      key = `${year}-${month}`;
      titulo = capitalizar(
        fecha.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }),
      );
    } else {
      const sem = obtenerSemanaLunesADomingo(fecha);
      key = sem.key;
      titulo = `Semana (${sem.titulo})`;
    }

    const actual = grupos.get(key) ?? { titulo, sesiones: [] };
    actual.sesiones.push(h);
    grupos.set(key, actual);
  }

  return [...grupos.entries()].map(([key, val]) => ({
    key,
    titulo: val.titulo,
    sesiones: val.sesiones,
  }));
}
