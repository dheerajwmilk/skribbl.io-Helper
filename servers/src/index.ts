import express from "express";
import { predict } from "./services/prediction.js";
import { prepareImage } from "./utils/image.js";
import { textEmbeddings } from "./services/embeddings.js";

const app = express();

app.use(express.json({ limit: "3mb" }));

app.get("/health", (req, res) => {
  res.json({ status: "online" });
});

app.post("/predict", async (req, res) => {
  try {
    const { image, pattern } = req.body ?? {};

    if (
      typeof image !== "string" ||
      !image.startsWith("data:image/png;base64,") ||
      typeof pattern !== "string" ||
      !/^[a-zA-Z_ './-]{1,100}$/.test(pattern)
    ) {
      res.status(400).json({
        error: "Invalid image or pattern"
      });

      return;
    }

    const buffer = Buffer.from(
      image.split(",")[1],
      "base64"
    );

    const processedImage = await prepareImage(buffer);
    if (!processedImage) {
      res.json({
        candidates: 0,
        predictions: [],
        blank: true
      });

      return;
    }
    const result = await predict(
      processedImage,
      pattern
    );

    res.json(result);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Prediction failed"
    });
  }
});

await textEmbeddings;

const port = 43127;
const server = app.listen(port, "127.0.0.1");
server.on("error", (error) => {
  console.error("Backend failed to start:", error.message);
  process.exitCode = 1;
});
server.once("listening", () => {
  console.log(`Server running at http://127.0.0.1:${port}/health`);
});
