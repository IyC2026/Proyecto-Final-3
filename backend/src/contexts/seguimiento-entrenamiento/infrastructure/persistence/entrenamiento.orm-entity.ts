import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UnidadCarga } from '../../../../shared/domain/value-objects/carga.vo';
import {
  EntrenamientoRealizado,
  EstadoEntrenamiento,
  RegistroEjercicio,
} from '../../domain/entrenamiento.domain';

@Entity('entrenamientos_realizados')
export class EntrenamientoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'deportista_id', type: 'int' })
  deportistaId: number;

  @Column({ name: 'entrenador_id', type: 'int' })
  entrenadorId: number;

  @Column({ name: 'rutina_id', type: 'int', nullable: true })
  rutinaId: number | null;

  @Column({ name: 'rutina_nombre', type: 'varchar', length: 140, nullable: true })
  rutinaNombre: string | null;

  @Column({ type: 'varchar', length: 40 })
  fecha: string;

  @Column({ type: 'varchar', length: 20, default: 'REALIZADO' })
  estado: EstadoEntrenamiento;

  @Column({ type: 'text', default: '' })
  observaciones: string;

  @OneToMany(() => RegistroEjercicioOrmEntity, (r) => r.entrenamiento, {
    cascade: true,
    eager: true,
  })
  registros: RegistroEjercicioOrmEntity[];

  toDomain(): EntrenamientoRealizado {
    return EntrenamientoRealizado.registrar({
      id: this.id,
      deportistaId: this.deportistaId,
      entrenadorId: this.entrenadorId,
      rutinaId: this.rutinaId,
      rutinaNombre: this.rutinaNombre,
      fecha: this.fecha,
      estado: this.estado || 'REALIZADO',
      observaciones: this.observaciones,
      registros: (this.registros ?? []).map((r) => r.toDomain()),
    });
  }

  static fromDomain(e: EntrenamientoRealizado): EntrenamientoOrmEntity {
    const orm = new EntrenamientoOrmEntity();
    if (e.id) orm.id = e.id;
    orm.deportistaId = e.deportistaId;
    orm.entrenadorId = e.entrenadorId;
    orm.rutinaId = e.rutinaId;
    orm.rutinaNombre = e.rutinaNombre;
    orm.fecha = e.fecha.toISOString();
    orm.estado = e.estado;
    orm.observaciones = e.observaciones;
    orm.registros = e.registros.map((r) => RegistroEjercicioOrmEntity.fromDomain(r));
    return orm;
  }
}

@Entity('registros_ejercicio')
export class RegistroEjercicioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => EntrenamientoOrmEntity, (e) => e.registros, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'entrenamiento_id' })
  entrenamiento: EntrenamientoOrmEntity;

  @Column({ name: 'ejercicio_id', type: 'int' })
  ejercicioId: number;

  @Column({ name: 'ejercicio_nombre', type: 'varchar', length: 120 })
  ejercicioNombre: string;

  @Column({ type: 'varchar', length: 40, default: 'Día 1' })
  dia: string;

  @Column({ type: 'int', default: 1 })
  orden: number;

  @Column({ name: 'series_realizadas', type: 'int' })
  seriesRealizadas: number;

  @Column({ name: 'repeticiones_realizadas', type: 'int' })
  repeticionesRealizadas: number;

  @Column({ name: 'carga_utilizada', type: 'float' })
  cargaUtilizada: number;

  @Column({ name: 'unidad_carga', type: 'varchar', length: 20, default: 'kg' })
  unidadCarga: UnidadCarga;

  @Column({ name: 'carga_objetivo_planificada', type: 'float', nullable: true })
  cargaObjetivoPlanificada: number | null;

  @Column({ type: 'boolean', default: true })
  completado: boolean;

  @Column({ name: 'es_extra', type: 'boolean', default: false })
  esExtra: boolean;

  @Column({ type: 'varchar', length: 255, default: '' })
  molestias: string;

  toDomain(): RegistroEjercicio {
    return RegistroEjercicio.crear({
      ejercicioId: this.ejercicioId,
      ejercicioNombre: this.ejercicioNombre,
      dia: this.dia || 'Día 1',
      orden: this.orden || 1,
      seriesRealizadas: this.seriesRealizadas,
      repeticionesRealizadas: this.repeticionesRealizadas,
      cargaUtilizada: this.cargaUtilizada,
      unidadCarga: this.unidadCarga,
      cargaObjetivoPlanificada: this.cargaObjetivoPlanificada ?? null,
      completado: this.completado ?? true,
      esExtra: this.esExtra ?? false,
      molestias: this.molestias,
    });
  }

  static fromDomain(r: RegistroEjercicio): RegistroEjercicioOrmEntity {
    const orm = new RegistroEjercicioOrmEntity();
    orm.ejercicioId = r.ejercicioId;
    orm.ejercicioNombre = r.ejercicioNombre;
    orm.dia = r.dia;
    orm.orden = r.orden;
    orm.seriesRealizadas = r.seriesRealizadas.valor;
    orm.repeticionesRealizadas = r.repeticionesRealizadas.valor;
    orm.cargaUtilizada = r.cargaUtilizada.valor;
    orm.unidadCarga = r.cargaUtilizada.unidad;
    orm.cargaObjetivoPlanificada = r.cargaObjetivoPlanificada;
    orm.completado = r.completado;
    orm.esExtra = r.esExtra;
    orm.molestias = r.molestias;
    return orm;
  }
}
