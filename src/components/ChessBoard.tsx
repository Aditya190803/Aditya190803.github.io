"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { chessBoard, LIKES, type Like } from "@/lib/chess-board";

/** The chessboard in the hero, and one line under it that says why it is there. */
export function ChessBoard() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const board = useRef<ReturnType<typeof chessBoard> | null>(null);
  const [status, setStatus] = useState("");
  const [playing, setPlaying] = useState(false);
  const [like, setLike] = useState<Like | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const made = chessBoard(canvas.current, {
      onStatus(text, taken) {
        setStatus(text);
        setPlaying(taken);
      },
      onLike: setLike,
    });
    board.current = made;
    return () => made.stop();
  }, []);

  return (
    <figure className="me">
      <canvas
        ref={canvas}
        width={1920}
        height={720}
        tabIndex={0}
        role="application"
        aria-label="Chessboard with a coffee beside it. Use the arrow keys to choose a square and Enter to pick up or place a piece."
      />
      <figcaption>
        <p className="likes">
          After work it&apos;s{" "}
          {LIKES.map((name, i) => (
            <Fragment key={name}>
              {i > 0 && (i < LIKES.length - 1 ? ", " : " and ")}
              <button type="button" aria-pressed={like === name} onClick={() => board.current?.show(name)}>
                {name}
              </button>
            </Fragment>
          ))}
          .
        </p>
        <p className="turn mono">
          <span role="status">{status}</span>
          {playing && (
            <button type="button" onClick={() => board.current?.restart()}>
              Start again
            </button>
          )}
        </p>
      </figcaption>
    </figure>
  );
}
