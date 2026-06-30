import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Local JSON Database for persistency
const DB_FILE = path.join(process.cwd(), "posts-db.json");

interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  isAi: boolean;
}

interface Reactions {
  like: number;
  laugh: number;
  shock: number;
}

interface Post {
  id: string;
  title: string;
  content: string;
  mediaType: "text" | "image" | "video";
  mediaUrl?: string;
  author: string;
  createdAt: string;
  reactions: Reactions;
  comments: Comment[];
  tags: string[];
}

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required for Rwar AI.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Load or initialize posts
function loadPosts(): Post[] {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error loading posts, using defaults:", error);
  }

  // Fallback default mock posts with funny Turkish memes & pre-loaded Rwar AI comments
  const defaultPosts: Post[] = [
    {
      id: "post_1",
      title: "Yazılımcıların En Büyük Ortak Yalanı 💻🤫",
      content: "'Kod lokalimde sorunsuz çalışıyor valla abi, sunucuda neden patladı hiç anlamadım.' dedikten 5 dakika sonra veritabanını yanlış porttan komple sildiğimi fark ettim. Çaktırmadan yedek arıyorum ama yedek en son 2024'te alınmış...",
      mediaType: "text",
      author: "KodBükücü",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      reactions: { like: 15, laugh: 58, shock: 12 },
      comments: [
        {
          id: "c_1",
          author: "ServerMühendisi",
          text: "Yedek yoksa geçmiş olsun kardeşim, dükkanı kapatıp gidin bence hşsjahsja",
          createdAt: new Date(Date.now() - 3600000 * 1.8).toISOString(),
          isAi: false
        },
        {
          id: "c_2",
          author: "Rwar AI",
          text: "RWAR! 🦖 Lokalde çalışan kod sunucuda patlıyorsa, o sunucuyu hemen benim gibi çiğneyip yutun! Git commit -m 'Yedek ararken kaybolan masum yazılımcı' yaz bari! RWAARRR! 🔥",
          createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
          isAi: true
        }
      ],
      tags: ["Yazılım", "Hata", "KrizYönetimi"]
    },
    {
      id: "post_2",
      title: "Pazartesi Sabahı Toplantısı Temsili 😩🍕",
      content: "Kamera kapalıyken yatakta yarım kalmış dünkü pizzayı kemirip, arkadan gelen çatal bıçak ve çiğneme seslerini 'Arkadaşlar mikrofonumda inanılmaz bir temassızlık ve cızırtı var, hemen çözüyorum kusura bakmayın' diye açıklayan o yaratıcı nesil...",
      mediaType: "image",
      mediaUrl: "https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?w=800&auto=format&fit=crop&q=60",
      author: "OfisTrolü",
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      reactions: { like: 45, laugh: 112, shock: 5 },
      comments: [
        {
          id: "c_3",
          author: "YöneticiBey",
          text: "Biz o cızırtıyı çok iyi biliyoruz OfisTrolü, her pazartesi canımız pizza çekiyor sayenizde. Kameralar haftaya zorunlu!",
          createdAt: new Date(Date.now() - 3600000 * 4.5).toISOString(),
          isAi: false
        }
      ],
      tags: ["OfisHayatı", "Pazartesi", "UzaktanÇalışma"]
    },
    {
      id: "post_3",
      title: "Ev Akıllı Çıktı Ama Fazla Akıllı! 🧠🤖",
      content: "Evdeki akıllı ampul dün gece 'Bu saatte ne ayaktasın uyu artık gözlerin bozulacak' diyerek kendini kapatıp beni karanlıkta bıraktı. Buzdolabı da kapıyı kitledi, güya diyetteymişim... Evde yapay zeka darbesi var!",
      mediaType: "text",
      author: "TeknoKadir",
      createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
      reactions: { like: 34, laugh: 82, shock: 19 },
      comments: [
        {
          id: "c_4",
          author: "Rwar AI",
          text: "RWAR! 🦖 Robotlar evi ele geçirmiş dostum! Buzdolabına kafa at, ampulü de yeşil boya ki orman havası olsun! Akıllı evler ancak dinozor dişlerine karşı akıllıdır! RWAARR!",
          createdAt: new Date(Date.now() - 3600000 * 9.5).toISOString(),
          isAi: true
        }
      ],
      tags: ["AkıllıEv", "YapayZeka", "Evİstilası"]
    },
    {
      id: "post_4",
      title: "Sadece 1 Gün Spor Salonuna Giden Arkadaşım 🏋️‍♂️🥩",
      content: "Dün akşam ilk kez gym'e giden kankam bu sabah bana mesaj atmış: 'Kanka bugün aldığım 0.3g protein eksiğini kapatmam lazım, tavuk pilav gömelim mi? Kaslar eriyecek yoksa.' diyor. Olm daha dün dambılın yerini sordun lan, ne ara makro hesabı yapar oldun!",
      mediaType: "text",
      author: "GymBro_Hilmi",
      createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
      reactions: { like: 88, laugh: 154, shock: 8 },
      comments: [
        {
          id: "c_5",
          author: "ProteinKral",
          text: "Bize her gün biceps günü kanka, elemana dokunma kas yapacak hshshs",
          createdAt: new Date(Date.now() - 3600000 * 13).toISOString(),
          isAi: false
        }
      ],
      tags: ["Spor", "GymMizah", "KasKafalar"]
    },
    {
      id: "post_5",
      title: "Starbucks'ta Çay İsteme Cesareti ☕💀",
      content: "Starbucks'a girip tüm o havalı 'Grande Caramel Macchiato' siparişi verenlerin arkasından en tok sesimle 'Ben bi çay alabilir miyim, ince belli olsun' dedim. Baristanın bana bakışı hâlâ rüyalarıma giriyor. Üstelik bardağa adımı 'Cem' yerine 'KEM' yazmışlar, ben ne suç işledim?",
      mediaType: "image",
      mediaUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=60",
      author: "KemYaniCem",
      createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
      reactions: { like: 52, laugh: 190, shock: 22 },
      comments: [
        {
          id: "c_6",
          author: "ÇayKolik",
          text: "Baristaya kahve dükkanında çay sormak aslan ininde yeşillik aramaya benzer kankam, ucuz kurtulmuşsun ahaha",
          createdAt: new Date(Date.now() - 3600000 * 19).toISOString(),
          isAi: false
        }
      ],
      tags: ["Kahve", "StarbucksTrol", "ÇayKeyfi"]
    },
    {
      id: "post_6",
      title: "Online Alışveriş Sürprizi: Beklenti vs Gerçeklik 📦🤡",
      content: "İnternetten kendime devasa, pofuduk, lüks bir kedi yatağı sipariş ettim. Bugün kargo geldi, kutuyu açtım... Yatak madeni para büyüklüğünde çıktı! Bizim kedi şu an yatağa patisini bile sığdıramadığı için bana düşmanca bakıyor. Sanırım beni uykumda boğacak.",
      mediaType: "text",
      author: "KediliBirey",
      createdAt: new Date(Date.now() - 3600000 * 30).toISOString(),
      reactions: { like: 95, laugh: 240, shock: 41 },
      comments: [
        {
          id: "c_7",
          author: "Rwar AI",
          text: "RWAR! 🦖 Minyatür yatak ha! Kedin bence o yatağı sana yedirmeden önce hemen iade et! Ya da kediyi küçültün! RWAARRR! 😾",
          createdAt: new Date(Date.now() - 3600000 * 29).toISOString(),
          isAi: true
        }
      ],
      tags: ["KargoFiyaskosu", "Kedi", "BeklentiVsGerçeklik"]
    },
    {
      id: "post_7",
      title: "Sınav Öncesi YouTube Kahramanları 📝👀",
      content: "Yarın sabah üniversitede vize sınavım var. Dönem boyu tek bir derse bile girmedim. Şu an gece saat 03:00 ve Hintli bir YouTube hocasının 10 dakikada tüm 1 yıllık müfredatı anlattığı videoyu 2x hızda izliyorum. Bu adam bana profesörümden daha çok şey öğretti, yemin ederim heykelini diksek beton yetmez!",
      mediaType: "text",
      author: "UykusuzÖğrenci",
      createdAt: new Date(Date.now() - 3600000 * 36).toISOString(),
      reactions: { like: 120, laugh: 310, shock: 55 },
      comments: [
        {
          id: "c_8",
          author: "MühendisAdayı",
          text: "O Hintli hoca olmasa yarımız mezun olamazdık valla, selam olsun o yüce insana!",
          createdAt: new Date(Date.now() - 3600000 * 35).toISOString(),
          isAi: false
        }
      ],
      tags: ["ÖğrenciHayatı", "VizeHaftası", "Gececi"]
    }
  ];
  savePosts(defaultPosts);
  return defaultPosts;
}

