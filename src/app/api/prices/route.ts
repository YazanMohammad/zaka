import { NextResponse } from "next/server";

const TROY_OZ_TO_GRAMS = 31.1035;
const TIMEOUT_MS = 6000;

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "Accept": "application/json" },
      next: { revalidate: 55 },
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

// Primary + fallback URLs for the same free currency API (no key required)
// xau = gold troy oz in USD, xag = silver troy oz in USD
const GOLD_URLS = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.min.json",
  "https://latest.currency-api.pages.dev/v1/currencies/xau.min.json",
];
const SILVER_URLS = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xag.min.json",
  "https://latest.currency-api.pages.dev/v1/currencies/xag.min.json",
];

async function fetchMetal(urls: string[], key: string): Promise<number> {
  for (const url of urls) {
    try {
      const res = await fetchWithTimeout(url);
      if (!res.ok) continue;
      const data = await res.json();
      const val = data[key]?.usd;
      if (typeof val === "number" && val > 0) return val;
    } catch {
      // try next URL
    }
  }
  throw new Error(`Could not fetch ${key} price`);
}

export async function GET() {
  try {
    const [goldOz, silverOz] = await Promise.all([
      fetchMetal(GOLD_URLS, "xau"),
      fetchMetal(SILVER_URLS, "xag"),
    ]);

    return NextResponse.json({
      gold_oz_usd: goldOz,
      silver_oz_usd: silverOz,
      gold_gram_usd: goldOz / TROY_OZ_TO_GRAMS,
      silver_gram_usd: silverOz / TROY_OZ_TO_GRAMS,
      source: "fawazahmed0 / currency-api",
      updated: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `تعذّر جلب الأسعار: ${msg}` },
      { status: 503 }
    );
  }
}
