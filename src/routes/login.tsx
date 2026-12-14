import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LayoutDashboard, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAppStore } from "@/lib/app-store";
import { roleLabels } from "@/lib/types";
import { DemoNotice } from "@/components/demo-notice";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => pageHead("התחברות", "התחברות או הרשמה למצב ההדגמה של יהודית בטעמים."),
  component: LoginPage,
});

const quickEntries = [
  { role: "guest", email: "guest@demo.co.il", label: "כניסה כאורח", description: "עיון, מועדפים והוספת מתכונים — בלי הרשמה.", icon: Sparkles },
  { role: "user", email: "user@demo.co.il", label: "משתמש רשום", description: "המתכונים שלי, פרופיל אישי ועריכה מלאה.", icon: UserRound },
  { role: "admin", email: "admin@demo.co.il", label: "מנהל ראשי", description: "גישה לפאנל הניהול, קטגוריות ורמות קושי.", icon: ShieldCheck },
] as const;

function LoginPage() {
  const { session, login, register, profile } = useAppStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === "register") {
      register(name, email.trim() || "user@demo.co.il");
    } else {
      login(email.trim() || "user@demo.co.il", "user");
    }
  };

  return (
    <main>
      <PageHero eyebrow="משתמשי ההדגמה" title="התחברות והרשמה" description="בוחרים כניסה מהירה להדגמה או פותחים חשבון חדש — הכול נשמר במכשיר שלכם." />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        {session ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-border/70 bg-card p-8 text-center shadow-card">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary">
              <UserRound className="size-8 text-primary" />
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-primary">מחוברים כ{roleLabels[session.role]}</h2>
            <p className="mt-2 text-muted-foreground">{profile.displayName} · {session.email}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/profile" className="inline-flex h-12 items-center rounded-full bg-primary px-6 font-bold text-primary-foreground">לפרופיל שלי</Link>
              {session.role === "admin" ? <Link to="/admin" className="inline-flex h-12 items-center gap-2 rounded-full bg-terracotta px-6 font-bold text-terracotta-foreground"><LayoutDashboard className="size-4" />לפאנל הניהול</Link> : null}
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-primary">כניסה מהירה להדגמה</h2>
              {quickEntries.map((entry) => (
                <button
                  key={entry.role}
                  type="button"
                  onClick={() => login(entry.email, entry.role)}
                  className="flex w-full items-start gap-4 rounded-3xl border border-border/70 bg-card p-5 text-start shadow-card transition hover:-translate-y-0.5 hover:border-terracotta/40 hover:shadow-soft"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    <entry.icon className="size-5" />
                  </span>
                  <span>
                    <strong className="block text-foreground">{entry.label}</strong>
                    <span className="mt-1 block text-sm leading-6 text-muted-foreground">{entry.description}</span>
                  </span>
                  <ArrowLeft className="mr-auto mt-1 size-4 shrink-0 text-terracotta" />
                </button>
              ))}
              <DemoNotice />
            </div>
            <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
              <div className="flex gap-2 rounded-full bg-muted p-1.5" role="tablist" aria-label="בחירת מצב כניסה">
                {(["login", "register"] as const).map((item) => (
                  <button key={item} type="button" role="tab" aria-selected={mode === item} onClick={() => setMode(item)} className={`h-10 flex-1 rounded-full text-sm font-bold transition ${mode === item ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"}`}>
                    {item === "login" ? "התחברות" : "הרשמה"}
                  </button>
                ))}
              </div>
              <form onSubmit={submit} className="mt-6 space-y-5">
                {mode === "register" ? (
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-foreground">שם תצוגה</span>
                    <input value={name} onChange={(event) => setName(event.target.value)} type="text" required minLength={2} placeholder="למשל: מירי כהן" className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
                  </label>
                ) : null}
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-foreground">כתובת אימייל</span>
                  <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required placeholder="you@example.com" className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
                </label>
                <button type="submit" className="h-12 w-full rounded-2xl bg-terracotta font-bold text-terracotta-foreground transition hover:bg-terracotta/90">
                  {mode === "login" ? "כניסה לחשבון" : "פתיחת חשבון חדש"}
                </button>
                <p className="text-center text-xs leading-5 text-muted-foreground">ההדגמה אינה שולחת פרטים לשרת. הכול נשמר במכשיר הזה בלבד.</p>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
