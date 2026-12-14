import { Body, Controller, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto';
import { ActualizarMiCuentaDto } from './dto/actualizar-mi-cuenta.dto';
import { GuardiaJwt } from './guardias/guardia-jwt';
import { AutenticacionService } from './autenticacion.service';

@ApiTags('Autenticación')
@Controller('autenticacion')
export class AutenticacionController {
  constructor(private readonly servicio: AutenticacionService) {}

  @ApiBearerAuth()
  @UseGuards(GuardiaJwt)
  @Patch('mi-cuenta')
  actualizarMiCuenta(
    @Body() datos: ActualizarMiCuentaDto,
    @Req() solicitud: { usuario: { sub: string; tipo_usuario: string } },
  ) {
    return this.servicio.actualizarMiCuenta(solicitud.usuario, datos);
  }

  @Post('iniciar-sesion')
  iniciarSesion(@Body() datos: IniciarSesionDto, @Req() solicitud: { ip?: string; headers: Record<string, string | string[] | undefined> }) {
    return this.servicio.iniciarSesion(datos, this.direccionCliente(solicitud));
  }

  /** Detrás de Nginx la IP real llega en `x-forwarded-for`. */
  private direccionCliente(solicitud: { ip?: string; headers: Record<string, string | string[] | undefined> }): string {
    const reenviada = solicitud.headers['x-forwarded-for'];
    const primera = Array.isArray(reenviada) ? reenviada[0] : reenviada?.split(',')[0];
    return (primera ?? solicitud.ip ?? 'desconocida').trim();
  }
}
