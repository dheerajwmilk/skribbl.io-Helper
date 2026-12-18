import { RawImage } from "@huggingface/transformers";
import { embedImage, textEmbeddings } from "./embeddings.js";
import { filterWords } from "./dictionary.js";

const LOGIT_SCALE = 100;

function dot(a: Float32Array, b: Float32Array): number {
  let sum = 0;

  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }

  return sum;
}

export async function predict(
  image: RawImage,
  pattern: string
) {
  const candidates = filterWords(pattern);

  if (candidates.length === 0) {
    return {
      candidates: 0,
      predictions: []
    };
  }

  const [embeddings, imageVector] = await Promise.all([
    textEmbeddings,
    embedImage(image)
  ]);

  const logits = candidates.map(
    (word) => LOGIT_SCALE * dot(imageVector, embeddings.get(word)!)
  );

  const max = Math.max(...logits);
  const exps = logits.map((logit) => Math.exp(logit - max));
  const total = exps.reduce((sum, value) => sum + value, 0);

  const predictions = candidates
    .map((label, i) => ({ label, score: exps[i] / total }))
    .sort((a, b) => b.score - a.score);

  return {
    candidates: candidates.length,
    predictions: predictions.slice(0, 10)
  };
}