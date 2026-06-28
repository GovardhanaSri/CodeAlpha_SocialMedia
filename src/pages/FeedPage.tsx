import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import CreatePost from "../components/CreatePost";
import PostCard, { type FeedPost } from "../components/PostCard";
import SuggestedUsers from "../components/SuggestedUsers";
import { Loader2, Sparkles } from "lucide-react";

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [trending, setTrending] = useState<FeedPost[]>([]);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    // Get IDs of people the current user follows
    const { data: followRows } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", user!.id);
    const followedIds = (followRows ?? []).map((f) => f.following_id);
    const authorIds = [...followedIds, user!.id];

    // Fetch posts from followed users + self
    const { data: rawPosts, error } = await supabase
      .from("posts")
      .select("*, author:profiles!posts_author_id_fkey(*)")
      .in("author_id", authorIds)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error || !rawPosts) {
      setLoading(false);
      return;
    }

    const postIds = rawPosts.map((p) => p.id);

    // Fetch likes for these posts
    const { data: likes } = await supabase
      .from("likes")
      .select("post_id, user_id")
      .in("post_id", postIds);

    // Fetch comments for these posts
    const { data: comments } = await supabase
      .from("comments")
      .select("*, author:profiles!comments_author_id_fkey(*)")
      .in("post_id", postIds)
      .order("created_at", { ascending: true });

    const likeMap = new Map<string, { user_id: string }[]>();
    likes?.forEach((l) => {
      const arr = likeMap.get(l.post_id) ?? [];
      arr.push({ user_id: l.user_id });
      likeMap.set(l.post_id, arr);
    });

    const commentMap = new Map<string, typeof comments>();
    comments?.forEach((c) => {
      const arr = commentMap.get(c.post_id) ?? [];
      arr.push(c);
      commentMap.set(c.post_id, arr);
    });

    const enriched: FeedPost[] = rawPosts.map((p) => {
      const postLikes = likeMap.get(p.id) ?? [];
      const postComments = commentMap.get(p.id) ?? [];
      return {
        ...p,
        author: p.author,
        likeCount: postLikes.length,
        commentCount: postComments.length,
        liked: postLikes.some((l) => l.user_id === user?.id),
        commentsList: postComments ?? [],
      };
    });

    setPosts(enriched);

    // Trending = top 3 by like count
    const sorted = [...enriched].sort((a, b) => b.likeCount - a.likeCount);
    setTrending(sorted.slice(0, 3));

    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleDelete = async (id: string) => {
    setPosts((p) => p.filter((post) => post.id !== id));
    await supabase.from("posts").delete().eq("id", id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-8">
      {/* Main feed */}
      <div className="flex-1 max-w-2xl mx-auto w-full">
        <CreatePost onPosted={loadPosts} />

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
          </div>
        ) : posts.length === 0 ? (
          <div className="card p-12 text-center">
            <Sparkles className="w-12 h-12 text-brand-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-ink-800 mb-1">Your feed is empty</h3>
            <p className="text-ink-500 text-sm">Create a post or follow people to see their content here.</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} onDelete={handleDelete} />)
        )}
      </div>

      {/* Right sidebar */}
      <div className="hidden xl:block w-80 shrink-0">
        <div className="sticky top-6 space-y-6">
          <SuggestedUsers />
          {trending.length > 0 && (
            <div className="card p-5">
              <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-500" />
                Trending
              </h3>
              <div className="space-y-3">
                {trending.map((p) => (
                  <div key={p.id} className="flex gap-3">
                    {p.image_url ? (
                      <img src={p.image_url} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-brand-100 flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5 text-brand-500" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm text-ink-700 line-clamp-2">{p.content}</p>
                      <p className="text-xs text-ink-400 mt-0.5">
                        {p.likeCount} likes · @{p.author?.username}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
