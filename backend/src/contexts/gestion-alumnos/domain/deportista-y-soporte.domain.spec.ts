import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { Usuario } from '../../acceso-usuarios/domain/usuario.domain';
import { Ejercicio } from '../../catalogo-ejercicios/domain/ejercicio.domain';
import { HorarioTrabajo } from '../../gestion-horarios/domain/horario.domain';
import { Deportista } from './deportista.domain';

describe('Entidades de Soporte: Deportista, Ejercicio, HorarioTrabajo y Usuario (R1, R2, R16)', () => {
  it('Deportista requiere entrenador responsable (R1) y soporta desvinculación/reactivación (R16)', () => {
    expect(() =>
      Deportista.crear({
        usuarioId: 1,
        entrenadorId: 0,
        nombre: 'Juan',
        email: 'juan@test.com',
      }),
    ).toThrow(BusinessRuleViolationException);

    const dep = Deportista.crear({
      id: 1,
      usuarioId: 2,
      entrenadorId: 10,
      nombre: 'Juan',
      email: 'juan@test.com',
      objetivo: 'Resistencia',
    });

    expect(dep.perteneceAEntrenador(10)).toBe(true);
    expect(dep.perteneceAEntrenador(99)).toBe(false);
    expect(dep.activo).toBe(true);

    dep.desvincular();
    expect(dep.activo).toBe(false);

    dep.reactivar();
    expect(dep.activo).toBe(true);
  });

  it('Ejercicio valida campos obligatorios y permite actualización', () => {
    expect(() => Ejercicio.crear({ nombre: '  ', grupoMuscular: 'Piernas' })).toThrow(
      BusinessRuleViolationException,
    );
    const ej = Ejercicio.crear({
      nombre: 'Peso muerto',
      descripcion: 'Convencional',
      grupoMuscular: 'Espalda baja',
    });
    ej.actualizar({ nombre: 'Peso muerto rumano', grupoMuscular: 'Isquiotibiales' });
    expect(ej.nombre).toBe('Peso muerto rumano');
    expect(ej.grupoMuscular).toBe('Isquiotibiales');
  });

  it('HorarioTrabajo valida formato HH:MM real y horaFin > horaInicio', () => {
    expect(() =>
      HorarioTrabajo.crear({
        entrenadorId: 1,
        diaSemana: 'Lunes',
        horaInicio: '25:00',
        horaFin: '26:00',
      }),
    ).toThrow(BusinessRuleViolationException);

    expect(() =>
      HorarioTrabajo.crear({
        entrenadorId: 1,
        diaSemana: 'Lunes',
        horaInicio: '14:00',
        horaFin: '12:00',
      }),
    ).toThrow(BusinessRuleViolationException);

    const h = HorarioTrabajo.crear({
      entrenadorId: 1,
      diaSemana: 'Martes',
      horaInicio: '08:00',
      horaFin: '12:30',
    });
    expect(h.horaInicio).toBe('08:00');
  });

  it('Usuario valida email y rol', () => {
    expect(() =>
      Usuario.crear({
        nombre: 'Test',
        email: 'email-invalido',
        passwordHash: 'hash',
        rol: 'DEPORTISTA',
      }),
    ).toThrow(BusinessRuleViolationException);
  });
});
