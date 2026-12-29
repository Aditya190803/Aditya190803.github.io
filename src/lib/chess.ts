/** Just enough chess for the board on the home page: legal moves, check, mate, and a short look ahead for the reply. */

/** From square, to square, and the piece a pawn becomes. Squares run from 0 (a1) to 63 (h8). */
export type Move = [from: number, to: number, promote?: string];

export interface Game {
  /** One character a square: capitals are white, "." is empty. */
  board: string[];
  whiteToMove: boolean;
  /** Castling still allowed, as in "KQkq". */
  castle: string;
  /** The square a pawn just skipped, or -1. */
  passed: number;
}

const DIAGONAL = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const STRAIGHT = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const STEPS: Record<string, number[][]> = {
  n: [
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
    [-2, 1],
    [-1, 2],
  ],
  b: DIAGONAL,
  r: STRAIGHT,
  q: [...DIAGONAL, ...STRAIGHT],
  k: [...DIAGONAL, ...STRAIGHT],
};

export const isWhite = (piece: string) => piece !== "." && piece < "a";
export const square = (name: string) => name.charCodeAt(0) - 97 + (Number(name[1]) - 1) * 8;
export const squareName = (s: number) => "abcdefgh"[s & 7] + ((s >> 3) + 1);
const at = (file: number, rank: number) =>
  file < 0 || file > 7 || rank < 0 || rank > 7 ? -1 : rank * 8 + file;

export const newGame = (): Game => ({
  board: [..."RNBQKBNRPPPPPPPP", ...".".repeat(32), ..."pppppppprnbqkbnr"],
  whiteToMove: true,
  castle: "KQkq",
  passed: -1,
});

function attacked(board: string[], s: number, byWhite: boolean) {
  const file = s & 7;
  const rank = s >> 3;
  const holds = (n: number, kinds: string) =>
    n >= 0 && board[n] !== "." && isWhite(board[n]) === byWhite && kinds.includes(board[n].toLowerCase());
  for (const side of [-1, 1]) if (holds(at(file + side, rank + (byWhite ? -1 : 1)), "p")) return true;
  for (const [x, y] of STEPS.n) if (holds(at(file + x, rank + y), "n")) return true;
  for (const [x, y] of STEPS.q)
    for (let k = 1; k < 8; k++) {
      const n = at(file + x * k, rank + y * k);
      if (n < 0) break;
      if (board[n] === ".") continue;
      if (holds(n, x && y ? "bq" : "rq") || (k === 1 && holds(n, "k"))) return true;
      break;
    }
  return false;
}

/** Every move the pieces can make, before asking whether it leaves the king in check. */
function reachable({ board, whiteToMove: white, castle, passed }: Game) {
  const moves: Move[] = [];
  for (let s = 0; s < 64; s++) {
    if (board[s] === "." || isWhite(board[s]) !== white) continue;
    const kind = board[s].toLowerCase();
    const file = s & 7;
    const rank = s >> 3;
    if (kind === "p") {
      const up = white ? 1 : -1;
      const add = (n: number) => {
        if (n >> 3 === (white ? 7 : 0)) for (const p of "qrbn") moves.push([s, n, p]);
        else moves.push([s, n]);
      };
      const one = at(file, rank + up);
      if (board[one] === ".") {
        add(one);
        const two = at(file, rank + 2 * up);
        if (rank === (white ? 1 : 6) && board[two] === ".") moves.push([s, two]);
      }
      for (const side of [-1, 1]) {
        const n = at(file + side, rank + up);
        if (n >= 0 && ((board[n] !== "." && isWhite(board[n]) !== white) || n === passed)) add(n);
      }
      continue;
    }
    const far = kind === "n" || kind === "k" ? 1 : 7;
    for (const [x, y] of STEPS[kind])
      for (let k = 1; k <= far; k++) {
        const n = at(file + x * k, rank + y * k);
        if (n < 0) break;
        if (board[n] === "." || isWhite(board[n]) !== white) moves.push([s, n]);
        if (board[n] !== ".") break;
      }
    const home = white ? 4 : 60;
    if (kind === "k" && s === home && !attacked(board, s, !white)) {
      const free = (...list: number[]) => list.every((n) => board[n] === ".");
      if (castle.includes(white ? "K" : "k") && free(s + 1, s + 2) && !attacked(board, s + 1, !white))
        moves.push([s, s + 2]);
      if (castle.includes(white ? "Q" : "q") && free(s - 1, s - 2, s - 3) && !attacked(board, s - 1, !white))
        moves.push([s, s - 2]);
    }
  }
  return moves;
}

