import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Public, Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import { LoginDto, RegisterDto } from '../../application/dto/auth.dto';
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

  @Public()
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
}
