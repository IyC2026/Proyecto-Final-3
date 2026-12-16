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

export class EjercicioPlanificadoDto {
  @IsInt()
  @Min(1)
  ejercicio_id: number;

  @IsOptional()
  @IsString()
  dia?: string;

  @IsInt()
  series: number;

  @IsInt()
  repeticiones: number;

  @IsOptional()
  @IsNumber()
  carga_objetivo?: number;

  @IsOptional()
  @IsIn(['kg', 'lb', 'corporal'])
  unidad_carga?: UnidadCarga;

  @IsInt()
  orden: number;

  @IsOptional()
  @IsString()
  nota?: string;
}

export class CreateRutinaDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EjercicioPlanificadoDto)
  ejercicios: EjercicioPlanificadoDto[];
}

export class AdaptarRutinaDto {
  @IsInt()
  @Min(1)
  deportista_id: number;

  @IsString()
  @IsOptional()
  notas?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => EjercicioPlanificadoDto)
  ejercicios?: EjercicioPlanificadoDto[];
}

export class UpdateAdaptacionDto {
  @IsString()
  @IsOptional()
  notas?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EjercicioPlanificadoDto)
  ejercicios: EjercicioPlanificadoDto[];
}
