"use client";
import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import ZakatMal from "@/components/ZakatMal";
import ZakatTijara from "@/components/ZakatTijara";
import ZakatZuroo from "@/components/ZakatZuroo";
import ZakatFitr from "@/components/ZakatFitr";
import HistoryPanel from "@/components/HistoryPanel";
import LivePrices, { PriceSnapshot } from "@/components/LivePrices";
import ExportPDF from "@/components/ExportPDF";

type Tab = "mal" | "tijara" | "zuroo" | "fitr" | "history";
const TABS: { id: Tab; label: string; title: string; description: string }[] = [
  { id: "mal", label: "زكاة المال", title: "زكاة المال", description: "النقد والمدخرات والمعادن والاستثمارات." },
  { id: "tijara", label: "عروض التجارة", title: "زكاة عروض التجارة", description: "البضاعة والسيولة والديون التجارية." },
  { id: "zuroo", label: "الزروع والثمار", title: "زكاة الزروع والثمار", description: "المحاصيل الزراعية عند الحصاد." },
  { id: "fitr", label: "زكاة الفطر", title: "زكاة الفطر", description: "حساب زكاة الفطر عن أفراد الأسرة." },
  { id: "history", label: "السجل", title: "سجل الحسابات", description: "حساباتك في هذه الجلسة فقط." },
];
// Existing reference rates, not live FX quotes.
const EXCHANGE_RATES: Record<string, number> = {
  USD: 1, SAR: 3.75, EGP: 50.5, AED: 3.67, EUR: 0.92,
  GBP: 0.79, KWD: 0.307, QAR: 3.64, JOD: 0.709, TRY: 32.5, MAD: 10.1,
};
export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("mal");
  const [historyKey, setHistoryKey] = useState(0);
  const [currency, setCurrency] = useState("JOD");
  const [appliedGold, setAppliedGold] = useState<number | undefined>();
  const [appliedSilver, setAppliedSilver] = useState<number | undefined>();
  const [priceSnapshot, setPriceSnapshot] = useState<PriceSnapshot | null>(null);
  const active = TABS.find(tab => tab.id === activeTab)!;
  const onResult = () => setHistoryKey(key => key + 1);
  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex(tab => tab.id === activeTab);
    let next = index;
    if (event.key === "ArrowLeft") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowRight") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else return;
    event.preventDefault();
    setActiveTab(TABS[next].id);
    event.currentTarget.querySelector<HTMLButtonElement>(`#tab-${TABS[next].id}`)?.focus();
  }
  return (
    <div className="zaka-app">
      <a href="#calculator" className="skip-link">انتقل إلى الحاسبة</a>
      <header className="site-header"><div className="site-nav">
        <Link className="wordmark" href="/" aria-label="زكاتي — الصفحة الرئيسية"><span className="brand-dot" aria-hidden="true" />زكاتي</Link>
        <span className="nav-caption">مساحة أبسط لحساب الزكاة</span>
        <button className="text-action" onClick={() => setActiveTab("history")}>سجل الحسابات <span aria-hidden="true">↗</span></button>
      </div></header>
      <main className="workspace" id="calculator">
        <div className="workspace-heading"><div><p className="eyebrow">بوضوح وطمأنينة</p><h1>حاسبة الزكاة</h1><p>اختر نوع الزكاة، أدخل بياناتك، وراجع حسابك.</p></div><span className="session-note">محفوظ في هذه الجلسة فقط</span></div>
        <div className="workspace-grid">
          <div className="calculator-column">
            <div className="calculator-tabs" role="tablist" aria-label="نوع الزكاة" onKeyDown={onTabKeyDown}>
              {TABS.map(tab => <button key={tab.id} type="button" role="tab" id={`tab-${tab.id}`} aria-controls="calculator-panel" aria-selected={activeTab === tab.id} tabIndex={activeTab === tab.id ? 0 : -1} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}
            </div>
            <section id="calculator-panel" className="zakat-card calculator-panel" role="tabpanel" tabIndex={0} aria-labelledby={`tab-${activeTab}`}>
              <div className="panel-heading"><p className="step-label">{activeTab === "history" ? "حساباتك السابقة" : "البيانات والحساب"}</p><h2>{active.title}</h2><p>{active.description}</p></div>
              {activeTab === "mal" && <ZakatMal onResult={onResult} liveGoldPrice={appliedGold} liveSilverPrice={appliedSilver} currency={currency} onCurrencyChange={setCurrency} />}
              {activeTab === "tijara" && <ZakatTijara onResult={onResult} liveGoldPrice={appliedGold} currency={currency} onCurrencyChange={setCurrency} />}
              {activeTab === "zuroo" && <ZakatZuroo onResult={onResult} currency={currency} onCurrencyChange={setCurrency} />}
              {activeTab === "fitr" && <ZakatFitr onResult={onResult} currency={currency} onCurrencyChange={setCurrency} />}
              {activeTab === "history" && <HistoryPanel key={historyKey} />}
            </section>
            <div className="export-panel"><ExportPDF prices={priceSnapshot} selectedCurrency={currency} /></div>
          </div>
          <aside className="context-column" aria-label="الأسعار وملاحظات الحساب">
            <LivePrices currency={currency} exchangeRates={EXCHANGE_RATES} onUseGoldPrice={setAppliedGold} onUseSilverPrice={setAppliedSilver} onSnapshot={setPriceSnapshot} />
            <section className="quiet-guide"><p className="eyebrow">قبل أن تبدأ</p><h2>مراجعة صغيرة.<br />لصورة أوضح.</h2><dl><div><dt>بلوغ النصاب</dt><dd>شرط أساسي لوجوب الزكاة.</dd></div><div><dt>حوالان الحول</dt><dd>مرور سنة قمرية، ما عدا الزروع.</dd></div><div><dt>الملك التام</dt><dd>أن يكون المال ملكاً خالصاً.</dd></div></dl></section>
          </aside>
        </div>
      </main>
      <footer className="site-footer"><span className="footer-brand">زكاتي</span><div><p>هذه الحاسبة للتوجيه العام — استشر عالماً شرعياً للمسائل الدقيقة.</p><p>سجل الحسابات يبقى في جلسة المتصفح. لا يُرسل إلى قاعدة بيانات.</p></div><span>ببساطة، خطوة بخطوة.</span></footer>
    </div>
  );
}
