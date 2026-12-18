import { fileURLToPath } from "node:url";
import {
  AutoProcessor,
  AutoTokenizer,
  CLIPTextModelWithProjection,
  CLIPVisionModelWithProjection,
  env
} from "@huggingface/transformers";

env.cacheDir = fileURLToPath(new URL("../../.cache", import.meta.url));

export const MODEL_ID = "Xenova/clip-vit-base-patch32";
export const MODEL_DTYPE = "q8";

async function loadModel() {
  console.log("Loading CLIP model...");

  const [tokenizer, processor, textModel, visionModel] = await Promise.all([
    AutoTokenizer.from_pretrained(MODEL_ID),
    AutoProcessor.from_pretrained(MODEL_ID),
    CLIPTextModelWithProjection.from_pretrained(MODEL_ID, {
      dtype: MODEL_DTYPE
    }),
    CLIPVisionModelWithProjection.from_pretrained(MODEL_ID, {
      dtype: MODEL_DTYPE
    })
  ]);

  console.log("CLIP model loaded!");

  return { tokenizer, processor, textModel, visionModel };
}

export const model = loadModel();