import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, LogOut, Save, UserRound } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useAppStore } from "@/lib/app-store";
import { roleLabels } from "@/lib/types";
import { DemoNotice } from "@/components/demo-notice";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("הפרופיל שלי", "עריכת שם התצוגה ותמונת הפרופיל שלכם."),
  component: ProfilePage,
});

function ProfilePage() {
  const { session, profile, updateProfile, logout, customRecipes, hydrated } = useAppStore();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [kitchen, setKitchen] = useState(profile.kitchen);
  const [image, setImage] = useState(profile.profileImage);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (hydrated && !session) {
    return (
      <main>
        <PageHero eyebrow="החשבון שלכם" title="הפרופיל האישי" description="כדי לערוך את הפרופיל, קודם נכנסים לחשבון." />
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center">
            <UserRound className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
            <h2 className="mt-4 font-display text-3xl font-bold text-primary">עדיין לא מחוברים</h2>
            <p className="mt-2 text-muted-foreground">כניסה מהירה להדגמה מחכה בעמוד ההתחברות.</p>
            <Link to="/login" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">לעמוד ההתחברות</Link>
          </div>
        </section>
      </main>
    );
  }

  const handleImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    updateProfile({ ...profile, displayName: displayName.trim() || profile.displayName, kitchen: kitchen.trim(), profileImage: image });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <main>
      <PageHero eyebrow="החשבון המקומי" title="הפרופיל שלי" description="שם התצוגה יופיע כשם הכותב על כל מתכון חדש שתוסיפו." />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-border/70 bg-card p-8 text-center shadow-card">
            <div className="relative mx-auto size-32">
              {image ? <img src={image} alt="תמונת פרופיל" className="size-32 rounded-full object-cover ring-4 ring-secondary" /> : <span className="grid size-32 place-items-center rounded-full bg-secondary ring-4 ring-secondary/50"><UserRound className="size-14 text-primary" /></span>}
              <button type="button" onClick={() => fileRef.current?.click()} aria-label="בחירת תמונת פרופיל" className="absolute bottom-0 left-0 grid size-11 place-items-center rounded-full bg-terracotta text-terracotta-foreground shadow-card transition hover:scale-105">
                <Camera className="size-5" />
              </button>
              <input ref={fileRef} onChange={handleImage} type="file" accept="image/*" className="sr-only" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-primary">{profile.displayName}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{session?.email}</p>
            <span className="mt-3 inline-block rounded-full bg-secondary px-4 py-1.5 text-sm font-bold text-primary">{roleLabels[session?.role ?? "guest"]}</span>
            <p className="mt-5 text-sm text-muted-foreground">הוספתם עד עכשיו <strong className="text-foreground">{customRecipes.length}</strong> מתכונים משלכם.</p>
            <button type="button" onClick={logout} className="mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-input px-5 text-sm font-bold text-muted-foreground transition hover:border-terracotta/40 hover:text-terracotta">
              <LogOut className="size-4" />יציאה מהחשבון
            </button>
          </div>
          <form onSubmit={save} className="space-y-6 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">שם תצוגה</span>
              <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} type="text" required minLength={2} className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">תיאור המטבח שלכם</span>
              <input value={kitchen} onChange={(event) => setKitchen(event.target.value)} type="text" placeholder="למשל: מטבח סבתא מפולין" className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
            </label>
            <DemoNotice>שם התצוגה ותמונת הפרופיל נשמרים במכשיר הזה ומופיעים מיד בכל העמודים.</DemoNotice>
            <div className="flex items-center gap-4">
              <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-primary px-7 font-bold text-primary-foreground transition hover:bg-primary/90">
                <Save className="size-4" />שמירת שינויים
              </button>
              {saved ? <span className="text-sm font-bold text-terracotta" role="status">נשמר בהצלחה</span> : null}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
