import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoriaEjercicioDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;
}

export class CreateEjercicioDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsNotEmpty()
  grupo_muscular: string;
}

export class UpdateEjercicioDto {
  @IsString()
  @IsOptional()
  nombre?: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsOptional()
  grupo_muscular?: string;
}
