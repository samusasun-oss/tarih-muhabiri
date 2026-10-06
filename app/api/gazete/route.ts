// app/api/gazete/route.ts
import { NextRequest, NextResponse } from "next/server";
import { ai } from "@/lib/gemini";
import { Type } from "@google/genai";
import { GEMINI_MODEL, TARIH_MUHABIRI_TALIMATI } from "@/lib/talimat";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { belgeler, roportajGecmisi } = body;

    if (!belgeler || typeof belgeler !== "string" || !belgeler.trim()) {
      return NextResponse.json(
        { error: "Gazete sayfası oluşturmak için en az bir belge gereklidir." },
        { status: 400 }
      );
    }

    let roportajMetni = "";
    if (Array.isArray(roportajGecmisi) && roportajGecmisi.length > 0) {
      roportajMetni = roportajGecmisi
        .map((r: { soru: string; cevap: string }, idx: number) => `Soru ${idx + 1}: ${r.soru}\nMuhabir Cevabı: ${r.cevap}`)
        .join("\n\n");
    } else {
      roportajMetni = "(Henüz doğrudan soru sorulmadı; doğrudan belgeler üzerinden haberleştirilmelidir.)";
    }

    const prompt = `GÖREV:
Aşağıdaki tarihî belgeler ve muhabir röportajı verilerini kullanarak 1919 dönemi tarzında yapılandırılmış bir gazete haberi sayfası hazırla.

BELGELER:
"""
${belgeler.trim()}
"""

RÖPORTAJ BİLGİLERİ:
"""
${roportajMetni}
"""

KURALLAR:
1. manset: 1919 dönemi gazetelerinin büyük manşetleri gibi çarpıcı, büyük harflerle, doğrudan belgedeki en can alıcı karara dayanan başlık.
2. spot: Olayı ve tarihî kararı özetleyen güçlü alt başlık.
3. haberMetni: Tarafsız muhabir üslubuyla, üçüncü şahıs anlatımıyla yazılmış, belgelerdeki bilgileri aktaran haber metni (2-4 paragraf). Tarihî şahısları canlandırma, onları 3. şahıs olarak aktar.
4. alintilar: YALNIZCA belgelerdeki tırnak içindeki cümlelerden BİREBİR, HİÇ DEĞİŞTİRİLMEDEN alınmış sözler/kararlar listesi. Her biri için 'metin' ve 'belge' (örn: "Belge 1") belirtilmelidir.
5. kontrolSorulari: Tam 3 adet 7-12. sınıf öğrencileri için okuduğunu anlama, belge analizi ve eleştirel düşünme sorusu. Her birine 'soru', 'ipucu' ve 'belge' ekle.
6. gazeteAdi: Döneme uygun isim (örn: "HÂKİMİYET-İ MİLLİYE", "İRÂDE-İ MİLLİYE", "İSTİKLÂL GAZETESİ").
7. tarihDönem: Belgenin dönemine uygun tarih ibaresi (örn: "23 Haziran 1335 / 1919").
8. sayiNo: Gazete sayı numarası (örn: "Sayı: 84").`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: TARIH_MUHABIRI_TALIMATI,
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            manset: {
              type: Type.STRING,
              description: "1919 dönemi gazete manşeti (büyük harflerle)",
            },
            spot: {
              type: Type.STRING,
              description: "Çarpıcı alt başlık / spot",
            },
            haberMetni: {
              type: Type.STRING,
              description: "Üçüncü şahıs gazeteci anlatımıyla haber metni",
            },
            alintilar: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  metin: {
                    type: Type.STRING,
                    description: "Belgeden birebir alınmış alıntı metni",
                  },
                  belge: {
                    type: Type.STRING,
                    description: "Dayandığı belge etiketi (örn: Belge 1)",
                  },
                },
                required: ["metin", "belge"],
              },
              description: "Belgelerden birebir alınan alıntılar",
            },
            kontrolSorulari: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  soru: {
                    type: Type.STRING,
                    description: "Öğrenci kontrol sorusu",
                  },
                  ipucu: {
                    type: Type.STRING,
                    description: "Öğretmen için referans ipucu/cevap",
                  },
                  belge: {
                    type: Type.STRING,
                    description: "İlgili belge etiketi",
                  },
                },
                required: ["soru", "ipucu", "belge"],
              },
              description: "Tam 3 adet kontrol ve analiz sorusu",
            },
            gazeteAdi: {
              type: Type.STRING,
              description: "Gazete başlığı",
            },
            tarihDönem: {
              type: Type.STRING,
              description: "Dönem tarihi",
            },
            sayiNo: {
              type: Type.STRING,
              description: "Gazete sayı no",
            },
          },
          required: ["manset", "spot", "haberMetni", "alintilar", "kontrolSorulari"],
        },
      },
    });

    const jsonText = response.text?.trim();
    if (!jsonText) {
      throw new Error("Boş gazete yanıtı alındı.");
    }

    const data = JSON.parse(jsonText);
    return NextResponse.json(data);
  } catch (err: unknown) {
    console.error("Gazete API hatası:", err);
    const message = err instanceof Error ? err.message : "Sunucu hatası oluştu.";
    return NextResponse.json(
      { error: `Gazete sayfası hazırlanırken bir hata oluştu: ${message}` },
      { status: 500 }
    );
  }
}
