import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Heart } from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import { RecipeCard } from "@/components/recipe-card";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/favorites")({
  head: () => pageHead("המועדפים שלי", "כל המתכונים ששמרתם במקום אחד, מוכנים לבישול הבא."),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { recipes, favoriteIds } = useAppStore();
  const favorites = recipes.filter((recipe) => favoriteIds.includes(recipe.id));
  return <main><PageHero eyebrow="האוסף האישי" title="המועדפים שלי" description="המנות שחזרתם אליהן, המתכונים שעוד רוצים לנסות וכל מה ששווה לשמור קרוב." />
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      {favorites.length ? <><p className="mb-6 text-sm text-muted-foreground">שמרתם <strong className="text-lg text-foreground">{favorites.length}</strong> מתכונים. לחיצה על הלב מסירה מתכון מהרשימה.</p><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{favorites.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div></> : <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center"><Heart className="mx-auto size-12 text-terracotta" strokeWidth={1.3} /><h2 className="mt-4 font-display text-3xl font-bold text-primary">עוד לא שמרתם מתכונים</h2><p className="mt-2 text-muted-foreground">בכל כרטיס מתכון מחכה לב קטן. לחיצה אחת והמתכון יופיע כאן.</p><Link to="/recipes" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">מוצאים משהו טעים<ArrowLeft className="size-4" /></Link></div>}
    </section>
  </main>;
}
