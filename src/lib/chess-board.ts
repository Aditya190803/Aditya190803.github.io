import {
  bestMove,
  inCheck,
  isWhite,
  legalMoves,
  newGame,
  OPERA_GAME,
  play,
  rookMove,
  squareName,
  type Game,
  type Move,
} from "./chess";
import { noise } from "./squares";

/** What the line under the board names. Each one has a small moment of its own behind the board. */
export const LIKES = ["chess", "coffee", "cycling", "mountains", "anime", "Valorant"] as const;
export type Like = (typeof LIKES)[number];

const INK = "#141414";
const ACCENT = "#f07050";
const BLACK = "#000";
const WHITE = "#fff";
/** The picture is painted small, one pixel a square: black is a full square, grey a smaller one, white is empty. */
const grey = (ink: number) => {
  const v = Math.round(255 * (1 - ink));
  return `rgb(${v},${v},${v})`;
};
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);

const TURN = 1700;
const MOMENT = 6500;
const PAUSE = 3000;

const FOOT = "M-3.4 0H3.4V-1.5H2.6V-2.4H-2.6V-1.5H-3.4Z";
/** Height and outline of each piece, standing on 0,0. */
const PIECES: Record<string, [height: number, outline: string]> = {
  p: [
    10,
    "M-1.9 -2.4L-1 -6H1L1.9 -2.4ZM-1.9 -5.9H1.9V-6.8H-1.9ZM2.2 -8.6A2.2 2.2 0 1 1 -2.2 -8.6A2.2 2.2 0 1 1 2.2 -8.6Z",
  ],
  r: [12, "M-2.2 -2.4L-1.7 -8H1.7L2.2 -2.4ZM-2.9 -8H2.9V-12H1.6V-10.6H0.75V-12H-0.75V-10.6H-1.6V-12H-2.9Z"],
  n: [
    12.6,
    "M-2.4 -2.4C-2.6 -5 -0.8 -5.6 -0.6 -7.2L-2.6 -6.2L-3.7 -7.3L-1.6 -10.4L-0.9 -12.6L0.3 -11.2C2.8 -10.4 3.2 -6 2.4 -2.4Z",
  ],
  b: [
    14,
    "M-1.9 -2.4L-1 -7H1L1.9 -2.4ZM-2.2 -7H2.2V-7.9H-2.2ZM0 -13C2.6 -10.8 2.4 -8.6 1.4 -7.8H-1.4C-2.4 -8.6 -2.6 -10.8 0 -13ZM0.8 -13.4A0.8 0.8 0 1 1 -0.8 -13.4A0.8 0.8 0 1 1 0.8 -13.4Z",
  ],
  q: [
    15.4,
    "M-2.1 -2.4L-1.1 -9H1.1L2.1 -2.4ZM-2.3 -9H2.3V-9.9H-2.3ZM-1.8 -9.8L-3.4 -14L-1.6 -12.4L0 -14.8L1.6 -12.4L3.4 -14L1.8 -9.8ZM0.9 -15.2A0.9 0.9 0 1 1 -0.9 -15.2A0.9 0.9 0 1 1 0.9 -15.2Z",
  ],
  k: [
    17,
    "M-2.1 -2.4L-1.2 -9H1.2L2.1 -2.4ZM-2.4 -9H2.4V-9.9H-2.4ZM-1.7 -9.8L-2.8 -13.4H2.8L1.7 -9.8ZM-0.6 -13.4H0.6V-14.6H1.8V-15.7H0.6V-17H-0.6V-15.7H-1.8V-14.6H-0.6Z",
  ],
};
const NAMES: Record<string, string> = {
  p: "pawn",
  r: "rook",
  n: "knight",
  b: "bishop",
  q: "queen",
  k: "king",
};

