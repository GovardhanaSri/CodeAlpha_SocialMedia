import { navigate } from "../lib/router";
import type { Profile } from "../lib/supabase";

export default function Avatar({
  profile,
  size = 40,
  ring = false,
}: {
  profile: Pick<Profile, "id" | "username" | "avatar_url" | "full_name"> | null;
  size?: number;
  ring?: boolean;
}) {
  const fallback = profile?.username?.[0]?.toUpperCase() ?? "?";

  return (
    <button
      onClick={() => profile && navigate(`/profile/${profile.id}`)}
      className={`shrink-0 rounded-full overflow-hidden bg-brand-100 text-brand-600 font-semibold flex items-center justify-center ${
        ring ? "ring-2 ring-brand-400 ring-offset-2" : ""
      } ${profile ? "cursor-pointer hover:opacity-90" : "cursor-default"}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt={profile.username}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        fallback
      )}
    </button>
  );
}
