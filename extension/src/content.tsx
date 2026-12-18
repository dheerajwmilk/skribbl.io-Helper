import { createRoot } from "react-dom/client";
import App from "./App";
import { captureCanvas } from "./utils/canvas";
import { getHints } from "./utils/hints";
import "./App.css";
import { resetSmoothing, smooth } from "./utils/smoothing";

const container = document.createElement("div");

container.id = "skrible-ai-root";

document.body.appendChild(container);

const root = createRoot(container);

let isPredicting = false;

setInterval(async () => {
  const pattern = getHints();
    if (!pattern || !pattern.includes("_")) {
    resetSmoothing();
    root.render(null);
    return;
  }


  if (isPredicting) return;

  const capture = captureCanvas();

  if (!capture) return;

  if (capture.blank) {
    resetSmoothing();
    root.render(
      <App
        predictions={[]}
        pattern={pattern}
        candidates={0}
        message="Waiting for drawing..."
      />
    );
    return;
  }

  isPredicting = true;

  try {
    const result = await chrome.runtime.sendMessage({
      type: "PREDICT",
      image: capture.image,
      pattern
    });

    if (result.error) {
      console.error(result.error);
      return;
    }

    if (getHints() !== pattern) return;

    root.render(
      <App
        predictions={smooth(result.predictions, pattern)}
        pattern={pattern}
        candidates={result.candidates}
      />
    );

  } catch (error) {
    console.error("Prediction failed:", error);
  } finally {
    isPredicting = false;
  }
}, 2000);