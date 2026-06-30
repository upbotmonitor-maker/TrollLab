export interface MemeTemplate {
  id: string;
  name: string;
  url: string;
  description: string;
}

export const MEME_TEMPLATES: MemeTemplate[] = [
  {
    id: "temp_doge",
    name: "Şaşkın Shiba (Doge) 🐕",
    url: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&auto=format&fit=crop&q=80",
    description: "Much wow, very troll. Klasik her durum için mükemmel şaşkınlık şablonu."
  },
  {
    id: "temp_programmer",
    name: "Gece 3'te Yazılımcı 💻",
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
    description: "Kahveyle hayatta kalan, bug arayan mutsuz ama kararlı yazılımcı."
  },
  {
    id: "temp_cat_laugh",
    name: "Gülme Krizine Giren Kedi 🐱",
    url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80",
    description: "Espriyi duyar duymaz kahkahayı koyuveren sevimli ama sinsi kedi."
  },
  {
    id: "temp_pizza",
    name: "Pazartesi Kurtarıcısı 🍕",
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    description: "Ofiste, okulda veya evde tüm dertleri unutturan o sıcak dilim."
  },
  {
    id: "temp_working_home",
    name: "Home Office Rahatlığı 🛋️",
    url: "https://images.unsplash.com/photo-1586880244406-556ebe35f28e?w=800&auto=format&fit=crop&q=80",
    description: "Üstü takım elbise, altı pijama; toplantıyı yöneten gizli kahraman."
  },
  {
    id: "temp_game_on",
    name: "Oyun Elden Gidiyah 🎮",
    url: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80",
    description: "Arkadaşlarıyla rekabete girip klavyeyi kırma noktasına gelen oyuncu."
  },
  {
    id: "temp_alien",
    name: "Uzaylı Komplo Teorisi 👽",
    url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80",
    description: "Kafasında alüminyum folyo ile her olayın arkasında uzaylıları arayan troll."
  },
  {
    id: "temp_retro_tv",
    name: "Sinyal Yok Geyiği 📺",
    url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&auto=format&fit=crop&q=80",
    description: "İnternet koptuğunda veya sunucular çöktüğünde verilecek en iyi tepki."
  }
];
