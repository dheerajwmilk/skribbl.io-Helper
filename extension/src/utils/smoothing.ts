export interface Prediction {
  label: string;
  score: number;
}

const BASE_WEIGHT = 0.5;
const CHANGE_BOOST = 1.5;
const MIN_SCORE = 0.01;

let history = new Map<string, number>();
let lastLength = -1;
let lastInk = 0;

export function resetSmoothing() {
  history = new Map();
  lastLength = -1;
  lastInk = 0;
}

function drawingChange(ink: number): number {
  const biggest = Math.max(ink, lastInk, 1);
  return Math.abs(ink - lastInk) / biggest;
}

function matchesPattern(label: string, pattern: string): boolean {
  const word = label.toLowerCase();

  if (word.length !== pattern.length) {
    return false;
  }

  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === "_" ? !/[a-z]/.test(word[i]) : pattern[i] !== word[i]) {
      return false;
    }
  }

  return true;
}

export function smooth(
  predictions: Prediction[],
  pattern: string,
  ink: number
): Prediction[] {
  if (pattern.length !== lastLength) {
    resetSmoothing();
    lastLength = pattern.length;
  }

  const fresh = new Map(predictions.map((p) => [p.label, p.score]));

  const newWeight = Math.min(1, BASE_WEIGHT + CHANGE_BOOST * drawingChange(ink));
  lastInk = ink;

  if (history.size === 0) {
    history = fresh;
  } else {
    const next = new Map<string, number>();
    const labels = new Set([...history.keys(), ...fresh.keys()]);

    for (const label of labels) {
      if (!matchesPattern(label, pattern)) {
        continue;
      }

      const score =
        newWeight * (fresh.get(label) ?? 0) +
        (1 - newWeight) * (history.get(label) ?? 0);

      if (score >= MIN_SCORE) {
        next.set(label, score);
      }
    }

    history = next;
  }

  return [...history]
    .map(([label, score]) => ({ label, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}