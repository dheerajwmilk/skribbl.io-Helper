import { readFileSync } from "node:fs";

// Official skribbl.io English word bank (3692 words).
// Source: https://github.com/wlauyeung/Skribblio-Word-Bank
const wordsPath = new URL("../../../data/words.json", import.meta.url);

type Entry = {
  word: string;
  lower: string;
};

const words: string[] = JSON.parse(readFileSync(wordsPath, "utf-8"));

const wordsByLength = new Map<number, Entry[]>();

for (const word of words) {
  const entry = { word, lower: word.toLowerCase() };
  const group = wordsByLength.get(entry.lower.length);

  if (group) {
    group.push(entry);
  } else {
    wordsByLength.set(entry.lower.length, [entry]);
  }
}

console.log(`Dictionary loaded: ${words.length} words`);

export function filterWords(pattern: string): string[] {
  pattern = pattern.toLowerCase().trim();

  const group = wordsByLength.get(pattern.length) ?? [];

  return group
    .filter(({ lower }) => {
      for (let i = 0; i < pattern.length; i++) {
        if (pattern[i] === "_") {
          if (!/[a-z]/.test(lower[i])) {
            return false;
          }
          continue;
        }

        if (pattern[i] !== lower[i]) {
          return false;
        }
      }

      return true;
    })
    .map(({ word }) => word);
}

export const allWords = words;