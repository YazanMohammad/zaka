"use client";
import { useState, useEffect } from "react";
import { addToHistory } from "@/lib/history";

interface Props {
  onResult: () => void;
  liveGoldPrice?: number;
  currency: string;
  onCurrencyChange: (c: string) => void;
}

export default function ZakatTijara({ onResult, liveGoldPrice, currency, onCurrencyChange }: Props) {
  const [goldPricePerGram, setGoldPricePerGram] = useState("");
  const [goodsValue, setGoodsValue] = useState("");
  const [cashInBusiness, setCashInBusiness] = useState("");
  const [receivables, setReceivables] = useState("");
  const [liabilities, setLiabilities] = useState("");
  const [result, setResult] = useState<null | { zakat: number; total: number; nisab: number; eligible: boolean }>(null);

  const NISAB_GOLD_GRAMS = 85;

  useEffect(() => {
    if (liveGoldPrice != null) setGoldPricePerGram(liveGoldPrice.toFixed(2));
  }, [liveGoldPrice]);

  function calculate() {
    const gPrice = parseFloat(goldPricePerGram) || 0;
    const goods = parseFloat(goodsValue) || 0;
    const cashBiz = parseFloat(cashInBusiness) || 0;
    const recv = parseFloat(receivables) || 0;
    const liab = parseFloat(liabilities) || 0;

    const nisab = NISAB_GOLD_GRAMS * gPrice;
    const total = goods + cashBiz + recv - liab;
    const eligible = total >= nisab && nisab > 0;
    const zakat = eligible ? total * 0.025 : 0;

    setResult({ zakat, total, nisab, eligible });
    if (eligible) {
      addToHistory({
        type: "زكاة عروض التجارة",
        zakat,
        total,
        currency,
        date: new Date().toLocaleString("ar-SA"),
        goldPriceUsed: gPrice,
        inputs: [
          { label: "سعر الذهب عيار 24 للجرام (للنصاب)", value: `${gPrice} ${currency}` },
          { label: "قيمة البضائع بسعر البيع", value: `${goods.toFixed(2)} ${currency}` },
          { label: "النقد والسيولة في المنشأة", value: `${cashBiz.toFixed(2)} ${currency}` },
          { label: "الديون المرجوة (مستحقة لك)", value: `${recv.toFixed(2)} ${currency}` },
          { label: "الالتزامات المستحقة عليك", value: `${liab.toFixed(2)} ${currency}` },
          { label: "وعاء الزكاة الصافي", value: `${total.toFixed(2)} ${currency}` },
          { label: "النصاب (85 جرام ذهب)", value: `${nisab.toFixed(2)} ${currency}` },
          { label: "نسبة الزكاة", value: "2.5%" },
        ],
      });
      onResult();
    }
  }

  function reset() {
    setGoldPricePerGram(""); setGoodsValue(""); setCashInBusiness("");
    setReceivables(""); setLiabilities(""); setResult(null);
  }

  return (
    <div>
      <div className="mb-5 p-4 rounded-xl" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0" }}>
        <p className="text-sm" style={{ color: "#065f46" }}>
          <strong>كيفية الحساب:</strong> (قيمة البضاعة بسعر البيع + النقد + الديون المرجوة - الالتزامات المستحقة) × 2.5% · تُقوَّم البضاعة بسعر السوق عند نهاية الحول
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">العملة</label>
          <select className="input-field" value={currency} onChange={e => onCurrencyChange(e.target.value)}>
            <option value="JOD">دينار أردني (JOD)</option>
            <option value="SAR">ريال سعودي (SAR)</option>
            <option value="EGP">جنيه مصري (EGP)</option>
            <option value="AED">درهم إماراتي (AED)</option>
            <option value="USD">دولار أمريكي (USD)</option>
            <option value="EUR">يورو (EUR)</option>
            <option value="GBP">جنيه إسترليني (GBP)</option>
            <option value="KWD">دينار كويتي (KWD)</option>
            <option value="QAR">ريال قطري (QAR)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">
            سعر الذهب عيار 24 (للجرام) — لحساب النصاب
            {liveGoldPrice != null && <span className="text-green-600 text-xs mr-2">● مباشر</span>}
          </label>
          <input type="number" className="input-field" placeholder="مثال: 250" value={goldPricePerGram} onChange={e => setGoldPricePerGram(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">قيمة البضائع بسعر البيع الحالي</label>
          <input type="number" className="input-field" placeholder="0" value={goodsValue} onChange={e => setGoodsValue(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">النقد والسيولة في المنشأة</label>
          <input type="number" className="input-field" placeholder="0" value={cashInBusiness} onChange={e => setCashInBusiness(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">الديون المرجوة (ما يُستحق لك من عملاء)</label>
          <input type="number" className="input-field" placeholder="0" value={receivables} onChange={e => setReceivables(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700">الالتزامات المستحقة عليك</label>
          <input type="number" className="input-field" placeholder="0" value={liabilities} onChange={e => setLiabilities(e.target.value)} />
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
              <p className="text-lg font-semibold opacity-90 mb-1">زكاة عروض التجارة</p>
              <p className="text-4xl font-bold mb-3">{result.zakat.toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-2xl">{currency}</span></p>
              <div className="grid grid-cols-2 gap-3 mt-4 text-sm opacity-90">
                <div className="bg-white/20 rounded-xl p-3">
                  <p>وعاء الزكاة</p>
                  <p className="font-bold text-base">{result.total.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}</p>
                </div>
                <div className="bg-white/20 rounded-xl p-3">
                  <p>النصاب</p>
                  <p className="font-bold text-base">{result.nisab.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="warning-badge text-center p-4 rounded-xl text-base">
              <p className="font-semibold text-lg mb-1">لا تجب زكاة عروض التجارة</p>
              <p>وعاء الزكاة ({result.total.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}) لم يبلغ النصاب{result.nisab > 0 ? ` (${result.nisab.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} ${currency})` : " — يرجى إدخال سعر الذهب"}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
