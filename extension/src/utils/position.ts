export interface Position {
  x: number;
  y: number;
}

const STORAGE_KEY = "skrible-ai-position";
const PANEL_WIDTH = 302;

export function clampPosition({ x, y }: Position): Position {
  return {
    x: Math.min(Math.max(x, 0), window.innerWidth - 100),
    y: Math.min(Math.max(y, 0), window.innerHeight - 50)
  };
}

export function loadPosition(): Position {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return clampPosition(JSON.parse(saved));
    }
  } catch {
    // Bad saved value. Fall back to the default spot.
  }

  return { x: window.innerWidth - PANEL_WIDTH - 20, y: 100 };
}

export function savePosition(position: Position) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(position));
}