import { Link } from "@tanstack/react-router";
import { Heart, LayoutDashboard, GraduationCap, Menu, Plus, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "./brand";
import { useAppStore } from "@/lib/app-store";

const navItems = [
  { to: "/", label: "בית" },
  { to: "/recipes", label: "כל המתכונים" },
  { to: "/learn", label: "למידה חכמה" },
  { to: "/gallery", label: "גלריה" },
  { to: "/about", label: "אודות" },
  { to: "/contact", label: "צור קשר" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { favoriteIds, session, profile } = useAppStore();
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-5 px-5 sm:px-8 lg:px-10">
        <Brand />
        <nav className="mr-auto hidden items-center gap-1 lg:flex" aria-label="ניווט ראשי">
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} activeOptions={{ exact: item.to === "/" }} activeProps={{ className: "bg-secondary text-primary" }} className="rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-primary">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mr-auto flex items-center gap-2 lg:mr-0">
          <Link to="/favorites" aria-label={`מועדפים, ${favoriteIds.length} מתכונים`} className="relative hidden size-10 place-items-center rounded-full text-primary transition-colors hover:bg-secondary sm:grid">
            <Heart className="size-5" />
            {favoriteIds.length > 0 ? <span className="absolute -left-0.5 -top-0.5 grid min size-5 min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-terracotta-foreground">{favoriteIds.length}</span> : null}
          </Link>
          <Link to="/add-recipe" className="hidden h-10 items-center gap-2 rounded-full bg-terracotta px-4 text-sm font-bold text-terracotta-foreground shadow-sm transition hover:bg-terracotta/90 md:inline-flex">
            <Plus className="size-4" />הוספת מתכון
          </Link>
          <Link to={session ? "/profile" : "/login"} className="hidden h-10 items-center gap-2 rounded-full border border-primary/20 px-3.5 text-sm font-bold text-primary transition-colors hover:bg-secondary sm:inline-flex">
            <UserRound className="size-4" />{session ? profile.displayName : "התחברות"}
          </Link>
          <button type="button" onClick={() => setOpen((value) => !value)} className="grid size-10 place-items-center rounded-full bg-secondary text-primary lg:hidden" aria-label={open ? "סגירת תפריט" : "פתיחת תפריט"} aria-expanded={open}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-border bg-background px-5 pb-6 pt-3 shadow-soft lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col" aria-label="ניווט לנייד">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="border-b border-border/60 py-3.5 font-semibold text-foreground">{item.label}</Link>
            ))}
            <Link to="/my-recipes" onClick={() => setOpen(false)} className="border-b border-border/60 py-3.5 font-semibold">המתכונים שלי</Link>
            <Link to="/favorites" onClick={() => setOpen(false)} className="border-b border-border/60 py-3.5 font-semibold">המועדפים שלי ({favoriteIds.length})</Link>
            <Link to={session ? "/profile" : "/login"} onClick={() => setOpen(false)} className="border-b border-border/60 py-3.5 font-semibold">{session ? "הפרופיל שלי" : "התחברות והרשמה"}</Link>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/add-recipe" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-terracotta text-sm font-bold text-terracotta-foreground"><Plus className="size-4" />מתכון חדש</Link>
              <Link to="/admin" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-primary-foreground"><LayoutDashboard className="size-4" />ניהול</Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