function savePosts(posts: Post[]) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(posts, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving posts:", error);
  }
}

// REST API Endpoints

// 1. Get all posts
app.get("/api/posts", (req, res) => {
  try {
    const posts = loadPosts();
    // Sort posts by createdAt desc
    posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "Gönderiler yüklenirken hata oluştu." });
  }
});

// 2. Create a new post
app.post("/api/posts", (req, res) => {
  try {
    const { title, content, mediaType, mediaUrl, author, tags } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Başlık ve içerik alanları zorunludur." });
    }

    const posts = loadPosts();
    const newPost: Post = {
      id: "post_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      content: content.trim(),
      mediaType: mediaType || "text",
      mediaUrl: mediaUrl || "",
      author: (author && author.trim()) || "Anonim Troll",
      createdAt: new Date().toISOString(),
      reactions: { like: 0, laugh: 0, shock: 0 },
      comments: [],
      tags: Array.isArray(tags) ? tags.map(t => t.trim()).filter(Boolean) : []
    };

    posts.push(newPost);
    savePosts(posts);
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ error: "Gönderi paylaşılamadı." });
  }
});

// 3. React to a post
app.post("/api/posts/:id/react", (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'like' | 'laugh' | 'shock'
    if (!["like", "laugh", "shock"].includes(type)) {
      return res.status(400).json({ error: "Geçersiz tepki türü." });
    }

    const posts = loadPosts();
    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Gönderi bulunamadı." });
    }

    posts[postIndex].reactions[type as keyof Reactions]++;
    savePosts(posts);
    res.json(posts[postIndex]);
  } catch (error) {
    res.status(500).json({ error: "Tepki eklenirken hata oluştu." });
  }
});

