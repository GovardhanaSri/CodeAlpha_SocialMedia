import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import { navigate } from "../lib/router";
import { Search, UserPlus, Check, Loader2, Users } from "lucide-react";
import type { Profile } from "../lib/supabase";

export default function ExplorePage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [loading] = useState(false);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      const { data: myFollows } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id);
      setFollowing(new Set((myFollows ?? []).map((f) => f.following_id)));

      const { data: users } = await supabase
        .from("profiles")
        .select("*")
        .neq("id", user.id)
        .order("created_at", { ascending: false });
      setAllUsers(users ?? []);
      setResults(users ?? []);
    };
    load();
  }, [user?.id]);

  const doSearch = (q: string) => {
    setQuery(q);
    if (!q.trim()) {
      setResults(allUsers);
      return;
    }
    const lower = q.toLowerCase();
    setResults(
      allUsers.filter(
        (u) =>
          u.username.toLowerCase().includes(lower) ||
          (u.full_name ?? "").toLowerCase().includes(lower)
      )
    );
  };

  const toggleFollow = async (targetId: string) => {
    const isFollowing = following.has(targetId);
    setFollowing((prev) => {
      const next = new Set(prev);
      if (isFollowing) next.delete(targetId);
      else next.add(targetId);
      return next;
    });
    if (isFollowing) {
      await supabase.from("follows").delete().eq("follower_id", user!.id).eq("following_id", targetId);
    } else {
      await supabase.from("follows").insert({ follower_id: user!.id, following_id: targetId });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-extrabold text-ink-900 mb-1">Explore</h1>
      <p className="text-ink-500 text-sm mb-6">Discover people on CodeAlpha.</p>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
        <input
          value={query}
          onChange={(e) => doSearch(e.target.value)}
          placeholder="Search by username or name..."
          className="input-field pl-12"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
        </div>
      ) : results.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-10 h-10 text-ink-300 mx-auto mb-3" />
          <p className="text-ink-500">No users found.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {results.map((u) => (
            <div key={u.id} className="card p-4 flex items-center gap-3 animate-fade-in">
              <Avatar profile={u} size={48} />
              <div className="flex-1 min-w-0">
                <button
                  onClick={() => navigate(`/profile/${u.id}`)}
                  className="text-sm font-semibold text-ink-900 hover:text-brand-600 truncate block"
                >
                  {u.username}
                </button>
                <p className="text-xs text-ink-400 truncate">{u.full_name ?? u.username}</p>
                {u.bio && <p className="text-xs text-ink-500 truncate mt-0.5">{u.bio}</p>}
              </div>
              <button
                onClick={() => toggleFollow(u.id)}
                className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all shrink-0 ${
                  following.has(u.id)
                    ? "bg-ink-100 text-ink-700 hover:bg-ink-200"
                    : "bg-brand-500 text-white hover:bg-brand-600"
                }`}
              >
                {following.has(u.id) ? (
                  <>
                    <Check className="w-3 h-3" /> Following
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3 h-3" /> Follow
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
