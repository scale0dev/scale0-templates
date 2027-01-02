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

// The start page. It is yours: change it or remove it.
const start = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>scale0 · API, worker and scheduled job</title>
<body style="font-family:system-ui,sans-serif;background:#0a0a0b;color:#f4f4f5;margin:0;padding:12vh 1.5rem">
<main style="max-width:32rem;margin:0 auto">
<p style="font-family:ui-monospace,monospace;color:#00e599">scale0</p>
<h1>It runs.</h1>
<p style="color:#a1a1aa">An API, a worker and a scheduled job from a scale0 template.</p>
<p><code>POST /jobs</code> queues work and <code>GET /jobs</code> lists it. Both need your API key.</p>
<p style="color:#a1a1aa">Make it yours: edit <code>api.mjs</code> and deploy again.
<a href="https://docs.scale0.dev" style="color:#00e599">Documentation</a></p>
</main>
</html>`;

createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(start);
    }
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
