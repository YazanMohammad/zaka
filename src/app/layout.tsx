import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "حاسبة الزكاة",
  description: "احسب زكاتك بسهولة - زكاة المال والفطر والزروع وعروض التجارة",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased min-h-screen" style={{ background: "#f8f5f0" }}>
        {children}
      </body>
    </html>
  );
}
