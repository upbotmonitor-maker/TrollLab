import { useState, FormEvent } from "react";
import { Send, Image as ImageIcon, Video, Text, UserCheck, ShieldAlert, Sparkles, Hash } from "lucide-react";
import { MEME_TEMPLATES, MemeTemplate } from "../data/templates";
import { Post } from "../types";

interface PostFormProps {
  username: string;
  avatarUrl: string;
  onPostCreated: (newPost: Post) => void;
}

export default function PostForm({ username, avatarUrl, onPostCreated }: PostFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mediaType, setMediaType] = useState<"text" | "image" | "video">("text");
  const [mediaUrl, setMediaUrl] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);

  const handleSelectTemplate = (temp: MemeTemplate) => {
    setMediaType("image");
    setMediaUrl(temp.url);
    setShowTemplates(false);
    if (!title) setTitle(`${temp.name} Temsili`);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Başlık ve Gönderi İçeriği boş geçilemez!");
      return;
    }

    setIsSubmitting(true);

    try {
      const parsedTags = tagsInput
        .split(",")
        .map(t => t.trim())
        .filter(t => t.length > 0)
        .map(t => t.replace(/#/g, ""));

      const payload = {
        title: title.trim(),
        content: content.trim(),
        mediaType,
        mediaUrl: mediaType !== "text" ? mediaUrl.trim() : "",
        author: isAnonymous ? "Anonim Troll" : username,
        tags: parsedTags.length > 0 ? parsedTags : ["TrollLab"]
      };

      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Sunucu gönderiyi kabul etmedi.");
      }

      const newPost = await response.json();
      onPostCreated(newPost);

      // Reset form
      setTitle("");
      setContent("");
      setMediaUrl("");
      setTagsInput("");
      setMediaType("text");
      setIsAnonymous(false);
    } catch (err) {
      setError("Troll gönderilirken bir hata oluştu. Lütfen tekrar dene.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-black border-b border-dark-border px-4 py-4 sm:p-5">
      {error && (
        <div className="mb-3 p-3 bg-neon-red/10 border border-neon-red/20 text-neon-red rounded-lg text-xs font-mono flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-3">
        {/* Left column: Avatar */}
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-dark-border flex items-center justify-center text-xl border border-dark-border select-none shrink-0">
            {isAnonymous ? "🎭" : avatarUrl}
          </div>
          <div className="w-[2px] flex-1 bg-dark-border/30 my-1 min-h-[40px]"></div>
        </div>

        {/* Right column: Content input area */}
        <div className="flex-1 min-w-0 space-y-3">
          
          {/* Header row to feel like X */}
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <span className="font-bold text-text-primary">
              {isAnonymous ? "Anonim Troll" : `@${username}`}
            </span>
            <span>•</span>
            <span className="text-[10px] text-text-secondary bg-dark-border/40 px-1.5 py-0.5 rounded">Yeni Gönderi</span>
          </div>

          {/* Title - Bold & Large */}
          <div>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 100))}
              placeholder="Çılgın trol başlığı..."
              className="w-full bg-transparent text-base sm:text-lg font-black text-text-primary placeholder:text-text-secondary/50 focus:outline-none py-1 border-b border-dark-border/20"
            />
          </div>

          {/* Main content - Seamless textarea */}
          <div>
            <textarea
              id="post-content"
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, 800))}
              placeholder="Neler Oluyor? Geyiğini veya esprini buraya fırlat... 🔥"
              className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none py-1.5 resize-none min-h-[60px]"
            />
          </div>

          {/* Media selector buttons - Clean row of X icons */}
          <div className="flex items-center gap-2 border-t border-dark-border/20 pt-2.5">
            <button
              id="media-text-btn"
              type="button"
              onClick={() => {
                setMediaType("text");
                setMediaUrl("");
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                mediaType === "text"
                  ? "bg-[#1d9bf0]/10 text-[#1d9bf0]"
                  : "text-text-secondary hover:bg-dark-border/40"
              }`}
            >
              <Text className="w-3.5 h-3.5" />
              <span>Sadece Yazı</span>
            </button>
            <button
              id="media-image-btn"
              type="button"
              onClick={() => setMediaType("image")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                mediaType === "image"
                  ? "bg-[#1d9bf0]/10 text-[#1d9bf0]"
                  : "text-text-secondary hover:bg-dark-border/40"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Görsel/Meme</span>
            </button>
            <button
              id="media-video-btn"
              type="button"
              onClick={() => setMediaType("video")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                mediaType === "video"
                  ? "bg-[#1d9bf0]/10 text-[#1d9bf0]"
                  : "text-text-secondary hover:bg-dark-border/40"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>
          </div>

          {/* Media Input Drawer (when active) */}
          {mediaType !== "text" && (
            <div className="p-3 bg-dark-bg/60 border border-dark-border rounded-xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                  {mediaType === "image" ? "Meme Görsel Bağlantısı" : "Video Bağlantısı (URL)"}
                </span>
                {mediaType === "image" && (
                  <button
                    id="toggle-templates-btn"
                    type="button"
                    onClick={() => setShowTemplates(!showTemplates)}
                    className="text-[11px] text-[#1d9bf0] font-bold hover:underline"
                  >
                    {showTemplates ? "Şablonları Kapat" : "Popüler Şablon Seç 🎭"}
                  </button>
                )}
              </div>

              {/* Meme templates selector grid */}
              {mediaType === "image" && showTemplates && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-1.5 border-b border-dark-border/30 max-h-[160px] overflow-y-auto">
                  {MEME_TEMPLATES.map((temp) => (
                    <button
                      id={`template-btn-${temp.id}`}
                      key={temp.id}
                      type="button"
                      onClick={() => handleSelectTemplate(temp)}
                      className="flex flex-col text-left bg-black border border-dark-border rounded overflow-hidden hover:border-[#1d9bf0] transition group"
                    >
                      <img src={temp.url} alt={temp.name} className="w-full h-12 object-cover" referrerPolicy="no-referrer" />
                      <span className="p-1 text-[9px] font-bold truncate text-text-primary">{temp.name}</span>
                    </button>
                  ))}
                </div>
              )}

              <input
                id="media-url"
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder={mediaType === "image" ? "https://site.com/gorsel.png" : "https://site.com/video.mp4"}
                className="w-full bg-black border border-dark-border rounded-lg px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-[#1d9bf0]"
              />

              {mediaUrl && (
                <div className="pt-1.5 text-center">
                  <p className="text-[9px] text-text-secondary mb-1">Eklenti Önizleme:</p>
                  {mediaType === "image" ? (
                    <img src={mediaUrl} alt="Meme" className="max-h-24 mx-auto rounded border border-dark-border object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-[10px] text-emerald-400 font-bold">✓ Video Bağlantısı Algılandı 🎥</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tags bar - Elegant inline style with hash icon */}
          <div className="flex items-center gap-2 bg-dark-bg/20 rounded-lg py-1">
            <Hash className="w-3.5 h-3.5 text-text-secondary shrink-0" />
            <input
              id="post-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Gündem etiketleri (virgülle ayır: Yazılım, Vize, Pepe)"
              className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-secondary/45 focus:outline-none"
            />
          </div>

          {/* Submit Row: Anon toggle on left, X circular blue Button on right */}
          <div className="flex flex-row items-center justify-between gap-2 border-t border-dark-border/20 pt-3">
            {/* Anonymous Toggle with X style checkbox */}
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-text-secondary hover:text-text-primary transition">
              <input
                id="anonymous-checkbox"
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-dark-bg peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#71767b] after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#1d9bf0] relative border border-dark-border"></div>
              <span className="text-[11px] font-medium">Anonim Gönder</span>
            </label>

            {/* Submit Button */}
            <button
              id="submit-post-btn"
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-full text-xs font-bold bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white flex items-center justify-center gap-1.5 transition duration-200 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Postalanıyor</span>
                </>
              ) : (
                <>
                  <Send className="w-3 h-3" />
                  <span>X-Postala</span>
                </>
              )}
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