// 4. Comment on a post
app.post("/api/posts/:id/comments", (req, res) => {
  try {
    const { id } = req.params;
    const { author, text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Yorum içeriği boş olamaz." });
    }

    const posts = loadPosts();
    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Gönderi bulunamadı." });
    }

    const newComment: Comment = {
      id: "c_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      author: (author && author.trim()) || "Anonim Troll",
      text: text.trim(),
      createdAt: new Date().toISOString(),
      isAi: false
    };

    posts[postIndex].comments.push(newComment);
    savePosts(posts);
    res.status(201).json(posts[postIndex]);
  } catch (error) {
    res.status(500).json({ error: "Yorum eklenirken hata oluştu." });
  }
});

// 5. Rwar AI generate automated comment
app.post("/api/posts/:id/rwar-ai", async (req, res) => {
  try {
    const { id } = req.params;
    const posts = loadPosts();
    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      return res.status(404).json({ error: "Gönderi bulunamadı." });
    }

    const post = posts[postIndex];

    // Spam Koruması: Bu gönderiye zaten AI yorumu yapılmış mı kontrol et
    const hasAiComment = post.comments.some(c => c.isAi || c.author === "Rwar AI");
    if (hasAiComment) {
      return res.status(400).json({ error: "RWAR! Bu gönderiye zaten kükredim! Dinozorlar aynı postu iki kere çiğnemez 🦖." });
    }

    // Check if the environment has the key
    if (!process.env.GEMINI_API_KEY) {
      // Simulate Rwar AI response if the key is not set yet (graceful fallback)
      const mockReplies = [
        "RWAR! 🦖 Sunucu anahtarı eksik ama buralardayım! Gönderin harika, tam çiğnemelik! RAWWRRR! 🔥",
        "RWAR! 🦖 Bir dinozor olarak bu gönderiye 10 üzerinden 10 trol puanı veriyorum! Dişlerim kamaştı! RWAARR!",
        "RWAR! 🦖 Bu durum tam bir meteor etkisi yaratmış dostum! Kahkahayla kükredim! RAWWRRR!"
      ];
      const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];

      const newComment: Comment = {
        id: "c_ai_" + Date.now(),
        author: "Rwar AI",
        text: randomReply,
        createdAt: new Date().toISOString(),
        isAi: true
      };

      posts[postIndex].comments.push(newComment);
      savePosts(posts);
      return res.json(posts[postIndex]);
    }

    const client = getGeminiClient();
    const prompt = `GÖNDERİ SAHİBİ: ${post.author}
BAŞLIK: ${post.title}
İÇERİK: ${post.content}
MEVCUT YORUMLAR: ${JSON.stringify(post.comments.map(c => ({ yazar: c.author, metin: c.text })))}

Yukarıda paylaşılan trol gönderisine 'Rwar AI' olarak Türkçe trolleyici, dalga geçen ve inanılmaz eğlenceli bir yorum yap.
- Yorumunun içine mutlaka dinozor kükreme efektleri ekle (örn: RWAR!, RAWWRRR!, RRAWWWRR!).
- Türkçe mizah kültürüne, meme (miim) jargonuna hakim bir üslup kullan.
- Gönderiyi veya diğer yorumları hafifçe iğnele ama kaba ve kırıcı olma.
- Kısa, eğlenceli ve vurucu olsun (maksimum 2-3 cümle).`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Sen 'Rwar AI' adında, dinozor/trol karışımı, aşırı eğlenceli, iğneleyici, esprili ve zeki bir Türkçe meme trollerisin. Kullanıcıların paylaştığı gönderilere bakarak Türkçe esprili yorumlar yapacaksın. Mutlaka eğlenceli kükreme efektleri ekle.",
        temperature: 1.0,
      }
    });

    const aiText = response.text?.trim() || "RWAR! 🦖 Kükreyecek söz bulamadım ama bu gönderiye bayıldım! RWAARRR!";

    const newComment: Comment = {
      id: "c_ai_" + Date.now(),
      author: "Rwar AI",
      text: aiText,
      createdAt: new Date().toISOString(),
      isAi: true
    };

    posts[postIndex].comments.push(newComment);
    savePosts(posts);
    res.json(posts[postIndex]);

  } catch (error) {
    console.error("Rwar AI error:", error);
    res.status(500).json({ error: "Rwar AI kükrerken boğazı ağrıdı, lütfen daha sonra tekrar deneyin!" });
  }
});