/** Castling is lost once a king or rook leaves one of these squares, or a rook is taken on it. */
const HOMES: [number, string][] = [
  [4, "KQ"],
  [60, "kq"],
  [0, "Q"],
  [7, "K"],
  [56, "q"],
  [63, "k"],
];

/** The square a castling rook leaves and the one it lands on. */
export const rookMove = (from: number, to: number) =>
  to > from ? [from + 3, from + 1] : [from - 4, from - 1];

export function play(game: Game, [from, to, promote]: Move): Game {
  const board = game.board.slice();
  const piece = board[from];
  const kind = piece.toLowerCase();
  let { castle } = game;
  if (kind === "p" && to === game.passed) board[to + (game.whiteToMove ? -8 : 8)] = ".";
  if (kind === "k" && Math.abs(to - from) === 2) {
    const [a, b] = rookMove(from, to);
    board[b] = board[a];
    board[a] = ".";
  }
  board[to] = promote ? (game.whiteToMove ? promote.toUpperCase() : promote) : piece;
  board[from] = ".";
  for (const [s, rights] of HOMES)
    if (from === s || to === s) for (const r of rights) castle = castle.replace(r, "");
  const passed = kind === "p" && Math.abs(to - from) === 16 ? (from + to) / 2 : -1;
  return { board, whiteToMove: !game.whiteToMove, castle, passed };
}

export const inCheck = (game: Game, white = game.whiteToMove) =>
  attacked(game.board, game.board.indexOf(white ? "K" : "k"), !white);

export const legalMoves = (game: Game) =>
  reachable(game).filter((m) => !inCheck(play(game, m), game.whiteToMove));

const WORTH: Record<string, number> = { p: 100, n: 310, b: 325, r: 500, q: 920, k: 0, ".": 0 };
const worth = (piece: string) => WORTH[piece.toLowerCase()];

/** How good the position is for the side to move: material first, then pieces near the middle. */
function value({ board, whiteToMove }: Game) {
  let sum = 0;
  board.forEach((piece, s) => {
    if (piece === ".") return;
    const kind = piece.toLowerCase();
    const file = s & 7;
    const rank = s >> 3;
    const middle = 3.5 - Math.max(Math.abs(file - 3.5), Math.abs(rank - 3.5));
    const forward = isWhite(piece) ? rank : 7 - rank;
    let place = middle * 9;
    if (kind === "k") place = forward === 0 && file !== 3 && file !== 4 ? 25 : 0;
    if (kind === "p") place = forward * 3 + middle * 5;
    if (kind === "q") place = 0;
    sum += (worth(piece) + place) * (isWhite(piece) ? 1 : -1);
  });
  return whiteToMove ? sum : -sum;
}

const takesFirst = (game: Game, moves: Move[]) =>
  moves.sort((a, b) => worth(game.board[b[1]]) - worth(game.board[a[1]]));

function look(game: Game, depth: number, low: number, high: number): number {
  if (depth <= 0) {
    // Follow the captures, so it does not stop halfway through a trade.
    const now = value(game);
    if (now >= high || depth < -3) return now;
    low = Math.max(low, now);
    for (const m of takesFirst(
      game,
      reachable(game).filter(([, to]) => game.board[to] !== "."),
    )) {
      const next = play(game, m);
      if (inCheck(next, game.whiteToMove)) continue;
      low = Math.max(low, -look(next, depth - 1, -high, -low));
      if (low >= high) break;
    }
    return low;
  }
  const moves = takesFirst(game, legalMoves(game));
  if (!moves.length) return inCheck(game) ? -99999 - depth : 0;
  for (const m of moves) {
    low = Math.max(low, -look(play(game, m), depth - 1, -high, -low));
    if (low >= high) break;
  }
  return low;
}

/** The reply to play, or null when the game is over. */
export function bestMove(game: Game) {
  let best: Move | null = null;
  let top = -1e6;
  for (const m of takesFirst(game, legalMoves(game))) {
    const score = -look(play(game, m), 1, -1e6, -top);
    if (score > top) {
      top = score;
      best = m;
    }
  }
  return best;
}

/** Morphy's Opera Game, Paris 1858. It ends in checkmate. */
export const OPERA_GAME: Move[] =
  "e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8"
    .split(" ")
    .map((m) => [square(m.slice(0, 2)), square(m.slice(2))]);
