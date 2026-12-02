import { promises as fs } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const NO_CACHE_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

function cleanField(value: string | null, maxLen: number): string {
  if (!value) return "";
  return value.replace(/[^\p{L}\p{N}/._-]/gu, "").slice(0, maxLen);
}

function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > 800) {
    return new NextResponse(null, { status: 413, headers: NO_CACHE_HEADERS });
  }

  const from = req.headers.get("origin") ?? req.headers.get("referer") ?? "";
  let host = "";
  try {
    host = from ? new URL(from).hostname.toLowerCase() : "";
  } catch {
    host = "";
  }

  const isAllowedDev =
    process.env.NODE_ENV !== "production" &&
    (host === "localhost" || host === "127.0.0.1");

  if (host !== "qaalp.com" && !isAllowedDev) {
    return new NextResponse(null, { status: 403, headers: NO_CACHE_HEADERS });
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > 800) {
    return new NextResponse(null, { status: 413, headers: NO_CACHE_HEADERS });
  }

  const params = new URLSearchParams(rawBody);
  const ev = cleanField(params.get("e"), 32);
  if (!ev) {
    return new NextResponse(null, { status: 400, headers: NO_CACHE_HEADERS });
  }

  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const utc = now.toISOString().slice(11, 16);
  const yyyyMm = date.slice(0, 7);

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
    const dir = path.resolve(process.cwd(), "..", "qaalp-events");
    await fs.mkdir(dir, { recursive: true, mode: 0o750 });
    const file = path.join(dir, `events-${yyyyMm}.csv`);

    let isNew = false;
    try {
      await fs.access(file);
    } catch {
      isNew = true;
    }

    const lines: string[] = [];
    if (isNew) {
      lines.push(
        ["date", "utc", "event", "page", "detail", "from", "device"].join(","),
      );
    }
    lines.push(row.map(csvCell).join(","));
    await fs.appendFile(file, `${lines.join("\n")}\n`, "utf8");
  } catch {
    // Non-fatal if running on a read-only filesystem before deployment setup
  }

  return new NextResponse(null, { status: 204, headers: NO_CACHE_HEADERS });
}
