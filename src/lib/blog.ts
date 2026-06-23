export type BodySection =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

export interface Author {
  name: string;
  role: string;
  avatar: string;
}

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  category: "Strateji" | "İpuçları" | "Ürün" | "Büyüme";
  author: Author;
  date: string;
  readMin: number;
  body: BodySection[];
}

export const CATEGORIES = ["Tümü", "Strateji", "İpuçları", "Ürün", "Büyüme"] as const;

export const POSTS: Post[] = [
  {
    slug: "9-platforma-tek-seferde-icerik-uret",
    title: "9 platforma tek seferde nasıl içerik üretirsin",
    excerpt:
      "Her platform için sıfırdan içerik yazmak yerine tek bir fikri dokuz formata dönüştürmenin pratik bir yolu var. İşte adım adım akış.",
    cover: "/gen/blog-1.png",
    category: "Strateji",
    author: {
      name: "Deniz Aksoy",
      role: "İçerik Stratejisti",
      avatar: "/gen/creator-1.png",
    },
    date: "12 Haziran 2026",
    readMin: 6,
    body: [
      {
        type: "p",
        text: "Çoğu ekibin en büyük zaman kaybı, aynı fikri her platform için sıfırdan yeniden yazmaktır. Oysa içerik üretimi tek bir güçlü çekirdek fikirle başlar; geri kalan her şey o fikrin platforma göre kıyafet değiştirmesidir. Tek bir uzun videoyu, blog yazısını ya da canlı yayını çekirdek alıp dokuz farklı çıktıya bölmek, hem tutarlı kalmanı hem de haftalık iş yükünü ciddi şekilde azaltmanı sağlar.",
      },
      { type: "h", text: "Önce çekirdek içeriği seç" },
      {
        type: "p",
        text: "Haftanın en değerli içeriği genelde en uzun olanıdır: 8-12 dakikalık bir YouTube videosu, bir podcast bölümü ya da detaylı bir rehber. Bu çekirdeği seçtikten sonra her platformu sıfırdan bir görev değil, bu çekirdeğin bir kesiti olarak düşün. Reels ve Shorts videodan en güçlü 30 saniyeyi alır; X thread'i ana argümanları madde madde taşır; LinkedIn gönderisi aynı fikri profesyonel bir çerçeveye oturtur.",
      },
      { type: "h", text: "Formata göre uyarla, kopyalama" },
      {
        type: "list",
        items: [
          "Instagram & TikTok: dikey video, ilk 2 saniyede kanca, altyazı şart.",
          "YouTube Shorts: aynı klip ama daha açıklayıcı bir başlık ve kapak.",
          "X: tek cümlelik kanca + 3-5 maddelik thread, link en sonda.",
          "LinkedIn: hikâyeyle başla, dersle bitir; emoji az, paragraf kısa.",
          "Pinterest: dikey kapak görseli + aranabilir, açıklayıcı başlık.",
        ],
      },
      {
        type: "quote",
        text: "Aynı içeriği kopyala-yapıştır yapmak tembelliktir; aynı fikri her platformun diline çevirmek stratejidir.",
      },
      {
        type: "p",
        text: "Bu akışı tek bir araçta toplayınca, bir kez yazıp her platform için metni, görseli ve saati ayrı ayrı ince ayar yapabilirsin. Postly'de çekirdek içeriği yükler, atomizasyon ile kısa çıktıları oluşturur ve hepsini tek takvimde planlarsın. Haftada 6-7 saatlik bir kazanç, çoğu ekip için bir günün serbest kalması demek.",
      },
    ],
  },
  {
    slug: "icerik-takvimini-30-dakikada-kur",
    title: "İçerik takvimini 30 dakikada nasıl kurarsın",
    excerpt:
      "Boş bir takvime bakıp ne paylaşacağını düşünmek tükenmişliğin ilk adımı. Yarım saatte oturan, sürdürülebilir bir takvim kurmanın yolu.",
    cover: "/gen/blog-2.png",
    category: "İpuçları",
    author: {
      name: "Selin Yıldırım",
      role: "Sosyal Medya Yöneticisi",
      avatar: "/gen/creator-2.png",
    },
    date: "9 Haziran 2026",
    readMin: 5,
    body: [
      {
        type: "p",
        text: "Tutarlılık, sosyal medyada erişimi belirleyen en güçlü değişkendir; ilhamdan çok daha önemlidir. Ama her gün sıfırdan 'bugün ne paylaşsam' demek sürdürülemez. Çözüm, içeriği tek tek değil tema bazlı düşünmek. Bir oturuşta bir aylık iskeleti kurarsan, gün içinde sadece doldurma işi kalır.",
      },
      { type: "h", text: "İçerik sütunlarını belirle" },
      {
        type: "p",
        text: "Markanın etrafında 3-4 sabit tema seç: örneğin eğitici içerik, perde arkası, sosyal kanıt ve ürün. Haftanın günlerini bu sütunlara dağıt. Pazartesi eğitici, çarşamba perde arkası, cuma sosyal kanıt gibi. Böylece her gün ne tür içerik geleceğini bilirsin ve karar yorgunluğu ortadan kalkar.",
      },
      { type: "h", text: "Toplu üret, tek tek yayınla" },
      {
        type: "list",
        items: [
          "Bir oturuşta 8-12 içerik fikrini başlık olarak yaz.",
          "Her fikri ilgili güne ve içerik sütununa yerleştir.",
          "Yoğun günlere taze içerik, sakin günlere yeniden paylaşım koy.",
          "En iyi saat önerisini kullan, manuel saat tahmini yapma.",
        ],
      },
      {
        type: "quote",
        text: "İyi bir takvim ilham beklemeni değil, ilhamı sisteme dönüştürmeni sağlar.",
      },
      {
        type: "p",
        text: "Postly'nin sürükle-bırak takviminde boşluk dedektörü, yayın yapmadığın günleri işaretler; gridde nasıl görüneceğini önceden görürsün. 30 dakikalık bir kurulum, sonraki dört haftanın stresini ortadan kaldırır.",
      },
    ],
  },
  {
    slug: "reels-erisimini-artiran-7-dokunus",
    title: "Reels erişimini artıran 7 küçük dokunuş",
    excerpt:
      "Algoritma sandığından daha basit sinyallere bakar. Üretim kalitesini artırmadan, sadece kurguyla erişimini yükselten yedi pratik.",
    cover: "/gen/blog-3.png",
    category: "Büyüme",
    author: {
      name: "Mert Kaya",
      role: "Video İçerik Üreticisi",
      avatar: "/gen/creator-3.png",
    },
    date: "5 Haziran 2026",
    readMin: 7,
    body: [
      {
        type: "p",
        text: "Reels erişimi pahalı ekipman ya da viral şans meselesi değil. Algoritma temelde iki şeye bakar: insanlar videoyu izliyor mu ve etkileşime giriyor mu? Aşağıdaki yedi dokunuş tam da bu iki sinyali güçlendirmek için tasarlandı ve hiçbiri ek bütçe gerektirmiyor.",
      },
      {
        type: "list",
        items: [
          "İlk kareyi kanca yap: ilk 1-2 saniyede 'ne kazanacağım' sorusunu cevapla.",
          "Altyazı ekle: izleyicilerin büyük kısmı sessiz izler, metin olmadan kaybolurlar.",
          "Döngü kur: son kare ilk kareye akacak şekilde bitir, izlenme süresi katlanır.",
          "Tek bir net fikir: 60 saniyede iki konu anlatma, biri yeterli.",
          "Hareketli açılış: ilk saniyede sahne değişsin, statik açılış kaydırılır.",
          "Yorumda devam et: videonun sonunu sabit yoruma yaz, etkileşimi yukarı çeker.",
          "Tutarlı format: aynı kurguyu tekrarla, izleyici ne bekleyeceğini bilsin.",
        ],
      },
      { type: "h", text: "Tutma oranı her şeyden önemli" },
      {
        type: "p",
        text: "Erişim peşinde koşarken çoğu üretici beğeni sayısına bakar, oysa asıl metrik tutma oranıdır. İnsanlar videonu sonuna kadar izliyorsa algoritma onu daha fazla kişiye gösterir. Bu yüzden videoyu kısa tut, gereksiz girişleri kes ve her saniyenin bir işi olsun.",
      },
      {
        type: "quote",
        text: "Daha iyi kamera değil, daha iyi ilk üç saniye erişimini değiştirir.",
      },
      {
        type: "p",
        text: "Hangi Reels'in tuttuğunu tahmin etmek yerine ölçmek istersen, Postly analitikte tutma oranını ve en iyi performans gösteren formatları tek ekranda görürsün. Tutan formatı bulduğunda onu tekrarlamak büyümenin en hızlı yoludur.",
      },
    ],
  },
  {
    slug: "marka-sesini-ai-a-nasil-ogretirsin",
    title: "Marka sesini AI'a nasıl öğretirsin",
    excerpt:
      "AI ile yazılan içeriğin yapay durmasının tek sebebi var: markanı tanımıyor. Tonunu doğru tarif edersen sonuç senin sesin gibi çıkar.",
    cover: "/gen/blog-4.png",
    category: "Ürün",
    author: {
      name: "Ece Demir",
      role: "Marka & İçerik Lideri",
      avatar: "/gen/creator-4.png",
    },
    date: "2 Haziran 2026",
    readMin: 6,
    body: [
      {
        type: "p",
        text: "AI'ın ürettiği metin neden bazen 'yapay' durur? Çünkü çoğu kişi ona ne yazacağını söyler ama nasıl yazacağını anlatmaz. Marka sesi, sadece kelime seçimi değil; ritim, mesafe ve hangi şeyleri asla söylemediğindir. Bunları tarif edersen AI senin yardımcı yazarın olur, taklitçin değil.",
      },
      { type: "h", text: "Sesini somut örneklerle tanımla" },
      {
        type: "p",
        text: "Soyut sıfatlar yetmez; 'samimi ama profesyonel' demek AI için anlamsızdır. Bunun yerine markanın gerçekten yazdığı 3-5 örnek metni göster. AI bu örneklerden cümle uzunluğunu, emoji kullanımını, hitap biçimini ve enerji seviyesini çıkarır. İyi örnek, sayfalarca talimatın yapamadığını yapar.",
      },
      { type: "h", text: "Sınırları da belirt" },
      {
        type: "list",
        items: [
          "Kaçınılan kelimeler: 'devrim', 'oyun değiştirici' gibi klişeleri yasakla.",
          "Hitap: okuyucuya 'siz' mi 'sen' mi diyorsun, sabitle.",
          "Uzunluk: kısa ve net mi, yoksa hikâyeci mi, örnekle göster.",
          "Emoji ve noktalama: ne kadar, hangi durumda kullanılacağını söyle.",
        ],
      },
      {
        type: "quote",
        text: "AI'a ne yazacağını söylersen içerik üretir; nasıl yazacağını öğretirsen markan konuşur.",
      },
      {
        type: "p",
        text: "Postly'nin marka sesi profili tam bunun için var: örneklerini ve kurallarını bir kez tanımlarsın, her üretilen metin o tondan çıkar. Böylece hız kazanırken markanın tutarlılığından ödün vermezsin.",
      },
    ],
  },
  {
    slug: "topluluk-yonetiminde-yanit-hizinin-onemi",
    title: "Topluluk yönetiminde yanıt hızının önemi",
    excerpt:
      "İlk saat içinde gelen her yanıt, sıradan bir takipçiyi sadık bir hayrana dönüştürebilir. Hızı sürdürülebilir kılmanın yolları.",
    cover: "/gen/blog-5.png",
    category: "Strateji",
    author: {
      name: "Burak Şahin",
      role: "Topluluk Yöneticisi",
      avatar: "/gen/creator-5.png",
    },
    date: "29 Mayıs 2026",
    readMin: 5,
    body: [
      {
        type: "p",
        text: "Bir gönderiyi yayınladıktan sonra işin bitmediğini, asıl o anda başladığını çoğu marka geç fark eder. Gönderinin ilk saati, hem algoritmanın hem de izleyicinin en aktif olduğu andır. Bu pencerede gelen yorumlara hızlı yanıt vermek, etkileşimi yukarı çeker ve içeriğin daha fazla kişiye ulaşmasını sağlar.",
      },
      { type: "h", text: "Hız, ilgilenildiğini gösterir" },
      {
        type: "p",
        text: "İnsanlar bir markaya yazdığında aslında bir bağ test ediyor. Saatler sonra gelen otomatik bir yanıt, 'önemli değilsin' der. Dakikalar içinde gelen kişisel bir cevap ise sadık bir topluluğun temelini atar. Yanıt hızı, çoğu zaman içeriğin kalitesinden bile daha güçlü bir sadakat sinyalidir.",
      },
      { type: "h", text: "Hızı sistemle, kişiyle değil" },
      {
        type: "list",
        items: [
          "Tüm yorum ve DM'leri tek gelen kutusunda topla, sekme arasında gezme.",
          "Sık sorulan sorulara kayıtlı yanıtlar hazırla, sıfırdan yazma.",
          "Duygu analiziyle önce kızgın veya acil mesajlara yanıt ver.",
          "Günde iki sabit 'topluluk saati' belirle, sürekli bildirim takip etme.",
        ],
      },
      {
        type: "quote",
        text: "İnsanlar markanı ne sıklıkla paylaştığın için değil, onlara ne kadar hızlı döndüğün için sever.",
      },
      {
        type: "p",
        text: "Postly'nin birleşik gelen kutusu Instagram yorumunu, TikTok mesajını ve X bahsetmesini tek akışta toplar; duygu analizi önce önemliyi öne çıkarır. Kayıtlı yanıtlar ve AI önerileriyle, hız bir kahramanlık değil, sürdürülebilir bir alışkanlık olur.",
      },
    ],
  },
  {
    slug: "analitigi-buyumeye-nasil-cevirirsin",
    title: "Analitiği büyümeye nasıl çevirirsin",
    excerpt:
      "Rakamlara bakmak büyüme getirmez; doğru rakamlardan doğru kararı çıkarmak getirir. Gösterge panelini eyleme çeviren bir çerçeve.",
    cover: "/gen/blog-6.png",
    category: "Büyüme",
    author: {
      name: "Naz Çelik",
      role: "Büyüme Analisti",
      avatar: "/gen/creator-6.png",
    },
    date: "26 Mayıs 2026",
    readMin: 7,
    body: [
      {
        type: "p",
        text: "Çoğu hesap her hafta analitiğe bakar ama büyümez. Sebep basit: rakamları izlemek bir alışkanlık, onlardan karar çıkarmak ise ayrı bir beceridir. Beğeni ve gösterim gibi gurur okşayan metrikler iyi hissettirir ama nadiren ne yapacağını söyler. Asıl iş, hangi sayının hangi eylemi tetiklediğini bilmektir.",
      },
      { type: "h", text: "Doğru metriğe bak" },
      {
        type: "p",
        text: "Gösterim sana ne kadar kişiye ulaştığını söyler ama içeriğin iyi olup olmadığını söylemez. Bunun yerine etkileşim oranına, kaydetme ve paylaşma sayısına bak. Kaydedilen içerik, izleyicinin 'buna sonra döneceğim' dediği içeriktir ve algoritma bunu güçlü bir kalite sinyali sayar.",
      },
      { type: "h", text: "Veriyi bir döngüye çevir" },
      {
        type: "list",
        items: [
          "En iyi performans gösteren 3 içeriğini bul, ortak noktalarını çıkar.",
          "O ortak formatı bilinçli olarak tekrarla, şansa bırakma.",
          "Düşük performanslıları silme, neden tutmadığını analiz et.",
          "Her hafta tek bir hipotez test et, hepsini aynı anda değiştirme.",
        ],
      },
      {
        type: "quote",
        text: "Büyüme, daha çok içerik üretmekten değil; tutan içeriği tanıyıp onu çoğaltmaktan gelir.",
      },
      {
        type: "p",
        text: "Postly analitik, platformlar arası metrikleri tek ekranda birleştirir; hangi içerik tuttuğunu, hangi hesabın düşüşte olduğunu dolambaçsız gösterir. Markalı PDF rapor ile ekibine ya da müşterine her hafta net bir karar özeti sunarsın.",
      },
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function relatedPosts(slug: string, count = 3): Post[] {
  return POSTS.filter((p) => p.slug !== slug).slice(0, count);
}
