import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseConsent } from "@/config/consent";

export const runtime = "nodejs";
const FILE = path.join(process.cwd(), "data", "consent-log.jsonl");

// Records proof of consent. Swap the file write for your database (Postgres, Drizzle...) in production.
export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const consent = parseConsent(encodeURIComponent(JSON.stringify(body)));
  if (!consent) return NextResponse.json({ error: "Invalid consent payload" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const record = {
    ...consent,
    ipHash: createHash("sha256").update(ip + (process.env.IP_HASH_SALT ?? "")).digest("hex").slice(0, 32), // never store raw IPs
    userAgent: req.headers.get("user-agent")?.slice(0, 200) ?? "",
    loggedAt: new Date().toISOString(),
  };
  try {
    await mkdir(path.dirname(FILE), { recursive: true });
    await appendFile(FILE, JSON.stringify(record) + "\n");
  } catch {
    console.log("[consent]", JSON.stringify(record)); // read-only filesystem (e.g. Vercel)
  }
  return NextResponse.json({ ok: true });
}

// Last 100 records. Requires: Authorization: Bearer $ADMIN_TOKEN
export async function GET(req: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.headers.get("authorization") !== `Bearer ${token}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const rows = (await readFile(FILE, "utf8")).trim().split("\n").slice(-100).map((l) => JSON.parse(l));
    return NextResponse.json(rows);
  } catch { return NextResponse.json([]); }
}
