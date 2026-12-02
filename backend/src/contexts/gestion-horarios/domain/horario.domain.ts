import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';

const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const FECHA_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function obtenerLunesDeSemana(fecha: Date): string {
  const d = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export function sumarDiasIso(fechaIso: string, dias: number): string {
  const [y, m, d] = fechaIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + dias);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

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

export class ReservaTurno {
  private constructor(
    public readonly id: number | null,
    public readonly horarioId: number,
    public readonly deportistaId: number,
    public readonly deportistaNombre: string,
    public readonly semanaInicio: string,
    public readonly createdAt: Date,
  ) {}

  public static crear(params: {
    id?: number | null;
    horarioId: number;
    deportistaId: number;
    deportistaNombre: string;
    semanaInicio: string;
    createdAt?: Date;
    validarSemana?: boolean;
    fechaReferencia?: Date;
  }): ReservaTurno {
    const semana = params.semanaInicio?.trim();
    if (!FECHA_ISO_REGEX.test(semana)) {
      throw new BusinessRuleViolationException('La semana debe tener formato YYYY-MM-DD.');
    }
    if (params.validarSemana) {
      const lunesActual = obtenerLunesDeSemana(params.fechaReferencia ?? new Date());
      const lunesProxima = sumarDiasIso(lunesActual, 7);
      if (semana !== lunesActual && semana !== lunesProxima) {
        throw new BusinessRuleViolationException(
          'Solo se pueden pedir turnos para la semana actual o la próxima semana.',
        );
      }
    }
    return new ReservaTurno(
      params.id ?? null,
      params.horarioId,
      params.deportistaId,
      params.deportistaNombre?.trim() || 'Deportista',
      semana,
      params.createdAt ?? new Date(),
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

export interface IReservaTurnoRepository {
  findByHorarioIds(horarioIds: number[]): Promise<ReservaTurno[]>;
  findById(id: number): Promise<ReservaTurno | null>;
  findByDeportistaHorarioSemana(
    deportistaId: number,
    horarioId: number,
    semanaInicio: string,
  ): Promise<ReservaTurno | null>;
  save(reserva: ReservaTurno): Promise<ReservaTurno>;
  delete(id: number): Promise<void>;
  deleteByHorarioId(horarioId: number): Promise<void>;
}
export const RESERVA_TURNO_REPOSITORY = Symbol('IReservaTurnoRepository');
