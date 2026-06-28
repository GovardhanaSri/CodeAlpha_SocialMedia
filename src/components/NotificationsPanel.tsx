import { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import { navigate } from "../lib/router";
import { Bell, Heart, MessageCircle, UserPlus, X } from "lucide-react";
import type { Notification } from "../lib/supabase";
import { timeAgo } from "../lib/utils";

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("*, actor:profiles!notifications_actor_id_fkey(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);
    const rows = (data ?? []) as Notification[];
    setNotifications(rows);
    setUnread(rows.filter((n) => !n.read).length);
  }, [user?.id]);

  useEffect(() => {
    load();
    if (!user) return;
    const channel = supabase
      .channel("notifications:" + user.id)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        () => load()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load, user?.id]);

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  return { notifications, unread, markAllRead, reload: load };
}

function NotifIcon({ type }: { type: Notification["type"] }) {
  if (type === "like") return <Heart className="w-3.5 h-3.5 text-red-500" />;
  if (type === "comment") return <MessageCircle className="w-3.5 h-3.5 text-brand-500" />;
  return <UserPlus className="w-3.5 h-3.5 text-green-500" />;
}

function notifText(n: Notification) {
  if (n.type === "like") return "liked your post";
  if (n.type === "comment") return "commented on your post";
  return "started following you";
}

type Props = {
  notifications: Notification[];
  unread: number;
  onClose: () => void;
  onMarkRead: () => void;
};

export default function NotificationsPanel({ notifications, unread, onClose, onMarkRead }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative ml-auto md:ml-16 lg:ml-64 mt-0 w-full max-w-sm bg-white shadow-2xl flex flex-col h-full">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100 shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-ink-700" />
            <h2 className="font-bold text-ink-900">Notifications</h2>
            {unread > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                {unread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={onMarkRead}
                className="text-xs text-brand-600 font-semibold hover:text-brand-700"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="text-ink-400 hover:text-ink-700 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <Bell className="w-12 h-12 text-ink-200 mb-3" />
              <p className="text-ink-500 font-medium">No notifications yet</p>
              <p className="text-ink-400 text-sm mt-1">
                When someone likes, comments, or follows you, it shows up here.
              </p>
            </div>
          ) : (
            <div>
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    if (n.type === "follow") navigate(`/profile/${n.actor_id}`);
                    else if (n.post_id) navigate(`/profile/${n.actor_id}`);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-5 py-3.5 hover:bg-ink-50 transition-colors text-left border-b border-ink-50 ${
                    !n.read ? "bg-brand-50/60" : ""
                  }`}
                >
                  <div className="relative shrink-0">
                    <Avatar profile={n.actor ?? null} size={40} />
                    <span className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                      <NotifIcon type={n.type} />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-900">
                      <span className="font-semibold">{n.actor?.username ?? "someone"}</span>{" "}
                      <span className="text-ink-600">{notifText(n)}</span>
                    </p>
                    <p className="text-xs text-ink-400 mt-0.5">{timeAgo(n.created_at)}</p>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
