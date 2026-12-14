import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Refrigerator, Sparkles, Wand2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAppStore } from "@/lib/app-store";
import { generateRecipe, timeBuckets, type GeneratedRecipe } from "@/lib/recipe-utils";
import { DemoNotice } from "@/components/demo-notice";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/generator")({
  head: () => pageHead("מחולל מתכונים", "מחולל מתכונים חכם לפי המצרכים שיש לכם במקרר — עובד מקומית במכשיר."),
  component: GeneratorPage,
});

const suggestionChips = ["ביצים", "עגבנייה", "מלפפון", "טונה", "אבוקדו", "פסטה", "תפוחי אדמה", "גבינה", "בצל", "חסה"];

function GeneratorPage() {
  const { categories, addRecipe } = useAppStore();
  const [ingredientsText, setIngredientsText] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "ארוחות ערב");
  const [maxTime, setMaxTime] = useState(30);
  const [result, setResult] = useState<GeneratedRecipe | null>(null);
  const [saved, setSaved] = useState(false);

  const build = (event: FormEvent) => {
    event.preventDefault();
    const ingredients = ingredientsText.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
    if (!ingredients.length) return;
    setResult(generateRecipe({ ingredients, category, maxTime }));
    setSaved(false);
  };

  const saveToMyRecipes = () => {
    if (!result) return;
    addRecipe(result);
    setSaved(true);
  };

  return (
    <main>
      <PageHero eyebrow="מה יש במקרר?" title="מחולל מתכונים חכם" description="מזינים את המצרכים שיש לכם, בוחרים קטגוריה וזמן — ומקבלים הצעה למתכון ביתי שאפשר לשמור ישר למתכונים שלי." />
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-10">
        <form onSubmit={build} className="space-y-6 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-foreground">מצרכים זמינים (מופרדים בפסיק או בשורות)</span>
            <textarea value={ingredientsText} onChange={(event) => setIngredientsText(event.target.value)} rows={3} placeholder="למשל: ביצים, עגבנייה, גבינה..." className="w-full rounded-2xl border border-input bg-background p-4 text-sm leading-6 outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
          </label>
          <div className="flex flex-wrap gap-2" aria-label="הצעות מצרכים">
            {suggestionChips.map((chip) => (
              <button key={chip} type="button" onClick={() => setIngredientsText((current) => current.trim() ? `${current}, ${chip}` : chip)} className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-bold text-muted-foreground transition hover:border-terracotta/40 hover:text-terracotta">
                {chip}
              </button>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">קטגוריה מועדפת</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta">
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">זמן הכנה מקסימלי</span>
              <select value={maxTime} onChange={(event) => setMaxTime(Number(event.target.value))} className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta">
                {timeBuckets.map((bucket) => <option key={bucket.value} value={bucket.value}>{bucket.label}</option>)}
              </select>
            </label>
          </div>
          <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-terracotta px-8 font-bold text-terracotta-foreground transition hover:bg-terracotta/90 sm:w-auto">
            <Wand2 className="size-5" />מחולל הצעה
          </button>
        </form>

        {result ? (
          <div className="mt-8 rounded-3xl border border-terracotta/25 bg-accent/40 p-6 shadow-card sm:p-8">
            <p className="flex items-center gap-2 text-sm font-bold text-terracotta"><Sparkles className="size-4" />ההצעה של יהודית</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-primary">{result.title}</h2>
            <p className="mt-2 leading-7 text-muted-foreground">{result.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-primary">{result.category}</span>
              <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-primary">{result.time} דקות</span>
              <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-primary">{result.difficulty}</span>
              {result.tags.map((item) => <span key={item} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-primary">{item}</span>)}
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-xl font-bold text-primary">מצרכים</h3>
                <ul className="mt-3 space-y-1.5 text-sm leading-6 text-muted-foreground">{result.ingredients.map((item) => <li key={item} className="flex items-start gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-terracotta" />{item}</li>)}</ul>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-primary">אופן ההכנה</h3>
                <ol className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">{result.instructions.map((step, index) => <li key={step} className="flex gap-2"><strong className="text-primary">{index + 1}.</strong>{step}</li>)}</ol>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button type="button" onClick={saveToMyRecipes} disabled={saved} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-primary px-7 font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
                {saved ? <><Check className="size-4" />נשמר במתכונים שלי</> : <><ArrowLeft className="size-4" />שמירה למתכונים שלי</>}
              </button>
              {saved ? <Link to="/my-recipes" className="inline-flex items-center gap-2 text-sm font-bold text-terracotta hover:underline">מעבר למתכונים שלי<ArrowLeft className="size-4" /></Link> : null}
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-12 text-center">
            <Refrigerator className="mx-auto size-10 text-terracotta" strokeWidth={1.4} />
            <p className="mt-3 text-muted-foreground">מלאו את המצרכים למעלה ולחצו על המחולל — ההצעה תופיע כאן.</p>
          </div>
        )}
        <div className="mt-6"><DemoNotice>המחולל עובד כאן במכשיר, בלי לשלוח שום פרט החוצה. מתכון שנשמר מתווסף מיד למתכונים שלי.</DemoNotice></div>
      </section>
    </main>
  );
}
