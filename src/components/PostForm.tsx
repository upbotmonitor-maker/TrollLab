import { useState, FormEvent } from "react";
import { Send, Image as ImageIcon, Video, Text, UserCheck, ShieldAlert, Sparkles } from "lucide-react";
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
    // Auto populate some placeholder text if empty to guide the user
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
      // Process tags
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
    <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-md relative">
      <h3 className="font-display font-bold text-lg text-text-primary mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-neon-cyan" />
        Ortamı Trollemek İçin İçerik Paylaş
      </h3>

      {error && (
        <div className="mb-4 p-3 bg-neon-red/10 border border-neon-red/20 text-neon-red rounded-xl text-xs font-mono flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="post-title" className="block text-xs font-mono text-text-secondary uppercase mb-1.5 font-bold">
            Gönderi Başlığı *
          </label>
          <input
            id="post-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 100))}
            placeholder="Örn: Pazartesi sabaha karşı ben 😴"
            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all"
          />
        </div>

        {/* Post Content */}
        <div>
          <label htmlFor="post-content" className="block text-xs font-mono text-text-secondary uppercase mb-1.5 font-bold">
            Gönderi İçeriği *
          </label>
          <textarea
            id="post-content"
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, 800))}
            placeholder="Aklındaki o çılgın trol fikrini, espriyi veya dünkü geyiği buraya yaz..."
            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all resize-none"
          />
        </div>

        {/* Media Type Chooser */}
        <div>
          <span className="block text-xs font-mono text-text-secondary uppercase mb-1.5 font-bold">
            Medya Eki Ekle
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              id="media-text-btn"
              type="button"
              onClick={() => {
                setMediaType("text");
                setMediaUrl("");
              }}
              className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border transition-all ${
                mediaType === "text"
                  ? "bg-neon-blue/10 text-neon-blue border-neon-blue/50"
                  : "bg-dark-bg text-text-secondary border-dark-border hover:border-text-secondary"
              }`}
            >
              <Text className="w-4 h-4" />
              Sadece Metin
            </button>
            <button
              id="media-image-btn"
              type="button"
              onClick={() => setMediaType("image")}
              className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border transition-all ${
                mediaType === "image"
                  ? "bg-neon-cyan/10 text-neon-cyan border-neon-cyan/50"
                  : "bg-dark-bg text-text-secondary border-dark-border hover:border-text-secondary"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Görsel / Meme
            </button>
            <button
              id="media-video-btn"
              type="button"
              onClick={() => setMediaType("video")}
              className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border transition-all ${
                mediaType === "video"
                  ? "bg-neon-red/10 text-neon-red border-neon-red/50"
                  : "bg-dark-bg text-text-secondary border-dark-border hover:border-text-secondary"
              }`}
            >
              <Video className="w-4 h-4" />
              Video URL
            </button>
          </div>
        </div>

        {/* Media Inputs & Templates */}
        {mediaType !== "text" && (
          <div className="space-y-2 p-3.5 bg-dark-bg/50 border border-dark-border/60 rounded-xl">
            <div className="flex items-center justify-between">
              <label htmlFor="media-url" className="block text-xs font-mono text-text-secondary">
                {mediaType === "image" ? "Görsel URL Adresi veya Şablon Seç" : "Video URL Adresi (YouTube, Unsplash, mp4 vb.)"}
              </label>
              {mediaType === "image" && (
                <button
                  id="toggle-templates-btn"
                  type="button"
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="text-xs text-neon-cyan font-semibold hover:underline"
                >
                  {showTemplates ? "Şablonları Kapat" : "Popüler Şablon Seç!"}
                </button>
              )}
            </div>

            {/* Meme templates selector grid */}
            {mediaType === "image" && showTemplates && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-2 border-b border-dark-border/40 mb-2">
                {MEME_TEMPLATES.map((temp) => (
                  <button
                    id={`template-btn-${temp.id}`}
                    key={temp.id}
                    type="button"
                    onClick={() => handleSelectTemplate(temp)}
                    className="flex flex-col text-left bg-dark-bg border border-dark-border rounded-lg overflow-hidden hover:border-neon-cyan transition group"
                  >
                    <img src={temp.url} alt={temp.name} className="w-full h-16 object-cover group-hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                    <span className="p-1 text-[10px] font-bold truncate text-text-primary">{temp.name}</span>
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
              className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-2.5 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all"
            />
            {mediaUrl && (
              <div className="mt-2 text-center">
                <p className="text-[10px] text-text-secondary mb-1">Önizleme:</p>
                {mediaType === "image" ? (
                  <img src={mediaUrl} alt="Meme Önizleme" className="max-h-28 mx-auto rounded-lg border border-dark-border object-contain" referrerPolicy="no-referrer" />
                ) : (
                  <div className="text-xs text-neon-red font-mono font-semibold">Video Bağlantısı Eklendi 🎥</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        <div>
          <label htmlFor="post-tags" className="block text-xs font-mono text-text-secondary uppercase mb-1.5 font-bold">
            Etiketler (Virgülle Ayır)
          </label>
          <input
            id="post-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Örn: Yazılım, Pazartesi, Pepe, Geyik"
            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all"
          />
        </div>

        {/* Footer controls: Anonymous toggle & Submit button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-dark-border/40">
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-text-secondary hover:text-text-primary transition">
            <input
              id="anonymous-checkbox"
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-dark-bg peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-secondary after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-neon-cyan peer-checked:after:bg-slate-900 relative border border-dark-border"></div>
            <div className="flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Anonim Olarak Gönder</span>
            </div>
          </label>

          <button
            id="submit-post-btn"
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-bold bg-neon-blue hover:bg-neon-blue/85 text-white flex items-center justify-center gap-2 shadow-neon-blue transition duration-200 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Gönderiliyor...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Lab'a Postala!</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
