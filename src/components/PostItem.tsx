import React, { useState, FormEvent } from "react";
import { ThumbsUp, Laugh, AlertCircle, MessageSquare, Bot, Send, Calendar, Play, Heart, Bookmark, Smile } from "lucide-react";
import { Post } from "../types";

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
      setAiError("RWAR! Bu gönderiye zaten kükredim! 🦖");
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
      setAiError(err.message || "Rwar AI kükreyemedi! Dinozor tıkandı 🦖");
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
    <div className="bg-black border-b border-dark-border py-4 px-4 sm:p-5 hover:bg-white/[0.02] transition duration-150 flex gap-3">
      
      {/* Left column: Avatar */}
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center text-xl select-none shrink-0 font-bold">
          {post.author === "Anonim Troll" ? "🎭" : post.author.slice(0, 2).toUpperCase()}
        </div>
      </div>

      {/* Right column: Content & Metadata */}
      <div className="flex-1 min-w-0 space-y-2">
        
        {/* Header row: Name, Handle, Date */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-[#e7e9ea] text-sm hover:underline cursor-pointer">
              {post.author === "Anonim Troll" ? "Anonim Troll" : post.author}
            </span>
            <span className="text-text-secondary text-xs">
              {post.author === "Anonim Troll" ? "@anonim" : `@${post.author.toLowerCase().replace(/\s+/g, "")}`}
            </span>
            <span className="text-text-secondary text-xs">•</span>
            <span className="text-[11px] text-text-secondary" title={formatDate(post.createdAt)}>
              {formatDate(post.createdAt).split(" - ")[0]}
            </span>
          </div>

          {/* Popular badge */}
          {(post.reactions.like + post.reactions.laugh + post.reactions.shock) > 20 && (
            <div className="bg-[#f4212e]/10 text-[#f4212e] border border-[#f4212e]/20 px-2 py-0.5 rounded-full text-[9px] font-bold font-mono">
              🔥 POPÜLER
            </div>
          )}
        </div>

        {/* Post Title */}
        <h4 className="text-sm sm:text-base font-black text-[#e7e9ea] tracking-tight">
          {post.title}
        </h4>

        {/* Post Content */}
        <p className="text-xs sm:text-sm text-[#e7e9ea] leading-relaxed whitespace-pre-line break-words">
          {post.content}
        </p>

        {/* Post Media Attachment */}
        {post.mediaType !== "text" && post.mediaUrl && (
          <div className="mt-2 bg-black border border-dark-border rounded-xl overflow-hidden max-h-80 flex items-center justify-center">
            {post.mediaType === "image" ? (
              <img
                src={post.mediaUrl}
                alt="Meme"
                className="w-full max-h-80 object-cover cursor-pointer hover:opacity-95 transition"
                referrerPolicy="no-referrer"
                onError={(e) => {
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
                    <div className="w-10 h-10 rounded-full bg-neon-red/10 border border-neon-red/30 flex items-center justify-center">
                      <Play className="w-5 h-5 text-neon-red" />
                    </div>
                    <span className="text-xs font-semibold text-text-primary">Ekte Video Bağlantısı Var</span>
                    <a
                      href={post.mediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#1d9bf0] hover:underline font-mono"
                    >
                      Videoyu Yeni Sekmede Oynat ↗
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tags bar */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono font-bold text-[#1d9bf0] hover:underline cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons: Comment, Laugh, Like, Shock, Rwar AI - Sleek Minimalist X style */}
        <div className="flex items-center justify-between text-text-secondary pt-2 border-t border-dark-border/20 max-w-lg">
          
          {/* Reply Button */}
          <button
            id={`toggle-comments-${post.id}`}
            onClick={() => setShowComments(!showComments)}
            className="group flex items-center gap-1.5 hover:text-[#1d9bf0] transition duration-150 cursor-pointer"
          >
            <div className="p-1.5 rounded-full group-hover:bg-[#1d9bf0]/10 transition duration-150">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-xs">{post.comments.length}</span>
          </button>

          {/* Laugh Button (X Green Style like Retweet) */}
          <button
            id={`react-laugh-${post.id}`}
            onClick={() => handleReact("laugh")}
            className={`group flex items-center gap-1.5 transition duration-150 cursor-pointer ${
              localReactions.laugh ? "text-[#00ba7c]" : "hover:text-[#00ba7c]"
            }`}
          >
            <div className={`p-1.5 rounded-full group-hover:bg-[#00ba7c]/10 transition duration-150`}>
              <Laugh className={`w-4 h-4 ${localReactions.laugh ? "fill-[#00ba7c]/20" : ""}`} />
            </div>
            <span className="text-xs font-semibold">{post.reactions.laugh}</span>
          </button>

          {/* Like Button (X Pink/Red style) */}
          <button
            id={`react-like-${post.id}`}
            onClick={() => handleReact("like")}
            className={`group flex items-center gap-1.5 transition duration-150 cursor-pointer ${
              localReactions.like ? "text-[#f4212e]" : "hover:text-[#f4212e]"
            }`}
          >
            <div className={`p-1.5 rounded-full group-hover:bg-[#f4212e]/10 transition duration-150`}>
              <Heart className={`w-4 h-4 ${localReactions.like ? "fill-[#f4212e]" : ""}`} />
            </div>
            <span className="text-xs">{post.reactions.like}</span>
          </button>

          {/* Shock Button (X Yellow/Orange style) */}
          <button
            id={`react-shock-${post.id}`}
            onClick={() => handleReact("shock")}
            className={`group flex items-center gap-1.5 transition duration-150 cursor-pointer ${
              localReactions.shock ? "text-amber-500" : "hover:text-amber-500"
            }`}
          >
            <div className={`p-1.5 rounded-full group-hover:bg-amber-500/10 transition duration-150`}>
              <AlertCircle className={`w-4 h-4 ${localReactions.shock ? "fill-amber-500/20" : ""}`} />
            </div>
            <span className="text-xs">{post.reactions.shock}</span>
          </button>

          {/* Rwar AI Comment Generator */}
          <button
            id={`trigger-rwar-ai-${post.id}`}
            onClick={handleTriggerRwarAi}
            disabled={isAiLoading || hasAiComment}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition border ${
              hasAiComment
                ? "bg-emerald-950/20 text-emerald-600/60 border-emerald-950/40 cursor-not-allowed"
                : "bg-emerald-500/10 hover:bg-emerald-500/20 text-[#00ba7c] border border-[#00ba7c]/30"
            }`}
            title={hasAiComment ? "Rwar AI zaten kükredi!" : "Rwar AI'ı kükret!"}
          >
            <Bot className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{hasAiComment ? "Kükredi" : "Rwar AI"}</span>
          </button>

        </div>

        {/* Expanded Comments Thread - Sleek X comment flow */}
        {showComments && (
          <div className="space-y-3 mt-4 pt-3 border-t border-dark-border/40">
            <div className="flex items-center justify-between">
              <h5 className="text-[10px] font-mono text-text-secondary uppercase tracking-wider font-bold">Yorumlar ({post.comments.length})</h5>
              {aiError && <span className="text-[10px] text-[#f4212e] font-mono">{aiError}</span>}
            </div>

            {/* Rwar AI Generating Comment loader */}
            {isAiLoading && (
              <div className="bg-[#00ba7c]/5 border border-[#00ba7c]/20 rounded-xl p-3 flex items-start gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-[#00ba7c]/10 flex items-center justify-center text-lg shrink-0">
                  🦖
                </div>
                <div className="flex-1 space-y-1">
                  <span className="text-xs font-bold text-[#00ba7c] block">Rwar AI [Troll Bot]</span>
                  <p className="text-xs font-mono text-emerald-400">
                    🦖 Rwar AI klavyeyi çiğneyerek derin derin düşünüyor... (Gemini devrede)
                  </p>
                </div>
              </div>
            )}

            {/* Comments list */}
            {post.comments.length === 0 && !isAiLoading ? (
              <p className="text-xs text-[#71767b] text-center py-2 italic">
                Sessizliği ilk sen boz, bu trole bir yorum fırlat!
              </p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {post.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`flex gap-2.5 p-2.5 rounded-lg border transition ${
                      comment.isAi
                        ? "bg-emerald-950/10 border-emerald-500/20"
                        : "bg-dark-bg/40 border-dark-border/30"
                    }`}
                  >
                    {/* Avatar for comments */}
                    <div className="w-7 h-7 rounded-full bg-dark-border flex items-center justify-center text-xs font-bold select-none shrink-0">
                      {comment.isAi ? "🦖" : comment.author.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold ${comment.isAi ? "text-[#00ba7c]" : "text-[#e7e9ea]"}`}>
                          {comment.isAi ? "Rwar AI" : comment.author}
                          {comment.isAi && (
                            <span className="ml-1 px-1 bg-emerald-500/10 text-[9px] text-[#00ba7c] rounded font-mono font-bold">AI</span>
                          )}
                        </span>
                        <span className="text-[9px] text-text-secondary font-mono">
                          {formatDate(comment.createdAt).split(" - ")[0]}
                        </span>
                      </div>
                      <p className={`text-xs mt-0.5 leading-relaxed break-words ${comment.isAi ? "font-mono text-emerald-300" : "text-text-primary/90"}`}>
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Comment box inline input */}
            <form onSubmit={handleAddComment} className="flex gap-2 pt-1.5">
              <input
                id={`comment-input-${post.id}`}
                type="text"
                required
                value={commentText}
                onChange={(e) => setCommentText(e.target.value.slice(0, 300))}
                placeholder="Yorumunu fırlat..."
                className="flex-1 bg-black border border-dark-border rounded-full px-4 py-2 text-xs text-text-primary focus:outline-none focus:border-[#1d9bf0]"
              />
              <button
                id={`send-comment-${post.id}`}
                type="submit"
                disabled={isSubmittingComment}
                className="px-3 py-1.5 rounded-full bg-[#1d9bf0] text-white hover:bg-[#1a8cd8] text-xs font-bold transition disabled:opacity-50 shrink-0 cursor-pointer"
                title="Gönder"
              >
                Yorumla
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
