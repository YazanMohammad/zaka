"use client";
import { useState, useRef } from "react";
import { getHistory, HistoryEntry } from "@/lib/history";

interface PriceSnapshot {
  gold_gram_usd: number;
  silver_gram_usd: number;
  gold_oz_usd: number;
  silver_oz_usd: number;
}

interface Props {
  prices: PriceSnapshot | null;
  selectedCurrency: string;
}

function fmt(n: number, decimals = 2) {
  return n.toLocaleString("ar-SA", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function ReportContent({ history, prices, currency, generatedAt }: {
  history: HistoryEntry[];
  prices: PriceSnapshot | null;
  currency: string;
  generatedAt: string;
}) {
  const totalZakat = history.reduce((s, e) => s + e.zakat, 0);

  return (
    <div
      dir="rtl"
      style={{
        fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif",
        color: "#111",
        background: "#fff",
        padding: "32px",
        minWidth: "700px",
        maxWidth: "900px",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", borderBottom: "3px solid #1a6b3a", paddingBottom: "20px", marginBottom: "24px" }}>
        <div style={{ fontSize: "28px", marginBottom: "6px" }}>☪️</div>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#0d4a26", margin: 0 }}>تقرير الزكاة</h1>
        <p style={{ color: "#666", margin: "6px 0 0", fontSize: "13px" }}>تاريخ الإنشاء: {generatedAt}</p>
        <p style={{ color: "#888", margin: "3px 0 0", fontSize: "12px" }}>
          ﴿ وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ ﴾
        </p>
      </div>

      {/* Live prices section */}
      {prices && (
        <div style={{ marginBottom: "24px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: "bold", color: "#0d4a26", borderRight: "4px solid #2d9e5e", paddingRight: "10px", marginBottom: "12px" }}>
            أسعار المعادن عند التصدير (USD)
          </h2>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#ecfdf5" }}>
                {["المعدن", "سعر الأوقية", "سعر الجرام", "نصاب الزكاة"].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "right", fontWeight: "600", color: "#065f46", border: "1px solid #a7f3d0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr style={{ background: "#fffbeb" }}>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", fontWeight: "600" }}>🥇 ذهب عيار 24</td>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>${prices.gold_oz_usd.toFixed(2)}</td>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>${prices.gold_gram_usd.toFixed(2)}</td>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>85 جرام = ${(prices.gold_gram_usd * 85).toFixed(0)}</td>
              </tr>
              <tr>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", fontWeight: "600" }}>🥈 فضة</td>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>${prices.silver_oz_usd.toFixed(2)}</td>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>${prices.silver_gram_usd.toFixed(3)}</td>
                <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>595 جرام = ${(prices.silver_gram_usd * 595).toFixed(0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Summary table */}
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "15px", fontWeight: "bold", color: "#0d4a26", borderRight: "4px solid #2d9e5e", paddingRight: "10px", marginBottom: "12px" }}>
          ملخص حسابات الزكاة ({history.length} حساب)
        </h2>
        {history.length === 0 ? (
          <p style={{ color: "#888", textAlign: "center", padding: "20px" }}>لا توجد حسابات مسجّلة في هذه الجلسة</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#1a6b3a", color: "white" }}>
                {["#", "نوع الزكاة", "التاريخ والوقت", "وعاء الزكاة", "مقدار الزكاة الواجبة", "العملة"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "right", fontWeight: "600", border: "1px solid #0d4a26" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((entry, i) => (
                <tr key={entry.id} style={{ background: i % 2 === 0 ? "#fff" : "#f8fffe" }}>
                  <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", color: "#888", textAlign: "center" }}>{i + 1}</td>
                  <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", fontWeight: "600", color: "#0d4a26" }}>{entry.type}</td>
                  <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", fontSize: "12px", color: "#555" }}>{entry.date}</td>
                  <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0" }}>
                    {entry.total > 0 ? `${fmt(entry.total)} ${entry.currency}` : entry.extra ?? "—"}
                  </td>
                  <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", fontWeight: "700", color: "#1a6b3a" }}>
                    {fmt(entry.zakat)} {entry.currency}
                  </td>
                  <td style={{ padding: "9px 12px", border: "1px solid #e2e8f0", textAlign: "center", color: "#555" }}>{entry.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detailed breakdown */}
      {history.filter(e => e.inputs && e.inputs.length > 0).length > 0 && (
        <div style={{ marginBottom: "24px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: "bold", color: "#0d4a26", borderRight: "4px solid #2d9e5e", paddingRight: "10px", marginBottom: "16px" }}>
            تفاصيل كل حساب
          </h2>
          {history.filter(e => e.inputs && e.inputs.length > 0).map((entry) => (
            <div key={entry.id} style={{ marginBottom: "20px", border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden" }}>
              <div style={{ background: "#ecfdf5", padding: "10px 14px", borderBottom: "1px solid #a7f3d0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: "700", color: "#0d4a26" }}>{entry.type}</span>
                <span style={{ fontSize: "12px", color: "#555" }}>{entry.date}</span>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <tbody>
                  {entry.inputs!.map((inp, j) => (
                    <tr key={j} style={{ background: j % 2 === 0 ? "#fff" : "#f8fffe" }}>
                      <td style={{ padding: "7px 14px", border: "1px solid #f0f0f0", color: "#555", width: "50%" }}>{inp.label}</td>
                      <td style={{ padding: "7px 14px", border: "1px solid #f0f0f0", fontWeight: "500" }}>{inp.value}</td>
                    </tr>
                  ))}
                  <tr style={{ background: "#ecfdf5" }}>
                    <td style={{ padding: "9px 14px", border: "1px solid #a7f3d0", fontWeight: "700", color: "#0d4a26" }}>مقدار الزكاة الواجبة</td>
                    <td style={{ padding: "9px 14px", border: "1px solid #a7f3d0", fontWeight: "700", color: "#1a6b3a", fontSize: "15px" }}>
                      {fmt(entry.zakat)} {entry.currency}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Total */}
      {history.length > 0 && (
        <div style={{
          background: "linear-gradient(135deg, #0d4a26, #1a6b3a)",
          borderRadius: "12px",
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}>
          <span style={{ color: "white", fontSize: "16px", fontWeight: "700" }}>إجمالي الزكاة الواجبة (بالعملات المختلفة)</span>
          <span style={{ color: "#a7f3d0", fontSize: "20px", fontWeight: "700" }}>
            {fmt(totalZakat)} {currency}*
          </span>
        </div>
      )}

      {/* Notes */}
      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px", fontSize: "11px", color: "#888" }}>
        <p style={{ margin: "3px 0" }}>* الإجمالي تقديري — يعتمد على أن جميع الحسابات بنفس العملة.</p>
        <p style={{ margin: "3px 0" }}>• أسعار الذهب والفضة من السوق الفوري وتتغير باستمرار.</p>
        <p style={{ margin: "3px 0" }}>• هذا التقرير للتوجيه العام — استشر عالماً شرعياً للمسائل الدقيقة.</p>
        <p style={{ margin: "3px 0" }}>• تم الإنشاء بواسطة حاسبة الزكاة — البيانات غير محفوظة بعد إغلاق الصفحة.</p>
      </div>
    </div>
  );
}

export default function ExportPDF({ prices, selectedCurrency }: Props) {
  const [loading, setLoading] = useState(false);
  const [reportHistory, setReportHistory] = useState<HistoryEntry[]>([]);
  const [generatedAt, setGeneratedAt] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);

  async function exportPDF() {
    const history = getHistory();
    if (history.length === 0) {
      alert("لا توجد حسابات مسجّلة — قم بحساب زكاتك أولاً");
      return;
    }

    setReportHistory(history);
    setGeneratedAt(new Date().toLocaleString("ar-SA", {
      year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    }));
    setLoading(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);

      // Let React commit the captured report before reading its DOM.
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      const element = reportRef.current;
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pageW = 210;
      const pageH = 297;
      const margin = 10;
      const printW = pageW - margin * 2;
      const printH = (canvas.height * printW) / canvas.width;

      let yPos = margin;
      let heightRemaining = printH;

      pdf.addImage(imgData, "PNG", margin, yPos, printW, printH);
      heightRemaining -= pageH - margin * 2;

      while (heightRemaining > 0) {
        yPos = -(printH - heightRemaining) - margin;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", margin, yPos, printW, printH);
        heightRemaining -= pageH - margin * 2;
      }

      const dateStr = new Date().toLocaleDateString("en-CA").replace(/-/g, "");
      pdf.save(`تقرير-الزكاة-${dateStr}.pdf`);
    } catch (e) {
      console.error(e);
      alert("فشل تصدير PDF — يرجى المحاولة مرة أخرى");
    } finally {
      setLoading(false);
    }
  }


  return (
    <>
      <button
        onClick={exportPDF}
        disabled={loading}
        className="btn-secondary flex items-center justify-center gap-2 w-full"
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin inline-block" />
            جارٍ إنشاء PDF...
          </>
        ) : (
          <>
            تصدير تقرير PDF
          </>
        )}
      </button>

      {/* Hidden report for capture */}
      <div aria-hidden="true" style={{ position: "fixed", top: "-9999px", left: "-9999px", zIndex: -1 }}>
        <div ref={reportRef}>
          <ReportContent
            history={reportHistory}
            prices={prices}
            currency={selectedCurrency}
            generatedAt={generatedAt}
          />
        </div>
      </div>
    </>
  );
}
