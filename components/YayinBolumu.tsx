"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Newspaper,
  Radio,
  Printer,
  Copy,
  Check,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Download,
  HelpCircle,
  Sparkles,
  Quote,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Mic,
  Headphones,
  BookOpen
} from "lucide-react";
import { RoportajMesaji } from "./RoportajBolumu";

export interface GazeteAlinti {
  metin: string;
  belge: string;
}

export interface GazeteKontrolSorusu {
  soru: string;
  ipucu: string;
  belge?: string;
}

export interface GazeteVerisi {
  manset: string;
  spot: string;
  haberMetni: string;
  alintilar: GazeteAlinti[];
  kontrolSorulari: GazeteKontrolSorusu[];
  gazeteAdi?: string;
  tarihDönem?: string;
  sayiNo?: string;
}

export interface PodcastDiyalog {
  speaker: "Muhabir" | "Tarihçi";
  text: string;
}

export interface PodcastVerisi {
  baslik: string;
  ozet: string;
  diyalog: PodcastDiyalog[];
  audioBase64: string | null;
  mimeType: string;
  hasGeminiAudio: boolean;
}

interface YayinBolumuProps {
  belgelerMetni: string;
  mesajlar: RoportajMesaji[];
  gazeteVerisi: GazeteVerisi | null;
  setGazeteVerisi: React.Dispatch<React.SetStateAction<GazeteVerisi | null>>;
  podcastVerisi: PodcastVerisi | null;
  setPodcastVerisi: React.Dispatch<React.SetStateAction<PodcastVerisi | null>>;
  onRoportajaDon: () => void;
}

