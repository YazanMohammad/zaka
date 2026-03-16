"use client";
import { useState } from "react";
import ZakatMal from "@/components/ZakatMal";
import ZakatTijara from "@/components/ZakatTijara";
import ZakatZuroo from "@/components/ZakatZuroo";
import ZakatFitr from "@/components/ZakatFitr";
import HistoryPanel from "@/components/HistoryPanel";
import LivePrices, { PriceSnapshot } from "@/components/LivePrices";
import ExportPDF from "@/components/ExportPDF";

type Tab = "mal" | "tijara" | "zuroo" | "fitr" | "history";

const TABS: { id: Tab; label: string; icon: string; shortLabel: string }[] = [
  { id: "mal",     label: "زكاة المال",     icon: "💰", shortLabel: "المال"    },
  { id: "tijara",  label: "عروض التجارة",   icon: "🏪", shortLabel: "التجارة" },
  { id: "zuroo",   label: "الزروع والثمار", icon: "🌾", shortLabel: "الزروع"  },
  { id: "fitr",    label: "زكاة الفطر",     icon: "🌙", shortLabel: "الفطر"   },
  { id: "history", label: "السجل",          icon: "📋", shortLabel: "السجل"   },
];

const EXCHANGE_RATES: Record<string, number> = {
  USD: 1, SAR: 3.75, EGP: 50.5, AED: 3.67, EUR: 0.92,
  GBP: 0.79, KWD: 0.307, QAR: 3.64, JOD: 0.709, TRY: 32.5, MAD: 10.1,
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("mal");
  const [historyKey, setHistoryKey] = useState(0);
  const [currency, setCurrency] = useState("JOD");

  // Applied live prices (already converted to selected currency per gram)
  const [appliedGold, setAppliedGold] = useState<number | undefined>();
  const [appliedSilver, setAppliedSilver] = useState<number | undefined>();

  // Snapshot for PDF export (raw USD values)
  const [priceSnapshot, setPriceSnapshot] = useState<PriceSnapshot | null>(null);

  function onResult() {
    setHistoryKey(k => k + 1);
  }

  return (
    <div className="min-h-screen" style={{ background: "#f8f5f0" }}>
      {/* Header */}
      <header style={{ background: "linear-gradient(135deg, #0d4a26, #1a6b3a, #2d9e5e)" }} className="text-white py-8 px-4 shadow-lg">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="text-4xl">☪️</span>
            <h1 className="text-3xl font-bold">حاسبة الزكاة</h1>
          </div>
          <p className="text-green-100 text-sm mt-1">احسب زكاتك بدقة — زكاة المال والفطر والزروع وعروض التجارة</p>
          <div className="mt-3 inline-block bg-white/10 rounded-full px-4 py-1.5 text-xs text-green-100">
            ﴿ وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ ﴾
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 mt-6">
        {/* Live Prices */}
        <LivePrices
          currency={currency}
          exchangeRates={EXCHANGE_RATES}
          onUseGoldPrice={setAppliedGold}
          onUseSilverPrice={setAppliedSilver}
          onSnapshot={setPriceSnapshot}
        />

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6" style={{ scrollbarWidth: "none" }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all flex-shrink-0 ${
                activeTab === tab.id
                  ? "tab-active"
                  : "bg-white text-gray-600 shadow-sm hover:shadow-md hover:text-green-700"
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          ))}
        </div>

        {/* Calculator Card */}
        <div className="zakat-card p-6 mb-6">
          {activeTab === "mal" && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">💰</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">زكاة المال</h2>
                  <p className="text-sm text-gray-500">النقد، المدخرات، الذهب، الفضة، الاستثمارات</p>
                </div>
              </div>
              <ZakatMal
                onResult={onResult}
                liveGoldPrice={appliedGold}
                liveSilverPrice={appliedSilver}
                currency={currency}
                onCurrencyChange={setCurrency}
              />
            </>
          )}
          {activeTab === "tijara" && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🏪</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">زكاة عروض التجارة</h2>
                  <p className="text-sm text-gray-500">البضاعة والسيولة والديون التجارية</p>
                </div>
              </div>
              <ZakatTijara
                onResult={onResult}
                liveGoldPrice={appliedGold}
                currency={currency}
                onCurrencyChange={setCurrency}
              />
            </>
          )}
          {activeTab === "zuroo" && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🌾</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">زكاة الزروع والثمار</h2>
                  <p className="text-sm text-gray-500">المحاصيل الزراعية — تُخرج عند الحصاد</p>
                </div>
              </div>
              <ZakatZuroo onResult={onResult} currency={currency} onCurrencyChange={setCurrency} />
            </>
          )}
          {activeTab === "fitr" && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🌙</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">زكاة الفطر</h2>
                  <p className="text-sm text-gray-500">واجبة على كل مسلم — قبل صلاة العيد</p>
                </div>
              </div>
              <ZakatFitr onResult={onResult} currency={currency} onCurrencyChange={setCurrency} />
            </>
          )}
          {activeTab === "history" && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">📋</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">سجل الحسابات</h2>
                  <p className="text-sm text-gray-500">يُحفظ في هذه الجلسة فقط</p>
                </div>
              </div>
              <HistoryPanel refreshKey={historyKey} />
            </>
          )}
        </div>

        {/* PDF Export */}
        <div className="mb-6">
          <ExportPDF prices={priceSnapshot} selectedCurrency={currency} />
        </div>

        {/* Info Cards */}
        {activeTab !== "history" && (
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm text-center">
              <div className="text-2xl mb-2">⚖️</div>
              <p className="font-semibold text-sm text-gray-700">بلوغ النصاب</p>
              <p className="text-xs text-gray-500 mt-1">شرط أساسي لوجوب الزكاة</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm text-center">
              <div className="text-2xl mb-2">📅</div>
              <p className="font-semibold text-sm text-gray-700">حوالان الحول</p>
              <p className="text-xs text-gray-500 mt-1">مرور سنة قمرية (ما عدا الزروع)</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm text-center">
              <div className="text-2xl mb-2">🔑</div>
              <p className="font-semibold text-sm text-gray-700">الملك التام</p>
              <p className="text-xs text-gray-500 mt-1">أن يكون المال ملكاً خالصاً</p>
            </div>
          </div>
        )}
      </div>

      <footer className="text-center py-6 text-xs text-gray-400">
        <p>تنبيه: هذه الحاسبة للتوجيه العام — استشر عالماً شرعياً للمسائل الدقيقة</p>
        <p className="mt-1">البيانات لا تُحفظ خارج هذه الجلسة · أسعار المعادن تُحدَّث كل دقيقة</p>
      </footer>
    </div>
  );
}
