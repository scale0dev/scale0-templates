import { cache, database } from "../lib/store.mjs";

export const dynamic = "force-dynamic";

const muted = { color: "#a1a1aa" };

export default async function Page() {
  await database().query("INSERT INTO visits DEFAULT VALUES");
  const { rows } = await database().query("SELECT count(*)::int AS n FROM visits");
  const recent = await cache().incr("visits");
  return (
    <main>
      <p style={{ fontFamily: "ui-monospace, monospace", color: "#00e599" }}>scale0</p>
      <h1>It runs.</h1>
      <p style={muted}>A Next.js starter from a scale0 template, with PostgreSQL and Redis.</p>
      <p>Visits recorded in PostgreSQL: {rows[0].n}</p>
      <p>Counted by Redis: {recent}</p>
      <p style={muted}>
        Make it yours: edit <code>app/page.jsx</code> and deploy again.{" "}
        <a href="https://docs.scale0.dev" style={{ color: "#00e599" }}>
          Documentation
        </a>
      </p>
    </main>
  );
}
