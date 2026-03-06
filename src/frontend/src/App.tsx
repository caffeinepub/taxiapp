import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import AccessDenied from "./components/AccessDenied";
import AdminPanel from "./components/AdminPanel";
import BookingPage from "./components/BookingPage";
import LandingPage from "./components/LandingPage";
import Navbar from "./components/Navbar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsAdmin, useMyProfile } from "./hooks/useQueries";

type Page = "home" | "booking" | "admin";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const { identity, isInitializing } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: profile } = useMyProfile();
  const { data: isAdmin } = useIsAdmin();

  const navigate = (page: Page) => {
    setCurrentPage(page);
  };

  if (isInitializing) {
    return (
      <div
        data-ocid="loading.loading_state"
        className="min-h-screen hero-bg flex items-center justify-center"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
          <p className="text-muted-foreground font-display text-sm tracking-widest uppercase">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen hero-bg flex flex-col">
      <Navbar
        isLoggedIn={isLoggedIn}
        isAdmin={!!isAdmin}
        currentPage={currentPage}
        onNavigate={navigate}
        profile={profile ?? null}
      />
      <main className="flex-1">
        {!isLoggedIn && <LandingPage onLogin={() => {}} />}
        {isLoggedIn && currentPage === "home" && (
          <BookingPage onNavigate={navigate} />
        )}
        {isLoggedIn && currentPage === "booking" && (
          <BookingPage onNavigate={navigate} />
        )}
        {isLoggedIn &&
          currentPage === "admin" &&
          (isAdmin ? (
            <AdminPanel />
          ) : (
            <AccessDenied onBack={() => navigate("home")} />
          ))}
      </main>
      <footer className="py-6 text-center border-t border-border/50">
        <p className="text-muted-foreground text-sm">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-primary/80 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
      <Toaster richColors position="top-right" />
    </div>
  );
}