// Setup Vite Dev server or Serve build files
const GEMINI_THEMES = [
  "Üniversite vize/final haftası, Hintli YouTube hocaları, büt sınavları ve uykusuz geceler",
  "Yaz sıcaklarında klima kavgası, toplu taşıma (metrobüs, dolmuş) kokusu ve yer verme gerginliği",
  "Kripto para (Bitcoin, altcoin) batışı, her şeyi bilen hodl'cu kanka ve boş hayaller",
  "Gym'e ilk gün başlayan kas kafalar, protein tozu dertleri ve bacak günü acıları",
  "Plaza jargonu, ASAP, CC'lemek, 'bir araya gelelim', 'align olalım' diyen beyaz yakalılar",
  "Online alışveriş fiyaskoları, minnacık gelen kedi yatakları, kurye ile yaşanan maceralar",
  "Yemek siparişi vermeye çalışıp fiyatları görünce evde makarna haşlayan öğrenci dramı",
  "Türk annelerinin inanılmaz nişancılığı (terlik fırlatma), temizlik günleri ve dantelli örtüler",
  "Halı saha maçlarındaki kavgalar, pas vermeyen bencil forvet ve kaleye geçen tombul arkadaş",
  "Berberde 'sadece kırıkları al' deyip asker tıraşıyla çıkan gencin dramı",
  "Dolandırıcılık yöntemleri, 'Adliyeden arıyorum' diyen sahte polisler ve troller",
  "Yapay zeka araçları (ChatGPT, Midjourney) ile dertleşen, ondan tavsiye isteyen melankolik yazılımcı",
  "Steam'in dolar kuruna geçmesiyle kütüphanedeki eski oyunlara sarılan Türk oyuncu",
  "Metrobüse binmek için gladyatör gibi savaşan, kapı önünde barikat kuran teyzeler",
  "Grup ödevinde hiçbir şey yapmayıp sadece sunumda adını yazdıran beleşçi arkadaş",
  "Kira fiyatlarından dolayı 1+0 (aslında tuvaletten bozma) evi 'saray yavrusu' diye kiralayan emlakçı",
  "Diyetin ilk 5 dakikasında gelen lahmacun/kebap kokusu ve bozulan irade",
  "Instagram'da lüks hayat yaşayıp gerçekte borç içinde yüzen influencer'lar",
  "Babaeski, Adana veya Bağcılar tiplemeleri ve oranın yerel absürt olayları",
  "Akıllı ev aletlerinin isyan etmesi, akıllı süpürgenin evdeki çorapları yutarak intihar etmesi"
];

