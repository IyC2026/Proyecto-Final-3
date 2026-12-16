import { Inject, Injectable } from '@nestjs/common';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/usuario.domain';
import { UsuarioMapper } from '../mappers/usuario.mapper';

@Injectable()
export class UsuarioQueryService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async listarUsuarios() {
    const usuarios = await this.usuarioRepo.findAll();
    return usuarios.map(UsuarioMapper.toDto);
  }

  async listarEntrenadores() {
    const entrenadores = await this.usuarioRepo.findByRol('PERSONAL_TRAINER');
    return entrenadores.map(UsuarioMapper.toDto);
  }
}
