import { Link } from "@tanstack/react-router";
import { ArrowLeft, Clock3, Heart, UsersRound } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { useAppStore } from "@/lib/app-store";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { favoriteIds, toggleFavorite } = useAppStore();
  const favorite = favoriteIds.includes(recipe.id);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <Link to="/recipes/$id" params={{ id: recipe.id }} className="block h-full" aria-label={`פתיחת המתכון ${recipe.title}`}>
          <img src={recipe.image} alt={recipe.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        </Link>
        <span className="absolute right-4 top-4 rounded-full bg-card/95 px-3 py-1.5 text-xs font-bold text-primary shadow-sm backdrop-blur">{recipe.category}</span>
        <button
          type="button"
          onClick={() => toggleFavorite(recipe.id)}
          aria-label={favorite ? `הסרת ${recipe.title} מהמועדפים` : `הוספת ${recipe.title} למועדפים`}
          aria-pressed={favorite}
          className={`absolute left-4 top-4 grid size-10 place-items-center rounded-full shadow-sm backdrop-blur transition hover:scale-105 ${favorite ? "bg-terracotta text-terracotta-foreground" : "bg-card/95 text-foreground"}`}
        >
          <Heart className="size-5" fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="flex items-center gap-1.5"><Clock3 className="size-4 text-terracotta" />{recipe.time} דקות</span>
          <span className="flex items-center gap-1.5"><UsersRound className="size-4 text-terracotta" />{recipe.servings} מנות</span>
          <span className="mr-auto rounded-full bg-muted px-2.5 py-1">{recipe.difficulty}</span>
        </div>
        <h2 className="font-display text-2xl font-bold leading-snug text-foreground">
          <Link to="/recipes/$id" params={{ id: recipe.id }} className="transition-colors hover:text-terracotta">{recipe.title}</Link>
        </h2>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">{recipe.description}</p>
        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
          <span className="text-xs text-muted-foreground">מאת {recipe.author}</span>
          <Link to="/recipes/$id" params={{ id: recipe.id }} className="flex items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-terracotta">
            למתכון המלא <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
