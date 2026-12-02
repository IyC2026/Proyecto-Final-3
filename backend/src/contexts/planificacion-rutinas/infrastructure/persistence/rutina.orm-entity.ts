import { Column, Entity, OneToMany, ManyToOne, JoinColumn, PrimaryGeneratedColumn } from 'typeorm';
import { UnidadCarga } from '../../../../shared/domain/value-objects/carga.vo';
import {
  AdaptacionIndividual,
  EjercicioPlanificado,
  Rutina,
} from '../../domain/rutina.domain';

@Entity('rutinas')
export class RutinaOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 140 })
  nombre: string;

  @Column({ type: 'text', default: '' })
  descripcion: string;

  @Column({ name: 'entrenador_id', type: 'int' })
  entrenadorId: number;

  @Column({ name: 'es_base', type: 'boolean', default: true })
  esBase: boolean;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => EjercicioPlanificadoOrmEntity, (e) => e.rutina, {
    cascade: true,
    eager: true,
  })
  ejercicios: EjercicioPlanificadoOrmEntity[];

  toDomain(): Rutina {
    return Rutina.crear({
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      entrenadorId: this.entrenadorId,
      esBase: this.esBase,
      activo: this.activo ?? true,
      ejercicios: (this.ejercicios ?? []).map((e) => e.toDomain()),
    });
  }

  static fromDomain(r: Rutina): RutinaOrmEntity {
    const orm = new RutinaOrmEntity();
    if (r.id) orm.id = r.id;
    orm.nombre = r.nombre;
    orm.descripcion = r.descripcion;
    orm.entrenadorId = r.entrenadorId;
    orm.esBase = r.esBase;
    orm.activo = r.activo;
    orm.ejercicios = r.ejercicios.map((e) => EjercicioPlanificadoOrmEntity.fromDomain(e));
    return orm;
  }
}

@Entity('ejercicios_planificados')
export class EjercicioPlanificadoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => RutinaOrmEntity, (r) => r.ejercicios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rutina_id' })
  rutina: RutinaOrmEntity;

  @Column({ name: 'ejercicio_id', type: 'int' })
  ejercicioId: number;

  @Column({ name: 'ejercicio_nombre', type: 'varchar', length: 120 })
  ejercicioNombre: string;

  @Column({ type: 'varchar', length: 40, default: 'Día 1' })
  dia: string;

  @Column({ type: 'int' })
  series: number;

  @Column({ type: 'int' })
  repeticiones: number;

  @Column({ name: 'carga_objetivo', type: 'float' })
  cargaObjetivo: number;

  @Column({ name: 'unidad_carga', type: 'varchar', length: 20, default: 'kg' })
  unidadCarga: UnidadCarga;

  @Column({ type: 'int' })
  orden: number;

  @Column({ type: 'varchar', length: 255, default: '' })
  nota: string;

  toDomain(): EjercicioPlanificado {
    return EjercicioPlanificado.crear({
      ejercicioId: this.ejercicioId,
      ejercicioNombre: this.ejercicioNombre,
      dia: this.dia || 'Día 1',
      series: this.series,
      repeticiones: this.repeticiones,
      cargaObjetivo: this.cargaObjetivo,
      unidadCarga: this.unidadCarga,
      orden: this.orden,
      nota: this.nota ?? '',
    });
  }

  static fromDomain(e: EjercicioPlanificado): EjercicioPlanificadoOrmEntity {
    const orm = new EjercicioPlanificadoOrmEntity();
    orm.ejercicioId = e.ejercicioId;
    orm.ejercicioNombre = e.ejercicioNombre;
    orm.dia = e.dia;
    orm.series = e.series.valor;
    orm.repeticiones = e.repeticiones.valor;
    orm.cargaObjetivo = e.cargaObjetivo.valor;
    orm.unidadCarga = e.cargaObjetivo.unidad;
    orm.orden = e.orden;
    orm.nota = e.nota;
    return orm;
  }
}

@Entity('adaptaciones_individuales')
export class AdaptacionOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'rutina_base_id', type: 'int' })
  rutinaBaseId: number;

  @Column({ name: 'rutina_nombre', type: 'varchar', length: 140 })
  rutinaNombre: string;

  @Column({ name: 'deportista_id', type: 'int' })
  deportistaId: number;

  @Column({ name: 'entrenador_id', type: 'int' })
  entrenadorId: number;

  @Column({ type: 'text', default: '' })
  notas: string;

  @Column({ type: 'boolean', default: true })
  activa: boolean;

  @Column({ name: 'fecha_asignacion', type: 'varchar', length: 40, nullable: true })
  fechaAsignacion: string | null;

  @Column({ name: 'fecha_desasignacion', type: 'varchar', length: 40, nullable: true })
  fechaDesasignacion: string | null;

  @Column({ name: 'ejercicios_json', type: 'text' })
  ejerciciosJson: string;

  toDomain(): AdaptacionIndividual {
    const parsed = JSON.parse(this.ejerciciosJson) as Array<{
      ejercicioId: number;
      ejercicioNombre: string;
      dia?: string;
      series: number;
      repeticiones: number;
      cargaObjetivo: number;
      unidadCarga: UnidadCarga;
      orden: number;
      nota?: string;
    }>;
    return AdaptacionIndividual.crear({
      id: this.id,
      rutinaBaseId: this.rutinaBaseId,
      rutinaNombre: this.rutinaNombre,
      deportistaId: this.deportistaId,
      entrenadorId: this.entrenadorId,
      notas: this.notas,
      activa: this.activa ?? true,
      fechaAsignacion: this.fechaAsignacion ?? null,
      fechaDesasignacion: this.fechaDesasignacion ?? null,
      ejercicios: parsed.map((p) => EjercicioPlanificado.crear(p)),
    });
  }

  static fromDomain(a: AdaptacionIndividual): AdaptacionOrmEntity {
    const orm = new AdaptacionOrmEntity();
    if (a.id) orm.id = a.id;
    orm.rutinaBaseId = a.rutinaBaseId;
    orm.rutinaNombre = a.rutinaNombre;
    orm.deportistaId = a.deportistaId;
    orm.entrenadorId = a.entrenadorId;
    orm.notas = a.notas;
    orm.activa = a.activa;
    orm.fechaAsignacion = a.fechaAsignacion;
    orm.fechaDesasignacion = a.fechaDesasignacion;
    orm.ejerciciosJson = JSON.stringify(
      a.ejercicios.map((e) => ({
        ejercicioId: e.ejercicioId,
        ejercicioNombre: e.ejercicioNombre,
        dia: e.dia,
        series: e.series.valor,
        repeticiones: e.repeticiones.valor,
        cargaObjetivo: e.cargaObjetivo.valor,
        unidadCarga: e.cargaObjetivo.unidad,
        orden: e.orden,
        nota: e.nota,
      })),
    );
    return orm;
  }
}
