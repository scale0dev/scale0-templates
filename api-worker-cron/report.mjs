import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query("INSERT INTO reports (done) SELECT count(*) FROM jobs WHERE done_at IS NOT NULL");
await client.end();
