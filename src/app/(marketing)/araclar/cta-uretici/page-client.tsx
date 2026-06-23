"use client";

import * as React from "react";
import { Sparkle, CursorClick } from "@phosphor-icons/react";
import { ToolShell, ToolResult, CopyButton } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS: { key: PlatformKey; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X" },
];

const TONES = [
  { value: "nazik", label: "Nazik" },
  { value: "direkt", label: "Direkt" },
  { value: "eglenceli", label: "Eğlenceli" },
];

const GOALS = [
  "yorum",
  "takipçi artışı",
  "satış",
  "kaydetme",
  "paylaşım",
  "tıklama",
];

type Goal =
  | "yorum"
  | "takip"
  | "satis"
  | "kaydet"
  | "paylas"
  | "tikla"
  | "genel";

function classify(input: string): Goal {
  const s = input.trim().toLocaleLowerCase("tr");
  if (!s) return "genel";
  if (/(yorum|comment|tartış|fikir|düşün)/.test(s)) return "yorum";
  if (/(takip|follow|büyü|kitle)/.test(s)) return "takip";
  if (/(satış|sat|sipariş|ürün|al|müşteri)/.test(s)) return "satis";
  if (/(kaydet|save|sakla|kaybetme)/.test(s)) return "kaydet";
  if (/(paylaş|share|yay)/.test(s)) return "paylas";
  if (/(tıkla|link|bio|web|site|tıklama)/.test(s)) return "tikla";
  return "genel";
}

