"use client";
import { useState } from "react";
import { addToHistory } from "@/lib/history";

interface Props {
  onResult: () => void;
  currency: string;
  onCurrencyChange: (c: string) => void;
}

const SAA_KG = 2.5;

export default function ZakatFitr({ onResult, currency, onCurrencyChange }: Props) {
  const [members, setMembers] = useState("1");
  const [payMethod, setPayMethod] = useState<"food" | "cash">("cash");
  const [pricePerKg, setPricePerKg] = useState("");
  const [cashPerPerson, setCashPerPerson] = useState("");
  const [result, setResult] = useState<null | { totalFood: number; totalCash: number; perPerson: number; membersNum: number }>(null);

  function calculate() {
    const num = parseInt(members) || 1;
    const totalFood = num * SAA_KG;
    const cashVal = payMethod === "food"
      ? totalFood * (parseFloat(pricePerKg) || 0)
      : num * (parseFloat(cashPerPerson) || 0);

    setResult({ totalFood, totalCash: cashVal, perPerson: SAA_KG, membersNum: num });
    addToHistory({
      type: "زكاة الفطر",
      zakat: cashVal,
      total: 0,
      currency,
      date: new Date().toLocaleString("ar-SA"),
      extra: `${num} أفراد`,
      inputs: [
        { label: "عدد الأفراد", value: `${num} فرد` },
        { label: "طريقة الإخراج", value: payMethod === "cash" ? "نقداً" : "طعاماً" },
        { label: "مقدار الصاع للفرد", value: `${SAA_KG} كجم` },
        { label: "إجمالي الطعام", value: `${totalFood} كجم` },
        ...(payMethod === "food" && pricePerKg
          ? [{ label: "سعر الكيلو", value: `${pricePerKg} ${currency}` }]
          : []),
        ...(payMethod === "cash" && cashPerPerson
          ? [{ label: "قيمة الفطرة للفرد", value: `${cashPerPerson} ${currency}` }]
          : []),
        ...(cashVal > 0 ? [{ label: "القيمة النقدية الإجمالية", value: `${cashVal.toFixed(2)} ${currency}` }] : []),
      ],
    });
    onResult();
  }

  function reset() {
    setMembers("1"); setPricePerKg(""); setCashPerPerson(""); setResult(null);
  }

  return (
    <div>
      <div className="mb-5 calculation-note">
        <p className="text-sm" style={{ color: "var(--secondary)" }}>
          <strong>المقدار:</strong> صاع (~2.5 كجم) من غالب قوت البلد عن كل فرد · <strong>الوقت:</strong> قبل صلاة عيد الفطر · <strong>يجوز:</strong> إخراجها نقداً بالقيمة
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-4">
        <div>
          <label htmlFor="zakatfitr-field-0" className="block text-sm font-medium mb-1 text-gray-700">العملة</label>
          <select id="zakatfitr-field-0" className="input-field" value={currency} onChange={e => onCurrencyChange(e.target.value)}>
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
          <label htmlFor="zakatfitr-field-1" className="block text-sm font-medium mb-1 text-gray-700">عدد أفراد الأسرة (من تعولهم)</label>
          <input id="zakatfitr-field-1" type="number" min="1" className="input-field" placeholder="1" value={members} onChange={e => setMembers(e.target.value)} />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-2 text-gray-700">طريقة الإخراج</label>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 cursor-pointer flex-1 p-3 rounded-xl border-2 transition-all" style={{ borderColor: payMethod === "cash" ? "#0071e3" : "#e2e8f0", background: payMethod === "cash" ? "#f5f5f7" : "white" }}>
              <input type="radio" name="payMethod" value="cash" checked={payMethod === "cash"} onChange={() => setPayMethod("cash")} className="accent-green-600" />
              <span className="text-sm"><strong>نقداً</strong><br /><span className="text-gray-500">قيمة الصاع نقداً</span></span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer flex-1 p-3 rounded-xl border-2 transition-all" style={{ borderColor: payMethod === "food" ? "#0071e3" : "#e2e8f0", background: payMethod === "food" ? "#f5f5f7" : "white" }}>
              <input type="radio" name="payMethod" value="food" checked={payMethod === "food"} onChange={() => setPayMethod("food")} className="accent-green-600" />
              <span className="text-sm"><strong>طعاماً</strong><br /><span className="text-gray-500">احسب القيمة النقدية</span></span>
            </label>
          </div>
        </div>

        {payMethod === "cash" ? (
          <div>
            <label htmlFor="zakatfitr-field-2" className="block text-sm font-medium mb-1 text-gray-700">قيمة الفطرة للفرد الواحد</label>
            <input id="zakatfitr-field-2" type="number" className="input-field" placeholder="مثال: 25" value={cashPerPerson} onChange={e => setCashPerPerson(e.target.value)} />
          </div>
        ) : (
          <div>
            <label htmlFor="zakatfitr-field-3" className="block text-sm font-medium mb-1 text-gray-700">سعر الكيلوجرام من الطعام</label>
            <input id="zakatfitr-field-3" type="number" className="input-field" placeholder="مثال: 5" value={pricePerKg} onChange={e => setPricePerKg(e.target.value)} />
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-6">
        <button className="btn-primary" onClick={calculate}>احسب الزكاة</button>
        <button className="btn-secondary" onClick={reset}>إعادة تعيين</button>
      </div>

      {result && (
        <div className="mt-6 result-card rounded-2xl p-6">
          <p className="text-lg font-semibold opacity-90 mb-1">زكاة الفطر</p>
          <p className="text-3xl font-bold mb-2">{result.totalFood.toLocaleString("ar-SA", { minimumFractionDigits: 1 })} <span className="text-xl">كجم</span></p>
          {result.totalCash > 0 && (
            <p className="text-2xl opacity-80 mb-3">≈ {result.totalCash.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {currency}</p>
          )}
          <div className="grid grid-cols-2 gap-3 mt-4 text-sm opacity-90">
            <div className="bg-white/20 rounded-xl p-3">
              <p>عدد الأفراد</p>
              <p className="font-bold text-base">{result.membersNum} فرد</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3">
              <p>للفرد الواحد</p>
              <p className="font-bold text-base">{result.perPerson} كجم (صاع)</p>
            </div>
          </div>
          <p className="mt-4 text-sm opacity-80">تُخرج قبل صلاة عيد الفطر — والأفضل إخراجها قبل يوم العيد بيوم أو يومين</p>
        </div>
      )}
    </div>
  );
}
