/**
 * Deterministically orders multiple-choice options using a stable seed key
 * (typically the question ID or `lessonId:exerciseId`).
 *
 * This eliminates systematic position bias (e.g., correct answers always
 * appearing at index 0) without mutating option IDs, labels, saved answers,
 * or causing random reordering between renders.
 */
function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function orderOptionsDeterministically<T extends { id: string }>(
  options: readonly T[],
  seedKey: string
): T[] {
  if (options.length <= 1) {
    return options.slice();
  }

  const ordered = options.slice();
  const nextRand = createMulberry32(fnv1aHash(seedKey));

  for (let i = ordered.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = ordered[i];
    ordered[i] = ordered[j];
    ordered[j] = tmp;
  }

  return ordered;
}