const LIBRARY: Record<Goal, Record<string, string[]>> = {
  yorum: {
    nazik: [
      "Sen ne düşünüyorsun? Yorumlarda buluşalım 👇",
      "Bu konuda deneyimin varsa duymak isterim 💬",
      "Senin için hangisi daha mantıklı? Aşağıya yaz.",
      "Bir cümleyle özetlesen ne derdin? Merak ediyorum.",
      "Katılıyor musun, katılmıyor musun? Yorumda görüşelim.",
      "Aklına ilk gelen ne oldu? Yorumlara bırak 🙌",
    ],
    direkt: [
      "Yorumlara fikrini yaz. Şimdi. 👇",
      "Bu listeye ne eklersin? Yorumda söyle.",
      "Aynı fikirde misin? Evet ya da hayır, yorumda.",
      "Senin yöntemini yaz, en iyilerini sabitleyeceğim.",
      "Bir kelime: bu içerik için aklına gelen ilk şey?",
      "Soru sor, hepsini cevaplıyorum. Yorumlar açık.",
    ],
    eglenceli: [
      "Yorumlarda kavga yok ama fikir savaşı serbest 😏👇",
      "Bunu okuyup yorum yapmadan kaçanı buluyoruz 👀",
      "En komik yorumu sabitliyorum, kanıtla 😂",
      "Emoji ile cevap ver: bu sende hangi tepkiyi yarattı? 🤔😍🔥",
      "Yorumlara «ben» yaz, sayalım kaç kişiyiz 🙋",
      "Doğru cevabı bilen var mı? Yorumlarda buluşalım 👇",
    ],
  },
  takip: {
    nazik: [
      "Bunun gibi içerikleri kaçırmamak için takip edebilirsin 🤍",
      "Daha fazlası geliyor — yanımda kalmak istersen takip et.",
      "Her hafta yeni bir ipucu paylaşıyorum, takipte kal.",
      "Faydalı bulduysan takip et, birlikte öğrenelim.",
      "Profilimde devamı var, uğramaya ne dersin?",
      "Seni de aramızda görmek isteriz — takip et 🌱",
    ],
    direkt: [
      "Takip et, bir sonrakini kaçırma.",
      "Bu seriyi seviyorsan takip et — yarın 2. bölüm.",
      "Daha fazlasını istiyorsan butona bas: Takip et.",
      "Bunu öğrenmek isteyenler takip etsin, gerisi gelecek.",
      "Takip + bildirimleri aç, hiçbir ipucunu kaçırma.",
      "Profilime gel, 3 saniyede neden takip edileceğini anla.",
    ],
    eglenceli: [
      "Takip etmezsen algoritma seni unutur, sorumluluk kabul etmem 😅",
      "Takip et de bu kaliteli içerik kervanına katıl 🚀",
      "Bir tık uzaktasın: Takip et, pişman olmazsın (söz) 🤙",
      "Takip etmeyenlere içeriklerim görünmüyormuş, denedin mi? 😏",
      "Geleceğin sana «keşke takip etseydim» dedirtmesin 👀",
      "Takip et, sana borçlu kalmayayım 🙃",
    ],
  },
  satis: {
    nazik: [
      "Beğendiysen bağlantı bio'da, göz atmak istersen buradayım.",
      "Sınırlı sayıda — uygun olduğunda profildeki linke bakabilirsin.",
      "Sorun olursa yaz, sana en uygun seçeneği birlikte bulalım.",
      "Detaylar bio'daki linkte; acele etmeden inceleyebilirsin.",
      "Senin için doğru mu? DM at, dürüstçe konuşalım.",
      "Hazırsan bağlantı profilimde seni bekliyor 🤍",
    ],
    direkt: [
      "Şimdi al — bağlantı bio'da. Stok sınırlı.",
      "Karar senin: Linke tıkla, bugün başla.",
      "Bu fiyat bu hafta. Profildeki linkten edin.",
      "Tek tık uzakta: Bio'daki linke git, sepete ekle.",
      "Beklemenin maliyeti var. Bağlantı bio'da, hemen.",
      "Stoklar bitiyor — profildeki linkten sipariş ver.",
    ],
    eglenceli: [
      "Sepete atma sebebin yoksa biz uydururuz 😏 link bio'da.",
      "Cüzdanını üzme, kendini sevindir: bağlantı bio'da 🛍️",
      "Bunu kaçıran sonra üzülüyor, istatistik bende 😅 link bio'da.",
      "«Düşüneyim» diyenler düşünürken stok bitiyor 👀 bio'da link.",
      "Geleceğin sana teşekkür edecek, bağlantı bio'da 🚀",
      "Hadi ama, bir tık. Link bio'da, gerisini sen biliyorsun 😎",
    ],
  },
  kaydet: {
    nazik: [
      "Sonra lazım olur — kaydetmeyi unutma 🔖",
      "Bu listeyi kaybetme, kaydet ve istediğinde dön.",
      "Kendine bir iyilik yap, kaydet 🤍",
      "İleride aramamak için şimdi kaydetmeni öneririm.",
      "Faydalı olduysa kaydet, gerektiğinde elinin altında olsun.",
      "Bunu unutmaman için kaydetmen yeterli 📌",
    ],
    direkt: [
      "Kaydet. Bu bilgi sana lazım olacak.",
      "Şimdi kaydet, sonra teşekkür edersin.",
      "Kaybetmeden kaydet — tekrar bulman zor olur.",
      "Bu adımları kaydet ve uygulamaya başla.",
      "Kaydet butonuna bas, ileride aramaktan kurtul.",
      "Not almana gerek yok, sadece kaydet.",
    ],
    eglenceli: [
      "Kaydetmeyen sonra DM'den «o gönderi nerede» diye soruyor 😂",
      "Kaydet de hafızana güvenmek zorunda kalma 🧠💾",
      "Bu gönderiyi kaydet, geleceğin sana sarılacak 🤗",
      "Kaydetmezsen bir daha bulamazsın, kanıtlanmış değil ama riskli 😅",
      "Kaydet 🔖 sonra «aaa ne iyiymiş» dersin.",
      "Cebine at (kaydet), lazım olacak 👀",
    ],
  },
  paylas: {
    nazik: [
      "Faydalı bulduysan ihtiyacı olan biriyle paylaşabilirsin 🤍",
      "Bu yazıyı görmesi gereken birini etiketle.",
      "Birine iyilik et, paylaş — işine yarayabilir.",
      "Story'ne eklersen çok sevinirim ✨",
      "Tanıdığın biri bunu arıyordu, ona gönder 📩",
      "Paylaşırsan daha çok kişiye ulaşır, teşekkürler 🙏",
    ],
    direkt: [
      "Bunu görmesi gereken birini etiketle. Şimdi.",
      "Paylaş — birinin gününü kurtarabilir.",
      "Story'ne at, ekibinle paylaş.",
      "Bir arkadaşına gönder, ona da lazım.",
      "Bu içeriği yay: paylaş ve etiketle.",
      "Faydalıysa paylaş, sebebi basit: işe yarıyor.",
    ],
    eglenceli: [
      "Bunu paylaşmazsan o arkadaşın asla öğrenemeyecek 😅 etiketle!",
      "Tek başına bilmek bencillik, paylaş 😏",
      "Story'ne at, sosyetede prestij kazan 💅",
      "Şu kişi aklına geldi değil mi? Etiketle, inkâr etme 👀",
      "Paylaş da kahraman ol, kostüm bizden 🦸",
      "Birini etiketle, ‘gördün mü bunu’ de 📨",
    ],
  },
  tikla: {
    nazik: [
      "Detaylar bio'daki bağlantıda, dilersen göz atabilirsin.",
      "Devamını okumak istersen link profilimde 🔗",
      "Buraya sığmadı — tamamı bio'daki linkte.",
      "Merak ettiysen profildeki bağlantıdan ulaşabilirsin.",
      "Daha fazlası için bio'daki linke uğra 🤍",
      "Hazır olduğunda link seni bekliyor, profilimde.",
    ],
    direkt: [
      "Linke tıkla — bio'da, hemen.",
      "Tamamı bağlantıda: profildeki linke git.",
      "Bio'daki linke bas, gerisini orada anlattım.",
      "Tek tık: profildeki bağlantı.",
      "Detayı kaçırma, link bio'da. Tıkla.",
      "Şimdi bio'daki linke gir, devamı seni bekliyor.",
    ],
    eglenceli: [
      "Bio'daki linke tıklamamak için bahanen yok, denedim 😏",
      "Link bio'da, parmağın oraya gitmek istiyor, bırak gitsin 👆",
      "Tıkla bio'daki linke, merakın seni öldürmesin 👀",
      "O link kendini tıklatmıyor maalesef, sana ihtiyacı var 🥲",
      "Bir tık = bir mutluluk. Bilim değil ama bio'da link var ✨",
      "Linke bas, gerisi tarihe karışsın 🚀",
    ],
  },
  genel: {
    nazik: [
      "Beğendiysen bir reaksiyon bırakır mısın? 🤍",
      "Yorumlarda görüşlerini duymak isterim 💬",
      "Faydalı olduysa kaydetmeyi unutma 🔖",
      "Bunun gibilerini kaçırmamak için takip edebilirsin.",
      "İhtiyacı olan biriyle paylaşabilirsin 🙏",
      "Bir sonraki içerik için aklında konu varsa yaz.",
    ],
    direkt: [
      "Beğen, kaydet, paylaş — üçü de tek tık.",
      "Yorumlara fikrini yaz, takip et, devamı geliyor.",
      "Kaydet ve uygula. Sonuçları yorumda paylaş.",
      "Takip et, bir sonrakini kaçırma.",
      "Bunu görmesi gereken birini etiketle.",
      "Linke tıkla, gerisi bio'da.",
    ],
    eglenceli: [
      "Beğen, kaydet, paylaş — algoritma da biz de mutlu oluruz 😄",
      "Yorum yapmadan kaçanı buluyoruz 👀 fikrini yaz.",
      "Kaydet de geleceğin sana sarılsın 🤗",
      "Takip et, pişman olmazsın (kontrat imzalayalım mı? 😏)",
      "Birini etiketle, ‘bak bunu diyordum’ de 📨",
      "Bir tık uzaktasın, neyi beklediğini ben de bilmiyorum 🚀",
    ],
  },
};

