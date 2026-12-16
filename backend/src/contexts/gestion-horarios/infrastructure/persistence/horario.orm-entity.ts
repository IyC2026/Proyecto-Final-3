import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { HorarioTrabajo, ReservaTurno } from '../../domain/horario.domain';

@Entity('horarios_trabajo')
export class HorarioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'entrenador_id', type: 'int' })
  entrenadorId: number;

  @Column({ name: 'dia_semana', type: 'varchar', length: 30 })
  diaSemana: string;

  @Column({ name: 'hora_inicio', type: 'varchar', length: 10 })
  horaInicio: string;

  @Column({ name: 'hora_fin', type: 'varchar', length: 10 })
  horaFin: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  notas: string;

  toDomain(): HorarioTrabajo {
    return HorarioTrabajo.crear({
      id: this.id,
      entrenadorId: this.entrenadorId,
      diaSemana: this.diaSemana,
      horaInicio: this.horaInicio,
      horaFin: this.horaFin,
      notas: this.notas,
    });
  }

  static fromDomain(h: HorarioTrabajo): HorarioOrmEntity {
    const orm = new HorarioOrmEntity();
    if (h.id) orm.id = h.id;
    orm.entrenadorId = h.entrenadorId;
    orm.diaSemana = h.diaSemana;
    orm.horaInicio = h.horaInicio;
    orm.horaFin = h.horaFin;
    orm.notas = h.notas;
    return orm;
  }
}

@Entity('reservas_turnos')
export class ReservaTurnoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'horario_id', type: 'int' })
  horarioId: number;

  @Column({ name: 'deportista_id', type: 'int' })
  deportistaId: number;

  @Column({ name: 'deportista_nombre', type: 'varchar', length: 120 })
  deportistaNombre: string;

  @Column({ name: 'semana_inicio', type: 'varchar', length: 12 })
  semanaInicio: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  toDomain(): ReservaTurno {
    return ReservaTurno.crear({
      id: this.id,
      horarioId: this.horarioId,
      deportistaId: this.deportistaId,
      deportistaNombre: this.deportistaNombre,
      semanaInicio: this.semanaInicio,
      createdAt: this.createdAt,
    });
  }

  static fromDomain(r: ReservaTurno): ReservaTurnoOrmEntity {
    const orm = new ReservaTurnoOrmEntity();
    if (r.id) orm.id = r.id;
    orm.horarioId = r.horarioId;
    orm.deportistaId = r.deportistaId;
    orm.deportistaNombre = r.deportistaNombre;
    orm.semanaInicio = r.semanaInicio;
    return orm;
  }
}
