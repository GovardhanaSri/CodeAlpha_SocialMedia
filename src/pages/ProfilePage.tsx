import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import PostCard, { type FeedPost } from "../components/PostCard";
import { navigate } from "../lib/router";
import { formatDate } from "../lib/utils";
import { Loader2, Settings, UserPlus, Check, Grid3x3, Image as ImageIcon, X, Camera } from "lucide-react";
import type { Profile } from "../lib/supabase";

export default function ProfilePage({ userId }: { userId: string }) {
  const { user, profile: me, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<"grid" | "feed">("grid");

  const isOwn = user?.id === userId;

  const loadProfile = useCallback(async () => {
    setLoading(true);
    const { data: prof } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    setProfile(prof as Profile | null);

    const { count: fCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", userId);
    setFollowers(fCount ?? 0);

    const { count: fgCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", userId);
    setFollowing(fgCount ?? 0);

    if (user && !isOwn) {
      const { data: f } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", user.id)
        .eq("following_id", userId)
        .maybeSingle();
      setIsFollowing(!!f);
    }

    // Load posts
    const { data: rawPosts } = await supabase
      .from("posts")
      .select("*, author:profiles!posts_author_id_fkey(*)")
      .eq("author_id", userId)
      .order("created_at", { ascending: false });

    const postIds = (rawPosts ?? []).map((p) => p.id);
    let likeMap = new Map<string, number>();
    if (postIds.length > 0) {
      const { data: likes } = await supabase
        .from("likes")
        .select("post_id, user_id")
        .in("post_id", postIds);
      likes?.forEach((l) => likeMap.set(l.post_id, (likeMap.get(l.post_id) ?? 0) + 1));
    }

    const enriched: FeedPost[] = (rawPosts ?? []).map((p) => ({
      ...p,
      author: p.author,
      likeCount: likeMap.get(p.id) ?? 0,
      commentCount: 0,
      liked: false,
      commentsList: [],
    }));
    setPosts(enriched);
    setLoading(false);
  }, [userId, user?.id, isOwn, user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const toggleFollow = async () => {
    if (!user) return;
    setIsFollowing((f) => !f);
    setFollowers((c) => c + (isFollowing ? -1 : 1));
    if (isFollowing) {
      await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", userId);
    } else {
      await supabase.from("follows").insert({ follower_id: user.id, following_id: userId });
      if (userId !== user.id) {
        await supabase.from("notifications").insert({
          user_id: userId,
          actor_id: user.id,
          type: "follow",
          post_id: null,
        });
      }
    }
  };

  const handleDelete = async (id: string) => {
    setPosts((p) => p.filter((post) => post.id !== id));
    await supabase.from("posts").delete().eq("id", id);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center">
        <p className="text-ink-500">User not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header card */}
      <div className="card p-6 mb-6 animate-slide-up">
        <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
          <Avatar profile={profile} size={96} ring />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 justify-center sm:justify-start">
              <h1 className="text-xl font-extrabold text-ink-900">{profile.username}</h1>
              {isOwn ? (
                <button
                  onClick={() => setEditing(true)}
                  className="btn-ghost border border-ink-200 px-4 py-1.5 text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Settings className="w-4 h-4" /> Edit profile
                </button>
              ) : (
                <button
                  onClick={toggleFollow}
                  className={`px-5 py-1.5 text-sm font-semibold rounded-lg transition-all inline-flex items-center gap-1.5 ${
                    isFollowing
                      ? "bg-ink-100 text-ink-700 hover:bg-ink-200"
                      : "bg-brand-500 text-white hover:bg-brand-600"
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <Check className="w-4 h-4" /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" /> Follow
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex gap-6 mt-4 justify-center sm:justify-start">
              <div>
                <span className="font-bold text-ink-900">{posts.length}</span>{" "}
                <span className="text-ink-500 text-sm">posts</span>
              </div>
              <div>
                <span className="font-bold text-ink-900">{followers}</span>{" "}
                <span className="text-ink-500 text-sm">followers</span>
              </div>
              <div>
                <span className="font-bold text-ink-900">{following}</span>{" "}
                <span className="text-ink-500 text-sm">following</span>
              </div>
            </div>

            {profile.full_name && (
              <p className="font-semibold text-ink-800 mt-4">{profile.full_name}</p>
            )}
            {profile.bio && <p className="text-sm text-ink-600 mt-1 whitespace-pre-wrap">{profile.bio}</p>}
            <p className="text-xs text-ink-400 mt-2">Joined {formatDate(profile.created_at)}</p>
          </div>
        </div>
      </div>

      {/* View toggle */}
      <div className="flex items-center justify-center gap-2 mb-6 border-b border-ink-200 pb-2">
        <button
          onClick={() => setView("grid")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
            view === "grid" ? "text-brand-600 border-b-2 border-brand-500 -mb-2" : "text-ink-500"
          }`}
        >
          <Grid3x3 className="w-4 h-4" /> Grid
        </button>
        <button
          onClick={() => setView("feed")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors ${
            view === "feed" ? "text-brand-600 border-b-2 border-brand-500 -mb-2" : "text-ink-500"
          }`}
        >
          <ImageIcon className="w-4 h-4" /> Feed
        </button>
      </div>

      {/* Posts */}
      {posts.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-ink-500">No posts yet.</p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {posts.map((p) => (
            <button
              key={p.id}
              onClick={() => navigate(`/profile/${userId}`)}
              className="aspect-square rounded-xl overflow-hidden bg-ink-100 group relative"
            >
              {p.image_url ? (
                <img src={p.image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-4">
                  <p className="text-sm text-ink-600 line-clamp-4">{p.content}</p>
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-3 text-white text-sm font-semibold">
                  <span>♥ {p.likeCount}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {editing && isOwn && (
        <EditProfileModal
          profile={me!}
          onClose={() => setEditing(false)}
          onSaved={async () => {
            await refreshProfile();
            await loadProfile();
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

function EditProfileModal({
  profile,
  onClose,
  onSaved,
}: {
  profile: Profile;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [username, setUsername] = useState(profile.username);
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be under 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({
        username: username.trim(),
        full_name: fullName.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl || null,
      })
      .eq("id", profile.id);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">Edit profile</h2>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <Avatar profile={{ ...profile, avatar_url: avatarUrl || null }} size={88} ring />
            <label className="absolute bottom-0 right-0 bg-brand-500 text-white rounded-full p-2 cursor-pointer hover:bg-brand-600 transition-colors shadow-lg">
              <Camera className="w-4 h-4" />
              <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Full name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="input-field resize-none"
              placeholder="Tell us about yourself..."
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-ghost border border-ink-200 flex-1 py-2.5 text-sm font-semibold">
              Cancel
            </button>
            <button onClick={save} disabled={saving} className="btn-primary flex-1 py-2.5 text-sm">
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
