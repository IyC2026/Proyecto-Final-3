import { useMemo, useState } from 'react';
import { PuntoEvolucion } from '../types/domain';

interface Props {
  puntos: PuntoEvolucion[];
}

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function toLocalDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function CalendarioSesiones({ puntos }: Props) {
  const ahora = new Date();
  const [anio, setAnio] = useState(ahora.getFullYear());
  const [mes, setMes] = useState(ahora.getMonth()); // 0..11

  const resumenPorDia = useMemo(() => {
    const mapa = new Map<string, { volumen: number; ejercicios: number }>();
    for (const p of puntos) {
      const key = toLocalDateKey(new Date(p.fecha));
      const prev = mapa.get(key) ?? { volumen: 0, ejercicios: 0 };
      mapa.set(key, {
        volumen: Math.round((prev.volumen + p.volumenTotal) * 100) / 100,
        ejercicios: prev.ejercicios + 1,
      });
    }
    return mapa;
  }, [puntos]);

  const primerDiaMes = new Date(anio, mes, 1);
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();
  // Convertir getDay() (0=Dom..6=Sab) a índice Lunes=0..Domingo=6
  const offsetInicio = primerDiaMes.getDay() === 0 ? 6 : primerDiaMes.getDay() - 1;

  const celdas: Array<{ dia: number | null; key: string | null }> = [];
  for (let i = 0; i < offsetInicio; i++) {
    celdas.push({ dia: null, key: null });
  }
  for (let d = 1; d <= diasEnMes; d++) {
    const fecha = new Date(anio, mes, d);
    celdas.push({ dia: d, key: toLocalDateKey(fecha) });
  }

  let diasEntrenadosMes = 0;
  for (const c of celdas) {
    if (c.key && resumenPorDia.has(c.key)) diasEntrenadosMes++;
  }

  const tituloMes = new Date(anio, mes, 1).toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  });
  const tituloCapitalizado = tituloMes.charAt(0).toUpperCase() + tituloMes.slice(1);

  const moverMes = (delta: number) => {
    const siguiente = new Date(anio, mes + delta, 1);
    setAnio(siguiente.getFullYear());
    setMes(siguiente.getMonth());
  };

  return (
    <div className="chart-box" style={{ marginBottom: 18 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div>
          <strong style={{ fontSize: 13, color: '#334155' }}>
            Cuadrícula de días entrenados — {tituloCapitalizado}
          </strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            {diasEntrenadosMes} día(s) con sesión registrada en este mes
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button type="button" className="secondary" onClick={() => moverMes(-1)}>
            ◀ Mes ant.
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setAnio(ahora.getFullYear());
              setMes(ahora.getMonth());
            }}
          >
            Hoy
          </button>
          <button type="button" className="secondary" onClick={() => moverMes(1)}>
            Mes sig. ▶
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {DIAS_SEMANA.map((d) => (
          <div key={d} className="calendar-header">
            {d}
          </div>
        ))}
        {celdas.map((c, idx) => {
          if (!c.dia || !c.key) {
            return <div key={`empty-${idx}`} className="calendar-cell empty" />;
          }
          const info = resumenPorDia.get(c.key);
          const entrenado = Boolean(info);
          return (
            <div
              key={c.key}
              className={`calendar-cell ${entrenado ? 'trained' : ''}`}
              title={
                info
                  ? `${c.key}: ${info.ejercicios} ejercicio(s), ${info.volumen.toLocaleString()} kg movidos`
                  : `${c.key}: sin sesión`
              }
            >
              <span>{c.dia}</span>
              {info && <small>{info.volumen.toLocaleString()} kg</small>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
