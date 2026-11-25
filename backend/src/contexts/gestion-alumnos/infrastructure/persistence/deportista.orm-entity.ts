import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Deportista } from '../../domain/deportista.domain';

@Entity('deportistas')
export class DeportistaOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'usuario_id', type: 'int' })
  usuarioId: number;

  @Column({ name: 'entrenador_id', type: 'int' })
  entrenadorId: number;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'varchar', length: 160 })
  email: string;

  @Column({ type: 'varchar', length: 255, default: 'General' })
  objetivo: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  toDomain(): Deportista {
    return Deportista.crear({
      id: this.id,
      usuarioId: this.usuarioId,
      entrenadorId: this.entrenadorId,
      nombre: this.nombre,
      email: this.email,
      objetivo: this.objetivo,
      activo: this.activo,
    });
  }

  static fromDomain(d: Deportista): DeportistaOrmEntity {
    const orm = new DeportistaOrmEntity();
    if (d.id) orm.id = d.id;
    orm.usuarioId = d.usuarioId;
    orm.entrenadorId = d.entrenadorId;
    orm.nombre = d.nombre;
    orm.email = d.email;
    orm.objetivo = d.objetivo;
    orm.activo = d.activo;
    return orm;
  }
}
