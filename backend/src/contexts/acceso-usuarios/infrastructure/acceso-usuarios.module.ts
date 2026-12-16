import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioQueryService } from '../application/queries/usuario-query.service';
import { ActualizarUsuarioUseCase } from '../application/use-cases/actualizar-usuario.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { PausarUsuarioUseCase } from '../application/use-cases/pausar-usuario.use-case';
import { ReactivarUsuarioUseCase } from '../application/use-cases/reactivar-usuario.use-case';
import { RegistrarUsuarioUseCase } from '../application/use-cases/registrar-usuario.use-case';
import { USUARIO_REPOSITORY } from '../domain/usuario.domain';
import { AuthController } from './controllers/auth.controller';
import { UsuarioOrmEntity } from './persistence/usuario.orm-entity';
import { UsuarioTypeOrmRepository } from './persistence/usuario.typeorm-repository';
import { LoginValidator } from './validators/login.validator';
import { UsuarioValidator } from './validators/usuario.validator';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity])],
  controllers: [AuthController],
  providers: [
    // Queries
    UsuarioQueryService,
    // Validators
    LoginValidator,
    UsuarioValidator,
    // Use Cases
    LoginUseCase,
    RegistrarUsuarioUseCase,
    ActualizarUsuarioUseCase,
    PausarUsuarioUseCase,
    ReactivarUsuarioUseCase,
    // Repository
    {
      provide: USUARIO_REPOSITORY,
      useClass: UsuarioTypeOrmRepository,
    },
  ],
  exports: [USUARIO_REPOSITORY, UsuarioQueryService],
})
export class AccesoUsuariosModule {}
