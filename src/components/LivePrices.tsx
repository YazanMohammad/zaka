"use client";
import { useState, useEffect, useCallback } from "react";
interface PriceData { gold_gram_usd: number; silver_gram_usd: number; gold_oz_usd: number; silver_oz_usd: number; source: string; updated: string; }
export interface PriceSnapshot { gold_gram_usd: number; silver_gram_usd: number; gold_oz_usd: number; silver_oz_usd: number; }
interface Props { currency: string; exchangeRates: Record<string, number>; onUseGoldPrice: (price: number) => void; onUseSilverPrice: (price: number) => void; onSnapshot?: (snap: PriceSnapshot) => void; }
const CURRENCY_NAMES: Record<string, string> = { USD: "دولار", SAR: "ريال", EGP: "جنيه", AED: "درهم إماراتي", EUR: "يورو", GBP: "جنيه إسترليني", KWD: "دينار كويتي", QAR: "ريال قطري", JOD: "دينار أردني", TRY: "ليرة", MAD: "درهم مغربي" };
export default function LivePrices({ currency, exchangeRates, onUseGoldPrice, onUseSilverPrice, onSnapshot }: Props) {
  const [prices, setPrices] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  const [applied, setApplied] = useState(false);
  const fetchPrices = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/prices");
      if (!res.ok) throw new Error("تعذّر جلب الأسعار. يمكنك إدخالها يدوياً.");
      const data = await res.json();
      if ("error" in data) throw new Error(data.error);
      setPrices(data as PriceData); setLastFetch(new Date());
      onSnapshot?.({ gold_gram_usd: data.gold_gram_usd, silver_gram_usd: data.silver_gram_usd, gold_oz_usd: data.gold_oz_usd, silver_oz_usd: data.silver_oz_usd });
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "تعذّر جلب الأسعار"); }
    finally { setLoading(false); }
  }, [onSnapshot]);
  useEffect(() => { fetchPrices(); const interval = setInterval(fetchPrices, 60_000); return () => clearInterval(interval); }, [fetchPrices]);
  const rate = exchangeRates[currency] ?? 1;
  const currName = CURRENCY_NAMES[currency] ?? currency;
  function handleApply() {
    if (!prices) return;
    onUseGoldPrice(parseFloat((prices.gold_gram_usd * rate).toFixed(2)));
    onUseSilverPrice(parseFloat((prices.silver_gram_usd * rate).toFixed(3)));
    setApplied(true);
  }
  return (
    <section className="prices-panel" aria-labelledby="prices-title">
      <p className="eyebrow">مرجع للحساب</p>
      <div className="prices-heading"><h2 id="prices-title">الذهب والفضة</h2><button type="button" onClick={fetchPrices} disabled={loading} aria-label="تحديث الأسعار" title="تحديث الأسعار"><span aria-hidden="true">↻</span></button></div>
      {error ? <div className="prices-error" role="alert"><p>{error}</p><button onClick={fetchPrices}>إعادة المحاولة</button></div> : loading && !prices ? <p className="prices-status" role="status">جارٍ جلب الأسعار…</p> : prices ? <>
        <div className="price-row"><p>ذهب عيار 24 · للجرام</p><div className="price-value"><bdi>{(prices.gold_gram_usd * rate).toFixed(2)}</bdi><small>{currName}</small></div><p className="price-meta"><bdi>${prices.gold_gram_usd.toFixed(2)}</bdi> للجرام · <bdi>${prices.gold_oz_usd.toFixed(2)}</bdi> للأوقية</p></div>
        <div className="price-row"><p>الفضة · للجرام</p><div className="price-value"><bdi>{(prices.silver_gram_usd * rate).toFixed(3)}</bdi><small>{currName}</small></div><p className="price-meta"><bdi>${prices.silver_gram_usd.toFixed(3)}</bdi> للجرام · <bdi>${prices.silver_oz_usd.toFixed(2)}</bdi> للأوقية</p></div>
        <div className="price-row"><p>النصاب المرجعي</p><p className="price-meta">الذهب (85 جم): <bdi>{(prices.gold_gram_usd * rate * 85).toFixed(0)} {currency}</bdi><br />الفضة (595 جم): <bdi>{(prices.silver_gram_usd * rate * 595).toFixed(0)} {currency}</bdi></p></div>
        <button type="button" className="btn-primary" onClick={handleApply}>تطبيق الأسعار على الحاسبة</button>
        {applied && <p className="price-meta" role="status">تم تطبيق الأسعار. يمكنك تعديلها يدوياً.</p>}
        <p className="price-meta">المصدر: <bdi>{prices.source}</bdi><br />{lastFetch && `آخر جلب ${lastFetch.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`}</p>
      </> : null}
      <p className="price-meta">سعر صرف مرجعي ثابت، وليس سعراً مباشراً للعملات. راجع الأسعار قبل الاعتماد على الحساب.</p>
    </section>
  );
}
