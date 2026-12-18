function readHint(hint: Element): string {
  const text = hint.textContent ?? "";

  if (text.length > 0 && text.trim() === "") {
    return " ";
  }

  const letter = text.trim().toLowerCase();

  if (letter === "" || letter === "_") {
    return "_";
  }

  return letter;
}

export function getHints(): string {
  const containers = document.querySelectorAll(
    "#game-word .hints .container"
  );

  const words: string[] = [];

  containers.forEach((container) => {
    const hints = container.querySelectorAll(".hint");

    let word = "";

    hints.forEach((hint) => {
      word += readHint(hint);
    });

    if (word.trim().length > 0) {
      words.push(word);
    }
  });

  return words.join(" ").replace(/\s+/g, " ").trim();
}