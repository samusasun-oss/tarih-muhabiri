// app/api/podcast/route.ts
import { NextRequest, NextResponse } from "next/server";
import { ai } from "@/lib/gemini";
import { Type } from "@google/genai";
import { GEMINI_MODEL, GEMINI_TTS_MODEL, TARIH_MUHABIRI_TALIMATI } from "@/lib/talimat";

interface DialogueLine {
  speaker: "Muhabir" | "Tarihçi";
  text: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { manset, spot, haberMetni, alintilar, belgeler } = body;

    if (!manset && !haberMetni && !belgeler) {
      return NextResponse.json(
        { error: "Podcast oluşturmak için gazete haberi veya belge metni gereklidir." },
        { status: 400 }
      );
    }

    // 1. ADIM: Gazete haberini "Muhabir" ve "Tarihçi" arasında 1 dakikalık sohbete çevir
    const scriptPrompt = `GÖREV:
Aşağıdaki gazete haberini ve tarihî belgeleri 'Muhabir' ve 'Tarihçi' arasında geçen yaklaşık 1 dakikalık (toplam 6 ila 8 konuşma repliği) canlı ve ilgi çekici bir radyo/podcast sohbetine çevir.

MANŞET: ${manset || "Tarihî Belge Özel Yayını"}
SPOT: ${spot || ""}
HABER METNİ: ${haberMetni || ""}
ALINTILAR: ${JSON.stringify(alintilar || [])}
BELGELER:
"""
${(belgeler || "").slice(0, 2000)}
"""

KURALLAR:
1. Konuşmacılar: Yalnızca "Muhabir" ve "Tarihçi" olmalıdır.
2. Muhabir: Yayını açar, dinleyicilere heyecanla son dakika tarihî gelişmeyi duyurur ve Tarihçi'ye belgedeki can alıcı noktaları sorar.
3. Tarihçi: Belgelerdeki bilgileri aktarır. KESİNLİKLE tarihî kişileri canlandırmaz, onların ağzından konuşmaz; her zaman üçüncü şahısla anlatır ("Mustafa Kemal Paşa belgede açıkça belirttiği gibi...", "Genelge maddesinde açıkça görüyoruz ki...").
4. Belgede geçen tırnak içi alıntıları doğrudan vurgulayarak kullansınlar.
5. Konuşma dili akıcı, anlaşılır, Türkçe ve 7-12. sınıf öğrencileri için ilgi çekici olmalıdır.
6. Toplam süre yaklaşık 1 dakika (ortalama 140-180 kelime) olmalıdır.`;

    const scriptResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: scriptPrompt,
      config: {
        systemInstruction: TARIH_MUHABIRI_TALIMATI,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            baslik: {
              type: Type.STRING,
              description: "Podcast bölüm başlığı",
            },
            ozet: {
              type: Type.STRING,
              description: "Bölümün kısa tanıtımı",
            },
            diyalog: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: {
                    type: Type.STRING,
                    description: "Konuşmacı adı: 'Muhabir' veya 'Tarihçi'",
                  },
                  text: {
                    type: Type.STRING,
                    description: "Konuşmacının söylediği Türkçe replik",
                  },
                },
                required: ["speaker", "text"],
              },
              description: "Muhabir ve Tarihçi arasındaki diyalog dizisi (6-8 replik)",
            },
          },
          required: ["baslik", "diyalog"],
        },
      },
    });

    const scriptJsonText = scriptResponse.text?.trim();
    if (!scriptJsonText) {
      throw new Error("Diyalog metni oluşturulamadı.");
    }

    const scriptData = JSON.parse(scriptJsonText);
    const diyalog: DialogueLine[] = (scriptData.diyalog || []).map((d: { speaker: string; text: string }) => ({
      speaker: d.speaker === "Tarihçi" ? "Tarihçi" : "Muhabir",
      text: d.text.trim(),
    }));

    if (diyalog.length === 0) {
      throw new Error("Geçerli diyalog repliği üretilemedi.");
    }

    // 2. ADIM: İki farklı hazır sesle seslendirme (Gemini TTS)
    let audioBase64: string | null = null;
    let ttsError: string | null = null;

    try {
      const parts = diyalog.map((line) => ({
        text: `${line.speaker}: ${line.text}`,
        speechMetadata: {
          speaker: line.speaker,
          style:
            line.speaker === "Muhabir"
              ? "Meraklı, akıcı ve profesyonel haber muhabiri"
              : "Açıklayıcı, sakin ve yetkin tarih uzmanı",
        },
      }));

      const ttsResponse = await ai.models.generateContent({
        model: GEMINI_TTS_MODEL,
        contents: [
          {
            role: "user",
            parts,
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: "Muhabir",
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: "Puck" },
                  },
                },
                {
                  speaker: "Tarihçi",
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: "Kore" },
                  },
                },
              ],
            },
          },
        },
      });

      // Unary generateContent: inlineData.data is complete WAV file
      const rawAudio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (rawAudio) {
        audioBase64 = rawAudio;
      }
    } catch (ttsErr: unknown) {
      console.warn("Gemini TTS isteğinde uyarı/hata:", ttsErr);
      ttsError = ttsErr instanceof Error ? ttsErr.message : "TTS üretilemedi";
    }

    return NextResponse.json({
      success: true,
      baslik: scriptData.baslik || "Tarih Muhabiri & Tarihçi Özel Dosyası",
      ozet: scriptData.ozet || "",
      diyalog,
      audioBase64,
      mimeType: "audio/wav",
      ttsError,
      hasGeminiAudio: Boolean(audioBase64),
    });
  } catch (err: unknown) {
    console.error("Podcast API hatası:", err);
    const message = err instanceof Error ? err.message : "Sunucu hatası oluştu.";
    return NextResponse.json(
      { error: `Podcast hazırlanırken bir hata oluştu: ${message}` },
      { status: 500 }
    );
  }
}
