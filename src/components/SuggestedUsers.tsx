import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import { navigate } from "../lib/router";
import { UserPlus, Check } from "lucide-react";
import type { Profile } from "../lib/supabase";

export default function SuggestedUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [following, setFollowing] = useState<Set<string>>(new Set());

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      // Get users I follow
      const { data: myFollows } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id);
      const followedIds = new Set((myFollows ?? []).map((f) => f.following_id));
      followedIds.add(user.id);
      setFollowing(followedIds);

      // Get suggested users (not me, not already following)
      const { data: allUsers } = await supabase
        .from("profiles")
        .select("*")
        .neq("id", user.id)
        .limit(10);

      const suggested = (allUsers ?? []).filter((u) => !followedIds.has(u.id)).slice(0, 5);
      setUsers(suggested);
    };
    load();
  }, [user?.id]);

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
    setUsers((prev) => prev.filter((u) => u.id !== targetId));
  };

  if (users.length === 0) return null;

  return (
    <div className="card p-5">
      <h3 className="font-bold text-ink-900 mb-4">Suggested for you</h3>
      <div className="space-y-4">
        {users.map((u) => (
          <div key={u.id} className="flex items-center gap-3">
            <Avatar profile={u} size={40} />
            <div className="flex-1 min-w-0">
              <button
                onClick={() => navigate(`/profile/${u.id}`)}
                className="text-sm font-semibold text-ink-900 hover:text-brand-600 truncate block"
              >
                {u.username}
              </button>
              <p className="text-xs text-ink-400 truncate">{u.full_name ?? u.username}</p>
            </div>
            <button
              onClick={() => toggleFollow(u.id)}
              className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
                following.has(u.id)
                  ? "bg-ink-100 text-ink-700"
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
    </div>
  );
}
