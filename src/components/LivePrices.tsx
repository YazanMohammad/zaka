"use client";
import { useState, useEffect, useCallback } from "react";

interface PriceData {
  gold_gram_usd: number;
  silver_gram_usd: number;
  gold_oz_usd: number;
  silver_oz_usd: number;
  source: string;
  updated: string;
}

export interface PriceSnapshot {
  gold_gram_usd: number;
  silver_gram_usd: number;
  gold_oz_usd: number;
  silver_oz_usd: number;
}

interface Props {
  currency: string;
  exchangeRates: Record<string, number>;
  onUseGoldPrice: (price: number) => void;
  onUseSilverPrice: (price: number) => void;
  onSnapshot?: (snap: PriceSnapshot) => void;
}

const CURRENCY_NAMES: Record<string, string> = {
  USD: "دولار", SAR: "ريال", EGP: "جنيه", AED: "درهم إماراتي",
  EUR: "يورو", GBP: "جنيه إسترليني", KWD: "دينار كويتي",
  QAR: "ريال قطري", JOD: "دينار أردني", TRY: "ليرة", MAD: "درهم مغربي",
};

export default function LivePrices({ currency, exchangeRates, onUseGoldPrice, onUseSilverPrice, onSnapshot }: Props) {
  const [prices, setPrices] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  const [applied, setApplied] = useState(false);

  const getRate = useCallback((cur: string) => {
    return exchangeRates[cur] ?? 1;
  }, [exchangeRates]);

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/prices");
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      if ("error" in data) throw new Error(data.error);
      setPrices(data as PriceData);
      setLastFetch(new Date());
      onSnapshot?.({
        gold_gram_usd: data.gold_gram_usd,
        silver_gram_usd: data.silver_gram_usd,
        gold_oz_usd: data.gold_oz_usd,
        silver_oz_usd: data.silver_oz_usd,
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "تعذّر جلب الأسعار");
    } finally {
      setLoading(false);
    }
  }, [onSnapshot]);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60_000);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  function handleApply() {
    if (!prices) return;
    const rate = getRate(currency);
    onUseGoldPrice(parseFloat((prices.gold_gram_usd * rate).toFixed(2)));
    onUseSilverPrice(parseFloat((prices.silver_gram_usd * rate).toFixed(3)));
    setApplied(true);
    setTimeout(() => setApplied(false), 2500);
  }

  const rate = getRate(currency);
  const currName = CURRENCY_NAMES[currency] ?? currency;

  return (
    <div className="rounded-2xl mb-6 overflow-hidden shadow-sm" style={{ border: "1.5px solid #a7f3d0" }}>
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between" style={{ background: "linear-gradient(135deg, #0d4a26, #1a6b3a)" }}>
        <div className="flex items-center gap-2">
          <span className="text-lg">📡</span>
          <span className="text-white font-semibold text-sm">أسعار الذهب والفضة — مباشر</span>
          {prices && (
            <span className="text-xs text-green-200 bg-green-900/40 px-2 py-0.5 rounded-full">
              {prices.source}
            </span>
          )}
        </div>
        <button
          onClick={fetchPrices}
          className="text-green-200 hover:text-white text-xs flex items-center gap-1 transition-colors"
          title="تحديث الأسعار"
        >
          <span style={{ display: "inline-block" }} className={loading ? "animate-spin" : ""}>↻</span>
          <span className="mr-1">
            {loading
              ? "جارٍ التحديث..."
              : lastFetch
              ? `آخر تحديث ${lastFetch.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`
              : ""}
          </span>
        </button>
      </div>

      {/* Body */}
      <div className="bg-white px-4 py-4">
        {error ? (
          <div className="text-center py-2">
            <p className="text-red-500 text-sm">{error}</p>
            <button onClick={fetchPrices} className="text-green-700 text-xs underline mt-1">إعادة المحاولة</button>
          </div>
        ) : loading && !prices ? (
          <div className="flex justify-center py-3">
            <div className="w-6 h-6 rounded-full border-2 border-green-600 border-t-transparent animate-spin" />
          </div>
        ) : prices ? (
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            {/* Gold */}
            <div className="flex-1 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)" }}>
                🥇
              </div>
              <div>
                <p className="text-xs text-gray-500">ذهب عيار 24 / جرام</p>
                <p className="font-bold text-gray-800 text-lg leading-tight">
                  {(prices.gold_gram_usd * rate).toFixed(2)}
                  <span className="text-sm font-normal text-gray-500 mr-1">{currName}</span>
                </p>
                <p className="text-xs text-gray-400">${prices.gold_gram_usd.toFixed(2)} · الأوقية ${prices.gold_oz_usd.toFixed(2)}</p>
              </div>
            </div>

            <div className="hidden sm:block w-px h-12 bg-gray-200" />

            {/* Silver */}
            <div className="flex-1 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #cbd5e1, #94a3b8)" }}>
                🥈
              </div>
              <div>
                <p className="text-xs text-gray-500">فضة / جرام</p>
                <p className="font-bold text-gray-800 text-lg leading-tight">
                  {(prices.silver_gram_usd * rate).toFixed(3)}
                  <span className="text-sm font-normal text-gray-500 mr-1">{currName}</span>
                </p>
                <p className="text-xs text-gray-400">${prices.silver_gram_usd.toFixed(3)} · الأوقية ${prices.silver_oz_usd.toFixed(2)}</p>
              </div>
            </div>

            <div className="hidden sm:block w-px h-12 bg-gray-200" />

            {/* Nisab */}
            <div className="flex-1 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: "#ecfdf5" }}>
                ⚖️
              </div>
              <div>
                <p className="text-xs text-gray-500">نصاب الذهب (85 جم)</p>
                <p className="font-bold text-green-700 text-base leading-tight">
                  {(prices.gold_gram_usd * rate * 85).toFixed(0)}
                  <span className="text-sm font-normal text-gray-500 mr-1">{currName}</span>
                </p>
                <p className="text-xs text-gray-400">نصاب الفضة: {(prices.silver_gram_usd * rate * 595).toFixed(0)} {currName}</p>
              </div>
            </div>

            {/* Apply button */}
            <button
              onClick={handleApply}
              className="flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: applied ? "#ecfdf5" : "linear-gradient(135deg, #1a6b3a, #2d9e5e)",
                color: applied ? "#065f46" : "white",
                border: applied ? "1.5px solid #a7f3d0" : "none",
              }}
            >
              {applied ? "✓ تم التطبيق" : "تطبيق السعر تلقائياً"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
