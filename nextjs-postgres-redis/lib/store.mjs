import pg from "pg";
import Redis from "ioredis";

// One pool and one client for the life of the server.
const held = (globalThis.scale0Stores ??= {});

export function database() {
  held.pg ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  return held.pg;
}

export function cache() {
  held.redis ??= new Redis(process.env.REDIS_URL);
  return held.redis;
}
