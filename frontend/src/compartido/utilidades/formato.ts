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
