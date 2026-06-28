import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../lib/router";
import { Heart, Home, Compass, LogOut, Settings, User as UserIcon, Bell } from "lucide-react";
import NotificationsPanel, { useNotifications } from "./NotificationsPanel";

export default function Sidebar() {
  const { profile, signOut } = useAuth();
  const { notifications, unread, markAllRead } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);

  const navItem = (icon: React.ReactNode, label: string, path: string, active: boolean) => (
    <button
      onClick={() => navigate(path)}
      className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 w-full text-left ${
        active
          ? "bg-brand-50 text-brand-700 font-semibold"
          : "text-ink-700 hover:bg-ink-100"
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="hidden lg:block">{label}</span>
    </button>
  );

  return (
    <>
      <aside className="hidden md:flex flex-col w-16 lg:w-64 fixed left-0 top-0 h-screen border-r border-ink-200 bg-white px-3 py-6 z-30">
        <div className="px-1 mb-8 flex items-center gap-2">
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="hidden lg:block text-xl font-extrabold tracking-tight">CodeAlpha</span>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {navItem(<Home className="w-6 h-6" />, "Home", "/", window.location.hash === "" || window.location.hash === "#/")}
          {navItem(<Compass className="w-6 h-6" />, "Explore", "/explore", window.location.hash === "#/explore")}
          {navItem(
            <UserIcon className="w-6 h-6" />,
            "Profile",
            `/profile/${profile?.id ?? ""}`,
            window.location.hash.startsWith("#/profile/")
          )}

          {/* Notifications button */}
          <button
            onClick={() => setShowNotifs(true)}
            className="flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 w-full text-left text-ink-700 hover:bg-ink-100 relative"
          >
            <span className="shrink-0 relative">
              <Bell className="w-6 h-6" />
              {unread > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </span>
            <span className="hidden lg:block">Notifications</span>
            {unread > 0 && (
              <span className="hidden lg:block ml-auto bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 leading-none">
                {unread}
              </span>
            )}
          </button>

          {navItem(<Settings className="w-6 h-6" />, "Settings", "/settings", window.location.hash === "#/settings")}
        </nav>

        <button
          onClick={signOut}
          className="flex items-center gap-4 px-4 py-3 rounded-xl text-ink-700 hover:bg-red-50 hover:text-red-600 transition-all duration-200 w-full text-left"
        >
          <LogOut className="w-6 h-6 shrink-0" />
          <span className="hidden lg:block">Sign out</span>
        </button>
      </aside>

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
