"use client";

import React, { useState } from "react";
import { BookOpen, Newspaper, Radio, HelpCircle, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";

interface NavbarProps {
  aktifSekme: "belgeler" | "roportaj" | "yayin";
  setAktifSekme: (sekme: "belgeler" | "roportaj" | "yayin") => void;
  belgeSayisi: number;
  soruSayisi: number;
  gazeteHazir: boolean;
  podcastHazir: boolean;
  onSifirla: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  aktifSekme,
  setAktifSekme,
  belgeSayisi,
  soruSayisi,
  gazeteHazir,
  podcastHazir,
  onSifirla,
}) => {
  const [rehberAcik, setRehberAcik] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-stone-900 text-stone-100 border-b border-stone-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            {/* Logo ve Başlık */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setAktifSekme("belgeler")}>
              <div className="w-11 h-11 rounded-lg bg-amber-600 flex items-center justify-center text-stone-950 font-bold shadow-inner border border-amber-400/40">
                <Newspaper className="w-6 h-6 text-stone-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-amber-100 font-serif">
                    TARİH MUHABİRİ
                  </h1>
                  <span className="text-[10px] uppercase tracking-wider font-semibold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                    1919 Arşivi
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Birincil Belgelere Dayalı Tarih Röportajı, Gazete ve Podcast
                </p>
              </div>
            </div>

            {/* Bölüm Sekmeleri */}
            <nav className="hidden md:flex items-center space-x-1 bg-stone-950/70 p-1.5 rounded-xl border border-stone-800">
              <button
                onClick={() => setAktifSekme("belgeler")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  aktifSekme === "belgeler"
                    ? "bg-amber-600 text-stone-950 shadow-sm font-semibold"
                    : "text-stone-300 hover:text-white hover:bg-stone-800/60"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>1. Belgeler</span>
                {belgeSayisi > 0 && (
                  <span
                    className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                      aktifSekme === "belgeler"
                        ? "bg-stone-950 text-amber-300"
                        : "bg-stone-800 text-stone-300"
                    }`}
                  >
                    {belgeSayisi}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAktifSekme("roportaj")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  aktifSekme === "roportaj"
                    ? "bg-amber-600 text-stone-950 shadow-sm font-semibold"
                    : "text-stone-300 hover:text-white hover:bg-stone-800/60"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>2. Röportaj</span>
                {soruSayisi > 0 && (
                  <span
                    className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                      aktifSekme === "roportaj"
                        ? "bg-stone-950 text-amber-300"
                        : "bg-stone-800 text-stone-300"
                    }`}
                  >
                    {soruSayisi}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAktifSekme("yayin")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  aktifSekme === "yayin"
                    ? "bg-amber-600 text-stone-950 shadow-sm font-semibold"
                    : "text-stone-300 hover:text-white hover:bg-stone-800/60"
                }`}
              >
                <Newspaper className="w-4 h-4" />
                <span>3. Yayın</span>
                {(gazeteHazir || podcastHazir) && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                )}
              </button>
            </nav>

            {/* Sağ Butonlar */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setRehberAcik(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-300 bg-stone-800/80 hover:bg-stone-700 hover:text-white border border-stone-700 transition-colors"
                title="Röportaj ve Yayın Kuralları"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Muhabir Kuralları</span>
              </button>

              <button
                onClick={onSifirla}
                className="p-2 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-lg transition-colors"
                title="Tümünü Sıfırla"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobil Sekme Barı */}
        <div className="flex md:hidden border-t border-stone-800 bg-stone-950 px-2 py-1.5 justify-around text-xs">
          <button
            onClick={() => setAktifSekme("belgeler")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md ${
              aktifSekme === "belgeler"
                ? "bg-amber-600 text-stone-950 font-bold"
                : "text-stone-400"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Belgeler ({belgeSayisi})
          </button>
          <button
            onClick={() => setAktifSekme("roportaj")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md ${
              aktifSekme === "roportaj"
                ? "bg-amber-600 text-stone-950 font-bold"
                : "text-stone-400"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Röportaj ({soruSayisi})
          </button>
          <button
            onClick={() => setAktifSekme("yayin")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md ${
              aktifSekme === "yayin"
                ? "bg-amber-600 text-stone-950 font-bold"
                : "text-stone-400"
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            Yayın
          </button>
        </div>
      </header>

      {/* Kurallar ve Pedagojik Rehber Modalı */}
      {rehberAcik && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-stone-900 border border-stone-700 rounded-2xl max-w-2xl w-full p-6 text-stone-200 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-stone-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-amber-100 font-serif">
                    Tarih Muhabiri Kuralları & Pedagoji
                  </h3>
                  <p className="text-xs text-stone-400">
                    7-12. sınıf tarih dersi standartlarına uygun kesin gazetecilik ilkeleri
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRehberAcik(false)}
                className="text-stone-400 hover:text-white p-1 rounded-lg text-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-stone-300">
              <div className="p-3 bg-stone-950/80 rounded-xl border border-stone-800">
                <strong className="text-amber-300 block mb-1">
                  1. Tarihî Kişileri Canlandırmama Kuralı:
                </strong>
                Muhabir ve tarihçi asla tarihî şahsiyetlerin ağzından konuşmaz. Her zaman 3. şahıs diliyle anlatır (&quot;Mustafa Kemal Paşa genelgede bildirdi&quot;).
              </div>

              <div className="p-3 bg-stone-950/80 rounded-xl border border-stone-800">
                <strong className="text-amber-300 block mb-1">
                  2. Sadece Yüklenen Belgeleri Kullanma:
                </strong>
                Yalnızca öğretmenin yüklediği tarihî belgelerdeki veriler kullanılır. Dışarıdan genel bilgi uydurulmaz veya eklenmez.
              </div>

              <div className="p-3 bg-stone-950/80 rounded-xl border border-stone-800">
                <strong className="text-amber-300 block mb-1">
                  3. Belge Atfı Zorunluluğu:
                </strong>
                Her cevabın sonunda dayandığı belge açıkça belirtilir: <code className="text-amber-400 bg-stone-900 px-1 py-0.5 rounded">[Belge 1]</code> veya <code className="text-amber-400 bg-stone-900 px-1 py-0.5 rounded">[Belge 2]</code>.
              </div>

              <div className="p-3 bg-stone-950/80 rounded-xl border border-stone-800">
                <strong className="text-amber-300 block mb-1">
                  4. Birebir Tırnak İçi Alıntı:
                </strong>
                Tarihî bir şahsiyetin sözü aktarılacaksa, belgedeki cümle hiç değiştirilmeden tırnak içinde verilir.
              </div>

              <div className="p-3 bg-stone-950/80 rounded-xl border border-stone-800">
                <strong className="text-amber-300 block mb-1">
                  5. Belgede Olmayan Bilgi Yanıtı:
                </strong>
                Cevap belgede yoksa harfiyen şu söylenir: <em>&quot;Bu belgelerde bu sorunun cevabı yok. Ders kitabınızda veya başka bir birincil kaynakta araştırabilirsiniz.&quot;</em>
              </div>

              <div className="p-3 bg-stone-950/80 rounded-xl border border-stone-800">
                <strong className="text-amber-300 block mb-1">
                  6. En Fazla 5 Cümle & Sade Dil:
                </strong>
                Cevaplar lise ve ortaokul öğrencilerinin rahatça kavrayabilmesi için en fazla 5 cümleyle sınırlandırılmıştır.
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-800 flex justify-end">
              <button
                onClick={() => setRehberAcik(false)}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold rounded-lg text-sm transition-colors"
              >
                Anladım, Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
