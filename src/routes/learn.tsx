import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Sparkles, Wand2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { isBackendConfigured, learningService } from "@/lib/learning-service";
import { useLearningSession } from "@/lib/learning-session";
import type { LearningCategory, LearningPrompt, LearningSubCategory } from "@/lib/learning-types";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/learn")({
  head: () => pageHead("למידה חכמה", "בוחרים נושא, כותבים מה רוצים ללמוד ומקבלים שיעור אישי מסודר."),
  component: LearnPage,
});

function LearnPage() {
  const { user } = useLearningSession();
  const [categories, setCategories] = useState<LearningCategory[]>([]);
  const [subCategories, setSubCategories] = useState<LearningSubCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [lesson, setLesson] = useState<LearningPrompt | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    let active = true;
    learningService.getCategories().then((items) => {
      if (!active) return;
      setCategories(items);
      setLoadingData(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!categoryId) return;
    setSubCategoryId("");
    let active = true;
    learningService.getSubCategories(categoryId).then((items) => { if (active) setSubCategories(items); });
    return () => { active = false; };
  }, [categoryId]);

  if (!user) {
    return (
      <main>
        <PageHero eyebrow="למידה חכמה" title="קודם נכנסים לחשבון" description="כדי לשמור את השיעורים שלכם בהיסטוריה, נכנסים בשם ובמספר טלפון." />
        <section className="mx-auto max-w-7xl px-5 py-12 text-center sm:px-8 lg:px-10">
          <GraduationCap className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
          <Link to="/learning-login" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">להתחברות או הרשמה</Link>
        </section>
      </main>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!categoryId || !subCategoryId) { setError("בוחרים קטגוריה ותת־קטגוריה"); return; }
    setLoading(true);
    const result = await learningService.submitPrompt({ userId: user.id, categoryId, subCategoryId, prompt });
    setLoading(false);
    if (result.error || !result.data) { setError(result.error ?? "משהו לא עבד, נסו שוב"); return; }
    setLesson(result.data);
    setPrompt("");
  };

  const fieldClass = "h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15";

  return (
    <main>
      <PageHero eyebrow="למידה חכמה" title="מה רוצים ללמוד היום?" description="בוחרים תחום ונושא, כותבים בכמה מילים מה לא ברור — ומקבלים שיעור קצר ומסודר בהתאמה אישית." />
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:px-10">
        {!isBackendConfigured ? (
          <div className="mb-6 rounded-2xl border border-gold/40 bg-accent/50 p-4 text-sm leading-6 text-foreground">
            <strong className="text-primary">מצב הדגמה מקומי:</strong> לא הוגדר מפתח OpenAI, כך שהשיעורים נוצרים מקומית כתבנית הדגמה. הכול עובד ונשמר — וכשיתווסף מפתח יופיעו שיעורים מחוברים באמת.
          </div>
        ) : null}
        <form onSubmit={submit} className="space-y-6 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">תחום לימוד</span>
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={fieldClass} disabled={loadingData}>
                <option value="">בחירת תחום...</option>
                {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">נושא</span>
              <select value={subCategoryId} onChange={(event) => setSubCategoryId(event.target.value)} className={fieldClass} disabled={!categoryId}>
                <option value="">בחירת נושא...</option>
                {subCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-foreground">מה תרצו להבין?</span>
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={3} maxLength={500} placeholder="למשל: לא מבינים למה מינוס כפוס מינוס שווה פלוס..." className="w-full rounded-2xl border border-input bg-background p-4 text-sm leading-6 outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
          </label>
          {error ? <p className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm font-bold text-destructive" role="alert">{error}</p> : null}
          <button type="submit" disabled={loading} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-terracotta px-8 font-bold text-terracotta-foreground transition hover:bg-terracotta/90 disabled:opacity-60">
            <Wand2 className="size-5" />{loading ? "מכין שיעור..." : "הפקת שיעור"}
          </button>
        </form>

        {lesson ? (
          <article className="mt-8 rounded-3xl border border-terracotta/25 bg-accent/40 p-6 shadow-card sm:p-8" aria-live="polite">
            <p className="flex items-center gap-2 text-sm font-bold text-terracotta"><Sparkles className="size-4" />השיעור שלכם מוכן</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-primary">{lesson.prompt}</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-foreground">
              {lesson.response.split("\n").map((line, index) => line.trim() ? <p key={index}>{line}</p> : null)}
            </div>
            <Link to="/learning-history" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-terracotta hover:underline"><BookOpen className="size-4" />לכל השיעורים שלי</Link>
          </article>
        ) : null}
      </section>
    </main>
  );
}
