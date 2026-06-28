import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import { timeAgo } from "../lib/utils";
import { navigate } from "../lib/router";
import { Heart, MessageCircle, Trash2, Send, Loader2 } from "lucide-react";
import type { Post, Comment } from "../lib/supabase";

type FeedPost = Post & {
  likeCount: number;
  commentCount: number;
  liked: boolean;
  commentsList: Comment[];
};

export default function PostCard({
  post,
  onDelete,
}: {
  post: FeedPost;
  onDelete: (id: string) => void;
}) {
  const { user, profile } = useAuth();
  const [liked, setLiked] = useState(post.liked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.commentsList);
  const [commentText, setCommentText] = useState("");
  const [commenting, setCommenting] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);

  const toggleLike = async () => {
    if (!user) return;
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((c) => c + (wasLiked ? -1 : 1));
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 400);

    if (wasLiked) {
      await supabase.from("likes").delete().eq("post_id", post.id).eq("user_id", user.id);
    } else {
      await supabase.from("likes").insert({ post_id: post.id, user_id: user.id });
      if (post.author_id !== user.id) {
        await supabase.from("notifications").insert({
          user_id: post.author_id,
          actor_id: user.id,
          type: "like",
          post_id: post.id,
        });
      }
    }
  };

  const submitComment = async () => {
    if (!commentText.trim() || !user) return;
    setCommenting(true);
    const { data, error } = await supabase
      .from("comments")
      .insert({ post_id: post.id, content: commentText.trim() })
      .select("id, post_id, author_id, content, created_at")
      .single();
    if (!error && data) {
      const newComment: Comment = {
        ...data,
        author: profile ?? undefined,
      };
      setComments((c) => [...c, newComment]);
      if (post.author_id !== user.id) {
        await supabase.from("notifications").insert({
          user_id: post.author_id,
          actor_id: user.id,
          type: "comment",
          post_id: post.id,
        });
      }
      setCommentText("");
    }
    setCommenting(false);
  };

  const deleteComment = async (commentId: string) => {
    setComments((c) => c.filter((cm) => cm.id !== commentId));
    await supabase.from("comments").delete().eq("id", commentId);
  };

  const isOwn = user?.id === post.author_id;

  return (
    <article className="card mb-6 animate-slide-up overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Avatar profile={post.author ?? null} size={40} />
          <div>
            <button
              onClick={() => post.author && navigate(`/profile/${post.author.id}`)}
              className="font-semibold text-ink-900 text-sm hover:text-brand-600 transition-colors"
            >
              {post.author?.username ?? "unknown"}
            </button>
            <p className="text-xs text-ink-400">{timeAgo(post.created_at)}</p>
          </div>
        </div>
        {isOwn && (
          <button
            onClick={() => onDelete(post.id)}
            className="text-ink-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Content */}
      {post.content && (
        <p className="px-4 pb-3 text-[15px] leading-relaxed text-ink-800 whitespace-pre-wrap">
          {post.content}
        </p>
      )}

      {post.image_url && (
        <div className="w-full bg-ink-100 max-h-[600px] overflow-hidden">
          <img src={post.image_url} alt="post" className="w-full object-cover" referrerPolicy="no-referrer" />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 px-2 py-2">
        <button
          onClick={toggleLike}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
            liked ? "text-brand-600" : "text-ink-600 hover:text-brand-600"
          }`}
        >
          <Heart className={`w-5 h-5 ${liked ? "fill-brand-500" : ""} ${heartAnim ? "animate-heart-pop" : ""}`} />
          <span className="text-sm font-medium">{likeCount}</span>
        </button>
        <button
          onClick={() => setShowComments((s) => !s)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-ink-600 hover:text-brand-600 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{comments.length}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="px-4 pb-4 pt-2 border-t border-ink-100 animate-fade-in">
          <div className="space-y-3 max-h-64 overflow-y-auto py-2">
            {comments.length === 0 && (
              <p className="text-sm text-ink-400 text-center py-4">No comments yet. Be the first!</p>
            )}
            {comments.map((c) => (
              <div key={c.id} className="flex gap-2 group">
                <Avatar profile={c.author ?? null} size={28} />
                <div className="flex-1 bg-ink-50 rounded-xl px-3 py-2">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => c.author && navigate(`/profile/${c.author.id}`)}
                      className="text-xs font-semibold text-ink-800 hover:text-brand-600"
                    >
                      {c.author?.username ?? "unknown"}
                    </button>
                    {user?.id === c.author_id && (
                      <button
                        onClick={() => deleteComment(c.id)}
                        className="opacity-0 group-hover:opacity-100 text-ink-400 hover:text-red-500 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-ink-700 mt-0.5">{c.content}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitComment()}
              placeholder="Add a comment..."
              className="flex-1 bg-ink-50 border border-ink-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            <button
              onClick={submitComment}
              disabled={commenting || !commentText.trim()}
              className="text-brand-600 hover:text-brand-700 disabled:opacity-40 p-2"
            >
              {commenting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export type { FeedPost };
