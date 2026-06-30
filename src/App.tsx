import React, { useState, useEffect } from "react";
import { TabType, Post } from "./types";
import { MEME_TEMPLATES } from "./data/templates";
import Header from "./components/Header";
import TrollCard from "./components/TrollCard";
import PostForm from "./components/PostForm";
import PostItem from "./components/PostItem";
import CommunityRules from "./components/CommunityRules";
import { Search, Flame, Trophy, Sparkles, Filter, Smile, PlusCircle, AlertCircle, Bot } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("feed");
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(true);

  // Synchronized profile stats
  const [profile, setProfile] = useState({ username: "", avatarUrl: "🦖" });
  const [userStats, setUserStats] = useState({ postsCount: 0, reactionsCount: 0 });

  // Fetch all posts from backend on mount
  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/posts");
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error("Gönderiler yüklenirken hata oluştu:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Compute stats of current user whenever posts change or profile name changes
  useEffect(() => {
    if (!profile.username) return;

    const userPosts = posts.filter(
      (p) => p.author === profile.username || p.author === `@${profile.username}`
    );

    const totalReactions = userPosts.reduce((acc, p) => {
      return acc + (p.reactions.like + p.reactions.laugh + p.reactions.shock);
    }, 0);

    setUserStats({
      postsCount: userPosts.length,
      reactionsCount: totalReactions
    });
  }, [posts, profile.username]);

  // Handle post creations
  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) => [newPost, ...prev]);
    setIsFormOpen(false);
  };

  // Handle post updates (reactions, comments, AI trigger responses)
  const handlePostUpdated = (updatedPost: Post) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
  };

  // Profile Change handler
  const handleProfileChange = (newProfile: { username: string; avatarUrl: string }) => {
    setProfile(newProfile);
  };

  // Get unique tags for fast-click tags
  const getUniqueTags = () => {
    const allTags = posts.flatMap((p) => p.tags || []);
    const uniqueTags = Array.from(new Set(allTags)).slice(0, 6);
    return uniqueTags;
  };

  // Filter logic
  const filteredPosts = posts.filter((post) => {
    // 1. Tag filter
    if (selectedTag && !post.tags.includes(selectedTag)) {
      return false;
    }
    // 2. Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchTitle = post.title.toLowerCase().includes(query);
      const matchContent = post.content.toLowerCase().includes(query);
      const matchAuthor = post.author.toLowerCase().includes(query);
      const matchTags = post.tags.some((t) => t.toLowerCase().includes(query));
      return matchTitle || matchContent || matchAuthor || matchTags;
    }
    return true;
  });

  // Sort logic for Hall of Fame
  const hallOfFamePosts = [...posts].sort((a, b) => {
    const scoreA = a.reactions.like + a.reactions.laugh * 2 + a.reactions.shock;
    const scoreB = b.reactions.like + b.reactions.laugh * 2 + b.reactions.shock;
    return scoreB - scoreA;
  });

  // Handle template selection
  const handleUseTemplate = (templateUrl: string) => {
    setActiveTab("feed");
    setIsFormOpen(true);
    // Let the form handle template injection by dispatching a custom event
    // or we can let the window scroll to top smoothly
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-dark-bg text-text-primary font-sans flex flex-col selection:bg-neon-cyan selection:text-slate-900">
      
      {/* Dynamic Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} totalPosts={posts.length} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:px-8">
        
        {/* Welcome Banner */}
        <div className="mb-6 p-5 bg-gradient-to-r from-neon-blue/15 via-neon-cyan/5 to-transparent border border-dark-border/60 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/10 rounded-full blur-3xl pointer-events-none" />
          <h2 className="font-display font-black text-lg sm:text-xl text-text-primary flex items-center gap-2">
            <Sparkles className="w-5.5 h-5.5 text-neon-cyan animate-pulse" />
            Troll Lab'a Hoş Geldin! 🧪🦕
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5 max-w-3xl leading-relaxed">
            Mizah üretmek, trolleri oylamak ve eğlenmek için doğru yerdesin! İşte yapabileceğin 3 basit şey:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
            <div className="bg-dark-bg/60 border border-dark-border/40 p-3.5 rounded-xl hover:border-neon-blue/40 transition">
              <div className="text-[10px] font-mono text-neon-blue font-bold mb-1">ADIM 1 🎭</div>
              <h4 className="text-xs font-bold text-text-primary">Profilini Özelleştir</h4>
              <p className="text-[11px] text-text-secondary mt-0.5">Sağdaki <span className="text-neon-cyan">Trol Kimlik Kartı</span>'ndan havalı bir takma ad ve avatar seç.</p>
            </div>
            <div className="bg-dark-bg/60 border border-dark-border/40 p-3.5 rounded-xl hover:border-neon-cyan/40 transition">
              <div className="text-[10px] font-mono text-neon-cyan font-bold mb-1">ADIM 2 ⚡</div>
              <h4 className="text-xs font-bold text-text-primary">Gönderi Paylaş</h4>
              <p className="text-[11px] text-text-secondary mt-0.5">Aşağıdaki formu kullanarak geyiğini, komik bir anını veya şablonu paylaş!</p>
            </div>
            <div className="bg-dark-bg/60 border border-dark-border/40 p-3.5 rounded-xl hover:border-neon-red/40 transition">
              <div className="text-[10px] font-mono text-neon-red font-bold mb-1">ADIM 3 🦖</div>
              <h4 className="text-xs font-bold text-text-primary">Rwar AI'ı Çağır</h4>
              <p className="text-[11px] text-text-secondary mt-0.5">Gönderilerin altındaki <span className="text-emerald-400 font-bold">Rwar AI'a Yorumlat</span> butonuna bas, dinozoru kükret!</p>
            </div>
          </div>
        </div>

        {/* Dynamic View Switcher */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column (8 cols): Feed, Forms, Leaderboards */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1️⃣ Tab View: Feed */}
            {activeTab === "feed" && (
              <>
                {/* Form Toggle & Form Panel */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-dark-card border border-dark-border/80 p-4 rounded-xl">
                    <div className="flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-neon-cyan" />
                      <span className="text-sm font-semibold text-text-primary">Yeni bir trol fikrin mi var?</span>
                    </div>
                    <button
                      id="toggle-post-form"
                      onClick={() => setIsFormOpen(!isFormOpen)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition duration-200 border ${
                        isFormOpen
                          ? "bg-neon-red/10 border-neon-red/30 text-neon-red hover:bg-neon-red/20"
                          : "bg-neon-cyan/10 border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/25"
                      }`}
                    >
                      {isFormOpen ? "KAPAT" : "ŞİMDİ YAZ!"}
                    </button>
                  </div>

                  {isFormOpen && (
                    <PostForm
                      username={profile.username}
                      avatarUrl={profile.avatarUrl}
                      onPostCreated={handlePostCreated}
                    />
                  )}
                </div>

                {/* Filters Row */}
                <div className="bg-dark-card border border-dark-border/60 rounded-xl p-4 space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="search-posts"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Başlık, içerik, yazar veya etiket ara..."
                        className="w-full bg-dark-bg border border-dark-border/80 rounded-lg pl-9 pr-4 py-2 text-xs text-text-primary placeholder:text-text-secondary/30 focus:outline-none focus:ring-1 focus:ring-neon-cyan"
                      />
                    </div>

                    {/* Quick Filters Reset */}
                    {(searchQuery || selectedTag) && (
                      <button
                        id="reset-filters"
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedTag(null);
                        }}
                        className="text-xs text-neon-red font-semibold hover:underline border border-neon-red/30 px-2.5 py-1.5 rounded-lg bg-neon-red/5 shrink-0"
                      >
                        Filtreleri Temizle
                      </button>
                    )}
                  </div>

                  {/* Hot Tags Fast Clicks */}
                  {posts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-text-secondary font-mono mr-1 flex items-center gap-0.5">
                        <Filter className="w-3 h-3 text-neon-cyan" />
                        Popüler:
                      </span>
                      {getUniqueTags().map((tag) => (
                        <button
                          id={`tag-filter-${tag}`}
                          key={tag}
                          onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                          className={`text-[10px] font-mono font-bold px-2 py-1 rounded-md transition ${
                            selectedTag === tag
                              ? "bg-neon-cyan text-slate-950 font-extrabold"
                              : "bg-dark-bg text-text-secondary border border-dark-border/40 hover:border-text-secondary"
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Feed Items Container */}
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-12">
                      <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-xs text-text-secondary font-mono">Troll Laboratuvarı verileri çekiliyor...</p>
                    </div>
                  ) : filteredPosts.length === 0 ? (
                    <div className="text-center py-12 bg-dark-card border border-dark-border/40 rounded-2xl p-6">
                      <Smile className="w-12 h-12 text-text-secondary/40 mx-auto mb-2.5" />
                      <h4 className="font-bold text-sm text-text-primary">Eşleşen Gönderi Bulunamadı!</h4>
                      <p className="text-xs text-text-secondary mt-1">Farklı anahtar kelimeler deneyebilir veya ilk trolü sen başlatabilirsin.</p>
                    </div>
                  ) : (
                    filteredPosts.map((post) => (
                      <PostItem
                        key={post.id}
                        post={post}
                        currentUsername={profile.username}
                        onPostUpdated={handlePostUpdated}
                      />
                    ))
                  )}
                </div>
              </>
            )}

            {/* 2️⃣ Tab View: Hall of Fame (Şeref Kürsüsü) */}
            {activeTab === "hall-of-fame" && (
              <div className="space-y-5">
                <div className="bg-gradient-to-r from-neon-cyan/20 to-neon-blue/5 border border-neon-cyan/30 rounded-2xl p-5">
                  <h3 className="font-display font-black text-xl text-text-primary flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-yellow-400" />
                    Şeref Kürsüsü (Hall of Fame) 🏆⭐
                  </h3>
                  <p className="text-xs text-text-secondary mt-1">
                    Topluluk tarafından en çok reaksiyon (beğeni, gülme, şaşırma) alan, mizah zirvesine oturmuş efsane troll gönderiler!
                  </p>
                </div>

                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-12">
                      <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-xs text-text-secondary font-mono">Leaderboard hesaplanıyor...</p>
                    </div>
                  ) : hallOfFamePosts.length === 0 ? (
                    <p className="text-xs text-text-secondary text-center py-8">Henüz kürsüye layık post yok.</p>
                  ) : (
                    hallOfFamePosts.map((post, index) => {
                      // Top medals representation
                      const medals = ["🥇 Şampiyon", "🥈 İkinci", "🥉 Üçüncü"];
                      return (
                        <div key={post.id} className="relative">
                          {/* Medal tags on top */}
                          {index < 3 && (
                            <div className="absolute -top-2.5 -left-2.5 z-10 bg-slate-900 border border-neon-cyan px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold text-neon-cyan shadow-neon-cyan">
                              {medals[index]}
                            </div>
                          )}
                          <PostItem
                            post={post}
                            currentUsername={profile.username}
                            onPostUpdated={handlePostUpdated}
                          />
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* 3️⃣ Tab View: Meme Templates (Meme Şablonları) */}
            {activeTab === "templates" && (
              <div className="space-y-5">
                <div className="bg-gradient-to-r from-neon-red/15 to-transparent border border-neon-red/20 rounded-2xl p-5">
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-text-primary flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-neon-red animate-pulse" />
                    Hazır Meme Şablonları Kataloğu
                  </h3>
                  <p className="text-xs text-text-secondary mt-1">
                    Görsel aramakla uğraşma! Aşağıdaki efsanevi şablonlardan birini seçerek anında kendi geyiğini veya esprini kurgula.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {MEME_TEMPLATES.map((temp) => (
                    <div
                      key={temp.id}
                      className="bg-dark-card border border-dark-border/80 rounded-2xl overflow-hidden hover:border-neon-cyan transition duration-300 flex flex-col group"
                    >
                      <div className="h-44 bg-dark-bg overflow-hidden relative">
                        <img
                          src={temp.url}
                          alt={temp.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h4 className="font-display font-bold text-sm text-text-primary">
                            {temp.name}
                          </h4>
                          <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                            {temp.description}
                          </p>
                        </div>
                        <button
                          id={`use-temp-btn-${temp.id}`}
                          onClick={() => handleUseTemplate(temp.url)}
                          className="w-full text-center py-2 bg-dark-bg border border-dark-border hover:border-neon-cyan hover:text-neon-cyan text-xs font-mono font-bold rounded-lg transition"
                        >
                          BU ŞABLONU KULLAN ⚡
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4️⃣ Tab View: Troll Yasaları */}
            {activeTab === "rules" && <CommunityRules />}

          </div>

          {/* Right Column (4 cols): User Profile / ID Card & AI status info */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Profile ID Card */}
            <TrollCard
              onProfileChange={handleProfileChange}
              userStats={userStats}
            />

            {/* Rwar AI Feature Card */}
            <div className="bg-dark-card border border-dark-border rounded-2xl p-5 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <span className="text-8xl">🦖</span>
              </div>
              
              <h4 className="font-display font-bold text-sm text-text-primary flex items-center gap-1.5 mb-2.5">
                <Bot className="w-5 h-5 text-emerald-400" />
                Rwar AI Nedir?
              </h4>
              <p className="text-xs text-text-secondary leading-relaxed space-y-2">
                <span className="block">
                  Labımızın evcil yapay zekası <strong>Rwar AI</strong>, Gemini 3.5 modelinden beslenen, Türk mizah kültürüne meraklı esprili bir dinozordur.
                </span>
                <span className="block pt-1.5">
                  Herhangi bir gönderinin altındaki <strong>"Rwar AI'a Yorumlat! 🦖"</strong> butonuna bastığınızda, gönderinin içeriğini analiz edip size özel komik, hafiften iğneleyici ve kükremeli bir Türkçe yorum yazar!
                </span>
              </p>
              
              <div className="mt-4 p-2.5 bg-dark-bg border border-dark-border/60 rounded-xl flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400 font-bold">GEMINI 3.5 FLASH COGNITIVE CORE: ONLINE</span>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-dark-border/40 bg-slate-950 py-6 mt-12 text-center text-xs text-text-secondary">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Troll Lab 🦖🧪 - Sınırsız Kahkaha ve Eğlence Laboratuvarı.</p>
          <p className="mt-1 font-mono text-[10px] text-text-secondary/60">
            Coded with 💚 under the guidance of Rwar AI.
          </p>
        </div>
      </footer>

    </div>
  );
}
