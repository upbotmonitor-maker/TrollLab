import { Flame, Trophy, Palette, ShieldAlert, Award, Activity, Bot } from "lucide-react";
import { TabType } from "../types";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  totalPosts: number;
}

export default function Header({ activeTab, setActiveTab, totalPosts }: HeaderProps) {
  return (
    <header className="border-b border-dark-border bg-[#0b0c10]/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-neon-blue to-neon-cyan flex items-center justify-center shadow-neon-cyan animate-pulse">
                <span className="text-2xl">🧪</span>
              </div>
              <div className="absolute -top-1 -right-1 bg-neon-red text-[10px] text-white px-1.5 py-0.5 rounded-full font-mono font-bold animate-bounce">
                RAW!
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-[#e4e6eb] to-neon-cyan flex items-center gap-2">
                Troll <span className="text-neon-cyan text-glow-cyan">Lab</span>
              </h1>
              <p className="text-xs text-text-secondary font-sans mt-0.5">
                Mizahın, Yaratıcılığın ve Kaosun İnteraktif Yuvası
              </p>
            </div>
          </div>

          {/* Real-time Server Stats */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-mono text-[11px] bg-dark-card/60 p-2.5 rounded-lg border border-dark-border">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Activity className="w-3.5 h-3.5 text-neon-cyan animate-spin" />
              <span>Sistem: <span className="text-emerald-400 font-bold">AKTİF</span></span>
            </div>
            <div className="hidden sm:inline-block text-dark-border">|</div>
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Flame className="w-3.5 h-3.5 text-orange-500 animate-bounce" />
              <span>Meme Havuzu: <span className="text-text-primary font-semibold">{totalPosts + 18}</span></span>
            </div>
            <div className="hidden sm:inline-block text-dark-border">|</div>
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Bot className="w-3.5 h-3.5 text-neon-red" />
              <span>Rwar AI: <span className="text-text-primary font-semibold">Uykusuz 🦖</span></span>
            </div>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex items-center overflow-x-auto mt-6 scrollbar-none gap-2 border-t border-dark-border/40 pt-4">
          <button
            id="tab-feed"
            onClick={() => setActiveTab("feed")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 shrink-0 ${
              activeTab === "feed"
                ? "bg-neon-blue text-white shadow-neon-blue border border-neon-cyan/20"
                : "text-text-secondary hover:text-text-primary hover:bg-dark-card border border-transparent"
            }`}
          >
            <Flame className="w-4 h-4" />
            Ana Akış (Kaos)
          </button>

          <button
            id="tab-hall-of-fame"
            onClick={() => setActiveTab("hall-of-fame")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 shrink-0 ${
              activeTab === "hall-of-fame"
                ? "bg-neon-cyan text-slate-950 font-bold shadow-neon-cyan border border-white/10"
                : "text-text-secondary hover:text-text-primary hover:bg-dark-card border border-transparent"
            }`}
          >
            <Trophy className="w-4 h-4" />
            Şeref Kürsüsü (Hall of Fame)
          </button>

          <button
            id="tab-templates"
            onClick={() => setActiveTab("templates")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 shrink-0 ${
              activeTab === "templates"
                ? "bg-neon-red text-white shadow-neon-red border border-white/10"
                : "text-text-secondary hover:text-text-primary hover:bg-dark-card border border-transparent"
            }`}
          >
            <Palette className="w-4 h-4" />
            Meme Şablonları
          </button>

          <button
            id="tab-rules"
            onClick={() => setActiveTab("rules")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 shrink-0 ${
              activeTab === "rules"
                ? "bg-dark-card text-text-primary border border-dark-border hover:border-text-secondary"
                : "text-text-secondary hover:text-text-primary hover:bg-dark-card border border-transparent"
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-neon-cyan" />
            Troll Yasaları
          </button>
        </div>

      </div>
    </header>
  );
}
