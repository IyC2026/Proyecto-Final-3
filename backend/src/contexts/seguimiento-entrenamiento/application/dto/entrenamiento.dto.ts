import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { UnidadCarga } from '../../../../shared/domain/value-objects/carga.vo';

export class RegistroEjercicioDto {
  @IsInt()
  @Min(1)
  ejercicio_id: number;

  @IsInt()
  series_realizadas: number;

  @IsInt()
  repeticiones_realizadas: number;

  @IsNumber()
  carga_utilizada: number;

  @IsOptional()
  @IsIn(['kg', 'lb', 'corporal'])
  unidad_carga?: UnidadCarga;

  @IsNumber()
  @IsOptional()
  carga_objetivo_planificada?: number | null;

  @IsString()
  @IsOptional()
  molestias?: string;
}

export class IniciarEntrenamientoDto {
  @IsInt()
  @Min(1)
  deportista_id: number;

  @IsInt()
  @IsOptional()
  rutina_id?: number;

  @IsString()
  @IsOptional()
  fecha?: string;

  @IsString()
  @IsOptional()
  observaciones?: string;
}

export class RegistrarEntrenamientoDto {
  @IsInt()
  @Min(1)
  deportista_id: number;

  @IsInt()
  @IsOptional()
  rutina_id?: number;

  @IsString()
  @IsNotEmpty()
  fecha: string;

  @IsString()
  @IsOptional()
  observaciones?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegistroEjercicioDto)
  registros: RegistroEjercicioDto[];
}

export class ActualizarEntrenamientoDto {
  @IsString()
  @IsOptional()
  observaciones?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegistroEjercicioDto)
  registros: RegistroEjercicioDto[];
}
