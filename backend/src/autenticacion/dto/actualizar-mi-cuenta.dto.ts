import { IsOptional, IsString, Length } from 'class-validator';

/**
 * Cambio de credenciales propias del Banquero. La contraseña actual siempre se exige
 * para confirmar la identidad; el identificador interno (UUID) no se expone ni cambia.
 */
export class ActualizarMiCuentaDto {
  @IsOptional()
  @IsString()
  @Length(3, 50)
  nombre_usuario?: string;

  @IsOptional()
  @IsString()
  @Length(6, 100)
  contrasena_nueva?: string;

  @IsString()
  @Length(6, 100)
  contrasena_actual!: string;
}
