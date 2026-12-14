import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Agencia, TipoUsuario, Usuario } from '../base-datos/entidades';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto';
import { ActualizarMiCuentaDto } from './dto/actualizar-mi-cuenta.dto';
import { ControlAccesoService, construirAlcancesAcceso } from './control-acceso.service';

@Injectable()
export class AutenticacionService {
  /** La taquilla mantiene la sesión toda la jornada; gruperos y banqueros siguen con token corto. */
  private static readonly VIGENCIA_TAQUILLA_MS = 24 * 60 * 60_000;
  private static readonly VIGENCIA_OPERACION_MS = 10 * 60_000;

  constructor(
    @InjectRepository(Usuario) private readonly repositorioUsuarios: Repository<Usuario>,
    @InjectRepository(Agencia) private readonly repositorioAgencias: Repository<Agencia>,
    private readonly controlAcceso: ControlAccesoService,
    private readonly jwt: JwtService,
  ) {}

  /**
   * Cambia el usuario de acceso y/o la contraseña del Banquero autenticado.
   * Solo el propio Banquero puede hacerlo; el UUID sigue siendo la clave interna oculta.
   */
  async actualizarMiCuenta(sesion: { sub: string; tipo_usuario: string }, datos: ActualizarMiCuentaDto) {
    if (sesion.tipo_usuario !== TipoUsuario.BANQUERO) {
      throw new ForbiddenException('Solo el Banquero puede cambiar sus datos de acceso.');
    }
    const usuario = await this.repositorioUsuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.hash_contrasena')
      .where('usuario.pk_usuario = :pk_usuario', { pk_usuario: sesion.sub })
      .getOne();
    if (!usuario) throw new UnauthorizedException('La cuenta no existe.');
    if (!(await bcrypt.compare(datos.contrasena_actual, usuario.hash_contrasena))) {
      // BadRequest evita que el frontend confunda una clave equivocada con una sesión vencida.
      throw new BadRequestException('La contraseña actual no es correcta.');
    }
    const nombreUsuario = datos.nombre_usuario !== undefined ? datos.nombre_usuario.trim().toLowerCase() : undefined;
    const cambiaUsuario = nombreUsuario !== undefined && nombreUsuario !== usuario.nombre_usuario;
    const cambiaContrasena = Boolean(datos.contrasena_nueva);
    if (!cambiaUsuario && !cambiaContrasena) throw new BadRequestException('No hay cambios para guardar.');
    if (cambiaUsuario && (await this.repositorioUsuarios.existsBy({ nombre_usuario: nombreUsuario }))) {
      throw new BadRequestException('Ese usuario ya existe.');
    }
    await this.repositorioUsuarios.update(usuario.pk_usuario, {
      ...(cambiaUsuario ? { nombre_usuario: nombreUsuario } : {}),
      ...(cambiaContrasena ? { hash_contrasena: await bcrypt.hash(datos.contrasena_nueva!, 12) } : {}),
    });
    return {
      mensaje: 'Datos de acceso actualizados. Usa el nuevo ID en tu próximo inicio de sesión.',
      usuario: {
        nombre_usuario: cambiaUsuario ? nombreUsuario! : usuario.nombre_usuario,
        nombre_completo: usuario.nombre_completo,
        tipo_usuario: usuario.tipo_usuario,
      },
    };
  }

  async iniciarSesion(datos: IniciarSesionDto, ip = 'desconocida') {
    const alcances = construirAlcancesAcceso(datos.nombre_usuario, ip, datos.serial_dispositivo);
    await this.controlAcceso.verificar(alcances);
    const usuario = await this.repositorioUsuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.hash_contrasena')
      .where('usuario.nombre_usuario = :nombre_usuario', { nombre_usuario: datos.nombre_usuario.trim() })
      .getOne();
    if (!usuario?.activo || !(await bcrypt.compare(datos.contrasena, usuario.hash_contrasena))) {
      await this.controlAcceso.registrarFallo(alcances);
      // Si este fallo activó el bloqueo, se informa de inmediato en lugar de esperar al siguiente intento.
      await this.controlAcceso.verificar(alcances);
      throw new UnauthorizedException('Usuario o contraseña incorrectos.');
    }
    if (usuario.tipo_usuario === TipoUsuario.AGENCIA) await this.validarDispositivoAgencia(usuario.pk_usuario, datos.serial_dispositivo);
    await this.controlAcceso.registrarExito(alcances);
    const vigenciaMs =
      usuario.tipo_usuario === TipoUsuario.AGENCIA
        ? AutenticacionService.VIGENCIA_TAQUILLA_MS
        : AutenticacionService.VIGENCIA_OPERACION_MS;
    const token = this.jwt.sign(
      { sub: usuario.pk_usuario, tipo_usuario: usuario.tipo_usuario, nombre_usuario: usuario.nombre_usuario },
      { expiresIn: Math.floor(vigenciaMs / 1000) },
    );
    return { token, vence_en: Date.now() + vigenciaMs, usuario: { pk_usuario: usuario.pk_usuario, nombre_usuario: usuario.nombre_usuario, nombre_completo: usuario.nombre_completo, tipo_usuario: usuario.tipo_usuario } };
  }

  private async validarDispositivoAgencia(pkUsuario: string, serialDispositivo?: string): Promise<void> {
    if (!serialDispositivo) throw new UnauthorizedException('No se pudo validar el equipo de esta taquilla. Actualiza la aplicación e inténtalo de nuevo.');
    const agencia = await this.repositorioAgencias.findOne({ where: { fk_usuario: pkUsuario, activa: true } });
    if (!agencia) throw new UnauthorizedException('El usuario no tiene una Agencia activa asignada.');
    if (!agencia.serial_pc) {
      await this.repositorioAgencias.update(agencia.pk_agencia, { serial_pc: serialDispositivo });
      return;
    }
    if (agencia.serial_pc !== serialDispositivo) throw new UnauthorizedException('Esta taquilla está vinculada a otro equipo. Solicita al grupero o banquero liberar el equipo asignado.');
  }

  validarAgencia(tipoUsuario: TipoUsuario): void {
    if (tipoUsuario !== TipoUsuario.AGENCIA) throw new UnauthorizedException('Este acceso corresponde únicamente a una Agencia.');
  }
}
