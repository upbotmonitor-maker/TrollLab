import React, { useState, FormEvent } from "react";
import { ThumbsUp, Laugh, AlertCircle, MessageSquare, Bot, Send, Calendar, User, Play, Video as VideoIcon } from "lucide-react";
import { Post, Comment } from "../types";

interface PostItemProps {
  post: Post;
  currentUsername: string;
  onPostUpdated: (updatedPost: Post) => void;
}

export default function PostItem({ post, currentUsername, onPostUpdated }: PostItemProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [aiError, setAiError] = useState("");

  const hasAiComment = post.comments.some(c => c.isAi || c.author === "Rwar AI" || c.author === "@Rwar AI");

  // Get user's local reactions from localStorage
  const getLocalReactions = (): { like: boolean; laugh: boolean; shock: boolean } => {
    try {
      const saved = localStorage.getItem("troll_my_reactions");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed[post.id]) {
          return {
            like: !!parsed[post.id].like,
            laugh: !!parsed[post.id].laugh,
            shock: !!parsed[post.id].shock,
          };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return { like: false, laugh: false, shock: false };
  };

  const [localReactions, setLocalReactions] = useState(getLocalReactions());

  // React action
  const handleReact = async (type: "like" | "laugh" | "shock") => {
    try {
      const wasReacted = localReactions[type];
      const action = wasReacted ? "remove" : "add";

      // Optimistic UI update
      const updatedPost = { ...post };
      if (wasReacted) {
        updatedPost.reactions[type] = Math.max(0, updatedPost.reactions[type] - 1);
      } else {
        updatedPost.reactions[type]++;
      }
      onPostUpdated(updatedPost);

      // Save to local reactions state
      const nextReactions = { ...localReactions, [type]: !wasReacted };
      setLocalReactions(nextReactions);

      // Save to localStorage
      try {
        const saved = localStorage.getItem("troll_my_reactions");
        const parsed = saved ? JSON.parse(saved) : {};
        parsed[post.id] = nextReactions;
        localStorage.setItem("troll_my_reactions", JSON.stringify(parsed));
      } catch (e) {
        console.error(e);
      }

      const response = await fetch(`/api/posts/${post.id}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, action })
      });

      if (response.ok) {
        const freshPost = await response.json();
        onPostUpdated(freshPost);
      }
    } catch (err) {
      console.error("Tepki gönderilirken hata oluştu:", err);
    }
  };

  // Submit standard comment
  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: currentUsername,
          text: commentText.trim()
        })
      });

      if (response.ok) {
        const updatedPost = await response.json();
        onPostUpdated(updatedPost);
        setCommentText("");
        setShowComments(true);
      }
    } catch (err) {
      console.error("Yorum gönderilemedi:", err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Trigger Rwar AI Dino Comment
  const handleTriggerRwarAi = async () => {
    if (hasAiComment) {
      setAiError("RWAR! Bu gönderiye zaten kükredim! Dinozorlar aynı postu iki kere çiğnemez 🦖.");
      return;
    }

    setIsAiLoading(true);
    setAiError("");
    setShowComments(true);

    try {
      const response = await fetch(`/api/posts/${post.id}/rwar-ai`, {
        method: "POST"
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Boğazım düğümlendi valla!");
      }

      const updatedPost = await response.json();
      onPostUpdated(updatedPost);
    } catch (err: any) {
      setAiError(err.message || "Rwar AI kükreyemedi! İnternet kablolarını çiğniyor olabilir 🦖");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Format date helper
  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) + " - " + date.toLocaleDateString("tr-TR");
    } catch {
      return "Az önce";
    }
  };

  // Check if media URL is a standard video or image
  const isYoutube = (url?: string) => {
    if (!url) return false;
    return url.includes("youtube.com") || url.includes("youtu.be");
  };

  return (
    <div className="bg-dark-card border border-dark-border/80 rounded-2xl p-5 hover:border-dark-border transition duration-200 relative">
      
      {/* Post Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-dark-bg border border-dark-border flex items-center justify-center font-mono font-bold text-base text-neon-cyan">
            {post.author === "Anonim Troll" ? "🎭" : post.author.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <span className="font-mono font-bold text-xs text-text-primary block">
              @{post.author}
            </span>
            <span className="text-[10px] text-text-secondary flex items-center gap-1">
              <Calendar className="w-3 h-3 text-neon-cyan/60" />
              {formatDate(post.createdAt)}
            </span>
          </div>
        </div>

        {/* Display Badge for Hot Posts */}
        {(post.reactions.like + post.reactions.laugh + post.reactions.shock) > 20 && (
          <div className="bg-gradient-to-r from-neon-red/20 to-orange-500/20 text-neon-red border border-neon-red/30 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold animate-pulse">
            🔥 POPÜLER TROLL
          </div>
        )}
      </div>

      {/* Post Title */}
      <h4 className="text-base font-display font-bold text-text-primary tracking-wide mb-2">
        {post.title}
      </h4>

      {/* Post Content */}
      <p className="text-sm text-text-primary/90 leading-relaxed whitespace-pre-line mb-4 font-sans">
        {post.content}
      </p>

      {/* Post Media Attachment */}
      {post.mediaType !== "text" && post.mediaUrl && (
        <div className="mb-4 bg-dark-bg border border-dark-border/40 rounded-xl overflow-hidden max-h-80 flex items-center justify-center">
          {post.mediaType === "image" ? (
            <img
              src={post.mediaUrl}
              alt="Meme"
              className="w-full max-h-80 object-cover cursor-pointer hover:opacity-95 transition"
              referrerPolicy="no-referrer"
              onError={(e) => {
                // Fallback image if source is broken
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&auto=format&fit=crop&q=60";
              }}
            />
          ) : (
            <div className="w-full p-4 flex flex-col items-center justify-center min-h-[160px] text-center">
              {isYoutube(post.mediaUrl) ? (
                <div className="w-full aspect-video">
                  <iframe
                    src={post.mediaUrl.replace("watch?v=", "embed/")}
                    title="Video Embed"
                    className="w-full h-full rounded-lg"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-neon-red/10 border border-neon-red/30 flex items-center justify-center">
                    <Play className="w-6 h-6 text-neon-red" />
                  </div>
                  <span className="text-xs font-semibold text-text-primary">Ekte Video Bağlantısı Var</span>
                  <a
                    href={post.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-neon-cyan hover:underline font-mono"
                  >
                    Videoyu Yeni Sekmede Oynat ↗
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tags Grid */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {post.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-mono font-semibold bg-dark-bg text-text-secondary border border-dark-border/60 px-2 py-0.5 rounded-md"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Action Buttons: Reactions, Comments, and Rwar AI */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-b border-dark-border/40 py-2.5 my-3">
        
        {/* Reactions group */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            id={`react-like-${post.id}`}
            onClick={() => handleReact("like")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
              localReactions.like
                ? "bg-neon-blue/20 text-neon-blue border-neon-blue/60 shadow-md shadow-neon-blue/10"
                : "bg-dark-bg text-text-secondary border-dark-border/40 hover:bg-neon-blue/10 hover:text-neon-blue"
            }`}
            title="Troll Beğendi"
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${localReactions.like ? "fill-neon-blue" : ""}`} />
            <span>{post.reactions.like}</span>
          </button>

          <button
            id={`react-laugh-${post.id}`}
            onClick={() => handleReact("laugh")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
              localReactions.laugh
                ? "bg-neon-cyan/25 text-neon-cyan border-neon-cyan/60 shadow-md shadow-neon-cyan/15 font-extrabold"
                : "bg-dark-bg text-text-secondary border-dark-border/40 hover:bg-neon-cyan/10 hover:text-neon-cyan"
            }`}
            title="Kahkaha (Yarıldım)"
          >
            <Laugh className={`w-3.5 h-3.5 ${localReactions.laugh ? "fill-neon-cyan" : ""}`} />
            <span>{post.reactions.laugh}</span>
          </button>

          <button
            id={`react-shock-${post.id}`}
            onClick={() => handleReact("shock")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition active:scale-95 ${
              localReactions.shock
                ? "bg-neon-red/20 text-neon-red border-neon-red/60 shadow-md shadow-neon-red/10"
                : "bg-dark-bg text-text-secondary border-dark-border/40 hover:bg-neon-red/10 hover:text-neon-red"
            }`}
            title="Şaşırdım (Hadi canım!)"
          >
            <AlertCircle className={`w-3.5 h-3.5 ${localReactions.shock ? "fill-neon-red/10 text-neon-red" : ""}`} />
            <span>{post.reactions.shock}</span>
          </button>
        </div>

        {/* Comment count and Rwar AI Triggers */}
        <div className="flex items-center justify-end gap-2">
          
          <button
            id={`toggle-comments-${post.id}`}
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-text-secondary hover:text-text-primary hover:bg-dark-bg transition shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{post.comments.length} Yorum</span>
          </button>

          {/* Rwar AI Comment Generator */}
          <button
            id={`trigger-rwar-ai-${post.id}`}
            onClick={handleTriggerRwarAi}
            disabled={isAiLoading || hasAiComment}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 border ${
              hasAiComment
                ? "bg-slate-800/40 text-slate-500 border-slate-700/50 cursor-not-allowed"
                : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-neon-cyan/10"
            }`}
            title={hasAiComment ? "Rwar AI bu gönderiye zaten yorum yaptı!" : "Rwar AI'ın bu gönderiyi yorumlamasını iste!"}
          >
            <Bot className={`w-3.5 h-3.5 ${hasAiComment ? "text-slate-500" : "text-emerald-400"}`} />
            <span>{hasAiComment ? "Kükredi 🦖" : "Rwar AI'a Yorumlat! 🦖"}</span>
          </button>

        </div>
      </div>

      {/* Expanded Comments Thread */}
      {showComments && (
        <div className="space-y-3.5 mt-4 pt-2">
          <div className="flex items-center justify-between mb-2">
            <h5 className="text-xs font-mono text-text-secondary uppercase tracking-wider font-semibold">Yorum Akışı ({post.comments.length})</h5>
            {aiError && <span className="text-[10px] text-neon-red font-mono">{aiError}</span>}
          </div>

          {/* Rwar AI Loading State */}
          {isAiLoading && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3.5 flex items-start gap-2.5 animate-pulse shadow-neon-cyan/5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-xl shrink-0">
                🦖
              </div>
              <div className="flex-1 space-y-2">
                <span className="text-xs font-bold text-emerald-400 block font-mono">Rwar AI [Troll Bot]</span>
                <p className="text-xs font-mono text-emerald-400">
                  🦖 Rwar AI derin derin kükreyerek klavyeye basıyor... 🌋 (Gemini Düşünüyor...)
                </p>
              </div>
            </div>
          )}

          {/* Comments list */}
          {post.comments.length === 0 && !isAiLoading ? (
            <p className="text-xs text-text-secondary/60 text-center py-2 italic font-sans">
              Henüz buralarda hiç ses yok. İlk trolleme yorumunu sen patlat!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {post.comments.map((comment) => (
                <div
                  key={comment.id}
                  className={`rounded-xl p-3 border transition ${
                    comment.isAi
                      ? "bg-emerald-950/20 border-emerald-500/30 shadow-neon-cyan/5"
                      : "bg-dark-bg/60 border-dark-border/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[11px] font-bold font-mono ${comment.isAi ? "text-emerald-400" : "text-text-primary"}`}>
                      {comment.isAi ? "🦖 @Rwar AI" : `@${comment.author}`}
                      {comment.isAi && (
                        <span className="ml-1 px-1 bg-emerald-500/20 border border-emerald-500/30 text-[9px] text-emerald-400 rounded">BOT</span>
                      )}
                    </span>
                    <span className="text-[9px] text-text-secondary font-mono">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${comment.isAi ? "font-mono text-emerald-300" : "text-text-primary/90"}`}>
                    {comment.text}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* New Comment Input form */}
          <form onSubmit={handleAddComment} className="flex gap-2 mt-2">
            <input
              id={`comment-input-${post.id}`}
              type="text"
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value.slice(0, 300))}
              placeholder="Görüşünü bildir, espri yap..."
              className="flex-1 bg-dark-bg border border-dark-border/60 rounded-xl px-4 py-2 text-xs text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition"
            />
            <button
              id={`send-comment-${post.id}`}
              type="submit"
              disabled={isSubmittingComment}
              className="px-3 py-2 rounded-xl bg-dark-border border border-dark-border hover:border-text-secondary text-text-primary transition disabled:opacity-50 shrink-0"
              title="Yorum Gönder"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