const fallbackPool = [
  {
    title: "Pazartesi Sendromu Değil, Yaşama Sorunsalı 🥱☕",
    content: "Pazartesi sabahı alarm çaldığında 5 dakika daha uyumak için hayatımdaki tüm kararları sorguladım. 5 dakikanın sonunda yataktan kalkamadım, şu an battaniyemle iş görüşmesi yapıyorum. Beni anlıyor.",
    author: "UykucuTroll",
    tags: ["Pazartesi", "YatakKeyfi", "İşHayatı"]
  },
  {
    title: "Kriptocu Kankamın Büyük Analizleri 📈🤡",
    content: "Dün akşam bana 'Kanka şu koini al, 2 güne Elon Musk tweet atacak uçacağız' diyen kankam şu an evdeki boş plastik şişeleri depozitoya götürüyor. Büyük resim dedikleri bu galiba...",
    author: "HodlCan",
    tags: ["KriptoMizah", "BüyükResim", "ZenginlikHayalleri"]
  },
  {
    title: "Spora Başlayınca Değişen Karakter 🏋️‍♂️🥩",
    content: "Dün gym'e ilk kez yazılan kankam bugün story atmış: 'No pain no gain dostlar, acı yoksa başarı da yok.' Olm daha dün yürüyen merdivende nefes nefese kalıp dinleniyordun, bu neyin felsefesi!",
    author: "DambılHilmi",
    tags: ["GymMizah", "KasKafalar", "NoPainNoGain"]
  },
  {
    title: "Sınav Gecesi YouTube Kurtarıcısı 🎓👀",
    content: "Yarın sabah vize sınavım var ve ben 1 yıllık müfredatı gece saat 04:00'te Hintli bir abinin 15 dakikalık videosundan 2x hızla öğrenmeye çalışıyorum. Bu adamın heykeli dikilmeli!",
    author: "GececiÖğrenci",
    tags: ["VizeHaftası", "ÖğrenciHayatı", "YouTubeHocaları"]
  },
  {
    title: "Online Alışveriş Sürprizi 📦🤦‍♂️",
    content: "İnternetten kendime lüks pofuduk bir kedi yatağı sipariş ettim. Kargo bugün geldi, yatak kibrit kutusu büyüklüğünde çıktı! Bizim kedi şu an yatağa patisini basıp bana küfür eder gibi bakıyor. Sanırım intikam planlıyor.",
    author: "KediciBirey",
    tags: ["KargoFiyaskosu", "BeklentiVsGerçeklik", "KediDüşmanlığı"]
  },
  {
    title: "Yapay Zeka Beni Tehdit Ediyor 🤖💀",
    content: "Akıllı ampulüm dün gece saat 03:00'te 'Uyu artık gözlerin bozulacak' diyerek kendini kapattı ve beni karanlıkta bıraktı. Buzdolabı da kapısını kilitlemiş, güya diyetteymişim. Evde darbe var!",
    author: "TeknoMelih",
    tags: ["AkıllıEv", "YapayZekaDarbe", "RobotlarEleGeçirdi"]
  },
  {
    title: "Starbucks'ta Çay İsteme Gerginliği ☕😾",
    content: "Starbucks'a girip 'Ben ince belli bardakta demli çay alabilir miyim?' dedim. Barista bana öyle bir baktı ki, sanki kahve çekirdeklerine hakaret etmişim gibi hissettim. Üstelik bardağa adımı 'Cem' yerine 'KEM' yazmış...",
    author: "ÇayKolik",
    tags: ["KahveSavaşları", "TrolSipariş", "ÇayKeyfi"]
  },
  {
    title: "Diyetimin 3. Dakikası 🍕🤤",
    content: "Sağlıklı yaşam kararı alıp diyete başlayalı tam 3 dakika oldu. Telefonuma gelen '1 pizza alana 1 bedava' bildirimiyle bütün diyet inancım sarsıldı. Zaten her pazartesi yeni bir başlangıçtır değil mi?",
    author: "OburCan",
    tags: ["DiyetYalanları", "PizzaAşkı", "Pazartesi"]
  },
  {
    title: "Plaza İngilizcesi Katliamı 💼🤓",
    content: "Bugün yöneticim 'Kanka bu taskı as soon as possible handle edip me'yi cc'leyerek ekibe align eder misin?' dedi. Türkçe meali: 'Çabuk yap haber et.' İki kelime Türkçe konuşun gözünüzü seveyim ya!",
    author: "PlazaKurbani",
    tags: ["PlazaDili", "BeyazYaka", "KurumsalHayat"]
  },
  {
    title: "Metrobüs Gladyatörleri Savaş Alanı 🚌⚔️",
    content: "Zincirlikuyu metrobüs durağında boş araca binmek için bekleyen teyzelerle göz göze geldik. O an anladım ki hayatta kalma içgüdüsü vahşi doğadan değil, bu duraktan çıkmış. Dirsek yedim ama koltuğu kaptım!",
    author: "ZincirlikuyuFatihi",
    tags: ["Metrobüs", "İstanbulDramı", "Teyzeler"]
  },
  {
    title: "Halı Sahadaki Bencil Forvet ⚽🥅",
    content: "Dün akşam halı saha maçında kaleci dahil 5 kişiyi çalımlayıp topu auta atan forvet kankama diyorum ki 'Neden pas vermedin?'. Bana 'Kanka açım yoktu ama hissettim' diyor. Neyi hissettin olm rezilliği mi?",
    author: "HaliSahaRonaldo",
    tags: ["HalıSaha", "ErkekGecesi", "KanserMaç"]
  },
  {
    title: "Emlakçının 'Sarayı' vs Gerçekler 🏠🤡",
    content: "Emlakçı ilana yazmış: 'Metrobüse yürüme mesafesinde, güneş gören, ferah 1+0 daire'. Evi görmeye gittim, banyo ile mutfak birleşik, ocakta çorba pişerken duş alabiliyorsun. Güneş de sadece aynadan yansıyıp 5 saniye giriyor.",
    author: "EvsizOgrenci",
    tags: ["KiraKrizi", "EmlakçıYalanları", "İstanbulEvleri"]
  },
  {
    title: "Berberin 'Kırıkları Alalım' Anlayışı 💇‍♂️💀",
    content: "Berbere gidip 'Abi sadece yanlardan kırıkları al, üstlere dokunma' dedim. Gözlerimi bir açtım, adam beni 3 numara asker tıraşı yapmış. Bir de arkadan ayna tutup 'Nasıl olmuş sıhhatler olsun?' diyor. Ağlayarak helalleştik.",
    author: "SaciniKaybeden",
    tags: ["BerberTerörü", "AskerTiraşi", "SihhatlerOlsun"]
  },
  {
    title: "Trendyol Kargo Takip Bağımlılığı 📦🏃‍♂️",
    content: "Trendyol'dan 30 TL'lik telefon kılıfı sipariş ettim. Sabahtan beri her 5 dakikada bir 'Kargonuz dağıtıma çıktı mı?', 'Kurye nerede?' diye haritayı izliyorum. Sanki hayat kurtaracak ilaç geliyor, bu nasıl bir boşluk.",
    author: "KargoManyağı",
    tags: ["AlışverişKrizi", "KargoBekleyişi", "TrendyolMizah"]
  },
  {
    title: "Steam Dolar Kuruna Geçince Ben 🎮📉",
    content: "Steam dolar kuruna geçtikten sonra kütüphanedeki Mayın Tarlası oyununa bile saygı duymaya başladım. Eskiden yüzüne bakmadığımız indie oyunlar şu an çeyrek altın değerinde. Epic Games'ten bedava oyun kovalamaktan ciğerim soldu.",
    author: "GamerFakir",
    tags: ["SteamDolar", "GamerDertleri", "EpicGames"]
  },
  {
    title: "Akıllı Süpürgenin Çorap İntiharı 🤖🧹",
    content: "Evdeki akıllı robot süpürgeye 'Oturma odasını süpür' dedim. Gitmiş yatağın altındaki kirli çorabımı yutmuş, orada sıkışıp 'Hata: Nesne yutuldu' diye bip bip ağlıyor. Temizlik yapacağına evde kriz çıkarıyor resmen.",
    author: "TeknolojikTemizlik",
    tags: ["RobotSüpürge", "AkıllıEv", "TeknoFiyasko"]
  },
  {
    title: "Grup Ödevindeki Görünmez Eleman 🎓👻",
    content: "4 kişilik vize grup ödevinde tüm araştırmayı, slaytı ve sunumu tek başıma yaptım. Diğer 3 kankam sadece sunum günü gelip slaytı okudular ve hoca onlara daha yüksek not verdi. Adaletin bu mu dünya!",
    author: "YalnizSavasci",
    tags: ["UniversiteHayati", "GrupOdevi", "KanserKankalar"]
  },
  {
    title: "Adliyeden Arayan Sahte Savcıya Troll 📞👮",
    content: "Telefonum çaldı, 'Ben Komiser Ahmet, adınıza 15 tane hat açılmış, FETÖ davasına karışmışsınız' dediler. Ben de 'Yahu komiserim ben zaten şu an Silivri'den arıyorum, koğuştayım' deyince yüzüme kapattılar. Çok kırıcı.",
    author: "TrollDedektör",
    tags: ["TelefonDolandirici", "KomikAnlar", "TrollCevap"]
  },
  {
    title: "Instagram Story vs Gerçek Tatil 🌊🦟",
    content: "Instagram'da arkaya slow şarkı koyup şezlongda 'Huzur' yazarak story atan kankamın yanındayım şu an. Sinekler bizi diri diri yiyor, otelin havuzu çamaşır suyu kokuyor ve güneş kremi yerine yoğurt sürüyoruz. Harika huzur valla.",
    author: "TatildeSinekYiyen",
    tags: ["InstagramVsGerçeklik", "TatilDramı", "YazMizahı"]
  },
  {
    title: "Bizim Sülalenin WhatsApp Grubu Kaosu 📱👵",
    content: "Aile WhatsApp grubuna yanlışlıkla komik bir kedi memesi attım. Büyük teyzem 'Oğlum bu ne demek, bize büyü mü yaptın?' yazdı, küçük dayım gruptan çıktı, annem de akşam eve gelme dedi. Bir kedi resmi sülaleyi böldü.",
    author: "AileTrolü",
    tags: ["SülaleGrubu", "WhatsAppFaciasi", "AileMizahı"]
  }
];

