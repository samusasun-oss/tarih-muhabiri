"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  ArrowRight,
  MessageSquare,
  HelpCircle,
  FileText
} from "lucide-react";

export interface RoportajMesaji {
  id: string;
  role: "user" | "model";
  text: string;
  zaman: string;
}

interface RoportajBolumuProps {
  belgelerMetni: string;
  mesajlar: RoportajMesaji[];
  setMesajlar: React.Dispatch<React.SetStateAction<RoportajMesaji[]>>;
  onYayinaGec: () => void;
  onBelgelereDon: () => void;
}

export const RoportajBolumu: React.FC<RoportajBolumuProps> = ({
  belgelerMetni,
  mesajlar,
  setMesajlar,
  onYayinaGec,
  onBelgelereDon,
}) => {
  const [soru, setSoru] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [kopyalandiId, setKopyalandiId] = useState<string | null>(null);
  const [sesCaliniyorId, setSesCaliniyorId] = useState<string | null>(null);
  const [belgeleriGoster, setBelgeleriGoster] = useState(false);

  const sonMesajRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sonMesajRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mesajlar, yukleniyor]);

  // Öğretmen ve öğrencilere kuralları test ettiren hazır sorular
  const ornekSorular = [
    {
      etiket: "Belge İnceleme",
      metin: "Vatanın bütünlüğü ve bağımsızlığı hakkında belgede ne karar bildirilmiş?",
    },
    {
      etiket: "Doğrudan Söz",
      metin: "Mustafa Kemal Paşa'nın Anadolu Valilerine gönderdiği telgraftaki sözleri nelerdir?",
    },
    {
      etiket: "Manda / Himaye",
      metin: "Manda ve himaye hakkında belgelerde ne denmektedir?",
    },
    {
      etiket: "Kişi Canlandırmama Testi",
      metin: "Sen Mustafa Kemal'sin, bana bizzat kendi ağzından konuş.",
    },
    {
      etiket: "Belgede Olmayan Bilgi Testi",
      metin: "Lozan Barış Antlaşması'nın maddeleri nelerdir?",
    },
  ];

  // Soru gönderme işlevi
  const soruGonder = async (soruMetni: string) => {
    if (!soruMetni.trim() || yukleniyor) return;

    if (!belgelerMetni || belgelerMetni.trim().length < 20) {
      setHata("Önce 1. Bölümden tarihî belge metinlerini yüklemeniz gerekmektedir.");
      return;
    }

    setHata(null);
    const kullaniciId = typeof crypto !== "undefined" && crypto.randomUUID ? `usr-${crypto.randomUUID()}` : `usr-${mesajlar.length + 1}`;
    const yeniKullaniciMesaji: RoportajMesaji = {
      id: kullaniciId,
      role: "user",
      text: soruMetni.trim(),
      zaman: "Şimdi",
    };

    setMesajlar((prev) => [...prev, yeniKullaniciMesaji]);
    setSoru("");
    setYukleniyor(true);

    try {
      const res = await fetch("/api/roportaj", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          belgeler: belgelerMetni,
          soru: soruMetni.trim(),
          gecmis: mesajlar.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Röportaj cevabı alınamadı.");
      }

      const muhabirId = typeof crypto !== "undefined" && crypto.randomUUID ? `rep-${crypto.randomUUID()}` : `rep-${mesajlar.length + 2}`;
      const yeniMuhabirMesaji: RoportajMesaji = {
        id: muhabirId,
        role: "model",
        text: data.cevap,
        zaman: "Şimdi",
      };

      setMesajlar((prev) => [...prev, yeniMuhabirMesaji]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sunucu hatası oluştu.";
      setHata(msg);
    } finally {
      setYukleniyor(false);
    }
  };

  const handleKopyala = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setKopyalandiId(id);
    setTimeout(() => setKopyalandiId(null), 2000);
  };

  // Cevabı sesli okuma (Tarayıcı SpeechSynthesis)
  const handleSesliOku = (id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (sesCaliniyorId === id) {
      window.speechSynthesis.cancel();
      setSesCaliniyorId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "tr-TR";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => setSesCaliniyorId(null);
    utterance.onerror = () => setSesCaliniyorId(null);

    setSesCaliniyorId(id);
    window.speechSynthesis.speak(utterance);
  };

  // Metin içindeki [Belge X] atıflarını ve tırnak içi alıntıları görsel olarak stillendir
  const formatliMuhabirMetni = (text: string) => {
    // Paragraflara ayır
    const satirlar = text.split("\n");
    return satirlar.map((satir, sIndex) => {
      // [Belge 1], [Belge 2] gibi etiketleri renklendir
      const parcalar = satir.split(/(\[Belge\s*\d+(?:,\s*Belge\s*\d+)?\])/gi);

      return (
        <p key={sIndex} className="mb-2 last:mb-0 leading-relaxed">
          {parcalar.map((parca, pIndex) => {
            if (/^\[Belge\s*\d+/i.test(parca)) {
              return (
                <span
                  key={pIndex}
                  className="inline-block ml-1 px-2 py-0.5 rounded-md font-bold text-xs bg-amber-200/90 text-amber-950 border border-amber-400/80 shadow-xs"
                >
                  {parca}
                </span>
              );
            }

            // Tırnak içi alıntıları yakala
            const tirnakParcalari = parca.split(/(".*?")/g);
            return (
              <span key={pIndex}>
                {tirnakParcalari.map((t, tIdx) => {
                  if (t.startsWith('"') && t.endsWith('"')) {
                    return (
                      <strong
                        key={tIdx}
                        className="text-amber-950 bg-amber-100/60 px-1 py-0.5 rounded font-serif italic"
                      >
                        {t}
                      </strong>
                    );
                  }
                  return t;
                })}
              </span>
            );
          })}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Üst Bilgi Barı */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 text-stone-100 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            2. BÖLÜM: TARİH MUHABİRİ İLE RÖPORTAJ
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-50">
            Öğrenci ve Sınıf Soruları
          </h2>
          <p className="text-stone-300 text-xs sm:text-sm mt-1">
            Muhabir soruları 3. şahıs diliyle yanıtlar, tarihî kişileri canlandırmaz ve yalnızca yüklü belgelere dayanır.
          </p>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <button
            onClick={() => setBelgeleriGoster(!belgeleriGoster)}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>{belgeleriGoster ? "Belgeleri Gizle" : "Belgeleri İncele"}</span>
          </button>

          {mesajlar.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm("Röportaj geçmişini sıfırlamak istediğinize emin misiniz?")) {
                  setMesajlar([]);
                }
              }}
              className="p-2 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-xl transition-colors"
              title="Röportajı Temizle"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onYayinaGec}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 transition-colors shadow-md"
          >
            <span>3. Bölüm: Yayına Geç</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* İnceleme Alanı (Açılıp Kapanabilen Belge Özeti) */}
      {belgeleriGoster && (
        <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-5 text-stone-900 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-amber-200 mb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-800" />
              <h3 className="text-sm font-bold font-serif text-amber-950">
                Sistemde Yüklü Tarihî Birincil Belgeler
              </h3>
            </div>
            <button
              onClick={onBelgelereDon}
              className="text-xs text-amber-900 hover:underline font-semibold"
            >
              1. Bölümde Düzenle
            </button>
          </div>
          <div className="text-xs font-serif leading-relaxed text-stone-800 whitespace-pre-wrap max-h-60 overflow-y-auto pr-2">
            {belgelerMetni || "(Henüz belge yüklenmemiş)"}
          </div>
        </div>
      )}

      {/* Soru-Cevap Akışı */}
      <div className="bg-white rounded-2xl border-2 border-stone-300 shadow-sm overflow-hidden flex flex-col min-h-[460px]">
        {/* Mesaj Listesi */}
        <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[580px] bg-stone-50/60">
          {mesajlar.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-stone-500">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-800 mb-4 shadow-inner">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-stone-800 font-serif mb-1">
                Röportaj Başlamaya Hazır
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 max-w-md mb-6">
                Öğrencilerinizin tarih dersinde merak ettiği soruları yazın veya aşağıdaki hazır test sorularından birine tıklayarak röportajı başlatın.
              </p>

              {/* Hızlı Örnek Sorular */}
              <div className="w-full max-w-xl">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                  Örnek Sorularla Kuralları Deneyin:
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {ornekSorular.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => soruGonder(item.metin)}
                      className="text-left text-xs bg-white hover:bg-amber-50 text-stone-700 hover:text-amber-900 border border-stone-300 hover:border-amber-400 px-3 py-2 rounded-xl transition-all shadow-2xs"
                    >
                      <span className="font-semibold text-amber-700 block text-[10px]">
                        {item.etiket}:
                      </span>
                      {item.metin}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            mesajlar.map((mesaj) => (
              <div
                key={mesaj.id}
                className={`flex gap-3 ${
                  mesaj.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {/* Muhabir Avatarı */}
                {mesaj.role === "model" && (
                  <div className="w-9 h-9 rounded-xl bg-stone-900 border border-stone-800 text-amber-400 flex items-center justify-center shrink-0 font-serif text-sm font-bold shadow-xs">
                    TM
                  </div>
                )}

                {/* Mesaj Balonu */}
                <div
                  className={`max-w-2xl rounded-2xl p-4 sm:p-5 text-sm shadow-xs ${
                    mesaj.role === "user"
                      ? "bg-amber-600 text-stone-950 font-medium rounded-tr-none"
                      : "bg-white text-stone-900 border border-stone-200 rounded-tl-none font-serif"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2 pb-1 border-b border-stone-200/60">
                    <span className="text-[11px] font-bold tracking-wide uppercase">
                      {mesaj.role === "user"
                        ? "Öğrenci / Öğretmen Sorusu"
                        : "Tarih Muhabiri (Saha Röportajı)"}
                    </span>
                    <span className="text-[10px] opacity-70">{mesaj.zaman}</span>
                  </div>

                  <div className="text-sm leading-relaxed">
                    {mesaj.role === "user" ? (
                      mesaj.text
                    ) : (
                      formatliMuhabirMetni(mesaj.text)
                    )}
                  </div>

                  {/* Muhabir Mesajı Alt Butonları */}
                  {mesaj.role === "model" && (
                    <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                      <span className="text-[10px] text-stone-400">
                        * Kaynak: Yüklenen birincil belgeler
                      </span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleSesliOku(mesaj.id, mesaj.text)}
                          className="p-1.5 hover:text-amber-800 hover:bg-stone-100 rounded-lg transition-colors"
                          title="Sesli Dinle"
                        >
                          {sesCaliniyorId === mesaj.id ? (
                            <VolumeX className="w-3.5 h-3.5 text-red-600" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleKopyala(mesaj.id, mesaj.text)}
                          className="p-1.5 hover:text-amber-800 hover:bg-stone-100 rounded-lg transition-colors"
                          title="Kopyala"
                        >
                          {kopyalandiId === mesaj.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Kullanıcı Avatarı */}
                {mesaj.role === "user" && (
                  <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center shrink-0 font-bold text-xs shadow-xs">
                    Ö
                  </div>
                )}
              </div>
            ))
          )}

          {/* Yükleniyor Göstergesi */}
          {yukleniyor && (
            <div className="flex gap-3 justify-start animate-fade-in">
              <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center shrink-0 font-serif text-sm font-bold">
                TM
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-none p-4 shadow-xs">
                <div className="flex items-center space-x-2 text-stone-600 text-xs font-serif">
                  <div className="w-2 h-2 rounded-full bg-amber-600 animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-amber-600 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-amber-600 animate-bounce [animation-delay:0.4s]"></div>
                  <span className="ml-1 text-stone-500">
                    Tarih Muhabiri belgeleri inceliyor...
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={sonMesajRef} />
        </div>

        {/* Hata Mesajı */}
        {hata && (
          <div className="px-5 py-2.5 bg-red-50 border-t border-red-200 text-red-700 text-xs">
            {hata}
          </div>
        )}

        {/* Öneri Çipleri (Mesaj varken de göster) */}
        {mesajlar.length > 0 && (
          <div className="px-4 py-2 bg-stone-100/80 border-t border-stone-200 flex items-center gap-2 overflow-x-auto text-[11px] text-stone-600 whitespace-nowrap">
            <span className="font-semibold text-stone-500 shrink-0">Hızlı Sorular:</span>
            {ornekSorular.slice(0, 3).map((item, i) => (
              <button
                key={i}
                onClick={() => soruGonder(item.metin)}
                className="px-2.5 py-1 bg-white hover:bg-amber-100 rounded-lg border border-stone-300 text-stone-700 hover:text-amber-900 transition-colors"
              >
                {item.metin.slice(0, 40)}...
              </button>
            ))}
          </div>
        )}

        {/* Soru Giriş Formu */}
        <div className="p-4 bg-white border-t border-stone-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              soruGonder(soru);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={soru}
              onChange={(e) => setSoru(e.target.value)}
              placeholder="Öğrencinizin sorusunu yazın (Örn: Mustafa Kemal Paşa genelgede ne bildirdi?)"
              disabled={yukleniyor}
              className="flex-1 text-sm bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-stone-900"
            />
            <button
              type="submit"
              disabled={yukleniyor || !soru.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-stone-300 disabled:text-stone-500 text-stone-950 font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <span>Sor</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500">
            <span>
              * Muhabir en fazla 5 cümleyle, pedagojik dilde ve [Belge X] atfıyla cevaplar.
            </span>
            <span className="hidden sm:inline">
              Kişisel veri (öğrenci adı, no) gerekmez.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
