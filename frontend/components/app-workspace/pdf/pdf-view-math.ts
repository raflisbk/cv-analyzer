export const ZOOM_MIN = 0.6;
export const ZOOM_MAX = 1.6;
export const ZOOM_STEP = 0.1;
const STAGE_PAD_X = 40;
const STAGE_PAD_Y = 104;

export function stepZoom(zoom: number, direction: 1 | -1): number {
  const next = Math.round((zoom + direction * ZOOM_STEP) * 10) / 10;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
}

export function stepPage(page: number, direction: 1 | -1, total: number) {
  return Math.min(Math.max(1, total), Math.max(1, page + direction));
}

export function fitPageWidth(
  stage: { width: number; height: number },
  ratio: number,
): number {
  const byWidth = stage.width - STAGE_PAD_X;
  const byHeight = (stage.height - STAGE_PAD_Y) / ratio;
  return Math.max(0, Math.floor(Math.min(byWidth, byHeight)));
}
