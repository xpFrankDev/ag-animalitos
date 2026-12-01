/**
 * Impresión de la tirilla sin una vista previa propia.
 *
 * El texto se escribe en un marco oculto y se manda a imprimir desde ahí: el documento
 * de la aplicación no se altera, no se imprime la consola y la tirilla sale con el ancho
 * de 58 mm aunque la ventana esté en otra pantalla. El diálogo del navegador depende de
 * su configuración; con `--kiosk-printing` el navegador imprime sin mostrarlo.
 */

/** Estilos de la tirilla: 58 mm, monoespaciado y sin márgenes extra del navegador. */
const ESTILOS_TIRILLA = `
  @page { size: 58mm auto; margin: 0; }
  html, body { margin: 0; padding: 0; background: #fff; color: #000; }
  pre {
    margin: 0;
    padding: 3mm 4mm;
    font-family: ui-monospace, "Courier New", monospace;
    font-size: 9pt;
    line-height: 1.3;
    white-space: pre;
  }
`;

/** Quita el marco de impresión cuando el navegador termina o tras un tiempo prudente. */
function programarRetiro(marco: HTMLIFrameElement): void {
  const retirar = () => marco.remove();
  marco.contentWindow?.addEventListener('afterprint', retirar, { once: true });
  // Respaldo para navegadores que no emiten `afterprint` al imprimir desde un marco.
  window.setTimeout(retirar, 60_000);
}

/** Envía el texto de la tirilla a la impresora del navegador sin abrir vistas previas. */
export function imprimirTirilla(texto: string): void {
  const marco = document.createElement('iframe');
  marco.setAttribute('aria-hidden', 'true');
  marco.setAttribute('tabindex', '-1');
  // Fuera de pantalla y con tamaño real: un marco con `display:none` no imprime en todos los navegadores.
  marco.style.cssText = 'position:fixed;top:0;left:-200mm;width:58mm;height:200mm;border:0;';
  document.body.appendChild(marco);

  const documento = marco.contentDocument;
  const ventana = marco.contentWindow;
  if (!documento || !ventana) {
    marco.remove();
    return;
  }

  documento.open();
  documento.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ticket</title><style>${ESTILOS_TIRILLA}</style></head><body><pre></pre></body></html>`);
  documento.close();
  const tirilla = documento.querySelector('pre');
  if (!tirilla) {
    marco.remove();
    return;
  }
  tirilla.textContent = texto;

  programarRetiro(marco);
  ventana.focus();
  ventana.print();
}
