import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDeportistaDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  objetivo?: string;
}

export class UpdateDeportistaDto {
  @IsString()
  @IsOptional()
  nombre?: string;

  @IsString()
  @IsOptional()
  objetivo?: string;
}
