import { OptimizerApp } from "@/components/OptimizerApp";
import { getLiveFxRates } from "@/lib/fx/rates";
import { listCards, listChangelog } from "@/lib/supabase/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ cards }, changelog, fx] = await Promise.all([
    listCards(),
    listChangelog(20),
    getLiveFxRates(),
  ]);

  const latestSync = cards.reduce((latest, card) => {
    return new Date(card.lastSyncedAt) > new Date(latest)
      ? card.lastSyncedAt
      : latest;
  }, cards[0]?.lastSyncedAt ?? new Date().toISOString());

  return (
    <OptimizerApp
      initialCards={cards}
      initialChangelog={changelog}
      initialFx={fx}
      initialLatestSync={latestSync}
    />
  );
}
