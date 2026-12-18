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
  return (
    <div className="skrible-panel">
      <div className="skrible-header">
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