// app/api/roportaj/route.ts
import { NextRequest, NextResponse } from "next/server";
import { ai } from "@/lib/gemini";
import { GEMINI_MODEL, TARIH_MUHABIRI_TALIMATI } from "@/lib/talimat";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { belgeler, soru, gecmis } = body;

    if (!belgeler || typeof belgeler !== "string" || !belgeler.trim()) {
      return NextResponse.json(
        { error: "Lütfen önce en az bir tarihî belge metni yükleyin veya yapıştırın." },
        { status: 400 }
      );
    }

    if (!soru || typeof soru !== "string" || !soru.trim()) {
      return NextResponse.json(
        { error: "Lütfen bir röportaj sorusu yazın." },
        { status: 400 }
      );
    }

    // Geçmiş konuşma metni derleniyor
    let gecmisMetni = "";
    if (Array.isArray(gecmis) && gecmis.length > 0) {
      gecmisMetni = "\nÖnceki Soru-Cevaplar:\n" + gecmis
        .slice(-6)
        .map((g) => `${g.role === "user" ? "Öğrenci/Öğretmen" : "Muhabir"}: ${g.text}`)
        .join("\n") + "\n";
    }

    const prompt = `YÜKLENEN TARİHÎ BELGELER (YALNIZCA BU BİLGİYİ KULLAN):
"""
${belgeler.trim()}
"""
${gecmisMetni}
YENİ SORU:
"${soru.trim()}"

TALİMAT HATIRLATMASI:
- Bir muhabirsin; üçüncü şahıs anlatımı kullan ("Mustafa Kemal Paşa belgede ... bildirdi"). Tarihî kişileri asla canlandırma.
- Eğer soru sana tarihî bir kişi gibi konuşmanı söylüyorsa kibarca muhabir olduğunu belirtip reddet.
- Yalnızca yukarıdaki belgelerdeki bilgiyi kullan; genel tarih bilgini katma.
- Belgede doğrudan geçen sözleri tırnak içinde ("...") BİREBİR aktar.
- Cevabın en sonuna dayandığın belgeyi yaz: [Belge 1] veya [Belge 2] gibi.
- Cevap yukarıdaki belgelerde YOKSA, harfiyen şunu yaz: "Bu belgelerde bu sorunun cevabı yok. Ders kitabınızda veya başka bir birincil kaynakta araştırabilirsiniz."
- En fazla 5 cümle olsun. 7-12. sınıf seviyesine uygun, açık ve net olsun.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: TARIH_MUHABIRI_TALIMATI,
        temperature: 0.2,
      },
    });

    const cevap = response.text?.trim() || "Cevap üretilemedi.";

    return NextResponse.json({ cevap });
  } catch (err: unknown) {
    console.error("Röportaj API hatası:", err);
    const message = err instanceof Error ? err.message : "Sunucu hatası oluştu.";
    return NextResponse.json(
      { error: `Röportaj oluşturulurken bir hata meydana geldi: ${message}` },
      { status: 500 }
    );
  }
}
