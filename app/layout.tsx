import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tarih Muhabiri | Belgelere Dayalı Tarih Eğitimi",
  description: "Tarih dersleri için birincil kaynaklara dayalı tarafsız muhabir röportajı, 1919 dönemi gazete sayfası ve iki sesli radyo podcasti.",
  openGraph: {
    title: "Tarih Muhabiri | Belgelere Dayalı Tarih Eğitimi",
    description: "Tarih dersleri için birincil kaynaklara dayalı tarafsız muhabir röportajı, 1919 dönemi gazete sayfası ve iki sesli radyo podcasti.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tarih Muhabiri | Belgelere Dayalı Tarih Eğitimi",
    description: "Tarih dersleri için birincil kaynaklara dayalı tarafsız muhabir röportajı, 1919 dönemi gazete sayfası ve iki sesli radyo podcasti.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-stone-100 text-stone-900 font-sans antialiased selection:bg-amber-200 selection:text-stone-900" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
