// Shared by the chessboard (chess-board.ts) and the boxes beside the page (Backdrop.tsx).

/** Repeatable noise, so a picture looks the same on every visit. */
export const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
