"use client";
import { useState } from "react";
import { addToHistory } from "@/lib/history";

interface Props {
  onResult: () => void;
  liveGoldPrice?: number;
  liveSilverPrice?: number;
  currency: string;
  onCurrencyChange: (c: string) => void;
}

export default function ZakatMal({ onResult, liveGoldPrice, liveSilverPrice, currency, onCurrencyChange }: Props) {
  const [goldPricePerGram, setGoldPricePerGram] = useState(() => liveGoldPrice?.toFixed(2) ?? "");
  const [previousGoldPrice, setPreviousGoldPrice] = useState(liveGoldPrice);
  const [goldGrams, setGoldGrams] = useState("");
  const [silverGrams, setSilverGrams] = useState("");
  const [silverPricePerGram, setSilverPricePerGram] = useState(() => liveSilverPrice?.toFixed(3) ?? "");
  const [previousSilverPrice, setPreviousSilverPrice] = useState(liveSilverPrice);
  const [cash, setCash] = useState("");
  const [bankBalance, setBankBalance] = useState("");
  const [investments, setInvestments] = useState("");
  const [debts, setDebts] = useState("");
  const [result, setResult] = useState<null | { zakat: number; total: number; nisab: number; eligible: boolean }>(null);

  const NISAB_GOLD_GRAMS = 85;
  const NISAB_SILVER_GRAMS = 595;

  if (previousGoldPrice !== liveGoldPrice) {
    setPreviousGoldPrice(liveGoldPrice);
    if (liveGoldPrice != null) setGoldPricePerGram(liveGoldPrice.toFixed(2));
  }

  if (previousSilverPrice !== liveSilverPrice) {
    setPreviousSilverPrice(liveSilverPrice);
    if (liveSilverPrice != null) setSilverPricePerGram(liveSilverPrice.toFixed(3));
  }

  function calculate() {
    const gPrice = parseFloat(goldPricePerGram) || 0;
    const gGrams = parseFloat(goldGrams) || 0;
    const sGrams = parseFloat(silverGrams) || 0;
    const sPrice = parseFloat(silverPricePerGram) || 0;
    const cashVal = parseFloat(cash) || 0;
    const bankVal = parseFloat(bankBalance) || 0;
    const investVal = parseFloat(investments) || 0;
    const debtsVal = parseFloat(debts) || 0;

    const goldValue = gGrams * gPrice;
    const silverValue = sGrams * sPrice;
    const nisabGold = NISAB_GOLD_GRAMS * gPrice;
    const nisabSilver = NISAB_SILVER_GRAMS * sPrice;
    const nisab = nisabGold > 0 ? nisabGold : nisabSilver;

    const total = goldValue + silverValue + cashVal + bankVal + investVal - debtsVal;
    const eligible = total >= nisab && nisab > 0;
    const zakat = eligible ? total * 0.025 : 0;

    setResult({ zakat, total, nisab, eligible });

    if (eligible) {
      addToHistory({
        type: "زكاة المال",
        zakat,
        total,
        currency,
        date: new Date().toLocaleString("ar-SA"),
        goldPriceUsed: gPrice,
        silverPriceUsed: sPrice,
        inputs: [
          { label: "سعر الذهب عيار 24 للجرام", value: `${gPrice} ${currency}` },
          { label: "كمية الذهب", value: `${gGrams} جرام (= ${goldValue.toFixed(2)} ${currency})` },
          { label: "سعر الفضة للجرام", value: `${sPrice} ${currency}` },
          { label: "كمية الفضة", value: `${sGrams} جرام (= ${silverValue.toFixed(2)} ${currency})` },
          { label: "النقد والمدخرات", value: `${cashVal} ${currency}` },
          { label: "الأرصدة البنكية", value: `${bankVal} ${currency}` },
          { label: "الاستثمارات والأسهم", value: `${investVal} ${currency}` },
          { label: "الديون المستحقة عليك", value: `${debtsVal} ${currency}` },
          { label: "إجمالي الأصول الزكوية", value: `${total.toFixed(2)} ${currency}` },
          { label: "النصاب (85 جرام ذهب)", value: `${nisab.toFixed(2)} ${currency}` },
          { label: "نسبة الزكاة", value: "2.5% (ربع العشر)" },
        ],
      });
      onResult();
    }
  }

  function reset() {
    setGoldPricePerGram(""); setGoldGrams(""); setSilverGrams("");
    setSilverPricePerGram(""); setCash(""); setBankBalance("");
    setInvestments(""); setDebts(""); setResult(null);
  }

  return (
    <div>
      <div className="mb-5 calculation-note">
        <p className="text-sm" style={{ color: "var(--secondary)" }}>
          <strong>النصاب:</strong> 85 جرام ذهب خالص (عيار 24) أو 595 جرام فضة · <strong>المقدار:</strong> 2.5% (ربع العشر) · <strong>الشرط:</strong> حوالان الحول
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-4">
        <div>
          <label htmlFor="zakatmal-field-0" className="block text-sm font-medium mb-1 text-gray-700">العملة</label>
          <select id="zakatmal-field-0" className="input-field" value={currency} onChange={e => onCurrencyChange(e.target.value)}>
            <option value="JOD">دينار أردني (JOD)</option>
            <option value="SAR">ريال سعودي (SAR)</option>
            <option value="EGP">جنيه مصري (EGP)</option>
            <option value="AED">درهم إماراتي (AED)</option>
            <option value="USD">دولار أمريكي (USD)</option>
            <option value="EUR">يورو (EUR)</option>
            <option value="GBP">جنيه إسترليني (GBP)</option>
            <option value="KWD">دينار كويتي (KWD)</option>
            <option value="QAR">ريال قطري (QAR)</option>
            <option value="TRY">ليرة تركية (TRY)</option>
            <option value="MAD">درهم مغربي (MAD)</option>
          </select>
        </div>

        <div>
          <label htmlFor="zakatmal-field-1" className="block text-sm font-medium mb-1 text-gray-700">
            سعر الذهب عيار 24 (للجرام)
            {liveGoldPrice != null && <span className="text-green-600 text-xs mr-2">● مباشر</span>}
          </label>
          <input id="zakatmal-field-1" type="number" className="input-field" placeholder="مثال: 250" value={goldPricePerGram} onChange={e => setGoldPricePerGram(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-2" className="block text-sm font-medium mb-1 text-gray-700">ما تملكه من الذهب (بالجرام)</label>
          <input id="zakatmal-field-2" type="number" className="input-field" placeholder="0" value={goldGrams} onChange={e => setGoldGrams(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-3" className="block text-sm font-medium mb-1 text-gray-700">
            سعر الفضة (للجرام)
            {liveSilverPrice != null && <span className="text-green-600 text-xs mr-2">● مباشر</span>}
          </label>
          <input id="zakatmal-field-3" type="number" className="input-field" placeholder="مثال: 3" value={silverPricePerGram} onChange={e => setSilverPricePerGram(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-4" className="block text-sm font-medium mb-1 text-gray-700">ما تملكه من الفضة (بالجرام)</label>
          <input id="zakatmal-field-4" type="number" className="input-field" placeholder="0" value={silverGrams} onChange={e => setSilverGrams(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-5" className="block text-sm font-medium mb-1 text-gray-700">النقد والمدخرات</label>
          <input id="zakatmal-field-5" type="number" className="input-field" placeholder="0" value={cash} onChange={e => setCash(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-6" className="block text-sm font-medium mb-1 text-gray-700">الأرصدة البنكية</label>
          <input id="zakatmal-field-6" type="number" className="input-field" placeholder="0" value={bankBalance} onChange={e => setBankBalance(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-7" className="block text-sm font-medium mb-1 text-gray-700">الاستثمارات والأسهم</label>
          <input id="zakatmal-field-7" type="number" className="input-field" placeholder="0" value={investments} onChange={e => setInvestments(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatmal-field-8" className="block text-sm font-medium mb-1 text-gray-700">الديون المستحقة عليك</label>
          <input id="zakatmal-field-8" type="number" className="input-field" placeholder="0" value={debts} onChange={e => setDebts(e.target.value)} />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button className="btn-primary" onClick={calculate}>احسب الزكاة</button>
        <button className="btn-secondary" onClick={reset}>إعادة تعيين</button>
      </div>

      {result && (
        <div className="mt-6">
          {result.eligible ? (
            <div className="result-card rounded-2xl p-6">
              <p className="text-lg font-semibold opacity-90 mb-1">مبلغ الزكاة الواجبة</p>
              <p className="text-4xl font-bold mb-3">{result.zakat.toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-2xl">{currency}</span></p>
              <div className="grid grid-cols-2 gap-3 mt-4 text-sm opacity-90">
                <div className="bg-white/20 rounded-xl p-3">
                  <p>إجمالي الأصول الزكوية</p>
                  <p className="font-bold text-base">{result.total.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}</p>
                </div>
                <div className="bg-white/20 rounded-xl p-3">
                  <p>نصاب الذهب</p>
                  <p className="font-bold text-base">{result.nisab.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}</p>
                </div>
              </div>
              <p className="mt-4 text-sm opacity-80">النسبة: 2.5% من إجمالي الأصول الزكوية</p>
            </div>
          ) : (
            <div className="warning-badge text-center p-4 rounded-xl text-base">
              <p className="font-semibold text-lg mb-1">لا تجب عليك الزكاة</p>
              <p>إجمالي أصولك ({result.total.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}) لم يبلغ النصاب{result.nisab > 0 ? ` (${result.nisab.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} ${currency})` : " — يرجى إدخال سعر الذهب أو الفضة لحساب النصاب"}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
