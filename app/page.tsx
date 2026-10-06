"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { BelgelerBolumu } from "@/components/BelgelerBolumu";
import { RoportajBolumu, RoportajMesaji } from "@/components/RoportajBolumu";
import { YayinBolumu, GazeteVerisi, PodcastVerisi } from "@/components/YayinBolumu";
import { SAMPLE_DOCUMENTS } from "@/lib/sample-documents";
import { BookOpen, Sparkles, Newspaper, Shield, School, ArrowRight } from "lucide-react";

export default function Home() {
  const [aktifSekme, setAktifSekme] = useState<"belgeler" | "roportaj" | "yayin">("belgeler");

  // Varsayılan olarak Amasya Genelgesi hazır belgesiyle başlatıyoruz (Öğretmen hemen test edebilsin)
  const [belgelerMetni, setBelgelerMetni] = useState<string>(SAMPLE_DOCUMENTS[0].content);

  // Röportaj mesajları
  const [mesajlar, setMesajlar] = useState<RoportajMesaji[]>([]);

  // Gazete ve Podcast verileri
  const [gazeteVerisi, setGazeteVerisi] = useState<GazeteVerisi | null>(null);
  const [podcastVerisi, setPodcastVerisi] = useState<PodcastVerisi | null>(null);

  // Belge sayısını hesapla
  const hesaplananBelgeSayisi = (belgelerMetni.match(/Belge\s*\d+:/gi) || []).length || (belgelerMetni.trim().length > 20 ? 1 : 0);
  const soruSayisi = mesajlar.filter((m) => m.role === "user").length;

  const handleSifirla = () => {
    if (window.confirm("Tüm belgeleri, röportajı ve yayınları sıfırlamak istediğinize emin misiniz?")) {
      setBelgelerMetni("");
      setMesajlar([]);
      setGazeteVerisi(null);
      setPodcastVerisi(null);
      setAktifSekme("belgeler");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-100 text-stone-900 font-sans">
      {/* Üst Gezinim Çubuğu */}
      <Navbar
        aktifSekme={aktifSekme}
        setAktifSekme={setAktifSekme}
        belgeSayisi={hesaplananBelgeSayisi}
        soruSayisi={soruSayisi}
        gazeteHazir={Boolean(gazeteVerisi)}
        podcastHazir={Boolean(podcastVerisi)}
        onSifirla={handleSifirla}
      />

      {/* Ana İçerik Konteyneri */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Adım / Süreç İlerleme Şeridi */}
        <div className="mb-8 bg-stone-900 text-stone-200 rounded-2xl p-4 shadow-md no-print">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setAktifSekme("belgeler")}
              className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                aktifSekme === "belgeler"
                  ? "bg-amber-600 text-stone-950 font-bold shadow-sm"
                  : "bg-stone-950/60 hover:bg-stone-800 text-stone-300"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                  aktifSekme === "belgeler"
                    ? "bg-stone-950 text-amber-300"
                    : "bg-stone-800 text-stone-300"
                }`}
              >
                1
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold opacity-70">
                  Adım 1
                </div>
                <div className="text-sm font-serif">Belgeleri Yükle</div>
              </div>
            </button>

            <button
              onClick={() => setAktifSekme("roportaj")}
              className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                aktifSekme === "roportaj"
                  ? "bg-amber-600 text-stone-950 font-bold shadow-sm"
                  : "bg-stone-950/60 hover:bg-stone-800 text-stone-300"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                  aktifSekme === "roportaj"
                    ? "bg-stone-950 text-amber-300"
                    : "bg-stone-800 text-stone-300"
                }`}
              >
                2
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold opacity-70">
                  Adım 2
                </div>
                <div className="text-sm font-serif">Röportaj Yap</div>
              </div>
            </button>

            <button
              onClick={() => setAktifSekme("yayin")}
              className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                aktifSekme === "yayin"
                  ? "bg-amber-600 text-stone-950 font-bold shadow-sm"
                  : "bg-stone-950/60 hover:bg-stone-800 text-stone-300"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                  aktifSekme === "yayin"
                    ? "bg-stone-950 text-amber-300"
                    : "bg-stone-800 text-stone-300"
                }`}
              >
                3
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold opacity-70">
                  Adım 3
                </div>
                <div className="text-sm font-serif">Gazete & Podcast Yayınla</div>
              </div>
            </button>
          </div>
        </div>

        {/* 1. BÖLÜM: BELGELER */}
        {aktifSekme === "belgeler" && (
          <BelgelerBolumu
            belgelerMetni={belgelerMetni}
            setBelgelerMetni={setBelgelerMetni}
            onRoportajaGec={() => setAktifSekme("roportaj")}
          />
        )}

        {/* 2. BÖLÜM: RÖPORTAJ */}
        {aktifSekme === "roportaj" && (
          <RoportajBolumu
            belgelerMetni={belgelerMetni}
            mesajlar={mesajlar}
            setMesajlar={setMesajlar}
            onYayinaGec={() => setAktifSekme("yayin")}
            onBelgelereDon={() => setAktifSekme("belgeler")}
          />
        )}

        {/* 3. BÖLÜM: YAYIN */}
        {aktifSekme === "yayin" && (
          <YayinBolumu
            belgelerMetni={belgelerMetni}
            mesajlar={mesajlar}
            gazeteVerisi={gazeteVerisi}
            setGazeteVerisi={setGazeteVerisi}
            podcastVerisi={podcastVerisi}
            setPodcastVerisi={setPodcastVerisi}
            onRoportajaDon={() => setAktifSekme("roportaj")}
          />
        )}
      </main>

      {/* Alt Bilgi / Footer */}
      <footer className="bg-stone-950 text-stone-400 border-t border-stone-800 py-6 mt-16 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-serif font-bold text-amber-200">TARİH MUHABİRİ</span>
            <span>• 7-12. Sınıf Tarih Dersi Eğitimi</span>
          </div>
          <div className="flex items-center space-x-4 text-stone-500">
            <span>Yapay Zekâ: Gemini 3.8 Flash</span>
            <span>•</span>
            <span>Öğrenci Gizliliği: Sıfır Kişisel Veri</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