const GOAL_LABEL: Record<Goal, string> = {
  yorum: "yorum",
  takip: "takipçi artışı",
  satis: "satış",
  kaydet: "kaydetme",
  paylas: "paylaşım",
  tikla: "tıklama",
  genel: "etkileşim",
};

export default function CtaUreticiPage() {
  const [goalInput, setGoalInput] = React.useState("");
  const [platform, setPlatform] = React.useState<PlatformKey>("instagram");
  const [tone, setTone] = React.useState("nazik");
  const [ctas, setCtas] = React.useState<string[]>([]);
  const [goalKey, setGoalKey] = React.useState<Goal>("genel");
  const [loading, setLoading] = React.useState(false);

  function generate() {
    if (!goalInput.trim()) return;
    setLoading(true);
    setCtas([]);
    const g = classify(goalInput);
    setTimeout(() => {
      setGoalKey(g);
      setCtas(LIBRARY[g][tone]);
      setLoading(false);
    }, 600);
  }

  return (
    <ToolShell tool={getTool("cta-uretici")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Ne istiyorsun?
          </label>
          <input
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generate()}
            placeholder="ör. yorum / takipçi artışı / satış / kaydetme"
            className="mt-1.5 w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {GOALS.map((g) => (
              <button
                key={g}
                onClick={() => setGoalInput(g)}
                className="rounded-full bg-[var(--color-fill)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-ink-3)] transition-colors hover:bg-[var(--color-fill-2)]"
              >
                {g}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
              Platform
            </div>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const active = p.key === platform;
                return (
                  <button
                    key={p.key}
                    onClick={() => setPlatform(p.key)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-[11px] border px-3 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-ink)]"
                        : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-3)] hover:border-[var(--color-line)]",
                    )}
                  >
                    <PlatformLogo platform={p.key} size={18} />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
              Ton
            </div>
            <Segmented options={TONES} value={tone} onChange={setTone} size="sm" />
          </div>

          <button
            onClick={generate}
            disabled={!goalInput.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : ctas.length ? "Yeniden üret" : "CTA üret"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={ctas.length === 0}
          emptyIcon={CursorClick}
          emptyText="Hedefini yaz — içeriğinin sonuna eklenecek 6 güçlü CTA üretelim."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
              <CursorClick size={15} weight="fill" className="text-[var(--color-accent)]" />
              {GOAL_LABEL[goalKey]} için 6 CTA hazır
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {ctas.map((c, i) => (
                <div
                  key={i}
                  className="animate-fade-up flex flex-col rounded-[16px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <p className="flex-1 text-[14.5px] leading-[1.5] text-[var(--color-ink)]">
                    {c}
                  </p>
                  <div className="mt-3 border-t border-[var(--color-line-2)] pt-3">
                    <CopyButton text={c} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
