const MIN_INK_PIXELS = 150;
export const WARMUP_INK_PIXELS = 2000;

export type CanvasCapture =
  | { blank: true }
  | { blank: false; image: string; ink: number | null };

function findCanvas(): HTMLCanvasElement | null {
  const canvases = Array.from(document.querySelectorAll("canvas"));

  if (canvases.length === 0) {
    return null;
  }

  return canvases.sort(
    (a, b) => b.width * b.height - a.width * a.height
  )[0];
}

function countInk(canvas: HTMLCanvasElement): number | null {
  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let ink = 0;

  for (let i = 0; i < data.length; i += 4) {
    const visible = data[i + 3] > 32;
    const dark = Math.min(data[i], data[i + 1], data[i + 2]) < 230;

    if (visible && dark) {
      ink++;
    }
  }

  return ink;
}

export function captureCanvas(): CanvasCapture | null {
  const canvas = findCanvas();

  if (!canvas) {
    return null;
  }

  try {
    const ink = countInk(canvas);

    if (ink !== null && ink < MIN_INK_PIXELS) {
      return { blank: true };
    }

    return {
      blank: false,
      image: canvas.toDataURL("image/png"),
      ink
    };
  } catch (error) {
    console.error("Canvas capture failed:", error);
    return null;
  }
}