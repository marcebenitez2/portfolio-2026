import type { CSSProperties } from "react";

/**
 * Splits a heading into letters so CSS can move them one by one. Screen readers
 * get the whole text.
 */
export function Letters({ text }: { text: string }) {
  const words = text.split(" ");
  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="letters"
        style={{ "--count": text.length } as CSSProperties}
      >
        {words.map((word, w) => (
          <span key={w} className="inline-block whitespace-nowrap">
            {[...word].map((letter, l) => (
              <span
                key={l}
                className="letter"
                style={{ "--i": index++ } as CSSProperties}
              >
                {letter}
              </span>
            ))}
            {w < words.length - 1 && <span>&nbsp;</span>}
          </span>
        ))}
      </span>
    </>
  );
}
