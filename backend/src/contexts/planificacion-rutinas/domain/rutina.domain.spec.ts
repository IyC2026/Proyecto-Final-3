import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { EjercicioPlanificado, Rutina } from './rutina.domain';

describe('Agregado Rutina y AdaptacionIndividual (R4, R5, R6, R8, R9, R10, R17, R19)', () => {
  const crearEjercicio = (orden = 1, carga = 60, ejercicioId = 1, dia = 'Día 1') =>
    EjercicioPlanificado.crear({
      ejercicioId,
      ejercicioNombre: 'Sentadilla',
      dia,
      series: 4,
      repeticiones: 8,
      cargaObjetivo: carga,
      unidadCarga: 'kg',
      orden,
    });

  it('Rechaza rutina sin nombre o sin ejercicios (R4)', () => {
    expect(() =>
      Rutina.crear({ nombre: '   ', entrenadorId: 1, ejercicios: [crearEjercicio()] }),
    ).toThrow(BusinessRuleViolationException);

    expect(() =>
      Rutina.crear({ nombre: 'Fuerza', entrenadorId: 1, ejercicios: [] }),
    ).toThrow(BusinessRuleViolationException);
  });

  it('Ordena ejercicios por posición y rechaza órdenes duplicados o <= 0 (R19)', () => {
    const r = Rutina.crear({
      id: 1,
      nombre: 'Full Body',
      entrenadorId: 1,
      ejercicios: [crearEjercicio(3), crearEjercicio(1), crearEjercicio(2)],
    });
    expect(r.ejercicios.map((e) => e.orden)).toEqual([1, 2, 3]);

    expect(() =>
      Rutina.crear({
        nombre: 'Orden Duplicado',
        entrenadorId: 1,
        ejercicios: [crearEjercicio(1), crearEjercicio(1, 50, 2)],
      }),
    ).toThrow(BusinessRuleViolationException);

    // Mismo orden #1 en días distintos SÍ es válido
    const multiDia = Rutina.crear({
      nombre: 'Split 2 Días',
      entrenadorId: 1,
      ejercicios: [crearEjercicio(1, 60, 1, 'Día 1'), crearEjercicio(1, 45, 2, 'Día 2')],
    });
    expect(multiDia.ejercicios).toHaveLength(2);
    expect(multiDia.ejercicios[1].dia).toBe('Día 2');

    expect(() => crearEjercicio(0)).toThrow(BusinessRuleViolationException);
  });

  it('Adaptar y actualizar adaptación no modifica la rutina base ni otras adaptaciones (R8, R10)', () => {
    const base = Rutina.crear({
      id: 10,
      nombre: 'Fuerza A',
      entrenadorId: 1,
      ejercicios: [crearEjercicio(1, 60)],
    });

    const adaptacionD1 = base.adaptarParaDeportista(101, [crearEjercicio(1, 75)], 'Subir carga');
    const adaptacionD2 = base.adaptarParaDeportista(102);

    adaptacionD1.actualizar([crearEjercicio(1, 82.5)], 'Progresión semana 2');

    expect(base.ejercicios[0].cargaObjetivo.valor).toBe(60);
    expect(adaptacionD1.ejercicios[0].cargaObjetivo.valor).toBe(82.5);
    expect(adaptacionD1.notas).toBe('Progresión semana 2');
    expect(adaptacionD2.ejercicios[0].cargaObjetivo.valor).toBe(60);
    expect(adaptacionD1.deportistaId).toBe(101);
    expect(adaptacionD2.deportistaId).toBe(102);
  });
});
