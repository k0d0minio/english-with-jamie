import "server-only";
import { randomInt } from "node:crypto";
import { WORDS } from "./wordlist";

/**
 * A password that is easy to read aloud and to type: four words and two digits, joined
 * with hyphens (`maple-river-stone-42`). From the crypto random source. With 1,295 words
 * that is about 48 bits, and Neon Auth limits how fast someone can try sign-ins.
 */
export function makePassword(): string {
  const words = Array.from({ length: 4 }, () => WORDS[randomInt(WORDS.length)]);
  const digits = String(randomInt(100)).padStart(2, "0");
  return [...words, digits].join("-");
}
