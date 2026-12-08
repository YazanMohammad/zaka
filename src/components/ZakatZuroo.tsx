"use client";
import { useState } from "react";
import { addToHistory } from "@/lib/history";

interface Props {
  onResult: () => void;
  currency: string;
  onCurrencyChange: (c: string) => void;
}

const NISAB_MIN_KG = 612;

export default function ZakatZuroo({ onResult, currency, onCurrencyChange }: Props) {
  const [harvestKg, setHarvestKg] = useState("");
  const [irrigationType, setIrrigationType] = useState<"rain" | "machine">("rain");
  const [pricePerKg, setPricePerKg] = useState("");
  const [result, setResult] = useState<null | { zakatKg: number; zakatValue: number; totalKg: number; totalValue: number; eligible: boolean; rate: number }>(null);

  function calculate() {
    const kg = parseFloat(harvestKg) || 0;
    const price = parseFloat(pricePerKg) || 0;
    const rate = irrigationType === "rain" ? 0.10 : 0.05;
    const eligible = kg >= NISAB_MIN_KG;
    const zakatKg = eligible ? kg * rate : 0;
    const zakatValue = zakatKg * price;
    const totalValue = kg * price;

    setResult({ zakatKg, zakatValue, totalKg: kg, totalValue, eligible, rate });
    if (eligible) {
      addToHistory({
        type: "زكاة الزروع والثمار",
        zakat: price > 0 ? zakatValue : zakatKg,
        total: price > 0 ? totalValue : kg,
        currency: price > 0 ? currency : "كجم",
        date: new Date().toLocaleString("ar-SA"),
        inputs: [
          { label: "كمية المحصول", value: `${kg.toLocaleString("ar-SA")} كيلوجرام` },
          { label: "نوع الري", value: irrigationType === "rain" ? "مطر / أنهار (بدون تكلفة)" : "آلات / مضخات (بتكلفة)" },
          { label: "نسبة الزكاة", value: `${rate * 100}% (${rate === 0.1 ? "العشر" : "نصف العشر"})` },
          { label: "النصاب", value: `${NISAB_MIN_KG} كجم` },
          { label: "مقدار الزكاة بالكيلو", value: `${zakatKg.toFixed(2)} كجم` },
          ...(price > 0 ? [
            { label: "سعر الكيلو", value: `${price} ${currency}` },
            { label: "القيمة الإجمالية للمحصول", value: `${totalValue.toFixed(2)} ${currency}` },
            { label: "القيمة النقدية للزكاة", value: `${zakatValue.toFixed(2)} ${currency}` },
          ] : []),
        ],
      });
      onResult();
    }
  }

  function reset() {
    setHarvestKg(""); setPricePerKg(""); setResult(null);
  }

  return (
    <div>
      <div className="mb-5 calculation-note">
        <p className="text-sm" style={{ color: "var(--secondary)" }}>
          <strong>النصاب:</strong> 5 أوسق ≈ 612 كجم · <strong>10%</strong> ماء مطر/أنهار · <strong>5%</strong> آلات/مضخات · <strong>الوقت:</strong> عند الحصاد (لا يشترط الحول)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-4">
        <div>
          <label htmlFor="zakatzuroo-field-0" className="block text-sm font-medium mb-1 text-gray-700">العملة</label>
          <select id="zakatzuroo-field-0" className="input-field" value={currency} onChange={e => onCurrencyChange(e.target.value)}>
            <option value="JOD">دينار أردني (JOD)</option>
            <option value="SAR">ريال سعودي (SAR)</option>
            <option value="EGP">جنيه مصري (EGP)</option>
            <option value="AED">درهم إماراتي (AED)</option>
            <option value="USD">دولار أمريكي (USD)</option>
            <option value="EUR">يورو (EUR)</option>
          </select>
        </div>

        <div>
          <label htmlFor="zakatzuroo-field-1" className="block text-sm font-medium mb-1 text-gray-700">كمية المحصول (كيلوجرام)</label>
          <input id="zakatzuroo-field-1" type="number" className="input-field" placeholder={`النصاب: ${NISAB_MIN_KG} كجم`} value={harvestKg} onChange={e => setHarvestKg(e.target.value)} />
        </div>

        <div>
          <label htmlFor="zakatzuroo-field-2" className="block text-sm font-medium mb-1 text-gray-700">سعر الكيلو (اختياري — لحساب القيمة النقدية)</label>
          <input id="zakatzuroo-field-2" type="number" className="input-field" placeholder="0" value={pricePerKg} onChange={e => setPricePerKg(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">نوع الري</label>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 cursor-pointer flex-1 p-3 rounded-xl border-2 transition-all" style={{ borderColor: irrigationType === "rain" ? "#0071e3" : "#e2e8f0", background: irrigationType === "rain" ? "#f5f5f7" : "white" }}>
              <input type="radio" name="irrigation" value="rain" checked={irrigationType === "rain"} onChange={() => setIrrigationType("rain")} className="accent-green-600" />
              <span className="text-sm"><strong>مطر / أنهار</strong><br /><span className="text-gray-500">10% العشر</span></span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer flex-1 p-3 rounded-xl border-2 transition-all" style={{ borderColor: irrigationType === "machine" ? "#0071e3" : "#e2e8f0", background: irrigationType === "machine" ? "#f5f5f7" : "white" }}>
              <input type="radio" name="irrigation" value="machine" checked={irrigationType === "machine"} onChange={() => setIrrigationType("machine")} className="accent-green-600" />
              <span className="text-sm"><strong>آلات / مضخات</strong><br /><span className="text-gray-500">5% نصف العشر</span></span>
            </label>
          </div>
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
              <p className="text-lg font-semibold opacity-90 mb-1">زكاة الزروع والثمار</p>
              <p className="text-4xl font-bold mb-1">{result.zakatKg.toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-2xl">كجم</span></p>
              {result.zakatValue > 0 && <p className="text-xl opacity-80 mb-3">≈ {result.zakatValue.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}</p>}
              <div className="grid grid-cols-2 gap-3 mt-4 text-sm opacity-90">
                <div className="bg-white/20 rounded-xl p-3">
                  <p>المحصول الكلي</p>
                  <p className="font-bold text-base">{result.totalKg.toLocaleString("ar-SA")} كجم</p>
                </div>
                <div className="bg-white/20 rounded-xl p-3">
                  <p>نسبة الزكاة</p>
                  <p className="font-bold text-base">{result.rate * 100}% ({result.rate === 0.1 ? "العشر" : "نصف العشر"})</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="warning-badge text-center p-4 rounded-xl text-base">
              <p className="font-semibold text-lg mb-1">لا تجب زكاة الزروع</p>
              <p>كمية المحصول ({result.totalKg.toLocaleString("ar-SA")} كجم) أقل من النصاب ({NISAB_MIN_KG} كجم)</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
