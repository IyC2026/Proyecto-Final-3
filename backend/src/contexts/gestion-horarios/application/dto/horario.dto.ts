import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsString } from 'class-validator';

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

export class CreateReservaTurnoDto {
  @IsInt()
  @IsPositive()
  horario_id: number;

  @IsString()
  @IsNotEmpty()
  semana_inicio: string;
}
