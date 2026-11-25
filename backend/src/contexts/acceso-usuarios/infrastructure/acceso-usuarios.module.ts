import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from '../application/services/auth.service';
import { USUARIO_REPOSITORY } from '../domain/usuario.domain';
import { AuthController } from './controllers/auth.controller';
import { UsuarioOrmEntity } from './persistence/usuario.orm-entity';
import { UsuarioTypeOrmRepository } from './persistence/usuario.typeorm-repository';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity])],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: USUARIO_REPOSITORY,
      useClass: UsuarioTypeOrmRepository,
    },
  ],
  exports: [USUARIO_REPOSITORY, AuthService],
})
export class AccesoUsuariosModule {}
