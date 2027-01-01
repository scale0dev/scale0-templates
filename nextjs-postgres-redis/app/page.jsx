import { cache, database } from "../lib/store.mjs";

export const dynamic = "force-dynamic";

export default async function Page() {
  await database().query("INSERT INTO visits DEFAULT VALUES");
  const { rows } = await database().query("SELECT count(*)::int AS n FROM visits");
  const recent = await cache().incr("visits");
  return (
    <main>
      <h1>It runs.</h1>
      <p>Visits recorded in PostgreSQL: {rows[0].n}</p>
      <p>Counted by Redis: {recent}</p>
    </main>
  );
}
