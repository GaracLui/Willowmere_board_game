import { BOARD_HEIGHT_MM, BOARD_WIDTH_MM } from '../data/willowmereBoardData';

export interface ExportSvgOptions {
  includePreviewTokens: boolean;
  filename?: string;
  widthMm?: number;
  heightMm?: number;
}

function buildCleanSvgDocument(
  svgElement: SVGSVGElement,
  options: ExportSvgOptions
): string {
  const widthMm = options.widthMm ?? BOARD_WIDTH_MM;
  const heightMm = options.heightMm ?? BOARD_HEIGHT_MM;
  const clone = svgElement.cloneNode(true) as SVGSVGElement;

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', `${widthMm}mm`);
  clone.setAttribute('height', `${heightMm}mm`);
  clone.setAttribute('viewBox', `0 0 ${widthMm} ${heightMm}`);
  clone.removeAttribute('class');
  clone.removeAttribute('style');

  if (!options.includePreviewTokens) {
    const previewLayers = clone.querySelectorAll('[id="layer-preview-tokens"], [data-preview-only="true"]');
    previewLayers.forEach((layer) => layer.remove());
  }

  // Strip interactive cursor/hover attributes for clean print/CAD import
  const interactiveNodes = clone.querySelectorAll('[data-interactive="true"]');
  interactiveNodes.forEach((node) => {
    node.removeAttribute('data-interactive');
    node.removeAttribute('role');
    node.removeAttribute('tabindex');
    node.removeAttribute('aria-label');
    (node as SVGElement).style.cursor = '';
  });

  // Ensure embedded font definitions are clean for Illustrator / Inkscape / browsers
  const existingDefs = clone.querySelector('defs');
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    .font-display { font-family: 'Barlow Condensed', 'Arial Narrow', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif; }
    .font-sans { font-family: 'Plus Jakarta Sans', 'Helvetica Neue', Arial, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', 'Courier New', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', monospace; }
  `;
  if (existingDefs) {
    existingDefs.prepend(styleEl);
  } else {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.appendChild(styleEl);
    clone.prepend(defs);
  }

  const serializer = new XMLSerializer();
  const rawXml = serializer.serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n${rawXml}`;
}

export function downloadBoardSvg(
  svgElement: SVGSVGElement,
  options: ExportSvgOptions
): void {
  const widthMm = options.widthMm ?? BOARD_WIDTH_MM;
  const heightMm = options.heightMm ?? BOARD_HEIGHT_MM;
  const xml = buildCleanSvgDocument(svgElement, options);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = options.filename || `willowmere-tablero-central-${widthMm}x${heightMm}mm.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyBoardSvgToClipboard(
  svgElement: SVGSVGElement,
  options: ExportSvgOptions
): Promise<boolean> {
  const xml = buildCleanSvgDocument(svgElement, options);
  try {
    await navigator.clipboard.writeText(xml);
    return true;
  } catch {
    return false;
  }
}
