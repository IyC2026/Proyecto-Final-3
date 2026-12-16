import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolUsuario } from '../../../../shared/domain/rol-usuario';
import { IUsuarioRepository, Usuario } from '../../domain/usuario.domain';
import { UsuarioOrmEntity } from './usuario.orm-entity';

@Injectable()
export class UsuarioTypeOrmRepository implements IUsuarioRepository {
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly repo: Repository<UsuarioOrmEntity>,
  ) {}

  async findByEmail(email: string): Promise<Usuario | null> {
    const found = await this.repo.findOne({ where: { email: email.trim().toLowerCase() } });
    return found ? found.toDomain() : null;
  }

  async findById(id: number): Promise<Usuario | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async findByRol(rol: RolUsuario): Promise<Usuario[]> {
    const rows = await this.repo.find({ where: { rol }, order: { id: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async save(usuario: Usuario): Promise<Usuario> {
    const saved = await this.repo.save(UsuarioOrmEntity.fromDomain(usuario));
    return saved.toDomain();
  }

  async findAll(): Promise<Usuario[]> {
    const rows = await this.repo.find({ order: { id: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }
}