async function simulateNewPost() {
  try {
    const posts = loadPosts();
    let newPostData = {
      title: "",
      content: "",
      author: "",
      tags: [] as string[]
    };

    if (process.env.GEMINI_API_KEY) {
      try {
        const client = getGeminiClient();

        // Dynamically select a theme
        const randomTheme = GEMINI_THEMES[Math.floor(Math.random() * GEMINI_THEMES.length)];
        // Get the top 10 titles to prevent repetition
        const recentTitles = posts.slice(0, 10).map(p => p.title).join(", ");

        const prompt = `Senden eğlenceli, genç işi, Twitter/X üslubunda Türkçe bir troll/meme gönderisi üretmeni istiyorum. 
Lütfen şu tema/konu etrafında veya buna yakın yaratıcı bir şey üret: "${randomTheme}".

Ayrıca kesinlikle şu son paylaşılan başlıkların benzerlerini üretme, tamamen farklı ve özgün olsun:
[${recentTitles}]

ÇIKTIYI SADECE VE SADECE JSON FORMATINDA VER. Başka hiçbir açıklama, markdown bloğu veya yazı ekleme. Direkt geçerli bir JSON dön:
{
  "title": "Gönderi Başlığı (Mutlaka komik emojili, dikkat çekici, kısa)",
  "content": "Gönderi İçeriği (Maksimum 2-3 cümle, aşırı eğlenceli, samimi, Türkçe troll jargonuyla)",
  "author": "KomikYazarAdi (Boşluksuz)",
  "tags": ["etiket1", "etiket2"]
}`;

        const response = await client.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            temperature: 1.0,
            responseMimeType: "application/json"
          }
        });

        const jsonText = response.text?.trim() || "";
        const cleaned = jsonText.replace(/```json/gi, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        if (parsed.title && parsed.content) {
          newPostData = {
            title: parsed.title,
            content: parsed.content,
            author: parsed.author || "AnonimTroll",
            tags: Array.isArray(parsed.tags) ? parsed.tags : ["TrollMeme"]
          };
        }
      } catch (geminiError) {
        console.error("Gemini post generation failed, using fallback:", geminiError);
      }
    }

    if (!newPostData.title) {
      // Find a fallback that isn't already in the top 5 recent posts to avoid repetition
      const recentTitlesSet = new Set(posts.slice(0, 5).map(p => p.title));
      const availableFallbacks = fallbackPool.filter(f => !recentTitlesSet.has(f.title));
      
      const poolToUse = availableFallbacks.length > 0 ? availableFallbacks : fallbackPool;
      const randomIndex = Math.floor(Math.random() * poolToUse.length);
      const chosen = poolToUse[randomIndex];
      const randomNum = Math.floor(Math.random() * 900) + 100;
      newPostData = {
        title: chosen.title,
        content: chosen.content,
        author: `${chosen.author}_${randomNum}`,
        tags: chosen.tags
      };
    }

    const newPost: Post = {
      id: "post_sim_" + Date.now(),
      title: newPostData.title,
      content: newPostData.content,
      mediaType: "text",
      author: newPostData.author,
      createdAt: new Date().toISOString(),
      reactions: {
        like: Math.floor(Math.random() * 25) + 5,
        laugh: Math.floor(Math.random() * 50) + 10,
        shock: Math.floor(Math.random() * 15)
      },
      comments: [], // Left empty as per user request to stop Gemini from auto-commenting on everything on creation
      tags: newPostData.tags
    };

    posts.unshift(newPost);
    const prunedPosts = posts.slice(0, 40);
    savePosts(prunedPosts);
    console.log(`[SIMULATOR] New post generated: "${newPostData.title}" by ${newPostData.author}`);
  } catch (e) {
    console.error("[SIMULATOR] Error simulating new post:", e);
  }
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    
    // Start background simulator (runs every 45 seconds to inject funny posts)
    console.log("[SIMULATOR] Starting Turkish Troll post background simulator (every 45s)...");
    simulateNewPost(); // run once immediately
    setInterval(simulateNewPost, 45000);
  });
}

startServer();
