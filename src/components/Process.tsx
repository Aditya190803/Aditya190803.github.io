import { steps } from "@/lib/data";

export function Process() {
  return (
    <aside className="how" id="process" aria-labelledby="how-h">
      <h3 id="how-h">How a project runs</h3>
      <p className="how-sub">You know the scope and the price before any work starts.</p>
      <ol>
        {steps.map((s) => (
          <li key={s.title}>
            <b>{s.title}</b>
            <span>{s.body}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