export const YayinBolumu: React.FC<YayinBolumuProps> = ({
  belgelerMetni,
  mesajlar,
  gazeteVerisi,
  setGazeteVerisi,
  podcastVerisi,
  setPodcastVerisi,
  onRoportajaDon,
}) => {
  const [gorunum, setGorunum] = useState<"gazete" | "podcast">("gazete");

  // Yükleme durumları
  const [gazeteYukleniyor, setGazeteYukleniyor] = useState(false);
  const [podcastYukleniyor, setPodcastYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  // Kopyalama ve İpuçları
  const [kopyalandi, setKopyalandi] = useState(false);
  const [ipucuAcik, setIpucuAcik] = useState<{ [key: number]: boolean }>({});

  // Ses Çalar Durumu (Gemini TTS WAV & Tarayıcı Fallback)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(60);
  const [aktifDiyalogIndex, setAktifDiyalogIndex] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const browserSpeechIndexRef = useRef<number>(0);

  // Gazete Sayfası Yap
  const gazeteOlustur = async () => {
    if (!belgelerMetni || belgelerMetni.trim().length < 20) {
      setHata("Gazete sayfası hazırlamak için lütfen önce 1. Bölümden tarihî belge yükleyin.");
      return;
    }

    setHata(null);
    setGazeteYukleniyor(true);
    try {
      const roportajGecmisi = [];
      for (let i = 0; i < mesajlar.length; i += 2) {
        const soru = mesajlar[i]?.text || "";
        const cevap = mesajlar[i + 1]?.text || "";
        if (soru && cevap) {
          roportajGecmisi.push({ soru, cevap });
        }
      }

      const res = await fetch("/api/gazete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          belgeler: belgelerMetni,
          roportajGecmisi,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gazete sayfası oluşturulamadı.");
      }

      setGazeteVerisi(data);
      setGorunum("gazete");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sunucu hatası oluştu.";
      setHata(msg);
    } finally {
      setGazeteYukleniyor(false);
    }
  };

  // Podcast Yap
  const podcastOlustur = async () => {
    if (!belgelerMetni && !gazeteVerisi) {
      setHata("Podcast hazırlamak için lütfen önce belge yükleyin veya gazete sayfası oluşturun.");
      return;
    }

    setHata(null);
    setPodcastYukleniyor(true);
    try {
      const res = await fetch("/api/podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manset: gazeteVerisi?.manset,
          spot: gazeteVerisi?.spot,
          haberMetni: gazeteVerisi?.haberMetni,
          alintilar: gazeteVerisi?.alintilar,
          belgeler: belgelerMetni,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Podcast oluşturulamadı.");
      }

      setPodcastVerisi(data);
      setGorunum("podcast");
      setIsPlaying(false);
      setCurrentTime(0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sunucu hatası oluştu.";
      setHata(msg);
    } finally {
      setPodcastYukleniyor(false);
    }
  };

  // Ses Oynatıcı Yönetimi
  useEffect(() => {
    if (podcastVerisi?.audioBase64) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audioUrl = `data:${podcastVerisi.mimeType || "audio/wav"};base64,${podcastVerisi.audioBase64}`;
      const audio = new Audio(audioUrl);
      audio.playbackRate = playbackSpeed;

      audio.onloadedmetadata = () => {
        setDuration(audio.duration || 60);
      };

      audio.ontimeupdate = () => {
        setCurrentTime(audio.currentTime);
        // Diyalog repliği senkronizasyonu
        if (podcastVerisi.diyalog.length > 0 && audio.duration) {
          const ratio = audio.currentTime / audio.duration;
          const idx = Math.min(
            Math.floor(ratio * podcastVerisi.diyalog.length),
            podcastVerisi.diyalog.length - 1
          );
          setAktifDiyalogIndex(idx);
        }
      };

      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        setAktifDiyalogIndex(null);
      };

      audioRef.current = audio;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [podcastVerisi, playbackSpeed]);

  const togglePlay = () => {
    if (podcastVerisi?.audioBase64 && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = playbackSpeed;
        audioRef.current.play().catch((e) => console.error("Ses oynatılamadı:", e));
        setIsPlaying(true);
      }
      return;
    }

    // Tarayıcı SpeechSynthesis Fallback
    if (podcastVerisi?.diyalog && typeof window !== "undefined" && "speechSynthesis" in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        setAktifDiyalogIndex(null);
      } else {
        playBrowserSpeechDialogue(0);
      }
    }
  };

  // Tarayıcı sentezleyici ile 2 sesli canlandırma (Fallback)
  const playBrowserSpeechDialogue = (index: number) => {
    if (!podcastVerisi || index >= podcastVerisi.diyalog.length) {
      setIsPlaying(false);
      setAktifDiyalogIndex(null);
      return;
    }

    setIsPlaying(true);
    setAktifDiyalogIndex(index);
    browserSpeechIndexRef.current = index;

    const line = podcastVerisi.diyalog[index];
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.lang = "tr-TR";
    utterance.rate = playbackSpeed;

    // Muhabir ve Tarihçi için farklı perde / ses ayarı
    if (line.speaker === "Muhabir") {
      utterance.pitch = 1.15; // Daha dinamik, yüksek ton
    } else {
      utterance.pitch = 0.85; // Daha sakin, tok ton
    }

    utterance.onend = () => {
      if (isPlaying) {
        playBrowserSpeechDialogue(index + 1);
      }
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setAktifDiyalogIndex(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleKopyala = (text: string) => {
    navigator.clipboard.writeText(text);
    setKopyalandi(true);
    setTimeout(() => setKopyalandi(false), 2000);
  };

  const sesIndir = () => {
    if (!podcastVerisi?.audioBase64) return;
    const link = document.createElement("a");
    link.href = `data:${podcastVerisi.mimeType || "audio/wav"};base64,${podcastVerisi.audioBase64}`;
    link.download = "Tarih-Muhabiri-Podcast-1919.wav";
    link.click();
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Üst Yayın Kontrol Paneli */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 text-stone-100 shadow-xl no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              3. BÖLÜM: YAYIN ODASI
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-50">
              1919 Gazete Sayfası ve 2 Sesli Podcast
            </h2>
            <p className="text-stone-300 text-xs sm:text-sm mt-1">
              Röportaj verilerini ve tarihî belgeleri tarih dersinde kullanabileceğiniz basılı gazeteye ve radyo podcastine dönüştürün.
            </p>
          </div>

          {/* Aksiyon Düğmeleri */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={gazeteOlustur}
              disabled={gazeteYukleniyor}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-sm shadow-md transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Newspaper className="w-4 h-4" />
              <span>{gazeteYukleniyor ? "Gazete Basılıyor..." : "Gazete Sayfası Yap"}</span>
            </button>

            <button
              onClick={podcastOlustur}
              disabled={podcastYukleniyor}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-stone-100 hover:bg-white disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-bold text-sm shadow-md transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <Radio className="w-4 h-4 text-red-600" />
              <span>{podcastYukleniyor ? "Kayıt Yapılıyor..." : "Podcast Yap"}</span>
            </button>
          </div>
        </div>

        {/* Görünüm Geçiş Sekmeleri */}
        {(gazeteVerisi || podcastVerisi) && (
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setGorunum("gazete")}
                disabled={!gazeteVerisi}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  gorunum === "gazete"
                    ? "bg-amber-600 text-stone-950"
                    : "bg-stone-800/80 text-stone-300 hover:bg-stone-700 disabled:opacity-40"
                }`}
              >
                <Newspaper className="w-4 h-4" />
                <span>1919 Gazetesi</span>
                {gazeteVerisi && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
              </button>

              <button
                onClick={() => setGorunum("podcast")}
                disabled={!podcastVerisi}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  gorunum === "podcast"
                    ? "bg-amber-600 text-stone-950"
                    : "bg-stone-800/80 text-stone-300 hover:bg-stone-700 disabled:opacity-40"
                }`}
              >
                <Radio className="w-4 h-4" />
                <span>Radyo Podcasti</span>
                {podcastVerisi && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
              </button>
            </div>

            {gorunum === "gazete" && gazeteVerisi && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors"
                  title="Yazdır veya PDF Kaydet"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Yazdır / PDF</span>
                </button>
                <button
                  onClick={() => handleKopyala(JSON.stringify(gazeteVerisi, null, 2))}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors"
                >
                  {kopyalandi ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">Kopyala</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hata Mesajı */}
      {hata && (
        <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 text-sm no-print">
          {hata}
        </div>
      )}

      {/* Yükleniyor Ekranı */}
      {(gazeteYukleniyor || podcastYukleniyor) && (
        <div className="bg-white border-2 border-stone-300 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 animate-pulse">
            {gazeteYukleniyor ? (
              <Newspaper className="w-8 h-8" />
            ) : (
              <Radio className="w-8 h-8" />
            )}
          </div>
          <h3 className="text-lg font-bold font-serif text-stone-900 mb-2">
            {gazeteYukleniyor
              ? "1919 Gazete Sayfası Hazırlanıyor..."
              : "2 Sesli Podcast ve Diyalog Üretiliyor..."}
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
            {gazeteYukleniyor
              ? "Tarih Muhabiri belgelerdeki doğrudan alıntıları derliyor, 1919 manşeti atıyor ve 3 kontrol sorusu hazırlıyor."
              : "Gazete haberi 'Muhabir' ve 'Tarihçi' rolleriyle 1 dakikalık radyo sohbetine dönüştürülüyor ve Gemini TTS ile seslendiriliyor."}
          </p>
        </div>
      )}

      {/* Henüz Üretilmemişse Karşılama Alanı */}
      {!gazeteYukleniyor && !podcastYukleniyor && !gazeteVerisi && !podcastVerisi && (
        <div className="bg-white border-2 border-dashed border-stone-300 rounded-2xl p-12 text-center text-stone-600 shadow-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-500">
            <Newspaper className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold font-serif text-stone-800 mb-2">
            Yayın Hazırlamaya Başlayın
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto mb-6">
            Öğrencilerinizle gerçekleştirdiğiniz röportajı yukarıdaki &quot;<strong>Gazete Sayfası Yap</strong>&quot; veya &quot;<strong>Podcast Yap</strong>&quot; düğmelerine tıklayarak anında yayına hazırlayabilirsiniz.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={gazeteOlustur}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs shadow-sm transition-all"
            >
              <Newspaper className="w-4 h-4" />
              1919 Gazetesi Oluştur
            </button>
            <button
              onClick={podcastOlustur}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 font-bold text-xs shadow-sm transition-all"
            >
              <Radio className="w-4 h-4 text-amber-400" />
              Podcast Kaydı Başlat
            </button>
          </div>
        </div>
      )}

      {/* 1. GÖRÜNÜM: 1919 DÖNEMİ GAZETE SAYFASI */}
      {gorunum === "gazete" && gazeteVerisi && !gazeteYukleniyor && (
        <div
          id="gazete-baski-alani"
          className="newspaper-paper border-4 vintage-double-border rounded-xl p-6 sm:p-10 shadow-2xl text-stone-900 font-newspaper-serif relative overflow-hidden"
        >
          {/* Gazete Başlık / Künye Üst Bandı */}
          <div className="border-b-2 border-stone-800 pb-3 mb-4">
            <div className="flex flex-col sm:flex-row items-center justify-between text-xs uppercase tracking-wider font-semibold text-stone-700 pb-2 border-b border-stone-400/80 gap-1">
              <span>MÜDÜR-İ MES&apos;ÛL: TARİH MUHABİRİ</span>
              <span>{gazeteVerisi.tarihDönem || "22 Haziran 1335 / 1919"}</span>
              <span>FİYATI: 20 PARA</span>
            </div>

            {/* Gazete Ana İsmi (Masthead) */}
            <div className="text-center py-4">
              <h1 className="text-4xl sm:text-6xl font-black font-newspaper-masthead tracking-wider text-stone-950 uppercase border-y-4 border-stone-900 py-3 my-2 shadow-2xs">
                {gazeteVerisi.gazeteAdi || "HÂKİMİYET-İ MİLLİYE"}
              </h1>
              <div className="flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-600 px-4">
                <span>{gazeteVerisi.sayiNo || "SAYI: 142"}</span>
                <span className="font-serif italic font-bold">
                  &quot;HAKÎKATTEN VE BELGEDEN AYRILMAZ MİLLÎ GAZETE&quot;
                </span>
                <span>ANKARA / SİVAS / İSTANBUL</span>
              </div>
            </div>
          </div>

          {/* MANŞET */}
          <div className="my-6 border-y-2 border-stone-900 py-4 bg-stone-900/5 px-4 text-center">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase font-newspaper-masthead leading-tight text-stone-950 tracking-tight">
              {gazeteVerisi.manset}
            </h2>
          </div>

          {/* SPOT / ALT BAŞLIK */}
          <div className="my-4 px-2 sm:px-6 text-center">
            <p className="text-lg sm:text-xl font-semibold italic text-stone-800 leading-relaxed max-w-4xl mx-auto border-l-4 border-r-4 border-amber-900/60 py-2 px-4 bg-amber-500/10">
              {gazeteVerisi.spot}
            </p>
          </div>

          {/* ANA HABER VE BİREBİR ALINTILAR BÖLÜMÜ */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-8 pt-4 border-t-2 border-stone-800">
            {/* Sol 2 Kolon: Haber Metni */}
            <div className="lg:col-span-2 space-y-4 text-base leading-relaxed text-stone-900 text-justify">
              <div className="text-xs uppercase tracking-widest font-bold text-amber-950 mb-2 border-b border-stone-300 pb-1">
                ÖZEL SAHA HABERİ VE BELGE İNCELEMESİ
              </div>
              <div className="drop-cap whitespace-pre-line text-[15px] sm:text-[16px] leading-[1.8]">
                {gazeteVerisi.haberMetni}
              </div>
            </div>

            {/* Sağ Kolon: Birebir Belge Alıntıları Kutusu */}
            <div className="lg:col-span-1 bg-amber-100/50 border-2 border-stone-800 rounded-lg p-5 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b-2 border-stone-800">
                <Quote className="w-5 h-5 text-amber-900" />
                <h3 className="font-bold font-newspaper-masthead text-sm uppercase tracking-wider text-stone-900">
                  BELGELERDEN BİREBİR ALINTILAR
                </h3>
              </div>

              <div className="space-y-4">
                {gazeteVerisi.alintilar && gazeteVerisi.alintilar.length > 0 ? (
                  gazeteVerisi.alintilar.map((alinti, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white/80 border-l-4 border-amber-800 shadow-2xs rounded-r"
                    >
                      <p className="text-xs sm:text-sm font-serif italic text-stone-900">
                        &quot;{alinti.metin.replace(/^["']|["']$/g, "")}&quot;
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-950">
                          {alinti.belge}
                        </span>
                        <span className="text-[10px] text-stone-500 font-sans italic">
                          Tahrifatsız Metin
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-stone-500 italic">
                    Alıntı verisi bulunamadı.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* KONTROL VE MÜZAKERE SORULARI (7-12. Sınıf Öğrencileri İçin) */}
          <div className="mt-10 pt-6 border-t-4 border-stone-900 bg-stone-900/5 p-6 rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b-2 border-stone-700 mb-4">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-amber-900" />
                <h3 className="text-base sm:text-lg font-bold font-newspaper-masthead uppercase text-stone-950">
                  SINIF İÇİ MÜZAKERE VE KONTROL SORULARI (3 SORU)
                </h3>
              </div>
              <span className="text-xs font-sans font-semibold text-stone-600">
                7-12. Sınıf Belge Analiz Çerçevesi
              </span>
            </div>

            <div className="space-y-4">
              {gazeteVerisi.kontrolSorulari &&
                gazeteVerisi.kontrolSorulari.map((ks, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-4 bg-white/90 border border-stone-300 rounded-lg shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-stone-900 text-amber-300 font-sans font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {sIdx + 1}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-stone-900">
                            {ks.soru}
                          </p>
                          {ks.belge && (
                            <span className="inline-block mt-1 text-[10px] font-sans px-1.5 py-0.5 rounded bg-stone-200 text-stone-700">
                              İlgili Kaynak: {ks.belge}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Öğretmen için İpucu / Cevap Rehberi Açma/Kapatma */}
                      <button
                        onClick={() =>
                          setIpucuAcik((prev) => ({
                            ...prev,
                            [sIdx]: !prev[sIdx],
                          }))
                        }
                        className="no-print text-xs font-sans font-semibold text-amber-900 hover:text-amber-950 flex items-center gap-1 shrink-0 p-1 rounded hover:bg-amber-100 transition-colors"
                      >
                        <span>{ipucuAcik[sIdx] ? "İpucunu Gizle" : "Öğretmen İpucu"}</span>
                        {ipucuAcik[sIdx] ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {ipucuAcik[sIdx] && (
                      <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded text-xs text-stone-800 font-sans leading-relaxed animate-fade-in">
                        <strong className="text-amber-900 block mb-1">
                          Beklenen Değerlendirme & Pedagojik Çözüm:
                        </strong>
                        {ks.ipucu}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Gazete Alt Mühür ve Matbaa Dipnotu */}
          <div className="mt-8 pt-4 border-t border-stone-400 text-center text-[11px] text-stone-600 font-sans flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>&quot;Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır.&quot;</span>
            <span className="font-semibold">Tarih Muhabiri Matbaası • Vercel / Next.js Baskısı</span>
          </div>
        </div>
      )}

      {/* 2. GÖRÜNÜM: 2 SESLİ RADYO PODCASTİ */}
      {gorunum === "podcast" && podcastVerisi && !podcastYukleniyor && (
        <div className="space-y-6">
          {/* Podcast Oynatıcı Kartı */}
          <div className="bg-stone-900 border-2 border-stone-800 rounded-3xl p-6 sm:p-8 text-stone-100 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-stone-800">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-600 flex items-center justify-center text-stone-950 shadow-lg border border-amber-400/40 shrink-0">
                  <Headphones className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded bg-red-600 text-white flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                      RADYO YAYINI • ~1 DAKİKA
                    </span>
                    {podcastVerisi.hasGeminiAudio ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Gemini TTS (2 Hazır Ses)
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Tarayıcı Sentezleyici
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold font-serif text-amber-100">
                    {podcastVerisi.baslik}
                  </h3>
                  <p className="text-xs text-stone-400 mt-1 max-w-xl">
                    {podcastVerisi.ozet ||
                      "Muhabir ve Tarihçi arasında tarihî belgelere dayalı 1 dakikalık özel radyo söyleşisi."}
                  </p>
                </div>
              </div>

              {/* Ses İndirme Düğmesi */}
              {podcastVerisi.audioBase64 && (
                <button
                  onClick={sesIndir}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors self-start md:self-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>WAV İndir</span>
                </button>
              )}
            </div>

            {/* Ses Kontrolleri ve Dalga Efekti */}
            <div className="pt-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Oynat / Duraklat Butonu */}
                <div className="flex items-center space-x-4 w-full sm:w-auto">
                  <button
                    onClick={togglePlay}
                    className="w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 fill-stone-950" />
                    ) : (
                      <Play className="w-6 h-6 fill-stone-950 ml-0.5" />
                    )}
                  </button>

                  <div>
                    <div className="text-sm font-bold text-stone-200">
                      {isPlaying ? "Sohbet Çalınıyor..." : "Dinlemek İçin Başlatın"}
                    </div>
                    <div className="text-xs text-stone-400">
                      Muhabir (Puck) & Tarihçi (Kore)
                    </div>
                  </div>
                </div>

                {/* Hız Kontrolü (1x, 1.25x, 1.5x) */}
                <div className="flex items-center space-x-1.5 bg-stone-950/80 p-1.5 rounded-xl border border-stone-800">
                  <span className="text-[11px] text-stone-400 px-2">Hız:</span>
                  {[1, 1.25, 1.5].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => handleSpeedChange(speed)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                        playbackSpeed === speed
                          ? "bg-amber-600 text-stone-950"
                          : "text-stone-300 hover:bg-stone-800"
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>

              {/* İlerleme Çubuğu */}
              <div className="w-full bg-stone-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (currentTime / (duration || 60)) * 100)}%`,
                  }}
                />
              </div>

              {/* Konuşmacı Bilgi Şeridi */}
              <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
                <span className="flex items-center gap-1.5 text-amber-300">
                  <Mic className="w-3.5 h-3.5" />
                  <strong>Muhabir:</strong> Olayları belgeler ışığında sorar
                </span>
                <span className="flex items-center gap-1.5 text-blue-300">
                  <BookOpen className="w-3.5 h-3.5" />
                  <strong>Tarihçi:</strong> Şahısları canlandırmaz, belgeleri analiz eder
                </span>
              </div>
            </div>
          </div>

          {/* Podcast Diyalog Transkripti */}
          <div className="bg-white rounded-2xl border-2 border-stone-300 shadow-sm p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-6">
              <div className="flex items-center space-x-2">
                <Radio className="w-5 h-5 text-amber-800" />
                <h4 className="text-base font-bold font-serif text-stone-900">
                  Podcast Diyalog Metni (Canlı Transkript)
                </h4>
              </div>
              <span className="text-xs text-stone-500">
                {podcastVerisi.diyalog.length} Replik (~1 Dakika)
              </span>
            </div>

            <div className="space-y-4">
              {podcastVerisi.diyalog.map((line, idx) => {
                const isMuhabir = line.speaker === "Muhabir";
                const isAktif = aktifDiyalogIndex === idx;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      isAktif
                        ? "bg-amber-50 border-amber-400 ring-2 ring-amber-400/30 shadow-md"
                        : "bg-stone-50/70 border-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            isMuhabir
                              ? "bg-amber-600 text-stone-950"
                              : "bg-stone-900 text-stone-100"
                          }`}
                        >
                          {isMuhabir ? "🎙️ Muhabir" : "📚 Tarihçi"}
                        </span>
                        <span className="text-[11px] text-stone-500">
                          {isMuhabir ? "Haber Masası" : "Tarih Uzmanı"}
                        </span>
                      </div>

                      {isAktif && (
                        <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                          Şimdi Konuşuyor
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-serif leading-relaxed text-stone-900 pl-1">
                      {line.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
