import { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorApi, llamarApi } from '../../../compartido/api/cliente';
import type { Avisar } from '../tipos';

type Propiedades = {
  token: string;
  /** Usuario con el que el Banquero inició sesión; nunca se muestra el UUID interno. */
  nombreUsuario: string;
  alVencerSesion: () => void;
  avisar: Avisar;
  alCambiarUsuario: (nombreUsuario: string) => void;
};

type RespuestaCuenta = { mensaje: string; usuario: { nombre_usuario: string } };

/**
 * Apartado propio del Banquero para cambiar su ID de inicio de sesión y su contraseña.
 * Los cambios se confirman en un diálogo antes de enviarse y el UUID nunca se expone.
 */
export function SeccionMiCuenta({ token, nombreUsuario, alVencerSesion, avisar, alCambiarUsuario }: Propiedades) {
  const { t } = useTranslation();
  const [usuario, establecerUsuario] = useState(nombreUsuario);
  const [claveActual, establecerClaveActual] = useState('');
  const [claveNueva, establecerClaveNueva] = useState('');
  const [claveConfirmada, establecerClaveConfirmada] = useState('');
  const [confirmando, establecerConfirmando] = useState(false);
  const [guardando, establecerGuardando] = useState(false);

  const cambiaUsuario = usuario.trim().toLowerCase() !== nombreUsuario;
  const cambiaClave = claveNueva.length > 0;

  function solicitarConfirmacion(evento: FormEvent) {
    evento.preventDefault();
    if (claveNueva && claveNueva !== claveConfirmada) {
      avisar(t('contrasenas_no_coinciden'));
      return;
    }
    if (!cambiaUsuario && !cambiaClave) {
      avisar(t('sin_cambios_cuenta'));
      return;
    }
    establecerConfirmando(true);
  }

  async function confirmarCambios() {
    establecerGuardando(true);
    try {
      const respuesta = await llamarApi<RespuestaCuenta>(
        '/autenticacion/mi-cuenta',
        {
          method: 'PATCH',
          body: JSON.stringify({
            contrasena_actual: claveActual,
            ...(cambiaUsuario ? { nombre_usuario: usuario.trim().toLowerCase() } : {}),
            ...(cambiaClave ? { contrasena_nueva: claveNueva } : {}),
          }),
        },
        token,
      );
      avisar(respuesta.mensaje);
      establecerUsuario(respuesta.usuario.nombre_usuario);
      alCambiarUsuario(respuesta.usuario.nombre_usuario);
      establecerClaveActual('');
      establecerClaveNueva('');
      establecerClaveConfirmada('');
      establecerConfirmando(false);
    } catch (error) {
      if (error instanceof ErrorApi && error.estado === 401) {
        alVencerSesion();
        return;
      }
      avisar(error instanceof Error ? error.message : t('error_generico'));
    } finally {
      establecerGuardando(false);
    }
  }

  return (
    <section className="tarjeta bloque-operacion">
      <header className="cabecera-bloque">
        <div>
          <h2>{t('mi_cuenta')}</h2>
          <small className="rango-aplicado">{t('mi_cuenta_descripcion')}</small>
        </div>
      </header>
      <form className="campos-agencia formulario-cuenta" onSubmit={solicitarConfirmacion}>
        <label>
          {t('id_inicio_sesion')}
          <input
            value={usuario}
            onChange={(evento) => establecerUsuario(evento.target.value)}
            autoComplete="username"
            minLength={3}
            maxLength={50}
            required
          />
          <small className="nota-campo">{t('id_inicio_sesion_descripcion')}</small>
        </label>
        <label>
          {t('contrasena_actual')}
          <input
            type="password"
            value={claveActual}
            onChange={(evento) => establecerClaveActual(evento.target.value)}
            autoComplete="current-password"
            minLength={6}
            required
          />
        </label>
        <label>
          {t('contrasena_nueva')}
          <input
            type="password"
            value={claveNueva}
            onChange={(evento) => establecerClaveNueva(evento.target.value)}
            autoComplete="new-password"
            minLength={6}
          />
          <small className="nota-campo">{t('contrasena_nueva_descripcion')}</small>
        </label>
        <label>
          {t('confirmar_contrasena_nueva')}
          <input
            type="password"
            value={claveConfirmada}
            onChange={(evento) => establecerClaveConfirmada(evento.target.value)}
            autoComplete="new-password"
            minLength={6}
          />
        </label>
        <div className="acciones-modal">
          <button type="submit" className="boton-primario" disabled={guardando}>
            {t('guardar_cambios')}
          </button>
        </div>
      </form>

      {confirmando && (
        <div className="fondo-consulta">
          <section className="ventana-consulta tarjeta confirmacion-accion" role="dialog" aria-modal="true" aria-label={t('confirmar_cambios_cuenta')}>
            <header className="encabezado-consulta">
              <h2>{t('confirmar_cambios_cuenta')}</h2>
              <button
                type="button"
                className="boton-cerrar"
                aria-label={t('cerrar')}
                onClick={() => establecerConfirmando(false)}
                disabled={guardando}
              >
                ×
              </button>
            </header>
            <p>{t('confirmar_cambios_cuenta_descripcion')}</p>
            <ul className="lista-cambios-cuenta">
              {cambiaUsuario && (
                <li>{t('cambio_id_cuenta', { actual: nombreUsuario, nuevo: usuario.trim().toLowerCase() })}</li>
              )}
              {cambiaClave && <li>{t('cambio_contrasena_cuenta')}</li>}
            </ul>
            <div className="acciones-modal">
              <button type="button" className="boton-secundario" onClick={() => establecerConfirmando(false)} disabled={guardando}>
                {t('cancelar')}
              </button>
              <button type="button" className="boton-primario" onClick={() => void confirmarCambios()} disabled={guardando}>
                {guardando ? t('guardando') : t('confirmar')}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
