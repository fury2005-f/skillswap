import { api, useMe, getMode, switchMode, homePath } from "@/lib/api";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import BuyPointsDialog from "@/components/common/BuyPointsDialog";
import { Home, Plus, User, Trophy, Award, Menu, X, ShoppingCart } from "lucide-react";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const pointsButtonClass = `inline-flex items-center gap-2 rounded-full bg-warning/15 px-3 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-warning/25 ${focusRing}`;

const Navbar = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: me } = useMe();
  const user = { points: me?.points ?? 0, name: me?.name ?? "…" };
  const initial = user.name.charAt(0).toUpperCase();

  const logout = async () => {
    await api("/auth/logout", {}).catch(() => {});
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const mode = getMode();
  const navItems = [
    { path: homePath(), label: mode === "mentor" ? "Requests" : "My requests", icon: Home },
    { path: "/sessions", label: "Sessions", icon: Plus },
    { path: "/profile", label: "Profile", icon: User },
    { path: "/leaderboard", label: "Leaderboard", icon: Trophy },
    ...(mode === "mentor" ? [{ path: "/skills", label: "Skill tests", icon: Award }] : []),
  ];

  const modeSwitch = (
    <div role="group" aria-label="View as" className="inline-flex rounded-full border p-0.5 text-sm font-semibold">
      {(["learner", "mentor"] as const).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => mode !== m && switchMode(m)}
          className={`rounded-full px-3 py-1 capitalize ${focusRing} ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
          {m}
        </button>
      ))}
    </div>
  );

  const isActive = (path: string) => location.pathname === path;

  const desktopLinkClass = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium underline-offset-8 transition-colors ${focusRing} ${
      active
        ? "text-foreground underline decoration-accent decoration-2"
        : "text-muted-foreground hover:text-foreground"
    }`;

  const mobileLinkClass = (active: boolean) =>
    `flex items-center gap-3 rounded-md px-3 py-3 text-base font-medium transition-colors ${focusRing} ${
      active ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-secondary"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <nav aria-label="Main" className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to={homePath()}
            className={`flex shrink-0 items-center gap-2 rounded-md ${focusRing}`}
          >
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Award className="h-4 w-4 text-accent" />
            </span>
            <span className="font-['Bricolage_Grotesque',system-ui,sans-serif] text-xl font-extrabold tracking-tight text-foreground">
              SkillSwap
            </span>
          </Link>

          {/* Desktop navigation */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={desktopLinkClass(active)}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Points, logout, avatar, mobile toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {modeSwitch}
            <BuyPointsDialog>
              <button
                type="button"
                className={`hidden sm:inline-flex ${pointsButtonClass}`}
                aria-label={`${user.points} points. Buy more points`}
              >
                <Trophy aria-hidden="true" className="h-4 w-4 text-warning" />
                <span>{user.points} pts</span>
                <ShoppingCart aria-hidden="true" className="h-4 w-4" />
              </button>
            </BuyPointsDialog>

            <Button variant="ghost" size="sm" onClick={logout}>
              Log out
            </Button>

            <div className="hidden items-center gap-2 lg:flex">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground"
              >
                {initial}
              </span>
              <span className="text-sm font-medium text-foreground">{user.name}</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div id="mobile-menu" className="border-t py-4 lg:hidden">
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={mobileLinkClass(active)}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon aria-hidden="true" className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
              <BuyPointsDialog>
                <button
                  type="button"
                  className={pointsButtonClass}
                  aria-label={`${user.points} points. Buy more points`}
                >
                  <Trophy aria-hidden="true" className="h-4 w-4 text-warning" />
                  <span>{user.points} pts</span>
                  <ShoppingCart aria-hidden="true" className="h-4 w-4" />
                </button>
              </BuyPointsDialog>
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground"
                >
                  {initial}
                </span>
                <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
