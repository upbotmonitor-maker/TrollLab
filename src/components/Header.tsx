import { Flame, Trophy, Palette, ShieldAlert, Activity } from "lucide-react";
import { TabType } from "../types";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  totalPosts: number;
}

export default function Header({ activeTab, setActiveTab, totalPosts }: HeaderProps) {
  return (
    <header className="border-b border-dark-border bg-black/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar with logo and info */}
        <div className="flex flex-row items-center justify-between py-3 border-b border-dark-border/40">
          {/* Logo & Slogan */}
          <div className="flex items-center gap-2.5">
            <div className="relative shrink-0 select-none">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1d9bf0] flex items-center justify-center font-black text-white text-lg">
                X
              </div>
              <div className="absolute -top-1 -right-1 bg-[#f4212e] text-[8px] text-white px-1 py-0.2 rounded-full font-mono font-bold">
                LAB
              </div>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight font-display text-[#e7e9ea] flex items-center gap-1.5">
                Troll <span className="text-[#1d9bf0]">Lab</span>
              </h1>
              <p className="hidden sm:block text-[10px] text-text-secondary">
                Mizahın ve Kaosun İnteraktif Yuvası
              </p>
            </div>
          </div>

          {/* Real-time Server Stats - Ultra clean X style */}
          <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] px-2.5 py-1.5 rounded-full border border-dark-border bg-dark-bg/60">
            <div className="flex items-center gap-1 text-text-secondary">
              <Activity className="w-3 h-3 text-[#00ba7c] animate-pulse" />
              <span className="text-[#00ba7c] font-bold">AKTİF</span>
            </div>
            <div className="text-dark-border/60">|</div>
            <div className="flex items-center gap-1 text-text-secondary">
              <Flame className="w-3 h-3 text-orange-500" />
              <span>{totalPosts + 18} TROLL</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation - Exact X Tab design */}
        <div className="flex items-center justify-around overflow-x-auto scrollbar-none">
          <button
            id="tab-feed"
            onClick={() => setActiveTab("feed")}
            className="flex-1 text-center py-3.5 relative text-xs sm:text-sm font-bold transition duration-200 cursor-pointer shrink-0"
          >
            <div className="flex items-center justify-center gap-1.5 mx-auto">
              <Flame className={`w-3.5 h-3.5 ${activeTab === "feed" ? "text-text-primary" : "text-text-secondary"}`} />
              <span className={activeTab === "feed" ? "text-[#e7e9ea]" : "text-[#71767b]"}>
                Ana Akış
              </span>
            </div>
            {activeTab === "feed" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1d9bf0] rounded-full" />
            )}
          </button>

          <button
            id="tab-hall-of-fame"
            onClick={() => setActiveTab("hall-of-fame")}
            className="flex-1 text-center py-3.5 relative text-xs sm:text-sm font-bold transition duration-200 cursor-pointer shrink-0"
          >
            <div className="flex items-center justify-center gap-1.5 mx-auto">
              <Trophy className={`w-3.5 h-3.5 ${activeTab === "hall-of-fame" ? "text-text-primary" : "text-text-secondary"}`} />
              <span className={activeTab === "hall-of-fame" ? "text-[#e7e9ea]" : "text-[#71767b]"}>
                Hall of Fame 🏆
              </span>
            </div>
            {activeTab === "hall-of-fame" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-1 bg-[#1d9bf0] rounded-full" />
            )}
          </button>

          <button
            id="tab-templates"
            onClick={() => setActiveTab("templates")}
            className="flex-1 text-center py-3.5 relative text-xs sm:text-sm font-bold transition duration-200 cursor-pointer shrink-0"
          >
            <div className="flex items-center justify-center gap-1.5 mx-auto">
              <Palette className={`w-3.5 h-3.5 ${activeTab === "templates" ? "text-text-primary" : "text-text-secondary"}`} />
              <span className={activeTab === "templates" ? "text-[#e7e9ea]" : "text-[#71767b]"}>
                Şablonlar
              </span>
            </div>
            {activeTab === "templates" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1d9bf0] rounded-full" />
            )}
          </button>

          <button
            id="tab-rules"
            onClick={() => setActiveTab("rules")}
            className="flex-1 text-center py-3.5 relative text-xs sm:text-sm font-bold transition duration-200 cursor-pointer shrink-0"
          >
            <div className="flex items-center justify-center gap-1.5 mx-auto">
              <ShieldAlert className={`w-3.5 h-3.5 ${activeTab === "rules" ? "text-text-primary" : "text-text-secondary"}`} />
              <span className={activeTab === "rules" ? "text-[#e7e9ea]" : "text-[#71767b]"}>
                Yasalar
              </span>
            </div>
            {activeTab === "rules" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1d9bf0] rounded-full" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
