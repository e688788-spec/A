import { Link } from "@tanstack/react-router";
import { Heart, Instagram, Mail } from "lucide-react";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr] lg:px-10 lg:py-16">
        <div>
          <Brand light />
          <p className="mt-5 max-w-sm text-sm leading-7 text-primary-foreground/70">מקום קטן וחם למתכונים שעוברים מדור לדור, לטעמים חדשים ולרגעים שמתחילים סביב השולחן.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs text-primary-foreground/75"><span className="size-2 rounded-full bg-gold" />האתר פועל כעת במצב הדגמה מקומי</p>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold">מה מבשלים היום?</h2>
          <nav className="mt-4 flex flex-col items-start gap-3 text-sm text-primary-foreground/75">
            <Link to="/recipes" className="transition-colors hover:text-primary-foreground">כל המתכונים</Link>
            <Link to="/generator" className="transition-colors hover:text-primary-foreground">מחולל לפי מצרכים</Link>
            <Link to="/learn" className="transition-colors hover:text-primary-foreground">למידה חכמה</Link>
            <Link to="/add-recipe" className="transition-colors hover:text-primary-foreground">הוספת מתכון</Link>
            <Link to="/my-recipes" className="transition-colors hover:text-primary-foreground">המתכונים שלי</Link>
            <Link to="/favorites" className="transition-colors hover:text-primary-foreground">מועדפים</Link>
          </nav>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold">נשארים בקשר</h2>
          <nav className="mt-4 flex flex-col items-start gap-3 text-sm text-primary-foreground/75">
            <Link to="/about" className="transition-colors hover:text-primary-foreground">הסיפור של יהודית</Link>
            <Link to="/contact" className="transition-colors hover:text-primary-foreground">דברו איתנו</Link>
            <Link to="/login" className="transition-colors hover:text-primary-foreground">התחברות להדגמה</Link>
            <Link to="/admin" className="transition-colors hover:text-primary-foreground">פאנל ניהול</Link>
          </nav>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-center text-xs text-primary-foreground/60 sm:flex-row sm:px-8 lg:px-10">
          <p>© 2026 יהודית בטעמים. כל הזכויות שמורות.</p>
          <p className="flex items-center gap-1.5">נבשל ונבנה עם <Heart className="size-3.5 fill-current text-gold" /> והרבה ריחות טובים</p>
        </div>
      </div>
    </footer>
  );
}
