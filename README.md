# 🎨 Skrible Helper

> An AI sidekick for [skribbl.io](https://skribbl.io) that watches the drawing and guesses the word, right in your browser.

Skrible Helper is a Chrome extension plus a small local server. Every 2 seconds it reads the canvas and the word hint (`_____ ____`), asks a local [CLIP](https://openai.com/research/clip) model what the drawing looks like, and shows the top 3 guesses in a card on the page.

Everything runs **on your own computer**. No API keys, no cloud, no data leaves your machine.

---

## ✨ Features

| | Feature | What it does |
| --- | --- | --- |
| 📚 | **Full dictionary** | All 3692 words from the official skribbl.io English word bank |
| ⚡ | **Fast guesses** | Word embeddings are cached on disk, so each guess takes about 20 ms |
| 🧠 | **Prompt ensembling** | Each word is described 5 ways ("a doodle of…", "a sketch of…") for better accuracy |
| 🔤 | **Multi-word support** | Handles words like `hot dog`, `paper clip` and `Statue of Liberty` |
| ✋ | **Warmup** | Waits until the drawing has a few strokes before guessing |

---

## 🧩 How it works

```
 skribbl.io tab                        Your computer
┌───────────────────────┐            ┌───────────────────────────────┐
│ Content script        │            │ Local server 127.0.0.1:43127  │
│  • reads hint _____   │  image +   │  • filter words by pattern    │
│  • reads canvas       │ ─────────► │  • CLIP encodes the drawing   │
│  • checks ink         │  pattern   │  • compare with cached words  │
│  • smooths results    │ ◄───────── │  • return top 10 guesses      │
│  • shows the card     │  guesses   │                               │
└───────────────────────┘            └───────────────────────────────┘
```

1. **Pattern filter:** the hint `p____` with 5 letters cuts 3692 words down to a few dozen.
2. **Image embedding:** CLIP turns the drawing into a vector of 512 numbers.
3. **Text embeddings:** every word was turned into a vector once, on the first run, and saved to disk.
4. **Scoring:** cosine similarity between the drawing and each candidate word, then softmax into percentages.
5. **Smoothing:** the extension mixes new scores with recent ones. The more the drawing changes, the more the new result counts.

---

## 📋 Requirements

- **Windows** (the start script is a `.cmd` file; the code itself runs anywhere Node runs)
- **Node.js 20 or newer**
- **Google Chrome** (or any Chromium browser)
- About **1 GB free RAM** while the server runs, and **~300 MB disk** for the model

---

## 🚀 Setup

### 1. Install the server

```powershell
cd servers
npm install
```

### 2. Build the extension

```powershell
cd extension
npm install
npm run build
```

### 3. Load the extension in Chrome

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and pick the `extension/dist` folder
4. Pin the extension: click the puzzle icon 🧩, then the pin 📌

### 4. Start the server

Double-click **`start-backend.cmd`** in the project folder, and keep the window open while you play.

> ⏳ **First run only:** the server downloads the CLIP model (~155 MB) and encodes all words with 5 prompts. This takes a few minutes. After that, it starts in seconds.

Check it is running: open <http://127.0.0.1:43127/health>. You should see `{"status":"online"}`.

---

## 🎮 Usage

Open [skribbl.io](https://skribbl.io) and join a game. When someone else is drawing, the card shows up:

| Card says | Meaning |
| --- | --- |
| `Waiting for drawing...` | The canvas is empty |
| `Drawing too small...` | A few lines so far, not enough to guess yet |
| `1. parrot 35.3%` | Top 3 guesses with confidence |

- **Move the card:** drag it by the **Skrible Helper** header
- **Turn it ON/OFF:** click the toolbar icon or press `Alt+Shift+S`. The badge shows `ON` or `OFF`
- When **you** are drawing, the card hides by itself

---

## 🛠️ Tuning

All knobs are plain constants at the top of their file.

| Setting | File | Default | Change it if… |
| --- | --- | --- | --- |
| `WARMUP_INK_PIXELS` | `extension/src/utils/canvas.ts` | `2000` | Guesses start too late (lower it) or too early (raise it) |
| `MIN_INK_PIXELS` | `canvas.ts` and `servers/src/utils/image.ts` | `150` | Tiny marks count as a drawing |
| `BASE_WEIGHT` | `extension/src/utils/smoothing.ts` | `0.5` | The card jumps around too much (lower it) |
| `CHANGE_BOOST` | `smoothing.ts` | `1.5` | Old wrong guesses stick around (raise it) |
| `PROMPT_TEMPLATES` | `servers/src/services/embeddings.ts` | 5 prompts | You want to try other wordings |

> 💡 Changing the prompts or the word list rebuilds the embedding cache automatically on the next start.

Test accuracy and speed with the sample drawing:

```powershell
cd servers
npm run test:clip
```

---

## 📁 Project structure

```
Skrible helper/
├── start-backend.cmd          # Double-click to start the server
├── data/
│   └── words.json             # Official skribbl.io English words (3692)
├── servers/                   # Local AI server (Express + transformers.js)
│   └── src/
│       ├── index.ts           # /health and /predict endpoints
│       ├── ai/clip.ts         # Loads CLIP text + vision models
│       ├── services/
│       │   ├── dictionary.ts  # Pattern matching (p____ → words)
│       │   ├── embeddings.ts  # Word vector cache + image encoding
│       │   └── prediction.ts  # Similarity + softmax → top guesses
│       ├── utils/image.ts     # Blank check, crop, resize
│       └── test-clip.ts       # Speed and accuracy test
├── extension/                 # Chrome extension (React + Vite + CRXJS)
│   ├── manifest.json
│   └── src/
│       ├── content.tsx        # Main loop on skribbl.io
│       ├── background.ts      # Talks to the server, ON/OFF toggle
│       ├── App.tsx / App.css  # The prediction card
│       └── utils/
│           ├── hints.ts       # Reads the word hint
│           ├── canvas.ts      # Reads the canvas, counts ink
│           ├── smoothing.ts   # Steadies the guesses
│           └── position.ts    # Saves the card position
└── testers/drawings/          # Sample drawings for testing
```

---

## 🩺 Troubleshooting

| Problem | Fix |
| --- | --- |
| Card never shows up | Make sure the server window is open and <http://127.0.0.1:43127/health> works. Reload the extension and the skribbl tab |
| `Prediction failed` in the console | The server is not running. Start `start-backend.cmd` |
| Changes to the code do nothing | Run `npm run build` in `extension/`, then click 🔄 on the extension in `chrome://extensions` |
| `Alt+Shift+S` does nothing | Set the shortcut by hand in `chrome://extensions/shortcuts` |
| First start is very slow | Normal. The model is downloading and words are being encoded. Later starts use the cache |
| Strange guesses after a model or prompt change | Delete `servers/.cache/embeddings/` and restart to rebuild the cache |

---

## 🤝 Play fair

Skribbl is a party game. Use this in private rooms with friends who know about it, or to explore how AI sees doodles. Please don't use it to spoil public games for other people.

---

## 🙏 Credits

- Word list: [wlauyeung/Skribblio-Word-Bank](https://github.com/wlauyeung/Skribblio-Word-Bank)
- Model: [Xenova/clip-vit-base-patch32](https://huggingface.co/Xenova/clip-vit-base-patch32) (OpenAI CLIP, ONNX version)
- Runtime: [Transformers.js](https://github.com/huggingface/transformers.js)
- Image processing: [sharp](https://sharp.pixelplumbing.com/)
- Extension tooling: [CRXJS](https://crxjs.dev/) + [Vite](https://vite.dev/) + [React](https://react.dev/)
