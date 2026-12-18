import sharp from "sharp";
import { RawImage } from "@huggingface/transformers";

const MIN_INK_PIXELS = 150;

async function countInkPixels(buffer: Buffer): Promise<number> {
  const { data } = await sharp(buffer, { limitInputPixels: 4_000_000 })
    .flatten({ background: "white" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let ink = 0;

  for (const value of data) {
    if (value < 230) {
      ink++;
    }
  }

  return ink;
}

export async function prepareImage(buffer: Buffer): Promise<RawImage | null> {
  if ((await countInkPixels(buffer)) < MIN_INK_PIXELS) {
    return null;
  }

  const processed = await sharp(buffer, {
    limitInputPixels: 4_000_000
  })
    .flatten({ background: "white" })
    .trim({
      background: "white",
      threshold: 10
    })
    .resize(400, 400, {
      fit: "contain",
      background: "white"
    })
    .png()
    .toBuffer();

  return RawImage.fromBlob(
    new Blob([new Uint8Array(processed)], {
      type: "image/png"
    })
  );
}