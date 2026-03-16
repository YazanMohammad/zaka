"use client";
import { useState, useEffect } from "react";
import { getHistory, clearHistory, HistoryEntry } from "@/lib/history";

interface Props {
  refreshKey: number;
}

export default function HistoryPanel({ refreshKey }: Props) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, [refreshKey]);

  function handleClear() {
    clearHistory();
    setHistory([]);
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <div className="text-5xl mb-3">📋</div>
        <p>لا يوجد سجل حسابات بعد</p>
        <p className="text-sm mt-1">احسب زكاتك وستظهر هنا</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-700">سجل الحسابات (هذه الجلسة)</h3>
        <button className="btn-secondary text-sm" onClick={handleClear}>مسح السجل</button>
      </div>
      <div className="space-y-3">
        {history.map(entry => (
          <div key={entry.id} className="history-item bg-white rounded-xl p-4 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-gray-800">{entry.type}</p>
                {entry.extra && <p className="text-xs text-gray-500 mt-0.5">{entry.extra}</p>}
                <p className="text-xs text-gray-400 mt-1">{entry.date}</p>
              </div>
              <div className="text-left">
                <p className="font-bold text-green-700 text-lg">
                  {entry.zakat.toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-gray-500">{entry.currency}</p>
              </div>
            </div>
            {entry.total > 0 && (
              <p className="text-xs text-gray-400 mt-2 pt-2 border-t border-gray-100">
                وعاء الزكاة: {entry.total.toLocaleString("ar-SA", { minimumFractionDigits: 2 })} {entry.currency}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
