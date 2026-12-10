import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Public, Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import { LoginDto, RegisterDto, UpdateUsuarioAdminDto } from '../../application/dto/auth.dto';
import { AuthService } from '../../application/services/auth.service';

@ApiTags('Acceso y Usuarios')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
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
    return this.authService.listarUsuarios();
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Get('entrenadores')
  listarEntrenadores() {
    return this.authService.listarEntrenadores();
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Patch('usuarios/:id')
  actualizarUsuario(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsuarioAdminDto,
  ) {
    return this.authService.actualizarUsuario(id, dto);
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Patch('usuarios/:id/pausar')
  pausarUsuario(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.authService.pausarUsuario(id, user);
  }

  @ApiBearerAuth()
  @Roles('ADMIN')
  @Patch('usuarios/:id/reactivar')
  reactivarUsuario(@Param('id', ParseIntPipe) id: number) {
    return this.authService.reactivarUsuario(id);
  }
}
