// Shared by the portrait (Squares.tsx) and the boxes beside the page (Backdrop.tsx).

/** Repeatable noise, so a picture looks the same on every visit. */
export const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Faceless head and shoulders, painted at one pixel per square. */
export const person = {
  w: 60,
  h: 72,
  draw(c: CanvasRenderingContext2D) {
    const shade = (a: string, b: string) => {
      const g = c.createLinearGradient(110, 0, 300, 0);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      return g;
    };
    c.scale(60 / 400, 72 / 480);
    c.fillStyle = shade("#4a4a48", "#191918");
    c.fill(
      new Path2D(
        "M8 480C14 400 60 372 150 346Q200 392 250 346C340 372 386 400 392 480Z",
      ),
    );
    c.fillStyle = shade("#c3b9b2", "#85796f");
    c.fill(new Path2D("M160 270L158 346Q200 388 242 346L240 270Z"));
    c.fillStyle = shade("#e9dfd8", "#a89b91");
    c.fill(
      new Path2D(
        "M126 170C124 250 150 312 200 314C250 312 276 250 274 170C272 100 128 100 126 170ZM111 205a11 22 0 1 0 22 0a11 22 0 1 0 -22 0ZM267 205a11 22 0 1 0 22 0a11 22 0 1 0 -22 0Z",
      ),
    );
    c.fillStyle = shade("#3a3836", "#121211");
    c.fill(
      new Path2D(
        "M118 196C92 90 150 48 212 54C284 56 300 118 282 196C276 170 272 150 256 138C216 152 170 146 146 134C130 150 124 170 118 196Z",
      ),
    );
  },
};
