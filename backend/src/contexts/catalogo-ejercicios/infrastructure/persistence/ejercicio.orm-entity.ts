import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Ejercicio } from '../../domain/ejercicio.domain';

@Entity('ejercicios')
export class EjercicioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'text', default: '' })
  descripcion: string;

  @Column({ name: 'grupo_muscular', type: 'varchar', length: 80 })
  grupoMuscular: string;

  toDomain(): Ejercicio {
    return Ejercicio.crear({
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      grupoMuscular: this.grupoMuscular,
    });
  }

  static fromDomain(e: Ejercicio): EjercicioOrmEntity {
    const orm = new EjercicioOrmEntity();
    if (e.id) orm.id = e.id;
    orm.nombre = e.nombre;
    orm.descripcion = e.descripcion;
    orm.grupoMuscular = e.grupoMuscular;
    return orm;
  }
}
