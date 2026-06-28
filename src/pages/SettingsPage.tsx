import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";
import { Heart, LogOut, User as UserIcon, Mail, Shield } from "lucide-react";

export default function SettingsPage() {
  const { profile, signOut } = useAuth();

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-extrabold text-ink-900 mb-6">Settings</h1>

      <div className="card p-6 mb-4">
        <h2 className="font-bold text-ink-900 mb-4 flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-brand-500" /> Account
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 py-2 border-b border-ink-100">
            <Mail className="w-4 h-4 text-ink-400" />
            <span className="text-sm text-ink-500">Username</span>
            <span className="ml-auto text-sm font-medium text-ink-800">{profile?.username}</span>
          </div>
          <div className="flex items-center gap-3 py-2 border-b border-ink-100">
            <UserIcon className="w-4 h-4 text-ink-400" />
            <span className="text-sm text-ink-500">Full name</span>
            <span className="ml-auto text-sm font-medium text-ink-800">{profile?.full_name ?? "—"}</span>
          </div>
        </div>
        <button
          onClick={() => navigate(`/profile/${profile?.id ?? ""}`)}
          className="btn-ghost border border-ink-200 w-full py-2.5 text-sm font-semibold mt-4"
        >
          Edit profile
        </button>
      </div>

      <div className="card p-6 mb-4">
        <h2 className="font-bold text-ink-900 mb-2 flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-500" /> About
        </h2>
        <p className="text-sm text-ink-600 leading-relaxed">
          CodeAlpha Social Media Platform — a full-stack social app built with React, Supabase,
          and Tailwind CSS. Features authentication, posts, likes, comments, and follows.
        </p>
        <div className="flex items-center gap-2 mt-4 text-brand-500">
          <Heart className="w-4 h-4 fill-brand-500" />
          <span className="text-sm font-medium">Built with care</span>
        </div>
      </div>

      <button
        onClick={signOut}
        className="w-full card p-4 flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-semibold text-sm">Sign out</span>
      </button>
    </div>
  );
}
