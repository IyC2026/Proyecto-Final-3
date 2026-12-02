import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CategoriaEjercicio, Ejercicio } from '../../domain/ejercicio.domain';

@Entity('categorias_ejercicio')
export class CategoriaEjercicioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 80, unique: true })
  nombre: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  toDomain(): CategoriaEjercicio {
    return CategoriaEjercicio.crear({
      id: this.id,
      nombre: this.nombre,
      activo: this.activo,
    });
  }

  static fromDomain(c: CategoriaEjercicio): CategoriaEjercicioOrmEntity {
    const orm = new CategoriaEjercicioOrmEntity();
    if (c.id) orm.id = c.id;
    orm.nombre = c.nombre;
    orm.activo = c.activo;
    return orm;
  }
}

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

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  toDomain(): Ejercicio {
    return Ejercicio.crear({
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      grupoMuscular: this.grupoMuscular,
      activo: this.activo,
    });
  }

  static fromDomain(e: Ejercicio): EjercicioOrmEntity {
    const orm = new EjercicioOrmEntity();
    if (e.id) orm.id = e.id;
    orm.nombre = e.nombre;
    orm.descripcion = e.descripcion;
    orm.grupoMuscular = e.grupoMuscular;
    orm.activo = e.activo;
    return orm;
  }
}
