import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";
import { Heart, Home, Compass, User as UserIcon, Bell, LogOut } from "lucide-react";
import NotificationsPanel, { useNotifications } from "./NotificationsPanel";

export default function MobileNav() {
  const { profile, signOut } = useAuth();
  const { notifications, unread, markAllRead } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <>
      {/* Top bar (mobile) */}
      <header className="md:hidden sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-ink-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Heart className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="text-lg font-extrabold">CodeAlpha</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setShowNotifs(true)} className="text-ink-600 p-2 relative">
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>
          <button onClick={signOut} className="text-ink-600 p-2">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Bottom nav (mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-ink-200 flex items-center justify-around py-2">
        <button onClick={() => navigate("/")} className="p-2 text-ink-700">
          <Home className="w-6 h-6" />
        </button>
        <button onClick={() => navigate("/explore")} className="p-2 text-ink-700">
          <Compass className="w-6 h-6" />
        </button>
        <button onClick={() => navigate(`/profile/${profile?.id ?? ""}`)} className="p-2 text-ink-700">
          <UserIcon className="w-6 h-6" />
        </button>
      </nav>

      {showNotifs && (
        <NotificationsPanel
          notifications={notifications}
          unread={unread}
          onClose={() => setShowNotifs(false)}
          onMarkRead={markAllRead}
        />
      )}
    </>
  );
}
