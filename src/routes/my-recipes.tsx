import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChefHat, Pencil, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import { DemoNotice } from "@/components/demo-notice";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/my-recipes")({
  head: () => pageHead("המתכונים שלי", "ניהול המתכונים האישיים שלכם: עריכה ומחיקה."),
  component: MyRecipesPage,
});

function MyRecipesPage() {
  const { customRecipes, deleteRecipe } = useAppStore();

  return (
    <main>
      <PageHero eyebrow="האוסף האישי" title="המתכונים שלי" description="כל המתכונים שהוספתם במקום אחד. אפשר לערוך כל מתכון או להסיר אותו סופית." />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <Link to="/add-recipe" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-terracotta px-6 font-bold text-terracotta-foreground transition hover:bg-terracotta/90"><Plus className="size-4" />מתכון חדש</Link>
          <DemoNotice>המתכונים מופיעים מיד גם בעמוד כל המתכונים ואפשר לשמור אותם במועדפים כמו כל מתכון אחר.</DemoNotice>
        </div>
        {customRecipes.length ? (
          <ul className="space-y-4">
            {customRecipes.map((recipe) => (
              <li key={recipe.id} className="flex flex-col gap-5 rounded-3xl border border-border/70 bg-card p-5 shadow-card sm:flex-row sm:items-center">
                <img src={recipe.image} alt="" className="h-28 w-full rounded-2xl object-cover sm:w-40" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-terracotta">{recipe.category} · {recipe.difficulty}</p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-foreground">
                    <Link to="/recipes/$id" params={{ id: recipe.id }} className="transition-colors hover:text-terracotta">{recipe.title}</Link>
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{recipe.description}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Link to="/add-recipe" search={{ edit: recipe.id }} className="inline-flex h-11 items-center gap-2 rounded-full border border-primary/20 px-5 text-sm font-bold text-primary transition hover:bg-secondary"><Pencil className="size-4" />עריכה</Link>
                  <button type="button" onClick={() => { if (window.confirm(`להסיר את "${recipe.title}" סופית?`)) deleteRecipe(recipe.id); }} aria-label={`מחיקת ${recipe.title}`} className="inline-flex h-11 items-center gap-2 rounded-full border border-destructive/30 px-5 text-sm font-bold text-destructive transition hover:bg-destructive/10"><Trash2 className="size-4" />מחיקה</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center">
            <ChefHat className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
            <h2 className="mt-4 font-display text-3xl font-bold text-primary">עדיין לא הוספתם מתכונים</h2>
            <p className="mt-2 text-muted-foreground">המתכון המשפחתי הראשון מחכה רק לפרטים שלו.</p>
            <Link to="/add-recipe" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">הוספת המתכון הראשון<ArrowLeft className="size-4" /></Link>
          </div>
        )}
      </section>
    </main>
  );
}
