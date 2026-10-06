"use client";

import React, { useState } from "react";
import { BookOpen, FileText, CheckCircle2, AlertCircle, Sparkles, ArrowRight, Library, Plus, Trash2 } from "lucide-react";
import { SAMPLE_DOCUMENTS, DocumentPreset } from "@/lib/sample-documents";

interface BelgelerBolumuProps {
  belgelerMetni: string;
  setBelgelerMetni: (metin: string) => void;
  onRoportajaGec: () => void;
}

export const BelgelerBolumu: React.FC<BelgelerBolumuProps> = ({
  belgelerMetni,
  setBelgelerMetni,
  onRoportajaGec,
}) => {
  // Düzenleme modu: Çoklu belge kartları mı, yoksa tek metin alanı mı?
  const [gorunumModu, setGorunumModu] = useState<"kartlar" | "tekMetin">("kartlar");

  // Kartlar için ayrıştırma (Belge 1, Belge 2, Belge 3)
  const parseDocuments = (rawText: string) => {
    const b1Match = rawText.match(/Belge 1:([\s\S]*?)(?=Belge 2:|$)/i);
    const b2Match = rawText.match(/Belge 2:([\s\S]*?)(?=Belge 3:|$)/i);
    const b3Match = rawText.match(/Belge 3:([\s\S]*?)$/i);

    return {
      belge1: b1Match ? b1Match[1].trim() : "",
      belge2: b2Match ? b2Match[1].trim() : "",
      belge3: b3Match ? b3Match[1].trim() : "",
    };
  };

  const parsed = parseDocuments(belgelerMetni);
  const [b1, setB1] = useState(parsed.belge1 || "");
  const [b2, setB2] = useState(parsed.belge2 || "");
  const [b3, setB3] = useState(parsed.belge3 || "");
  const [b3Aktif, setB3Aktif] = useState(Boolean(parsed.belge3));

  // Kartlardan ana metni birleştirme
  const kartlariBirlestir = (yeniB1: string, yeniB2: string, yeniB3: string, aktif3: boolean) => {
    let metin = "";
    if (yeniB1.trim()) {
      metin += `Belge 1:\n${yeniB1.trim()}\n\n`;
    }
    if (yeniB2.trim()) {
      metin += `Belge 2:\n${yeniB2.trim()}\n\n`;
    }
    if (aktif3 && yeniB3.trim()) {
      metin += `Belge 3:\n${yeniB3.trim()}`;
    }
    setBelgelerMetni(metin.trim());
  };

  const handleB1Change = (val: string) => {
    setB1(val);
    kartlariBirlestir(val, b2, b3, b3Aktif);
  };

  const handleB2Change = (val: string) => {
    setB2(val);
    kartlariBirlestir(b1, val, b3, b3Aktif);
  };

  const handleB3Change = (val: string) => {
    setB3(val);
    kartlariBirlestir(b1, b2, val, b3Aktif);
  };

  const handleB3Toggle = () => {
    const yeniDurum = !b3Aktif;
    setB3Aktif(yeniDurum);
    if (!yeniDurum) {
      kartlariBirlestir(b1, b2, "", false);
    } else {
      kartlariBirlestir(b1, b2, b3, true);
    }
  };

  // Hazır belge setini yükle
  const hazirBelgeYukle = (preset: DocumentPreset) => {
    setBelgelerMetni(preset.content);
    const p = parseDocuments(preset.content);
    setB1(p.belge1);
    setB2(p.belge2);
    setB3(p.belge3);
    setB3Aktif(Boolean(p.belge3));
  };

  // Belge etiketlerinin doğrulanması
  const belge1Var = /Belge 1:/i.test(belgelerMetni) && belgelerMetni.length > 30;
  const belge2Var = /Belge 2:/i.test(belgelerMetni) && belgelerMetni.length > 50;
  const gecerliMi = belge1Var || (b1.trim().length > 20 && b2.trim().length > 20);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Üst Karşılama ve Açıklama Paneli */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 sm:p-8 text-stone-100 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 opacity-5 pointer-events-none">
          <FileText className="w-96 h-96 text-amber-400" />
        </div>

        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            1. BÖLÜM: BİRİNCİL KAYNAK BELGELERİ
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-amber-50 mb-3">
            Tarihî Belgeleri Yükleyin veya Yapıştırın
          </h2>
          <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
            Öğretmenler buraya 2-3 tarihî belge metnini (&quot;Belge 1:&quot;, &quot;Belge 2:&quot; etiketli)
            ekler. Tarih Muhabiri, yapay zekânın genel bilgisini tamamen dışarıda tutarak
            <strong> yalnızca bu belgelerdeki verilere</strong> ve sözlere dayanarak konuşur.
          </p>
        </div>

        {/* Hazır Arşiv Koleksiyonları */}
        <div className="mt-6 pt-6 border-t border-stone-800">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300 mb-3">
            <Library className="w-4 h-4 text-amber-400" />
            Hazır Tarihî Arşiv Setleri (Tek Tıkla Yükleyin):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SAMPLE_DOCUMENTS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => hazirBelgeYukle(preset)}
                className="text-left p-3.5 rounded-xl bg-stone-950/80 hover:bg-amber-950/40 border border-stone-800 hover:border-amber-600/60 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold text-amber-400 px-1.5 py-0.5 rounded bg-amber-500/10">
                    {preset.year}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-stone-500 group-hover:text-amber-400 transition-colors" />
                </div>
                <div className="text-xs font-semibold text-stone-200 group-hover:text-amber-200 transition-colors line-clamp-1">
                  {preset.title.split("(")[0].trim()}
                </div>
                <div className="text-[11px] text-stone-400 line-clamp-2 mt-1">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Görünüm Geçişi & Durum Bilgisi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setGorunumModu("kartlar")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              gorunumModu === "kartlar"
                ? "bg-amber-600 text-stone-950 border-amber-500 font-bold"
                : "bg-stone-200 text-stone-700 border-stone-300 hover:bg-stone-300"
            }`}
          >
            Ayrı Belge Kartları (Belge 1, 2, 3)
          </button>
          <button
            onClick={() => {
              setGorunumModu("tekMetin");
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              gorunumModu === "tekMetin"
                ? "bg-amber-600 text-stone-950 border-amber-500 font-bold"
                : "bg-stone-200 text-stone-700 border-stone-300 hover:bg-stone-300"
            }`}
          >
            Tek Metin Editörü (Ham Giriş)
          </button>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <span className="flex items-center gap-1.5 text-stone-600">
            {belge1Var ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600" />
            )}
            Belge 1
          </span>
          <span className="flex items-center gap-1.5 text-stone-600">
            {belge2Var ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600" />
            )}
            Belge 2
          </span>
          {b3Aktif && (
            <span className="flex items-center gap-1.5 text-stone-600">
              {b3.trim().length > 20 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600" />
              )}
              Belge 3
            </span>
          )}
        </div>
      </div>

      {/* Belge Giriş Alanları */}
      {gorunumModu === "kartlar" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Belge 1 */}
          <div className="bg-white rounded-2xl border-2 border-stone-300 shadow-sm p-5 hover:border-amber-600/50 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-amber-600 text-stone-950 text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <label className="text-sm font-bold text-stone-900 font-serif">
                  Belge 1 Metni
                </label>
              </div>
              <span className="text-[11px] text-stone-500">
                {b1.length} karakter
              </span>
            </div>
            <textarea
              value={b1}
              onChange={(e) => handleB1Change(e.target.value)}
              placeholder="Örnek: 'Amasya Genelgesi Maddeleri: Vatanın bütünlüğü tehlikededir...'"
              rows={8}
              className="w-full text-sm font-serif leading-relaxed text-stone-800 bg-stone-50 border border-stone-300 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white resize-y"
            />
            <p className="mt-2 text-[11px] text-stone-500">
              * Bu belgeye röportajda <code className="text-amber-800 font-bold bg-amber-100 px-1 py-0.5 rounded">[Belge 1]</code> olarak atıf yapılacaktır.
            </p>
          </div>

          {/* Belge 2 */}
          <div className="bg-white rounded-2xl border-2 border-stone-300 shadow-sm p-5 hover:border-amber-600/50 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-amber-600 text-stone-950 text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <label className="text-sm font-bold text-stone-900 font-serif">
                  Belge 2 Metni
                </label>
              </div>
              <span className="text-[11px] text-stone-500">
                {b2.length} karakter
              </span>
            </div>
            <textarea
              value={b2}
              onChange={(e) => handleB2Change(e.target.value)}
              placeholder="Örnek: 'Mustafa Kemal Paşa'nın Anadolu Valilerine Telgrafı: Artık İstanbul Anadolu'ya hâkim değil...'"
              rows={8}
              className="w-full text-sm font-serif leading-relaxed text-stone-800 bg-stone-50 border border-stone-300 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white resize-y"
            />
            <p className="mt-2 text-[11px] text-stone-500">
              * Bu belgeye röportajda <code className="text-amber-800 font-bold bg-amber-100 px-1 py-0.5 rounded">[Belge 2]</code> olarak atıf yapılacaktır.
            </p>
          </div>

          {/* İsteğe Bağlı Belge 3 */}
          {b3Aktif ? (
            <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-stone-300 shadow-sm p-5 hover:border-amber-600/50 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-amber-600 text-stone-950 text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <label className="text-sm font-bold text-stone-900 font-serif">
                    Belge 3 Metni (İsteğe Bağlı Ek Kaynak)
                  </label>
                </div>
                <button
                  onClick={handleB3Toggle}
                  className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Belge 3&apos;ü Kaldır
                </button>
              </div>
              <textarea
                value={b3}
                onChange={(e) => handleB3Change(e.target.value)}
                placeholder="Örnek: Üçüncü bir tarihî telgraf, meclis tutanağı veya beyanname metni..."
                rows={6}
                className="w-full text-sm font-serif leading-relaxed text-stone-800 bg-stone-50 border border-stone-300 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white resize-y"
              />
            </div>
          ) : (
            <div className="lg:col-span-2 flex justify-center">
              <button
                onClick={handleB3Toggle}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-stone-400 text-stone-700 hover:text-stone-950 hover:bg-stone-200/70 text-xs font-semibold transition-all"
              >
                <Plus className="w-4 h-4 text-amber-600" />
                3. Belge Ekle (İsteğe Bağlı)
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Tek Metin Kutusu */
        <div className="bg-white rounded-2xl border-2 border-stone-300 shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-bold text-stone-900 font-serif">
              Tüm Tarihî Belgeler (Tek Metin Olarak Düzenle)
            </label>
            <span className="text-xs text-stone-500">
              {belgelerMetni.length} karakter
            </span>
          </div>
          <textarea
            value={belgelerMetni}
            onChange={(e) => {
              const val = e.target.value;
              setBelgelerMetni(val);
              const p = parseDocuments(val);
              setB1(p.belge1);
              setB2(p.belge2);
              setB3(p.belge3);
              setB3Aktif(Boolean(p.belge3));
            }}
            placeholder={`Belge 1: (Metin...)\n\nBelge 2: (Metin...)`}
            rows={14}
            className="w-full text-sm font-serif leading-relaxed text-stone-800 bg-stone-50 border border-stone-300 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white font-mono"
          />
          <p className="mt-2 text-xs text-stone-500">
            Metin içinde &quot;Belge 1:&quot; ve &quot;Belge 2:&quot; etiketlerinin yer aldığından emin olunuz.
          </p>
        </div>
      )}

      {/* Alt Aksiyon Butonu */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-5 bg-stone-900 rounded-2xl text-stone-200 border border-stone-800 gap-4">
        <div className="text-xs text-stone-300">
          {gecerliMi ? (
            <span className="text-emerald-400 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Belgeler hazır. Şimdi öğrencilerinizin sorularıyla röportaja başlayabilirsiniz!
            </span>
          ) : (
            <span className="text-amber-400 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              Lütfen röportaja geçmeden önce en az bir veya iki tarihî belge metni girin.
            </span>
          )}
        </div>

        <button
          onClick={onRoportajaGec}
          disabled={!gecerliMi}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-sm shadow-md transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          <span>2. Bölüm: Röportaja Başla</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
