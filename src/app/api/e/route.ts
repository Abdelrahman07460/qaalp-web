import { promises as fs } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

/*
 * First-party event counter (replaces the old e.php). One CSV line per event:
 * date, time (UTC), event, page, detail, referring site, phone/desktop.
 * No cookies, no IP address stored, no user agent, no ID.
 *
 * Configuration (all optional):
 *   EVENTS_DIR            where the monthly CSV files go. Default: ../qaalp-events (outside the app folder).
 *                         It must be a writable, persistent disk. Serverless hosts (Vercel) are NOT:
 *                         use an analytics service or a database there.
 *   EVENTS_ALLOWED_HOSTS  comma-separated hostnames allowed to send events. Default: qaalp.com
 *                         (add preview or staging hosts here).
 */

export const runtime = "nodejs";

const NO_CACHE_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

const MAX_BODY_BYTES = 800;
const RATE_LIMIT_PER_MINUTE = 120;

function respond(status: number) {
  return new NextResponse(null, { status, headers: NO_CACHE_HEADERS });
}

function allowedHosts(): string[] {
  const raw = process.env.EVENTS_ALLOWED_HOSTS ?? "qaalp.com";
  return raw
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

/** Keep letters, digits and / . _ - only. Leading "-" is dropped so a cell can never start like a spreadsheet formula. */
function cleanField(value: string | null, maxLen: number): string {
  if (!value) return "";
  return value
    .replace(/[^\p{L}\p{N}/._-]/gu, "")
    .replace(/^-+/, "")
    .slice(0, maxLen);
}

function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

// Tiny in-memory limiter per client. The address is only held in memory for a minute, never written.
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(req: NextRequest): boolean {
  const key =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();

  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }

  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_PER_MINUTE;
}

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) return respond(413);

  const from = req.headers.get("origin") ?? req.headers.get("referer") ?? "";
  let host = "";
  try {
    host = from ? new URL(from).hostname.toLowerCase() : "";
  } catch {
    host = "";
  }

  const isLocalDev =
    process.env.NODE_ENV !== "production" &&
    (host === "localhost" || host === "127.0.0.1");

  if (!isLocalDev && !allowedHosts().includes(host)) return respond(403);
  if (rateLimited(req)) return respond(429);

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) return respond(413);

  const params = new URLSearchParams(rawBody);
  const ev = cleanField(params.get("e"), 32);
  if (!ev) return respond(400);

  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const utc = now.toISOString().slice(11, 16);

  const row = [
    date,
    utc,
    ev,
    cleanField(params.get("p"), 40),
    cleanField(params.get("k"), 24),
    cleanField(params.get("r"), 40),
    cleanField(params.get("m"), 1) === "m" ? "m" : "d",
  ];

  try {
    const dir = process.env.EVENTS_DIR
      ? path.resolve(process.env.EVENTS_DIR)
      : path.resolve(process.cwd(), "..", "qaalp-events");
    await fs.mkdir(dir, { recursive: true, mode: 0o750 });

    const file = path.join(dir, `events-${date.slice(0, 7)}.csv`);
    const handle = await fs.open(file, "a");
    try {
      // Write the header exactly once, decided on the open handle (no check-then-write race)
      const { size } = await handle.stat();
      let out = "";
      if (size === 0) {
        out += "date,utc,event,page,detail,from,device\n";
      }
      out += `${row.map(csvCell).join(",")}\n`;
      await handle.appendFile(out, "utf8");
    } finally {
      await handle.close();
    }
  } catch (err) {
    // Never fail the visitor's page, but do not lose the problem silently either
    console.error("[events] could not write event:", err);
  }

  return respond(204);
}
