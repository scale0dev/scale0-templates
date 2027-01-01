import Redis from "ioredis";
import pg from "pg";

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
const queue = new Redis(process.env.REDIS_URL);

// The work: here, turning the text to capitals.
for (;;) {
  const [, id] = await queue.brpop("jobs", 0);
  await db.query("UPDATE jobs SET result = upper(text), done_at = now() WHERE id = $1", [id]);
}
