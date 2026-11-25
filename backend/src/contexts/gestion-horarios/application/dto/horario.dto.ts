import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateHorarioDto {
  @IsString()
  @IsNotEmpty()
  dia_semana: string;

  @IsString()
  @IsNotEmpty()
  hora_inicio: string;

  @IsString()
  @IsNotEmpty()
  hora_fin: string;

  @IsString()
  @IsOptional()
  notas?: string;
}