/* ---- small brushes ---- */
type Ctx = CanvasRenderingContext2D;
type Point = [x: number, y: number];
function shape(c: Ctx, points: Point[], color: string) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}
function line(c: Ctx, [x1, y1]: Point, [x2, y2]: Point, width: number, color = BLACK) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
function oval(c: Ctx, x: number, y: number, rx: number, ry: number, color = BLACK) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 7);
  c.fill();
}
function ring(c: Ctx, x: number, y: number, r: number, width: number, color = BLACK) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.stroke();
}

/* ---- what appears around the board ---- */
/** x is the middle of the cup and y the table. More steam rises while coffee has its moment. */
function drawCup(c: Ctx, x: number, y: number, s: number, t: number, more: number) {
  oval(c, x, y - 0.6 * s, 9.4 * s, 1.7 * s);
  oval(c, x, y - 1.1 * s, 7.4 * s, 0.9 * s, WHITE);
  ring(c, x + 6.4 * s, y - 6.6 * s, 2.7 * s, 1.5 * s);
  shape(
    c,
    [
      [-6.2, 11],
      [6.2, 11],
      [5.4, 3],
      [3.4, 1],
      [-3.4, 1],
      [-5.4, 3],
    ].map(([a, b]) => [x + a * s, y - b * s]),
    ACCENT,
  );
  oval(c, x, y - 11 * s, 6.2 * s, 1.7 * s);
  const top = y - 13.6 * s;
  const height = Math.min(top - 0.4, (15 + more * 24) * s);
  for (const side of more > 0.02 ? [-1, 1, 0] : [-1, 1])
    for (let k = 0; k < height; k++) {
      const f = k / height;
      const curl = Math.sin(k * 0.55 - t / 260 + side) * 0.5 + 0.5;
      c.fillStyle = grey((0.6 + more * 0.2) * (side ? 1 : more) * (1 - f * 0.75) * (0.45 + curl * 0.55));
      const sway = Math.sin(k * 0.42 - t / 420 + side * 1.7) * (0.5 + f * (2.2 + more * 1.6));
      c.fillRect(x + side * (1.9 + more * 1.4) + sway, top - k, 1.1 + more * 0.5, 1);
    }
}

/** A cyclist in plain grey, nose to the right, wheels on 0,0. */
function drawRider(c: Ctx, wheel: number, crank: number) {
  const ink = grey(0.72);
  const pale = grey(0.4);
  const foot = (a: number): Point => [-1 + Math.cos(a) * 2.7, -6 + Math.sin(a) * 2.7];
  const hip: Point = [-4.8, -19];
  const knee = ([x, y]: Point): Point => {
    const dx = x - hip[0];
    const dy = y - hip[1];
    const d = Math.min(14.6, Math.hypot(dx, dy));
    const bend = Math.sqrt(Math.max(0, 54.8 - (d * d) / 4));
    return [hip[0] + dx / 2 + (dy / d) * bend, hip[1] + dy / 2 + (dx / d) * -bend];
  };
  for (const x of [-10, 10]) {
    ring(c, x, -6, 5.6, 1.4, ink);
    line(
      c,
      [x - Math.cos(wheel) * 4, -6 - Math.sin(wheel) * 4],
      [x + Math.cos(wheel) * 4, -6 + Math.sin(wheel) * 4],
      0.8,
      pale,
    );
  }
  for (const [a, width, color] of [
    [crank + Math.PI, 1.8, pale],
    [crank, 2.6, ink],
  ] as const) {
    const f = foot(a);
    line(c, hip, knee(f), width, color);
    line(c, knee(f), f, width - 0.5, color);
  }
  const frame: Point[][] = [
    [
      [-10, -6],
      [-1, -6],
    ],
    [
      [-1, -6],
      [-4.2, -16],
    ],
    [
      [-10, -6],
      [-4, -14.8],
    ],
    [
      [-4, -14.8],
      [7, -15.4],
    ],
    [
      [-1, -6],
      [7.3, -13],
    ],
    [
      [6.8, -17.4],
      [10, -6],
    ],
    [
      [6.8, -17.4],
      [9.8, -18],
    ],
  ];
  for (const [a, b] of frame) line(c, a, b, 1.3, ink);
  shape(
    c,
    [
      [-7, -17.8],
      [-2.4, -17.6],
      [5.6, -25.6],
      [2.4, -28.3],
      [-7.2, -22],
    ],
    ink,
  );
  line(c, [3.8, -26], [6.6, -21.6], 1.8, ink);
  line(c, [6.6, -21.6], [9.6, -18.6], 1.6, ink);
  oval(c, 6.2, -29.4, 3, 2.7, ink);
}

