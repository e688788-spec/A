import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap, LogOut, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { learningService } from "@/lib/learning-service";
import { useLearningSession } from "@/lib/learning-session";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/learning-login")({
  head: () => pageHead("כניסה ללמידה", "הרשמה או כניסה עם שם ומספר טלפון לפלטפורמת הלמידה."),
  component: LearningLoginPage,
});

function LearningLoginPage() {
  const { user, signIn, signOut } = useLearningSession();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const result = await learningService.signIn(name, phone);
    setLoading(false);
    if (result.error || !result.data) { setError(result.error ?? "משהו לא עבד, נסו שוב"); return; }
    signIn(result.data.user);
  };

  if (user) {
    return (
      <main>
        <PageHero eyebrow="חשבון הלמידה" title="מחוברים לפלטפורמה" description={`שלום ${user.name}, אפשר להמשיך ללמוד או לצפות בהיסטוריית השיעורים.`} />
        <section className="mx-auto max-w-4xl px-5 py-12 text-center sm:px-8 lg:px-10">
          <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-card">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary"><GraduationCap className="size-8 text-primary" /></span>
            <h2 className="mt-4 font-display text-2xl font-bold text-primary">{user.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{user.phone}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/learn" className="inline-flex h-12 items-center rounded-full bg-terracotta px-6 font-bold text-terracotta-foreground">לשיעור חדש</Link>
              <Link to="/learning-history" className="inline-flex h-12 items-center rounded-full border border-primary/25 px-6 font-bold text-primary">ההיסטוריה שלי</Link>
              <Link to="/learning-admin" className="inline-flex h-12 items-center rounded-full border border-input px-6 font-bold text-muted-foreground">ניהול וסטטיסטיקות</Link>
              <button type="button" onClick={signOut} className="inline-flex h-12 items-center gap-2 rounded-full border border-input px-5 font-bold text-muted-foreground hover:text-destructive"><LogOut className="size-4" />יציאה</button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main>
      <PageHero eyebrow="פלטפורמת הלמידה" title="כניסה והרשמה" description="נרשמים עם שם ומספר טלפון — וכל השיעורים נשמרים להיסטוריה האישית שלכם." />
      <section className="mx-auto max-w-md px-5 py-12 sm:px-8">
        <form onSubmit={submit} className="space-y-5 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-foreground">שם מלא</span>
            <input value={name} onChange={(event) => setName(event.target.value)} type="text" required minLength={2} placeholder="למשל: דניאל כהן" className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-foreground">מספר טלפון</span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" required placeholder="050-1234567" className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" dir="ltr" />
          </label>
          {error ? <p className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm font-bold text-destructive" role="alert">{error}</p> : null}
          <button type="submit" disabled={loading} className="h-12 w-full rounded-2xl bg-terracotta font-bold text-terracotta-foreground transition hover:bg-terracotta/90 disabled:opacity-60">
            {loading ? "רגע..." : "כניסה או הרשמה"}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><UserRound className="size-3.5" />אין צורך בסיסמה — שם וטלפון מספיקים</p>
        </form>
      </section>
    </main>
  );
}
