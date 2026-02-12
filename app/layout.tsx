import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import BackgroundFX from "@/components/BackgroundFX";
import "./globals.css";

// تحميل خط كايرو بكل الأوزان
const cairo = Cairo({
  subsets: ["arabic"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "Almaydan Esports",
  description: "The ultimate esports platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${cairo.className} ${cairo.variable} bg-esport-dark text-white antialiased`}
      >
        {/* الخلفية المتحركة */}
        <BackgroundFX />

        {/* محتوى الموقع */}
        {children}
      </body>
    </html>
  );
}
