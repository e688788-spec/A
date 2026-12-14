import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChefHat, Plus, Refrigerator, Search, SlidersHorizontal, X } from "lucide-react";
import { z } from "zod";
import { useAppStore } from "@/lib/app-store";
import { filterRecipes, timeBuckets } from "@/lib/recipe-utils";
import { RecipeCard } from "@/components/recipe-card";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({ q: z.string().optional(), category: z.string().optional(), difficulty: z.string().optional(), maxTime: z.number().optional(), tag: z.string().optional() });

export const Route = createFileRoute("/recipes")({
  validateSearch: searchSchema,
  head: () => pageHead("כל המתכונים", "חיפוש וסינון מתכונים ביתיים לפי קטגוריה, רמת קושי, זמן, תגיות ומצרכים."),
  component: RecipesPage,
});

function RecipesPage() {
  const { recipes, categories, difficulties, allTags } = useAppStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const category = search.category ?? "הכל";
  const difficulty = search.difficulty ?? "הכל";
  const maxTime = search.maxTime ?? 0;
  const tag = search.tag ?? "הכל";
  const filtered = filterRecipes(recipes, { q, category, difficulty, maxTime, tag });
  const update = (values: { q?: string; category?: string; difficulty?: string; maxTime?: number; tag?: string }) => navigate({ to: ".", search: (prev) => ({ ...prev, ...values }) });
  const clear = () => navigate({ to: ".", search: {} });
  const hasFilters = q !== "" || category !== "הכל" || difficulty !== "הכל" || maxTime !== 0 || tag !== "הכל";

  return (
    <main>
      <PageHero eyebrow="ספר המתכונים" title="מוצאים את המנה הבאה" description="מחפשים לפי שם, תגית או מצרך, מסננים לפי זמן וקושי — ומגיעים ישר למה שמתאים לכם." />
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-card sm:p-6">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto_auto]">
            <label className="relative block">
              <span className="sr-only">חיפוש מתכון</span>
              <Search className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(event) => update({ q: event.target.value })} type="search" placeholder="חיפוש: שם, תגית או מצרך (למשל ביצים, טונה)..." className="h-12 w-full rounded-2xl border border-input bg-background pr-12 pl-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><SlidersHorizontal className="size-4" /><span>רמת קושי</span>
              <select aria-label="סינון לפי רמת קושי" value={difficulty} onChange={(event) => update({ difficulty: event.target.value })} className="h-12 rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-hidden focus:border-terracotta"><option>הכל</option>{difficulties.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><span>זמן</span>
              <select aria-label="סינון לפי זמן הכנה" value={maxTime} onChange={(event) => { const value = Number(event.target.value); update(value ? { maxTime: value } : { maxTime: 0 }); }} className="h-12 rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-hidden focus:border-terracotta"><option value={0}>הכל</option>{timeBuckets.map((bucket) => <option key={bucket.value} value={bucket.value}>{bucket.label}</option>)}</select>
            </label>
            {hasFilters ? <button type="button" onClick={clear} className="flex h-12 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold text-terracotta hover:bg-accent"><X className="size-4" />ניקוי סינון</button> : null}
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-5" aria-label="סינון לפי קטגוריה">
            {["הכל", ...categories].map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => update({ category: item })} className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === item ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-secondary hover:text-primary"}`}>{item}</button>)}
          </div>
          {allTags.length ? (
            <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="סינון לפי תגית">
              <span className="text-xs font-bold text-muted-foreground">תגיות מהירות:</span>
              {["הכל", ...allTags].map((item) => <button key={item} type="button" aria-pressed={tag === item} onClick={() => update({ tag: item })} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${tag === item ? "border-terracotta bg-terracotta text-terracotta-foreground" : "border-border bg-background text-muted-foreground hover:border-terracotta/40 hover:text-terracotta"}`}>{item}</button>)}
            </div>
          ) : null}
        </div>
        <div className="mb-6 mt-9 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground"><strong className="text-lg text-foreground">{filtered.length}</strong> מתכונים נמצאו</p>
          <Link to="/generator" className="flex items-center gap-2 text-sm font-bold text-terracotta"><Refrigerator className="size-4" />מחולל לפי מצרכים</Link>
        </div>
        {filtered.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div> : (
          <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center">
            <Search className="mx-auto size-10 text-muted-foreground" strokeWidth={1.4} />
            <h2 className="mt-4 font-display text-3xl font-bold text-primary">לא מצאנו את הטעם הזה עדיין</h2>
            <p className="mt-2 text-muted-foreground">אפשר לנסות מילה אחרת, לנקות את הסינון, לנסות את המחולל או פשוט להוסיף את המתכון שחיפשתם.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3"><button onClick={clear} className="rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground">הצגת הכול</button><Link to="/add-recipe" className="flex items-center gap-2 rounded-full border border-primary px-5 py-2.5 font-bold text-primary">מתכון חדש<ArrowLeft className="size-4" /></Link></div>
          </div>
        )}
      </section>
    </main>
  );
}
