// The list, as texture: rows of Dominican numbers behind the hero, some already called (struck through).
// Fictional numbers, generated the same way on every build.

const AREAS = ["809", "829", "849"];

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const rows = Array.from({ length: 6 }, (_, r) => {
  const rand = rng(97 + r * 131);
  return Array.from({ length: 9 }, () => {
    const area = AREAS[Math.floor(rand() * 3)];
    const a = String(200 + Math.floor(rand() * 799));
    const b = String(Math.floor(rand() * 10000)).padStart(4, "0");
    return { n: `(${area}) ${a}-${b}`, done: rand() < 0.42 };
  });
});

const DRIFT = [0.55, -0.4, 0.75, -0.6, 0.45, -0.7];

export default function NumberWall() {
  return (
    <div className="wall" aria-hidden="true">
      {rows.map((row, i) => (
        <div className="wall__row" key={i} data-drift={DRIFT[i]} data-from="top">
          {row.map((x, j) => (
            <span key={j} className={x.done ? "wall__n is-done" : "wall__n"}>{x.n}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
