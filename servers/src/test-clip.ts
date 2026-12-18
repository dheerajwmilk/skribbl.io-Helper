import { readFileSync } from "node:fs";
import { textEmbeddings } from "./services/embeddings.js";
import { predict } from "./services/prediction.js";
import { prepareImage } from "./utils/image.js";

await textEmbeddings;

const image = await prepareImage(
  readFileSync(new URL("../../testers/drawings/parrot.png", import.meta.url))
);
if (!image) {
  throw new Error("Test drawing looks blank");
}
for (let run = 1; run <= 3; run++) {
  console.time(`Prediction ${run}`);
  const result = await predict(image, "______");
  console.timeEnd(`Prediction ${run}`);

  if (run === 1) {
    console.log(`Candidates: ${result.candidates}`);
    console.table(result.predictions);
  }
}