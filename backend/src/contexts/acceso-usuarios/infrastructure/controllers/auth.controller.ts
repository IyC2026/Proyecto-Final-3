import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Public, Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import { LoginDto, RegisterDto, UpdateUsuarioAdminDto } from '../../application/dto/auth.dto';
import { UsuarioQueryService } from '../../application/queries/usuario-query.service';
import { ActualizarUsuarioUseCase } from '../../application/use-cases/actualizar-usuario.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { PausarUsuarioUseCase } from '../../application/use-cases/pausar-usuario.use-case';
import { ReactivarUsuarioUseCase } from '../../application/use-cases/reactivar-usuario.use-case';
import { RegistrarUsuarioUseCase } from '../../application/use-cases/registrar-usuario.use-case';

@ApiTags('Acceso y Usuarios')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registrarUseCase: RegistrarUsuarioUseCase,
    private readonly actualizarUseCase: ActualizarUsuarioUseCase,
    private readonly pausarUseCase: PausarUsuarioUseCase,
    private readonly reactivarUseCase: ReactivarUsuarioUseCase,
    private readonly queryService: UsuarioQueryService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.registrarUseCase.execute(dto);
  }

  @ApiBearerAuth()
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Get('usuarios')
  listarUsuarios() {
    return this.queryService.listarUsuarios();
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Get('entrenadores')
  listarEntrenadores() {
    return this.queryService.listarEntrenadores();
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Patch('usuarios/:id')
  actualizarUsuario(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsuarioAdminDto,
  ) {
    return this.actualizarUseCase.execute(id, dto);
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Patch('usuarios/:id/pausar')
  pausarUsuario(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.pausarUseCase.execute(id, user);
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Patch('usuarios/:id/reactivar')
  reactivarUsuario(@Param('id', ParseIntPipe) id: number) {
    return this.reactivarUseCase.execute(id);
  }
}
