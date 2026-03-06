import { Button } from "@/components/ui/button";
import {
  Car,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import type { User } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

type Page = "home" | "booking" | "admin";

interface NavbarProps {
  isLoggedIn: boolean;
  isAdmin: boolean;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  profile: User | null;
}

export default function Navbar({
  isLoggedIn,
  isAdmin,
  currentPage,
  onNavigate,
  profile,
}: NavbarProps) {
  const { login, clear, isLoggingIn } = useInternetIdentity();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 group"
            data-ocid="nav.link"
          >
            <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center taxi-glow-sm group-hover:bg-primary/30 transition-all">
              <Car className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">
              <span className="gradient-text">Fast</span>
              <span className="text-foreground">Go</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2">
            {isLoggedIn && (
              <>
                <button
                  type="button"
                  data-ocid="nav.book_ride_link"
                  onClick={() => onNavigate("booking")}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    currentPage === "booking"
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  Book Ride
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    data-ocid="nav.admin_panel_link"
                    onClick={() => onNavigate("admin")}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === "admin"
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Admin Panel
                  </button>
                )}
                {profile && (
                  <span className="text-sm text-muted-foreground px-2">
                    Hi,{" "}
                    <span className="text-foreground font-medium">
                      {profile.name}
                    </span>
                  </span>
                )}
              </>
            )}

            {isLoggedIn ? (
              <Button
                data-ocid="nav.logout_button"
                variant="outline"
                size="sm"
                onClick={clear}
                className="border-border/70 hover:border-destructive/50 hover:text-destructive gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            ) : (
              <Button
                data-ocid="nav.login_button"
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-1.5 taxi-glow-sm"
              >
                <LogIn className="w-4 h-4" />
                {isLoggingIn ? "Connecting..." : "Login"}
              </Button>
            )}
          </nav>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t border-border/50 space-y-1">
            {isLoggedIn && (
              <>
                <button
                  type="button"
                  data-ocid="nav.book_ride_link"
                  onClick={() => {
                    onNavigate("booking");
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-secondary transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  Book Ride
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    data-ocid="nav.admin_panel_link"
                    onClick={() => {
                      onNavigate("admin");
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-secondary transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Admin Panel
                  </button>
                )}
              </>
            )}
            {isLoggedIn ? (
              <button
                type="button"
                data-ocid="nav.logout_button"
                onClick={() => {
                  clear();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            ) : (
              <button
                type="button"
                data-ocid="nav.login_button"
                onClick={() => {
                  login();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Login
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
