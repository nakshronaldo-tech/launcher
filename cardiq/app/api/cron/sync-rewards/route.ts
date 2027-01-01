import { NextRequest, NextResponse } from "next/server";
import { runRewardSyncPipeline } from "@/lib/scraper/sync-engine";
import { listCards, listChangelog } from "@/lib/supabase/repository";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // Allows local/preview testing when CRON_SECRET is unset
  const authHeader = req.headers.get("authorization");
  if (authHeader === `Bearer ${secret}`) return true;
  // Also allow explicit same-origin UI trigger header during interactive sessions
  return req.headers.get("x-auric-manual-sync") === "true";
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runRewardSyncPipeline("cron");
    const [{ cards }, changelog] = await Promise.all([
      listCards(),
      listChangelog(25),
    ]);
    return NextResponse.json({ summary, cards, changelog });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sync pipeline failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runRewardSyncPipeline("manual");
    const [{ cards }, changelog] = await Promise.all([
      listCards(),
      listChangelog(25),
    ]);
    return NextResponse.json({ summary, cards, changelog });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sync pipeline failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
