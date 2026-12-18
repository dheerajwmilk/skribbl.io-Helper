import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { RawImage } from "@huggingface/transformers";
import { model, MODEL_DTYPE, MODEL_ID } from "../ai/clip.js";
import { allWords } from "./dictionary.js";

export const PROMPT_TEMPLATES = [
  "A hand-drawn sketch of {}",
  "a drawing of {}",
  "a doodle of {}",
  "a simple sketch of {}",
  "a cartoon drawing of {}"
];

const BATCH_SIZE = 64;
const cacheDir = fileURLToPath(new URL("../../.cache/embeddings", import.meta.url));

function normalize(vector: Float32Array): Float32Array {
  let sum = 0;

  for (const value of vector) {
    sum += value * value;
  }

  const length = Math.sqrt(sum) || 1;

  for (let i = 0; i < vector.length; i++) {
    vector[i] /= length;
  }

  return vector;
}

function cachePath(): string {
  const key = createHash("sha256")
    .update([MODEL_ID, MODEL_DTYPE, ...PROMPT_TEMPLATES, ...allWords].join("\n"))
    .digest("hex")
    .slice(0, 16);

  return `${cacheDir}/text-${key}.bin`;
}

async function encodeAllWords(): Promise<{ data: Float32Array; dim: number }> {
  const { tokenizer, textModel } = await model;
  const chunks: Float32Array[] = [];
  let dim = 0;

  console.log(
    `Encoding ${allWords.length} words x ${PROMPT_TEMPLATES.length} prompts (first run only)...`
  );

  for (let start = 0; start < allWords.length; start += BATCH_SIZE) {
    const batch = allWords.slice(start, start + BATCH_SIZE);
    let sum: Float32Array | null = null;

    for (const template of PROMPT_TEMPLATES) {
      const texts = batch.map((word) => template.replace("{}", word));

      const inputs = tokenizer(texts, { padding: true, truncation: true });
      const { text_embeds } = await textModel(inputs);

      dim = text_embeds.dims[1];
      const embeds = text_embeds.data as Float32Array;
      sum ??= new Float32Array(embeds.length);

      for (let row = 0; row < batch.length; row++) {
        const vector = normalize(Float32Array.from(embeds.subarray(row * dim, (row + 1) * dim)));
        for (let i = 0; i < dim; i++) {
          sum[row * dim + i] += vector[i];
        }
      }
    }

    chunks.push(sum!);

    process.stdout.write(`\r  ${Math.min(start + BATCH_SIZE, allWords.length)}/${allWords.length}`);
  }

  process.stdout.write("\n");

  const data = new Float32Array(allWords.length * dim);
  let offset = 0;

  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }

  return { data, dim };
}

async function loadTextEmbeddings(): Promise<Map<string, Float32Array>> {
  const file = cachePath();
  let data: Float32Array;

  if (existsSync(file)) {
    const buffer = readFileSync(file);
    data = new Float32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength / 4);
    console.log("Text embeddings loaded from cache");
  } else {
    data = (await encodeAllWords()).data;
    mkdirSync(cacheDir, { recursive: true });
    writeFileSync(file, Buffer.from(data.buffer, data.byteOffset, data.byteLength));
    console.log("Text embeddings saved to cache");
  }

  const dim = data.length / allWords.length;
  const byWord = new Map<string, Float32Array>();

  allWords.forEach((word, i) => {
    byWord.set(word, normalize(data.slice(i * dim, (i + 1) * dim)));
  });

  return byWord;
}

export const textEmbeddings = loadTextEmbeddings();

export async function embedImage(image: RawImage): Promise<Float32Array> {
  const { processor, visionModel } = await model;

  const { pixel_values } = await processor(image);
  const { image_embeds } = await visionModel({ pixel_values });

  return normalize(Float32Array.from(image_embeds.data as Float32Array));
}