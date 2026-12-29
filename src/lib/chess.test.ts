import { expect, test } from "vitest";
import { bestMove, inCheck, legalMoves, newGame, OPERA_GAME, play, square, type Game } from "./chess";

/** Counts every line of play to a depth. The right numbers are well known, so a wrong rule shows up here. */
const lines = (game: Game, depth: number): number =>
  depth ? legalMoves(game).reduce((sum, m) => sum + lines(play(game, m), depth - 1), 0) : 1;

const position = (rows: string, castle = "", passed = -1): Game => ({
  board: rows
    .split("/")
    .reverse()
    .flatMap((row) => [...row].flatMap((c) => (Number(c) ? [...".".repeat(Number(c))] : [c]))),
  whiteToMove: true,
  castle,
  passed,
});

test("the opening has the right number of lines", () => {
  expect([1, 2, 3].map((depth) => lines(newGame(), depth))).toEqual([20, 400, 8902]);
});

test("castling, promotion and en passant follow the rules", () => {
  const busy = position("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R", "KQkq");
  expect([1, 2].map((depth) => lines(busy, depth))).toEqual([48, 2039]);
  const ending = position("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8");
  expect([1, 2, 3].map((depth) => lines(ending, depth))).toEqual([14, 191, 2812]);
});

test("the replayed game is legal and ends in checkmate", () => {
  let game = newGame();
  for (const [from, to] of OPERA_GAME) {
    const move = legalMoves(game).find((m) => m[0] === from && m[1] === to);
    expect(move).toBeDefined();
    game = play(game, move!);
  }
  expect(legalMoves(game)).toHaveLength(0);
  expect(inCheck(game)).toBe(true);
});

test("it plays mate when there is one", () => {
  const move = bestMove(position("6k1/5ppp/8/8/8/8/8/3R2K1"));
  expect(move).toEqual([square("d1"), square("d8")]);
});
