// Demo veriyi gerçek DB'ye yazar. mock.ts'teki "Mira Studyo" dünyasını birebir taşır,
// böylece demo hesapla giriş yapıldığında dolu, gerçek bir ürün karşılar.
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

const DEMO_EMAIL = "demo@postly.app";
const DEMO_PASSWORD = "postly123";

async function main() {
  // Temiz başlangıç
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      name: "Mira",
      passwordHash,
      onboarded: true,
      timezone: "Europe/Istanbul",
    },
  });

  const brand = await prisma.brand.create({
    data: {
      userId: user.id,
      name: "Mira Studyo",
      handle: "mira.studyo",
      tagline: "Sade, sıcak, zamansız.",
      colors: JSON.stringify(["#1d1d1f", "#c8b89e", "#0071e3", "#e8943a", "#f5f5f7"]),
      voice: JSON.stringify({
        traits: [
          { label: "Ton", value: 35, left: "Samimi", right: "Profesyonel" },
          { label: "Enerji", value: 60, left: "Sakin", right: "Coşkulu" },
          { label: "Uzunluk", value: 25, left: "Kısa", right: "Detaylı" },
          { label: "Emoji", value: 40, left: "Az", right: "Bol" },
        ],
        keywords: ["sade", "sıcak", "zamansız", "el emeği", "doğal"],
        avoid: ["ucuz", "acele et", "kaçırma", "son fırsat"],
      }),
    },
  });

  // Sosyal hesaplar (mock provider ile "bağlı")
  const accountsData = [
    { platform: "instagram", handle: "mira.studyo", followers: 48230, status: "ok" },
    { platform: "tiktok", handle: "mira.studyo", followers: 91400, status: "ok" },
    { platform: "youtube", handle: "Mira Studyo", followers: 24100, status: "warn" },
    { platform: "x", handle: "mirastudyo", followers: 12800, status: "ok" },
    { platform: "linkedin", handle: "Mira Studyo", followers: 8600, status: "ok" },
    { platform: "facebook", handle: "Mira Studyo", followers: 19200, status: "ok" },
    { platform: "pinterest", handle: "mirastudyo", followers: 15400, status: "ok" },
    { platform: "threads", handle: "mira.studyo", followers: 6200, status: "ok" },
  ];
  const accounts: { id: string; platform: string }[] = [];
  for (const a of accountsData) {
    accounts.push(
      await prisma.socialAccount.create({
        data: {
          brandId: brand.id,
          platform: a.platform,
          handle: a.handle,
          displayName: "Mira Studyo",
          followers: a.followers,
          status: a.status,
          provider: "mock",
          providerAccountId: `mock_${a.platform}_seed`,
        },
      }),
    );
  }
  const acc = (p: string) => accounts.find((x) => x.platform === p)!;

  // Kampanyalar
  const kampanya1 = await prisma.campaign.create({
    data: {
      brandId: brand.id,
      name: "Yaz Koleksiyonu Lansmanı",
      goal: "Yeni sezonu 4 platformda duyur",
      startAt: new Date("2026-06-15"),
      endAt: new Date("2026-06-30"),
      color: "#e8943a",
    },
  });
  await prisma.campaign.create({
    data: {
      brandId: brand.id,
      name: "Kahve Festivali",
      goal: "Festival etkinliğine katılım",
      startAt: new Date("2026-07-05"),
      endAt: new Date("2026-07-12"),
      color: "#0071e3",
    },
  });

  // Gönderiler — mock POSTS'tan
  const posts = [
    { caption: "Yeni sezon koleksiyonundan ilk kareler. Sade, sıcak, zamansız.", platforms: ["instagram", "facebook", "pinterest"], status: "scheduled", date: "2026-06-19T19:00:00", media: "/gen/content-fashion.png", campaignId: kampanya1.id },
    { caption: "Sabah rutinimizin vazgeçilmezi. 30 saniyede toparlanan bir kahve molası.", platforms: ["tiktok", "instagram", "youtube"], status: "scheduled", date: "2026-06-19T12:30:00", media: "/gen/content-coffee.png" },
    { caption: "Bu hafta atölyede neler oluyor? Perde arkasını paylaştık.", platforms: ["instagram", "threads"], status: "needs_approval", date: "2026-06-20T10:00:00", media: "/gen/content-desk.png" },
    { caption: "Hafta sonu kaçamağı için minimal bir rota önerisi.", platforms: ["instagram", "pinterest", "facebook"], status: "draft", date: "2026-06-21T09:00:00", media: "/gen/content-travel.png" },
    { caption: "Cilt bakımında sadelik. Tek üründe üç adım.", platforms: ["instagram", "tiktok"], status: "published", date: "2026-06-17T18:00:00", media: "/gen/content-product.png", likes: 8900, comments: 312, reach: 142000 },
    { caption: "Pazar brunch'ı: az malzeme, çok lezzet.", platforms: ["instagram", "facebook"], status: "published", date: "2026-06-15T11:00:00", media: "/gen/content-food.png", likes: 4120, comments: 168, reach: 64200 },
    { caption: "Markanı büyütürken zamanını koru. Akış senin elinde.", platforms: ["linkedin", "x"], status: "scheduled", date: "2026-06-22T08:30:00", media: "" },
    { caption: "Yeni Reels formatımızı denedik; geri dönüşler harika.", platforms: ["instagram", "tiktok", "youtube"], status: "failed", date: "2026-06-16T20:00:00", media: "/gen/content-fashion.png", failureReason: "Instagram oturumu süresi doldu — hesabı yeniden bağla" },
  ];

  for (const p of posts) {
    const post = await prisma.post.create({
      data: {
        brandId: brand.id,
        caption: p.caption,
        mediaUrls: JSON.stringify(p.media ? [p.media] : []),
        status: p.status,
        scheduledAt: new Date(p.date),
        publishedAt: p.status === "published" ? new Date(p.date) : null,
        failureReason: p.failureReason ?? null,
        campaignId: p.campaignId ?? null,
        likes: p.likes ?? 0,
        comments: p.comments ?? 0,
        reach: p.reach ?? 0,
        targets: {
          create: p.platforms.map((pl) => ({
            accountId: acc(pl).id,
            status:
              p.status === "published"
                ? "published"
                : p.status === "failed"
                  ? "failed"
                  : "pending",
          })),
        },
      },
    });

    // needs_approval gönderiler için public onay token'ı
    if (p.status === "needs_approval") {
      await prisma.approval.create({
        data: {
          postId: post.id,
          token: `apr_${post.id.slice(0, 10)}`,
          decision: "pending",
        },
      });
    }
  }

  // Medya kütüphanesi
  const media = [
    { url: "/gen/content-fashion.png", name: "sezon-acilis.jpg", type: "image", tags: ["moda", "lookbook"], folder: "moda", usedCount: 4 },
    { url: "/gen/content-coffee.png", name: "kahve-mola.mp4", type: "video", tags: ["yemek", "reels"], folder: "yemek", usedCount: 2 },
    { url: "/gen/content-product.png", name: "cilt-bakim.jpg", type: "image", tags: ["ürün", "lifestyle"], folder: "ürün", usedCount: 6 },
    { url: "/gen/content-travel.png", name: "rota-onerisi.jpg", type: "image", tags: ["seyahat"], folder: "seyahat", usedCount: 1 },
    { url: "/gen/content-desk.png", name: "perde-arkasi.jpg", type: "image", tags: ["perde arkası"], folder: null, usedCount: 0 },
    { url: "/gen/content-food.png", name: "brunch.jpg", type: "image", tags: ["yemek"], folder: "yemek", usedCount: 3 },
  ];
  for (const m of media) {
    await prisma.media.create({
      data: {
        brandId: brand.id,
        url: m.url,
        name: m.name,
        type: m.type,
        tags: JSON.stringify(m.tags),
        folder: m.folder,
        usedCount: m.usedCount,
      },
    });
  }

  // Gelen kutusu
  const inbox = [
    { platform: "instagram", author: "elif_designs", type: "comment", text: "Bu ürün hangi renklerde mevcut? Hemen sipariş vermek istiyorum 🙌", sentiment: "positive", unread: true },
    { platform: "tiktok", author: "kaan.vlog", type: "comment", text: "Videodaki müziği nereden buldunuz?", sentiment: "neutral", unread: true },
    { platform: "instagram", author: "zeynep.k", type: "dm", text: "Kargo ne zaman gelir acaba? Üç gündür bekliyorum.", sentiment: "negative", unread: true },
    { platform: "x", author: "ahmetyilmaz", type: "mention", text: "@mirastudyo işbirliği için DM açabilir misiniz?", sentiment: "positive", unread: false },
    { platform: "youtube", author: "Selin A.", type: "comment", text: "Bu seriye bayıldım, devamını bekliyoruz!", sentiment: "positive", unread: false },
    { platform: "facebook", author: "Merve T.", type: "comment", text: "Mağazanız İstanbul'da var mı?", sentiment: "neutral", unread: false },
    { platform: "threads", author: "burak.dev", type: "dm", text: "Fiyat listesini paylaşır mısınız?", sentiment: "neutral", unread: false },
  ];
  for (const t of inbox) {
    await prisma.inboxThread.create({
      data: {
        brandId: brand.id,
        platform: t.platform,
        author: t.author,
        authorHandle: t.author,
        type: t.type,
        text: t.text,
        sentiment: t.sentiment,
        unread: t.unread,
        messages: { create: [{ fromMe: false, text: t.text }] },
      },
    });
  }

  // Kurallar
  const rules = [
    { name: "Yüksek erişimi çapraz paylaş", trigger: { type: "reach_above", params: { value: 10000, hours: 24 } }, action: { type: "cross_post", params: { platforms: ["x", "linkedin"] } }, enabled: true, runs: 14 },
    { name: "Düşük performansı gizle", trigger: { type: "reach_below", params: { value: 500, hours: 48 } }, action: { type: "hide_and_report", params: {} }, enabled: true, runs: 6 },
    { name: "Olumsuz yoruma uyar", trigger: { type: "sentiment_negative", params: {} }, action: { type: "notify_team", params: {} }, enabled: false, runs: 0 },
    { name: "Hafta sonu boşluğunu doldur", trigger: { type: "calendar_gap", params: { day: "saturday" } }, action: { type: "queue_evergreen", params: {} }, enabled: true, runs: 9 },
  ];
  for (const r of rules) {
    await prisma.rule.create({
      data: {
        brandId: brand.id,
        name: r.name,
        trigger: JSON.stringify(r.trigger),
        action: JSON.stringify(r.action),
        enabled: r.enabled,
        runs: r.runs,
        lastRunAt: r.runs > 0 ? new Date("2026-06-17") : null,
      },
    });
  }

  // Hedefler
  const goals = [
    { metric: "followers", label: "Instagram takipçi", target: 60000, current: 48230, deadline: "2026-08-31" },
    { metric: "followers", label: "TikTok takipçi", target: 150000, current: 91400, deadline: "2026-12-31" },
    { metric: "reach", label: "YouTube aylık erişim", target: 200000, current: 96000, deadline: "2026-09-30" },
  ];
  for (const g of goals) {
    await prisma.goal.create({
      data: {
        brandId: brand.id,
        metric: g.metric,
        label: g.label,
        target: g.target,
        current: g.current,
        deadline: new Date(g.deadline),
      },
    });
  }

  // Ekip üyeleri
  const members = [
    { name: "Mira", email: "demo@postly.app", role: "owner", status: "active" },
    { name: "Deniz Kaya", email: "deniz@mirastudyo.com", role: "admin", status: "active" },
    { name: "Elif Demir", email: "elif@mirastudyo.com", role: "editor", status: "active" },
    { name: "Burak Şahin", email: "burak@ajans.com", role: "viewer", status: "invited" },
  ];
  for (const m of members) {
    await prisma.member.create({ data: { brandId: brand.id, ...m } });
  }

  // Hesap grupları (kategoriler) + birkaç hesabı ata
  const grpMarka = await prisma.accountGroup.create({
    data: { brandId: brand.id, name: "Ana Marka", color: "#0071e3" },
  });
  const grpKisisel = await prisma.accountGroup.create({
    data: { brandId: brand.id, name: "Kişisel", color: "#e8943a" },
  });
  await prisma.socialAccount.updateMany({
    where: { brandId: brand.id, platform: { in: ["instagram", "tiktok", "youtube"] } },
    data: { groupId: grpMarka.id },
  });
  await prisma.socialAccount.updateMany({
    where: { brandId: brand.id, platform: { in: ["x", "linkedin"] } },
    data: { groupId: grpKisisel.id },
  });

  // Örnek webhook (teslimat günlüğü ile)
  const wh = await prisma.webhook.create({
    data: {
      brandId: brand.id,
      url: "https://hooks.mirastudyo.com/postly",
      events: JSON.stringify(["post.published", "post.failed"]),
      secret: "whsec_demo123",
    },
  });
  await prisma.webhookDelivery.create({ data: { webhookId: wh.id, event: "post.published", status: 200 } });

  // Kayıtlı yanıtlar + hashtag grupları + snippet'ler
  const savedReplies = [
    { title: "Teşekkür", text: "Çok teşekkürler! Desteğin bizim için çok değerli 🙏" },
    { title: "Kargo bilgisi", text: "Siparişin hazırlanıyor, 1-3 iş günü içinde kargoda olacak. Takip numaranı DM'den paylaşacağız." },
    { title: "Fiyat sorusu", text: "Detaylı fiyat listemizi profilimizdeki bağlantıdan inceleyebilirsin 🔗" },
  ];
  for (const r of savedReplies) await prisma.savedReply.create({ data: { brandId: brand.id, ...r } });

  const hashtagGroups = [
    { name: "Genel", tags: JSON.stringify(["#mirastudyo", "#elemeği", "#zamansız"]) },
    { name: "Moda", tags: JSON.stringify(["#yenisezon", "#stil", "#moda", "#lookbook"]) },
  ];
  for (const h of hashtagGroups) await prisma.hashtagGroup.create({ data: { brandId: brand.id, ...h } });

  const snippets = [
    { title: "CTA — Profil", text: "👉 Detaylar profildeki bağlantıda" },
    { title: "İmza", text: "— Mira Studyo ekibi" },
  ];
  for (const s of snippets) await prisma.snippet.create({ data: { brandId: brand.id, ...s } });

  // İçerik kategorileri + yayın saatleri (kuyruk)
  const catEgitim = await prisma.category.create({ data: { brandId: brand.id, name: "Eğitici", color: "#0071e3" } });
  const catUrun = await prisma.category.create({ data: { brandId: brand.id, name: "Ürün", color: "#e8943a" } });
  await prisma.category.create({ data: { brandId: brand.id, name: "Perde arkası", color: "#34c759" } });

  // Hafta içi 3 slot/gün (sabah, öğle, akşam) — Pzt-Cum
  const slotTimes = [
    { hour: 9, minute: 0, categoryId: catEgitim.id },
    { hour: 12, minute: 30, categoryId: catUrun.id },
    { hour: 19, minute: 0, categoryId: null },
  ];
  for (let wd = 1; wd <= 5; wd++) {
    for (const t of slotTimes) {
      await prisma.timeSlot.create({ data: { brandId: brand.id, weekday: wd, ...t } });
    }
  }

  // RSS beslemesi örneği
  await prisma.rssFeed.create({
    data: { brandId: brand.id, url: "https://blog.mirastudyo.com/rss", name: "Mira Blog", mode: "draft" },
  });

  console.log(`✓ Seed tamam — ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`  ${posts.length} gönderi, ${accounts.length} hesap, ${inbox.length} mesaj, ${rules.length} kural`);
  console.log(`  ${members.length} üye, 2 grup, 3 kategori, 15 yayın saati, 1 RSS`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
