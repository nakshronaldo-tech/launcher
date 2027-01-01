import { NextResponse } from "next/server";
import { getLiveFxRates } from "@/lib/fx/rates";

export const dynamic = "force-dynamic";

export async function GET() {
  const rates = await getLiveFxRates();
  return NextResponse.json(rates);
}
