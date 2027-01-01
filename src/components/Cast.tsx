/**
 * Giant letters that stand on the page and throw a real shadow. --sun, set on a parent, is where the sun is, from
 * 0 (left) to 1 (right); globals.css turns it into the shadow's lean and length. On phones every word gets its own
 * line. Decorative: put the words in a heading as well.
 */
export function Cast({ lines, lit = true }: { lines: string[]; lit?: boolean }) {
  const set = (list: string[], size: string) => (
    <div className={`cast ${size}`} aria-hidden="true">
      {list.map((line) => <span key={line} className="cast-line">{lit && <span className="cast-shadow">{line}</span>}<span>{line}</span></span>)}
    </div>
  );
  return <>{set(lines, "cast-wide")}{set(lines.flatMap((l) => l.split(" ")), "cast-tall")}</>;
}
