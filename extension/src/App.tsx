import { useRef, useState, type PointerEvent } from "react";
import {
  clampPosition,
  loadPosition,
  savePosition,
  type Position
} from "./utils/position";

interface Prediction {
  label: string;
  score: number;
}

interface AppProps {
  predictions: Prediction[];
  pattern: string;
  candidates: number;
  message?: string;
}

function App({
  predictions,
  pattern,
  candidates,
  message
}: AppProps) {
  const [position, setPosition] = useState(loadPosition);
  const dragOffset = useRef<Position | null>(null);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    dragOffset.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!dragOffset.current) return;

    setPosition(
      clampPosition({
        x: event.clientX - dragOffset.current.x,
        y: event.clientY - dragOffset.current.y
      })
    );
  }

  function endDrag() {
    if (!dragOffset.current) return;

    dragOffset.current = null;
    savePosition(position);
  }

  return (
    <div
      className="skrible-panel"
      style={{ left: position.x, top: position.y }}
    >
      <div
        className="skrible-header"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        Skrible Helper
      </div>

      <div className="skrible-pattern">
        {pattern}
      </div>

      {message ? (
        <p className="skrible-message">{message}</p>
      ) : (
        <div className="skrible-candidates">
          {candidates} matching words
        </div>
      )}

      {message ? null : predictions.length === 0 ? (
        <p>No matching words</p>
      ) : (
        predictions.map((prediction, index) => (
          <div
            className="skrible-prediction"
            key={prediction.label}
          >
            <div className="skrible-details">
              <span>
                {index + 1}. {prediction.label}
              </span>

              <span>
                {(prediction.score * 100).toFixed(1)}%
              </span>
            </div>

            <div className="skrible-track">
              <div
                className="skrible-progress"
                style={{
                  width: `${prediction.score * 100}%`
                }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default App;