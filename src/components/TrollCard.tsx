import { useState, useEffect } from "react";
import { Award, Check, Edit3, Shield, User, RefreshCw } from "lucide-react";
import { UserProfile } from "../types";

// List of fun avatar options
const AVATAR_OPTIONS = [
  { emoji: "🦖", label: "Dino Rwar", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" },
  { emoji: "🐸", label: "Kurbağa Pepe", color: "bg-green-500/20 text-green-400 border-green-500/40" },
  { emoji: "🤡", label: "Şakacı Clown", color: "bg-red-500/20 text-red-400 border-red-500/40" },
  { emoji: "🦊", label: "Sinsi Tilki", color: "bg-orange-500/20 text-orange-400 border-orange-500/40" },
  { emoji: "🐱", label: "Meme Kedisi", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40" },
  { emoji: "🦍", label: "Gigachad Ape", color: "bg-purple-500/20 text-purple-400 border-purple-500/40" },
  { emoji: "🤖", label: "Robot Bob", color: "bg-blue-500/20 text-blue-400 border-blue-500/40" },
  { emoji: "👽", label: "Uzaylı Sins", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/40" }
];

interface TrollCardProps {
  onProfileChange: (profile: { username: string; avatarUrl: string }) => void;
  userStats: { postsCount: number; reactionsCount: number };
}

export default function TrollCard({ onProfileChange, userStats }: TrollCardProps) {
  const [username, setUsername] = useState("ÇaylakTrol_1");
  const [selectedAvatar, setSelectedAvatar] = useState("🦖");
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempUsername, setTempUsername] = useState("");

  // Load profile from localStorage on mount
  useEffect(() => {
    const savedName = localStorage.getItem("troll_username");
    const savedAvatar = localStorage.getItem("troll_avatar");
    if (savedName) {
      setUsername(savedName);
      setTempUsername(savedName);
    } else {
      const defaultName = "Trolcü_" + Math.floor(100 + Math.random() * 900);
      setUsername(defaultName);
      setTempUsername(defaultName);
      localStorage.setItem("troll_username", defaultName);
    }
    if (savedAvatar) {
      setSelectedAvatar(savedAvatar);
    } else {
      localStorage.setItem("troll_avatar", "🦖");
    }
  }, []);

  // Sync to parent initially and on state change
  useEffect(() => {
    onProfileChange({ username, avatarUrl: selectedAvatar });
  }, [username, selectedAvatar]);

  const handleSaveName = () => {
    const trimmed = tempUsername.trim();
    if (trimmed) {
      setUsername(trimmed);
      localStorage.setItem("troll_username", trimmed);
      setIsEditingName(false);
    }
  };

  const handleSelectAvatar = (emoji: string) => {
    setSelectedAvatar(emoji);
    localStorage.setItem("troll_avatar", emoji);
  };

  const handleGenerateRandomName = () => {
    const prefixes = ["Deli", "Yüce", "Uykusuz", "Sinsi", "Akıllı", "Geyikçi", "Kozmik", "Tüylü", "Klavye", "Hacker"];
    const nouns = ["Yazılımcı", "Trolcü", "Pepe", "Dino", "Kedi", "Dahi", "Uzaylı", "Börekçi", "Kaplan", "Şakacı"];
    const suffix = Math.floor(10 + Math.random() * 99);
    const randomName = `${prefixes[Math.floor(Math.random() * prefixes.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}_${suffix}`;
    setTempUsername(randomName);
    setUsername(randomName);
    localStorage.setItem("troll_username", randomName);
  };

  // Determine Rank based on stats
  const getRankInfo = (posts: number) => {
    if (posts === 0) {
      return { title: "Meme Çaylağı 🥚", description: "Mizaha yeni adım attı. Henüz trolleme yapmadı.", badgeColor: "text-slate-400 border-slate-700 bg-slate-950/40" };
    } else if (posts <= 2) {
      return { title: "Geyik Çırağı 🐣", description: "Trol ortamlarını kokluyor, esprileri tartıyor.", badgeColor: "text-amber-400 border-amber-500/30 bg-amber-950/20" };
    } else if (posts <= 5) {
      return { title: "Kıdemli Meme Ustası 🦊", description: "Kaliteli memeler üretmeye başladı, esprileri yakalıyor.", badgeColor: "text-neon-cyan border-neon-cyan/30 bg-[#00c6fb]/10" };
    } else if (posts <= 10) {
      return { title: "Kaos Elçisi 🌪️", description: "Mizah dalgaları yaratıyor, Rwar AI ile kanka.", badgeColor: "text-neon-blue border-neon-blue/30 bg-neon-blue/10" };
    } else {
      return { title: "Yüce Baş Trol 👑🦖", description: "Mizah imparatoru, Rwar AI'ın saygı duyduğu tek varlık!", badgeColor: "text-neon-red border-neon-red/30 bg-neon-red/10" };
    }
  };

  const rank = getRankInfo(userStats.postsCount);

  return (
    <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-neon-blue relative overflow-hidden group">
      {/* Decorative neon gradient header bar inside card */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-red" />

      {/* Title */}
      <div className="flex items-center gap-2 mb-4">
        <Shield className="w-5 h-5 text-neon-cyan" />
        <h3 className="font-display font-bold text-lg text-text-primary tracking-wide">
          Trol Kimlik Kartı
        </h3>
      </div>

      {/* Avatar Display and Selector */}
      <div className="flex flex-col items-center gap-4 py-2 border-b border-dark-border/40 pb-5">
        
        {/* Current Big Avatar */}
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-dark-bg border-2 border-neon-cyan/40 flex items-center justify-center text-4xl shadow-neon-cyan">
            {selectedAvatar}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-slate-900 border border-dark-border rounded-full p-1 text-[10px] text-text-secondary">
            ID
          </div>
        </div>

        {/* Username Editing */}
        <div className="w-full text-center">
          {isEditingName ? (
            <div className="flex items-center justify-center gap-2 mt-1">
              <input
                id="username-edit"
                type="text"
                value={tempUsername}
                onChange={(e) => setTempUsername(e.target.value.slice(0, 18))}
                className="bg-dark-bg border border-neon-blue rounded px-2.5 py-1 text-sm text-text-primary w-full max-w-[160px] text-center focus:outline-none focus:ring-1 focus:ring-neon-cyan"
                placeholder="Takma adın..."
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveName();
                  if (e.key === "Escape") setIsEditingName(false);
                }}
              />
              <button
                id="save-username"
                onClick={handleSaveName}
                className="p-1.5 rounded bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40 hover:bg-neon-cyan hover:text-slate-950 transition"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="font-mono font-bold text-lg text-text-primary">
                @{username}
              </span>
              <button
                id="edit-username-toggle"
                onClick={() => {
                  setTempUsername(username);
                  setIsEditingName(true);
                }}
                className="p-1 hover:text-neon-cyan text-text-secondary transition"
                title="Takma Adı Düzenle"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                id="random-username"
                onClick={handleGenerateRandomName}
                className="p-1 hover:text-neon-cyan text-text-secondary transition"
                title="Rastgele Troll Adı Al"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Avatar Selection Grid */}
        <div className="w-full mt-3">
          <p className="text-[11px] text-text-secondary text-left mb-2 font-semibold">Profil Karakteri Seç:</p>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_OPTIONS.map((av) => (
              <button
                id={`avatar-${av.emoji}`}
                key={av.emoji}
                onClick={() => handleSelectAvatar(av.emoji)}
                className={`p-2 rounded-lg text-lg border transition-all duration-200 ${
                  selectedAvatar === av.emoji
                    ? "bg-neon-cyan/20 text-white border-neon-cyan scale-105 shadow-neon-cyan"
                    : "bg-dark-bg text-text-secondary border-dark-border hover:border-text-secondary"
                }`}
                title={av.label}
              >
                {av.emoji}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* User Troll Stats */}
      <div className="space-y-3.5 py-4 border-b border-dark-border/40">
        <h4 className="text-xs text-text-secondary font-mono tracking-wider uppercase font-semibold text-left">
          Troll İstatistiklerin
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-dark-bg/60 border border-dark-border p-3 rounded-xl text-center">
            <span className="block text-2xl font-extrabold font-mono text-neon-cyan text-glow-cyan">
              {userStats.postsCount}
            </span>
            <span className="text-[11px] text-text-secondary">Gönderilen</span>
          </div>
          <div className="bg-dark-bg/60 border border-dark-border p-3 rounded-xl text-center">
            <span className="block text-2xl font-extrabold font-mono text-neon-red text-glow-red">
              {userStats.reactionsCount}
            </span>
            <span className="text-[11px] text-text-secondary">Kazanılan Tepki</span>
          </div>
        </div>
      </div>

      {/* Troll Rank / Level */}
      <div className="mt-4">
        <div className="flex items-center gap-2 mb-1.5">
          <Award className="w-4.5 h-4.5 text-neon-cyan" />
          <span className="text-xs text-text-secondary font-mono">Troll Seviyen</span>
        </div>
        <div className={`border p-3 rounded-xl ${rank.badgeColor}`}>
          <div className="font-bold text-sm text-text-primary tracking-wide">
            {rank.title}
          </div>
          <div className="text-xs text-text-secondary mt-1 leading-relaxed">
            {rank.description}
          </div>
        </div>
      </div>

    </div>
  );
}
