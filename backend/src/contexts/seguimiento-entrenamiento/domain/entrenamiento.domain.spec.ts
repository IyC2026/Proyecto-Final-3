import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { EntrenamientoRealizado, RegistroEjercicio } from './entrenamiento.domain';

describe('Agregado EntrenamientoRealizado (R7, R11, R12, R13, R14)', () => {
  it('Rechaza entrenamiento realizado sin deportista o sin registros (R11, R12)', () => {
    expect(() =>
      EntrenamientoRealizado.registrar({
        deportistaId: 0,
        entrenadorId: 1,
        fecha: new Date().toISOString(),
        registros: [
          RegistroEjercicio.crear({
            ejercicioId: 1,
            seriesRealizadas: 3,
            repeticionesRealizadas: 10,
            cargaUtilizada: 50,
          }),
        ],
      }),
    ).toThrow(BusinessRuleViolationException);

    expect(() =>
      EntrenamientoRealizado.registrar({
        deportistaId: 5,
        entrenadorId: 1,
        fecha: new Date().toISOString(),
        registros: [],
      }),
    ).toThrow(BusinessRuleViolationException);
  });

  it('Permite iniciar sesión EN_PROGRESO y finalizarla a REALIZADO (R14)', () => {
    const sesion = EntrenamientoRealizado.iniciar({
      deportistaId: 5,
      entrenadorId: 1,
      rutinaId: 10,
      rutinaNombre: 'Fuerza A',
      fecha: '2026-11-24T12:00:00.000Z',
    });

    expect(sesion.estado).toBe('EN_PROGRESO');
    expect(sesion.registros).toHaveLength(0);

    expect(() => sesion.finalizar('Sin ejercicios', [])).toThrow(BusinessRuleViolationException);

    sesion.finalizar('Sesión completa', [
      RegistroEjercicio.crear({
        ejercicioId: 1,
        ejercicioNombre: 'Sentadilla',
        seriesRealizadas: 4,
        repeticionesRealizadas: 8,
        cargaUtilizada: 72.5,
        cargaObjetivoPlanificada: 60,
        unidadCarga: 'kg',
        molestias: 'Leve molestia lumbar',
      }),
    ]);

    expect(sesion.estado).toBe('REALIZADO');
    expect(sesion.registros[0].cargaUtilizada.valor).toBe(72.5);
    expect(sesion.registros[0].cargaObjetivoPlanificada).toBe(60);
    expect(sesion.registros[0].molestias).toBe('Leve molestia lumbar');
  });
});
