import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { RolUsuario } from '../../../../shared/domain/rol-usuario';
import { Usuario } from '../../domain/usuario.domain';

@Entity('usuarios')
export class UsuarioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'varchar', length: 160, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ type: 'varchar', length: 30 })
  rol: RolUsuario;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  toDomain(): Usuario {
    return Usuario.crear({
      id: this.id,
      nombre: this.nombre,
      email: this.email,
      passwordHash: this.passwordHash,
      rol: this.rol,
      activo: this.activo,
    });
  }

  static fromDomain(usuario: Usuario): UsuarioOrmEntity {
    const orm = new UsuarioOrmEntity();
    if (usuario.id) orm.id = usuario.id;
    orm.nombre = usuario.nombre;
    orm.email = usuario.email;
    orm.passwordHash = usuario.passwordHash;
    orm.rol = usuario.rol;
    orm.activo = usuario.activo;
    return orm;
  }
}
