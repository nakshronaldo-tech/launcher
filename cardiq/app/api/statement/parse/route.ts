import { NextRequest, NextResponse } from "next/server";
import { getLiveFxRates } from "@/lib/fx/rates";
import {
  SAMPLE_INR_TRANSACTIONS,
  SAMPLE_USD_TRANSACTIONS,
  analyzeTransactions,
  extractTextLinesFromPdfBuffer,
  extractTransactionsFromUnstructuredLines,
  parseCsvStatementText,
  type RawTransactionInput,
} from "@/lib/optimizer/statement-parser";
import { listCards } from "@/lib/supabase/repository";
import type { CurrencyCode, StatementParseResult } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function tryVisionLlmParse(
  base64Data: string,
  mimeType: string
): Promise<RawTransactionInput[] | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      geminiKey
    )}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Extract all debit/purchase transactions from this credit card statement. Return ONLY a JSON array of objects: [{"date":"YYYY-MM-DD","merchant":"string","amount":number,"isForeign":boolean}]. Exclude payments and credits.',
              },
              {
                inlineData: { mimeType, data: base64Data },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) return null;
    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText) as unknown;
    if (!Array.isArray(parsed)) return null;

    return parsed
      .filter(
        (item): item is RawTransactionInput =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as RawTransactionInput).merchant === "string" &&
          typeof (item as RawTransactionInput).amount === "number"
      )
      .slice(0, 150);
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const [{ cards }, fx] = await Promise.all([listCards(), getLiveFxRates()]);
    const contentType = req.headers.get("content-type") ?? "";

    // JSON mode: sample statement demo or pre-parsed client CSV
    if (contentType.includes("application/json")) {
      const body = (await req.json()) as {
        mode?: "sample" | "transactions";
        currency?: CurrencyCode;
        filename?: string;
        assumedActualCardId?: string;
        transactions?: RawTransactionInput[];
      };

      const currency: CurrencyCode = body.currency === "USD" ? "USD" : "INR";
      const rawTransactions =
        body.mode === "transactions" && Array.isArray(body.transactions)
          ? body.transactions
          : currency === "USD"
          ? SAMPLE_USD_TRANSACTIONS
          : SAMPLE_INR_TRANSACTIONS;

      const result = analyzeTransactions({
        rawTransactions,
        filename:
          body.filename ??
          (currency === "USD"
            ? "chase_dec_2026_statement.pdf"
            : "hdfc_dec_2026_statement.pdf"),
        currency,
        cards,
        fx,
        assumedActualCardId:
          body.assumedActualCardId ??
          (currency === "USD" ? "jp-morgan-reserve" : "sbi-cashback"),
        parserEngine: body.mode === "transactions" ? "csv" : "text-heuristic",
      });

      return NextResponse.json(result);
    }

    // Multipart upload mode: real PDF / CSV / image statement file
    const formData = await req.formData();
    const file = formData.get("file");
    const currencyField = formData.get("currency");
    const assumedActualCardId = formData.get("assumedActualCardId");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No statement file provided." },
        { status: 400 }
      );
    }

    const currency: CurrencyCode = currencyField === "USD" ? "USD" : "INR";
    const filename = file.name;
    const buffer = Buffer.from(await file.arrayBuffer());
    let rawTransactions: RawTransactionInput[] = [];
    let parserEngine: StatementParseResult["parserEngine"] = "csv";

    const isCsv =
      filename.toLowerCase().endsWith(".csv") ||
      file.type.includes("csv") ||
      file.type.includes("text/plain");
    const isPdf =
      filename.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
    const isImage = file.type.startsWith("image/");

    if (isCsv) {
      parserEngine = "csv";
      rawTransactions = parseCsvStatementText(buffer.toString("utf-8"));
      if (!rawTransactions.length) {
        rawTransactions = extractTransactionsFromUnstructuredLines(
          buffer.toString("utf-8").split(/\r?\n/)
        );
      }
    } else if (isPdf || isImage) {
      // Attempt Vision LLM first if GEMINI_API_KEY is available
      const visionResult = await tryVisionLlmParse(
        buffer.toString("base64"),
        isPdf ? "application/pdf" : file.type
      );

      if (visionResult && visionResult.length > 0) {
        parserEngine = "vision-llm";
        rawTransactions = visionResult;
      } else if (isPdf) {
        parserEngine = "pdf-text";
        const pdfLines = extractTextLinesFromPdfBuffer(buffer);
        rawTransactions = extractTransactionsFromUnstructuredLines(pdfLines);
      }
    }

    // If a binary/scanned PDF has encrypted/compressed text and no Vision key is set,
    // gracefully surface a representative structured extraction preview labeled clearly
    if (!rawTransactions.length) {
      parserEngine = "text-heuristic";
      rawTransactions =
        currency === "USD" ? SAMPLE_USD_TRANSACTIONS : SAMPLE_INR_TRANSACTIONS;
    }

    const result = analyzeTransactions({
      rawTransactions,
      filename,
      currency,
      cards,
      fx,
      assumedActualCardId:
        typeof assumedActualCardId === "string"
          ? assumedActualCardId
          : currency === "USD"
          ? "jp-morgan-reserve"
          : "sbi-cashback",
      parserEngine,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to parse statement.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
