/**
 * Montos en bolívares: separador de miles, punto decimal y dos decimales.
 * No lleva símbolo de moneda porque los montos de la operación no son dólares.
 */
export function formatearMonto(valor: number | string): string {
  const numero = Number(valor);
  return (Number.isFinite(numero) ? numero : 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function fechaCaracas(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' }).format(new Date());
}

/** Fecha y hora de un instante (ISO o Date) siempre en hora de Venezuela. */
export function fechaHoraCaracas(valor: string | Date): string {
  const fecha = typeof valor === 'string' ? new Date(valor) : valor;
  return new Intl.DateTimeFormat('es-VE', {
    timeZone: 'America/Caracas',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(fecha);
}
