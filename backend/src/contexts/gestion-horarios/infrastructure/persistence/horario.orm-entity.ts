import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { HorarioTrabajo } from '../../domain/horario.domain';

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