/** A pale peak lit from the left. */
function drawPeak(c: Ctx, x: number, base: number, h: number, w: number, ink: number) {
  const y = (k: number) => base - h + h * k;
  shape(
    c,
    [
      [x, y(0)],
      [x - w / 2, base],
      [x + w / 2, base],
    ],
    WHITE,
  );
  shape(
    c,
    [
      [x, y(0)],
      [x + w / 2, base],
      [x + w * 0.04, base],
      [x - w * 0.03, y(0.6)],
      [x + w * 0.03, y(0.32)],
    ],
    grey(ink),
  );
  line(c, [x, y(0)], [x - w / 2, base], 0.9, grey(ink * 0.8));
}

export interface BoardEvents {
  /** The line that says whose move it is, and whether the visitor has taken over. */
  onStatus(text: string, playing: boolean): void;
  /** What is having its moment behind the board, if anything. */
  onLike(like: Like | null): void;
}

/**
 * A chessboard drawn in squares, with a coffee beside it. It replays an old game until someone taps
 * a white piece and takes over. Wide screens look along the board, phones look from White's side.
 */
export function chessBoard(canvas: HTMLCanvasElement, events: BoardEvents) {
  const out = canvas.getContext("2d")!;
  const small = document.createElement("canvas");
  const c = small.getContext("2d", { willReadFrequently: true })!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(max-width: 699px)");
  const men = Object.fromEntries(Object.entries(PIECES).map(([k, [, d]]) => [k, new Path2D(FOOT + d)]));

  let W = 0;
  let H = 0;
  let narrow = false;
  let game: Game;
  let turn = 0;
  let last: Move | null = null;
  let flight: { move: Move; at: number; taken: string; rook: number[] | null } | null = null;
  let next = 1500;
  let over: "" | "mate" | "draw" = "";
  let playing = false;
  let picked = -1;
  let cursor = -1;
  let like: { name: Like; at: number } | null = null;
  let nextLike = { name: LIKES[1] as Like, at: 4000 };
  let now = 0;

  const say = () => {
    let text = "Tap a white piece to play";
    if (playing) {
      if (over === "mate") text = game.whiteToMove ? "Checkmate, black wins" : "Checkmate, you win";
      else if (over) text = "It's a draw";
      else if (!game.whiteToMove) text = "Black is thinking";
      else text = inCheck(game) ? "You're in check" : "Your move, you're white";
      if (cursor >= 0 && game.whiteToMove && !over) {
        const piece = game.board[cursor];
        text = `${squareName(cursor)}${piece === "." ? "" : `, ${isWhite(piece) ? "white" : "black"} ${NAMES[piece.toLowerCase()]}`}`;
      }
    }
    events.onStatus(text, playing);
  };
  const setUp = (moves: number) => {
    game = newGame();
    last = flight = null;
    picked = -1;
    over = "";
    for (turn = 0; turn < moves; turn++) {
      last = OPERA_GAME[turn];
      game = play(game, last);
    }
  };
  const go = (move: Move, t: number) => {
    const [from, to] = move;
    const castles = game.board[from].toLowerCase() === "k" && Math.abs(from - to) === 2;
    flight = { move, at: t, taken: game.board[to], rook: castles ? rookMove(from, to) : null };
    game = play(game, move);
    last = move;
    picked = -1;
    if (!legalMoves(game).length) over = inCheck(game) ? "mate" : "draw";
    next = t + (over ? 6500 : playing ? 1100 : TURN);
    say();
  };

  /** Where a point of the board lands: along runs from -4 to 4, deep from 0 (near) to 8. Also gives its scale. */
  const spot = (along: number, deep: number): [number, number, number] => {
    const k = 1 / (1 + deep * (narrow ? 0.045 : 0.07));
    return narrow
      ? [47 + along * 11.3 * k, -120 + 211 * k, k * 1.16]
      : [84 + along * 18.8 * k, -32 + 99 * k, k * 1.46];
  };
  const place = (s: number, a = 0.5, b = 0.5) => {
    const file = (s & 7) + a;
    const rank = (s >> 3) + b;
    return narrow ? spot(file - 4, rank) : spot(rank - 4, 8 - file);
  };
  const corners = (s: number) =>
    (
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ] as const
    ).map(([a, b]): Point => {
      const [x, y] = place(s, a, b);
      return [x, y];
    });

  function drawMan(piece: string, x: number, y: number, k: number, tint?: string) {
    const outline = men[piece.toLowerCase()];
    const white = isWhite(piece);
    c.save();
    c.translate(x, y);
    c.scale(k * (piece === "N" ? -1 : 1), k);
    c.lineJoin = "round";
    c.strokeStyle = WHITE;
    c.lineWidth = white ? 3.4 : 1.7;
    c.stroke(outline);
    if (white) {
      c.strokeStyle = tint ?? BLACK;
      c.lineWidth = 1.7;
      c.stroke(outline);
    }
    c.fillStyle = white ? WHITE : (tint ?? BLACK);
    c.fill(outline);
    if (white) c.fillRect(-1.2, -5, 2.4, 3.4);
    c.restore();
  }

  /** The far edge of the board, which doubles as the horizon. */
  const horizon = () => spot(0, 8)[1];

  function behind(name: Like, k: number, show: number) {
    const y = horizon();
    c.save();
    c.globalAlpha = show;
    if (name === "mountains")
      for (const [x, h, w, ink] of narrow
        ? [
            [74, 18, 46, 0.24],
            [12, 20, 48, 0.24],
            [40, 31, 62, 0.42],
          ]
        : [
            [152, 18, 66, 0.22],
            [16, 17, 58, 0.22],
            [116, 22, 68, 0.26],
            [62, 29, 88, 0.42],
          ])
        drawPeak(c, x, y, h, w, ink);
    if (name === "cycling") {
      const size = narrow ? 0.86 : 0.88;
      const x = -18 + k * (W + 36);
      line(c, [0, y + 0.4], [W, y + 0.4], 0.8, grey(0.3));
      c.translate(x, y);
      c.scale(size, size);
      drawRider(c, x / 6 / size, x * 0.32);
    }
    c.restore();
  }
  function inFront(name: Like, k: number, show: number, t: number) {
    c.save();
    c.globalAlpha = show;
    if (name === "anime")
      // Blossom on the wind.
      for (let i = 0; i < (narrow ? 13 : 22); i++) {
        const speed = 11 + noise(i, 2) * 9;
        const x = ((noise(i, 1) * W + (t / 1000) * speed) % (W + 12)) - 6;
        const y = ((noise(i, 3) * H + (t / 1000) * speed * 0.42) % (H + 8)) - 4 + Math.sin(t / 500 + i) * 1.4;
        c.save();
        c.translate(x, y);
        c.rotate(t / 700 + i);
        oval(c, 0, 0, 1.7, 1, ACCENT);
        c.restore();
      }
    if (name === "Valorant") {
      // A crosshair that settles on one black piece after another.
      const marks = game.board.flatMap((p, s) => (p !== "." && !isWhite(p) ? [s] : []));
      const step = k * 4;
      const at = (i: number): Point => {
        const s = marks[Math.floor(noise(i, 17) * marks.length)] ?? 60;
        const [x, y, z] = place(s);
        return [x, y - PIECES[(game.board[s] === "." ? "p" : game.board[s]).toLowerCase()][0] * z * 0.62];
      };
      const [a, b] = [at(Math.floor(step)), at(Math.floor(step) + 1)];
      const e = ease(clamp(((step % 1) - 0.6) / 0.4));
      const [x, y] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e].map(Math.round);
      const gap = Math.round(2 + e * (1 - e) * 8);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        for (const [color, grow] of [
          [WHITE, 1],
          [ACCENT, 0],
        ] as const) {
          // Each arm is four squares long and two thick, starting just off the middle.
          const w = dx ? 4 : 2;
          const h = dy ? 4 : 2;
          const left = x + (dx > 0 ? gap : dx < 0 ? -gap - 4 : -1);
          const top = y + (dy > 0 ? gap : dy < 0 ? -gap - 4 : -1);
          c.fillStyle = color;
          c.fillRect(left - grow, top - grow, w + grow * 2, h + grow * 2);
        }
    }
    c.restore();
  }

  function draw(t: number) {
    // The old game plays itself, or black answers.
    if (still.matches && !playing) while (turn < OPERA_GAME.length) go(OPERA_GAME[turn++], -1e6);
    else if (t >= next) {
      if (over) {
        if (!playing) {
          setUp(0);
          next = t + 1600;
        }
      } else if (!playing) {
        if (turn < OPERA_GAME.length) go(OPERA_GAME[turn++], t);
      } else if (!game.whiteToMove) {
        const reply = bestMove(game);
        if (reply) go(reply, t);
      }
    }
    if (!still.matches) {
      if (like && t > like.at + MOMENT) {
        nextLike = { name: LIKES[(LIKES.indexOf(like.name) + 1) % LIKES.length], at: t + PAUSE };
        like = null;
        events.onLike(null);
      }
      if (!like && !playing && t > nextLike.at) {
        like = { name: nextLike.name, at: t };
        events.onLike(like.name);
      }
    }
    const k = like ? (still.matches ? 0.5 : clamp((t - like.at) / MOMENT)) : 0;
    const show = ease(clamp(k * 7)) * ease(clamp((1 - k) * 7));

    c.clearRect(0, 0, W, H);
    if (like) behind(like.name, k, show);

    for (let s = 0; s < 64; s++) {
      if (((s & 7) + (s >> 3)) % 2 === 0) shape(c, corners(s), grey(0.27));
      else if (like) shape(c, corners(s), WHITE);
      if (last && (last[0] === s || last[1] === s)) shape(c, corners(s), "rgba(240,112,80,.42)");
    }
    const edge = (
      [
        [-4, 0],
        [4, 0],
        [4, 8],
        [-4, 8],
      ] as const
    ).map(([a, d]): Point => {
      const [x, y] = spot(a, d);
      return [x, y];
    });
    edge.forEach((p, i) => line(c, p, edge[(i + 1) % 4], i ? 0.8 : 1.2));
    const [[x0, y0], [x1]] = edge;
    shape(
      c,
      [
        [x0, y0],
        [x1, y0],
        [x1 - 0.6, y0 + 3],
        [x0 + 0.6, y0 + 3],
      ],
      BLACK,
    );
    const more = like?.name === "coffee" ? show : 0;
    if (narrow) drawCup(c, 87, 33, 0.78, t, more);
    else drawCup(c, 176, 65, 1.05, t, more);

    const { board } = game;
    const targets =
      picked < 0
        ? []
        : legalMoves(game)
            .filter((m) => m[0] === picked)
            .map((m) => m[1]);
    for (const s of targets) {
      const [x, y, z] = place(s);
      oval(c, x, y, 3.6 * z, 1.7 * z, ACCENT);
    }
    if (cursor >= 0) corners(cursor).forEach((p, i, all) => line(c, p, all[(i + 1) % 4], 1.4, ACCENT));

    const f = flight;
    const p = f ? (still.matches ? 1 : clamp((t - f.at) / 620)) : 1;
    const list: { y: number; draw(): void }[] = [];
    board.forEach((piece, s) => {
      if (piece === ".") return;
      let [x, y, z] = place(s);
      let up = 0;
      if (f && p < 1 && (s === f.move[1] || s === f.rook?.[1])) {
        const from = place(s === f.move[1] ? f.move[0] : f.rook![0]);
        const e = ease(p);
        x = from[0] + (x - from[0]) * e;
        y = from[1] + (y - from[1]) * e;
        z = from[2] + (z - from[2]) * e;
        up = Math.sin(Math.PI * e) * 5;
      }
      if (like?.name === "chess" && !still.matches) {
        // A wave runs through the pieces, twice.
        const wave = ((k * 2) % 1) * 24 - (s & 7) - (s >> 3);
        if (wave > 0 && wave < 3) up += Math.sin((wave / 3) * Math.PI) * 4;
      }
      const lost = over === "mate" && piece === (game.whiteToMove ? "K" : "k");
      const tint = lost || s === f?.move[1] || s === picked ? ACCENT : undefined;
      list.push({ y, draw: () => drawMan(piece, x, y + 1.4 * z - up, z, tint) });
    });
    if (f && p < 0.75 && f.taken !== ".") {
      const [x, y, z] = place(f.move[1]);
      list.push({ y: y - 0.01, draw: () => drawMan(f.taken, x, y + 1.4 * z, z * (1 - p * 0.6)) });
    }
    list.sort((a, b) => a.y - b.y).forEach((m) => m.draw());
    for (const s of targets)
      if (board[s] !== ".") {
        const [x, y, z] = place(s);
        oval(c, x, y + 1.4 * z, 3 * z, 1.2 * z, ACCENT);
      }
    if (like) inFront(like.name, k, show, t);
  }

  /* ---- playing ---- */
  const takeOver = () => {
    playing = true;
    if (over) setUp(0);
    next = now + 700;
  };
  const choose = (s: number) => {
    if (over || !game.whiteToMove) return;
    const move = picked < 0 ? undefined : legalMoves(game).find((m) => m[0] === picked && m[1] === s);
    if (move) go(move, now);
    else picked = s !== picked && legalMoves(game).some((m) => m[0] === s) ? s : -1;
    say();
  };
  /** The square meant by a tap: the piece under the finger, or the square itself. */
  const under = (x: number, y: number, ok: (s: number) => boolean) => {
    let best = -1;
    let near = 7;
    for (let s = 0; s < 64; s++) {
      if (!ok(s)) continue;
      const [px, py, z] = place(s);
      const piece = game.board[s];
      const top = py - (piece === "." ? 0 : PIECES[piece.toLowerCase()][0] * z);
      const off = y > py + 1.4 ? y - py - 1.4 : Math.max(0, top - y);
      const d = Math.abs(x - px) + off * 1.3 + (piece === "." ? Math.abs(y - py) * 0.3 : 0);
      if (d < near) {
        near = d;
        best = s;
      }
    }
    return best;
  };
  const where = (e: MouseEvent): Point => {
    const box = canvas.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H];
  };
  const tap = (e: MouseEvent) => {
    const [x, y] = where(e);
    cursor = -1;
    if (!playing) {
      if (under(x, y, (s) => isWhite(game.board[s])) < 0) return;
      takeOver();
    }
    const moves = legalMoves(game);
    const to = under(x, y, (s) => moves.some((m) => m[0] === picked && m[1] === s));
    const own = under(x, y, (s) => s !== picked && moves.some((m) => m[0] === s));
    const off = (s: number) => Math.hypot(x - place(s)[0], (y - place(s)[1]) * 1.2);
    choose(to >= 0 && (own < 0 || off(to) <= off(own)) ? to : own);
    run();
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!step && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!playing) takeOver();
    if (cursor < 0) cursor = 4;
    else if (step) {
      // Seen from the side, right is up the board and up is towards the a-file.
      const file = (cursor & 7) + (narrow ? step[0] : -step[1]);
      const rank = (cursor >> 3) + (narrow ? step[1] : step[0]);
      if (file >= 0 && file < 8 && rank >= 0 && rank < 8) cursor = rank * 8 + file;
    } else choose(cursor);
    say();
    run();
  };
  const blur = () => {
    if (cursor < 0) return;
    cursor = -1;
    say();
    run();
  };

  /* ---- the picture, as squares ---- */
  let frame = 0;
  let begun = 0;
  let painted = -99;
  let seen = false;
  let fresh = true;
  let mx = -99;
  let my = -99;
  let shown = new Float32Array(0);

  const paint = (time: number) => {
    frame = 0;
    const live = () => {
      if (seen && (!still.matches || (playing && !over))) run();
    };
    if (time - painted < 40 && !fresh) return live();
    painted = time;
    const wide = canvas.clientWidth;
    if (!wide) return;
    if (!W || narrow !== phone.matches) {
      narrow = phone.matches;
      [W, H] = narrow ? [96, 96] : [192, 72];
      small.width = W;
      small.height = H;
      shown = new Float32Array(W * H);
      fresh = true;
    }
    const S = Math.max(2, Math.round((wide * Math.min(2, window.devicePixelRatio || 1)) / W));
    if (canvas.width !== W * S || canvas.height !== H * S) {
      canvas.width = W * S;
      canvas.height = H * S;
      fresh = true;
    }
    if (fresh) {
      fresh = false;
      shown.fill(0);
      out.clearRect(0, 0, canvas.width, canvas.height);
    }
    begun ||= time;
    now = time - begun;
    const grown = still.matches ? 9 : now / 1000;
    draw(now);
    const { data } = c.getImageData(0, 0, W, H);
    for (let i = 0; i < W * H; i++) {
      const x = i % W;
      const y = (i / W) | 0;
      const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
      const a = data[i * 4 + 3] / 255;
      const red = ((r - b) / 160) * a;
      const warm = red > 0.24;
      const ink = warm ? Math.min(1, red) : a * (1 - (r * 0.3 + g * 0.6 + b * 0.1) / 255);
      let size = 0;
      if (ink >= 0.07) {
        // Squares grow into place from the bottom up, and swell under the cursor.
        const up = grown > 2 ? 1 : clamp((grown - (1 - y / H) * 0.8) * 3 - noise(x, y) * 0.9);
        const near = mx < -50 ? 0 : Math.max(0, 1 - Math.hypot(x - mx, y - my) / 8);
        size = Math.min(1, (0.13 + ink * 0.85) * (1 + near * 0.6)) * up * S * 0.94;
        if (warm) size = -size;
      }
      // Only squares that changed are drawn again. Coral ones are kept as negative sizes.
      const was = shown[i];
      if (Math.abs(size - was) < 0.25) continue;
      shown[i] = size;
      const z = Math.abs(size);
      if (was && (was * size < 0 || z < Math.abs(was))) out.clearRect(x * S, y * S, S, S);
      if (!z) continue;
      out.fillStyle = warm ? ACCENT : INK;
      out.fillRect(x * S + (S - z) / 2, y * S + (S - z) / 2, z, z);
    }
    live();
  };
  function run() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  setUp(18);
  say();
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    [mx, my] = where(e);
    run();
  };
  const leave = () => {
    mx = my = -99;
    run();
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("click", tap);
  canvas.addEventListener("keydown", key);
  canvas.addEventListener("blur", blur);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) run();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    fresh = true;
    run();
  });
  ro.observe(canvas);

  return {
    /** Gives one of the likes its moment now. */
    show(name: Like) {
      like = like?.name === name && still.matches ? null : { name, at: now };
      events.onLike(like?.name ?? null);
      run();
    },
    restart() {
      setUp(0);
      say();
      run();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 1; // nothing may start it again
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", tap);
      canvas.removeEventListener("keydown", key);
      canvas.removeEventListener("blur", blur);
    },
  };
}
