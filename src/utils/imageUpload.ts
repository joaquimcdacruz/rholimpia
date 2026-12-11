export type ImageCompressResult =
  | { ok: true; dataUrl: string }
  | { ok: false; error: string };

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function compressImageFile(
  file: File,
  options?: {
    maxDimension?: number;
    maxDataUrlLength?: number;
    preferPng?: boolean;
  }
): Promise<ImageCompressResult> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Formato não suportado. Envie uma imagem JPG, PNG ou WebP.',
    };
  }
  if (file.size > 8 * 1024 * 1024) {
    return {
      ok: false,
      error: 'A imagem é muito grande (máximo 8 MB antes da otimização).',
    };
  }

  const maxDimension = options?.maxDimension ?? 420;
  const maxDataUrlLength = options?.maxDataUrlLength ?? 220_000;
  const preferPng = Boolean(options?.preferPng && file.type === 'image/png');

  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.readAsDataURL(file);
  }).catch(() => '');

  if (!rawUrl) {
    return { ok: false, error: 'Não foi possível ler o arquivo selecionado.' };
  }

  const img = await new Promise<HTMLImageElement | null>((resolve) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = rawUrl;
  });

  if (!img || img.width === 0 || img.height === 0) {
    return { ok: false, error: 'Arquivo de imagem inválido ou corrompido.' };
  }

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { ok: false, error: 'Não foi possível processar a imagem no navegador.' };
  }

  if (!preferPng) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  if (preferPng) {
    const pngUrl = canvas.toDataURL('image/png');
    if (pngUrl.length <= maxDataUrlLength) {
      return { ok: true, dataUrl: pngUrl };
    }
  }

  for (const quality of [0.86, 0.72, 0.56, 0.42]) {
    const jpegUrl = canvas.toDataURL('image/jpeg', quality);
    if (jpegUrl.length <= maxDataUrlLength) {
      return { ok: true, dataUrl: jpegUrl };
    }
  }

  // Final smaller passes if still large
  for (const [scaleRatio, q] of [
    [0.65, 0.56],
    [0.45, 0.48],
  ] as const) {
    const smallCanvas = document.createElement('canvas');
    smallCanvas.width = Math.max(1, Math.round(targetWidth * scaleRatio));
    smallCanvas.height = Math.max(1, Math.round(targetHeight * scaleRatio));
    const smallCtx = smallCanvas.getContext('2d');
    if (smallCtx) {
      smallCtx.fillStyle = '#ffffff';
      smallCtx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
      smallCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
      const compactUrl = smallCanvas.toDataURL('image/jpeg', q);
      if (compactUrl.length <= maxDataUrlLength) {
        return { ok: true, dataUrl: compactUrl };
      }
    }
  }

  return {
    ok: false,
    error: 'Imagem muito pesada mesmo após compressão. Escolha uma imagem menor.',
  };
}
