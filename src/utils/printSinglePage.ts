const A4_PRINT_WIDTH_PX = 794; // Full A4 width (210mm at 96dpi; sheet applies internal 13mm/15mm padding)
const A4_SINGLE_PAGE_MAX_HEIGHT_PX = 1090; // Safe height inside A4 297mm (1122px) including internal padding

/**
 * Measures the printable resume sheet at A4 width using the compact print layout
 * and applies a CSS zoom factor (`--print-zoom`) so it always fits on 1 page.
 */
export function calibratePrintSinglePage(sheetElement: HTMLElement | null): () => void {
  if (!sheetElement || typeof document === 'undefined') {
    return () => {};
  }

  let cleanupDone = false;
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0';
  host.style.width = `${A4_PRINT_WIDTH_PX}px`;
  host.style.visibility = 'hidden';
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';
  host.style.background = '#ffffff';

  const clone = sheetElement.cloneNode(true) as HTMLElement;
  clone.style.setProperty('--print-zoom', '1');
  clone.style.width = '100%';
  clone.style.maxHeight = 'none';
  clone.style.overflow = 'visible';
  clone.classList.add('is-print-measuring');

  host.appendChild(clone);
  document.body.appendChild(host);

  const measuredHeight = clone.scrollHeight;
  document.body.removeChild(host);

  const scale =
    measuredHeight > A4_SINGLE_PAGE_MAX_HEIGHT_PX
      ? Math.max(0.5, Math.floor(((A4_SINGLE_PAGE_MAX_HEIGHT_PX - 12) / measuredHeight) * 1000) / 1000)
      : 1;

  sheetElement.style.setProperty('--print-zoom', String(scale));
  document.documentElement.style.setProperty('--print-zoom', String(scale));

  return () => {
    if (cleanupDone) return;
    cleanupDone = true;
    sheetElement.style.removeProperty('--print-zoom');
    document.documentElement.style.removeProperty('--print-zoom');
  };
}

/**
 * Calibrates the sheet to fit 1 single A4 page, opens the browser print / Save as PDF dialog,
 * and cleans up the print zoom variable afterward.
 */
export function printSinglePageElement(sheetElement: HTMLElement | null): void {
  const restore = calibratePrintSinglePage(sheetElement);
  let settled = false;

  const finish = () => {
    if (settled) return;
    settled = true;
    restore();
  };

  window.addEventListener('afterprint', finish, { once: true });
  window.setTimeout(finish, 3000);
  window.print();
}
