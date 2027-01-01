import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(`CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT uuidv7(),
  text TEXT NOT NULL,
  result TEXT,
  done_at TIMESTAMPTZ
)`);
await client.query(`CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuidv7(),
  at TIMESTAMPTZ NOT NULL DEFAULT now(),
  done BIGINT NOT NULL
)`);
await client.end();
