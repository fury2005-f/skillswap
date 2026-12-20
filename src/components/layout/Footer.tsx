import { Link, useLocation } from "react-router-dom";
import { Home, Plus, User, Award } from "lucide-react";
import { getMode, homePath } from "@/lib/api";

const Footer = () => {
  const location = useLocation();

  const footerItems = [
    { path: homePath(), label: "Home", icon: Home },
    getMode() === "mentor"
      ? { path: "/skills", label: "Skill tests", icon: Award }
      : { path: "/create-post", label: "Create Post", icon: Plus },
    { path: "/profile", label: "Profile", icon: User },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <footer className="fixed inset-x-0 bottom-0 z-50 border-t bg-card lg:hidden">
      <nav aria-label="Mobile" className="mx-auto grid h-16 max-w-md grid-cols-3">
        {footerItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-[current=page]:text-foreground"
            >
              <span
                className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-accent text-accent-foreground" : ""
                }`}
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </footer>
  );
};

export default Footer;
