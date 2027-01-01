import { createHash, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import Redis from "ioredis";
import pg from "pg";

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
const queue = new Redis(process.env.REDIS_URL);
const hash = (v) => createHash("sha256").update(v).digest();
const key = hash(`Bearer ${process.env.API_KEY}`);

const answer = (res, status, body) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

async function read(req) {
  let text = "";
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 16_384) throw new Error("too large");
  }
  return JSON.parse(text);
}

createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/") return answer(res, 200, { ok: true });
    if (!timingSafeEqual(hash(req.headers.authorization ?? ""), key)) {
      return answer(res, 401, { error: "send the API key" });
    }
    if (req.method === "POST" && req.url === "/jobs") {
      const { text } = await read(req);
      if (typeof text !== "string" || !text) return answer(res, 400, { error: "text is needed" });
      const { rows } = await db.query("INSERT INTO jobs (text) VALUES ($1) RETURNING id", [text]);
      await queue.lpush("jobs", rows[0].id);
      return answer(res, 202, { id: rows[0].id });
    }
    if (req.method === "GET" && req.url === "/jobs") {
      const jobs = await db.query("SELECT id, text, result, done_at FROM jobs ORDER BY id DESC LIMIT 20");
      const reports = await db.query("SELECT at, done FROM reports ORDER BY id DESC LIMIT 5");
      return answer(res, 200, { jobs: jobs.rows, reports: reports.rows });
    }
    answer(res, 404, { error: "not found" });
  } catch (error) {
    console.error(error.message);
    answer(res, 400, { error: "the request could not be handled" });
  }
}).listen(8080, "0.0.0.0");
