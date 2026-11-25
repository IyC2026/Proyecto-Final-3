import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';

const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class HorarioTrabajo {
  private constructor(
    public readonly id: number | null,
    public readonly entrenadorId: number,
    public readonly diaSemana: string,
    public readonly horaInicio: string,
    public readonly horaFin: string,
    public readonly notas: string,
  ) {}

  public static crear(params: {
    id?: number | null;
    entrenadorId: number;
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    notas?: string;
  }): HorarioTrabajo {
    const dia = params.diaSemana?.trim();
    if (!dia) {
      throw new BusinessRuleViolationException('El día de la semana es obligatorio.');
    }
    if (!HORA_REGEX.test(params.horaInicio) || !HORA_REGEX.test(params.horaFin)) {
      throw new BusinessRuleViolationException(
        'El formato de hora debe ser HH:MM válido (00:00 a 23:59).',
      );
    }
    if (params.horaFin <= params.horaInicio) {
      throw new BusinessRuleViolationException(
        'La hora de fin debe ser posterior a la hora de inicio.',
      );
    }
    return new HorarioTrabajo(
      params.id ?? null,
      params.entrenadorId,
      dia,
      params.horaInicio,
      params.horaFin,
      params.notas?.trim() ?? '',
    );
  }
}

export interface IHorarioRepository {
  findByEntrenadorId(entrenadorId: number): Promise<HorarioTrabajo[]>;
  findById(id: number): Promise<HorarioTrabajo | null>;
  save(horario: HorarioTrabajo): Promise<HorarioTrabajo>;
  delete(id: number): Promise<void>;
}
export const HORARIO_REPOSITORY = Symbol('IHorarioRepository');
