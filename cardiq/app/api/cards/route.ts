import { NextResponse } from "next/server";
import { getLiveFxRates } from "@/lib/fx/rates";
import { listCards, listChangelog } from "@/lib/supabase/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const [{ cards, source }, changelog, fx] = await Promise.all([
    listCards(),
    listChangelog(25),
    getLiveFxRates(),
  ]);

  const latestSync = cards.reduce((latest, card) => {
    return new Date(card.lastSyncedAt) > new Date(latest)
      ? card.lastSyncedAt
      : latest;
  }, cards[0]?.lastSyncedAt ?? new Date().toISOString());

  return NextResponse.json({
    cards,
    changelog,
    fx,
    source,
    latestSync,
  });
}
