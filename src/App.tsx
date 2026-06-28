import { AuthProvider, useAuth } from "./context/AuthContext";
import { useRoute } from "./lib/router";
import AuthPage from "./pages/AuthPage";
import FeedPage from "./pages/FeedPage";
import ExplorePage from "./pages/ExplorePage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import Sidebar from "./components/Sidebar";
import MobileNav from "./components/MobileNav";
import { Loader2 } from "lucide-react";

function AppContent() {
  const { session, loading } = useAuth();
  const route = useRoute();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-50">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  let page: React.ReactNode;
  switch (route.name) {
    case "explore":
      page = <ExplorePage />;
      break;
    case "profile":
      page = <ProfilePage userId={route.userId} />;
      break;
    case "settings":
      page = <SettingsPage />;
      break;
    case "home":
    default:
      page = <FeedPage />;
  }

  return (
    <div className="min-h-screen bg-ink-100">
      <Sidebar />
      <MobileNav />
      <main className="md:ml-16 lg:ml-64 pb-20 md:pb-0 min-h-screen">
        {page}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
