import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Camera } from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/gallery")({
  head: () => pageHead("גלריית מנות", "גלריית תמונות של מנות ומתכונים ביתיים מהמטבח של יהודית בטעמים."),
  component: GalleryPage,
});

function GalleryPage() {
  const { recipes } = useAppStore();
  return <main><PageHero eyebrow="קודם אוכלים עם העיניים" title="הגלריה שלנו" description="צבעים, טקסטורות ורגעים קטנים מהמטבח. כל תמונה מזמינה אתכם פנימה למתכון המלא." />
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="grid auto-rows-[240px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe, index) => <Link key={recipe.id} to="/recipes/$id" params={{ id: recipe.id }} className={`group relative overflow-hidden rounded-3xl bg-secondary shadow-card ${index % 5 === 0 ? "sm:row-span-2" : ""}`}>
          <img src={recipe.image} alt={recipe.title} loading={index < 2 ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-linear-to-t from-foreground/80 via-foreground/5 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-primary-foreground"><div><p className="text-xs font-bold text-gold">{recipe.category}</p><h2 className="mt-1 font-display text-2xl font-bold">{recipe.title}</h2><p className="mt-1 text-xs text-primary-foreground/75">{recipe.time} דקות · {recipe.difficulty}</p></div><span className="grid size-10 shrink-0 place-items-center rounded-full bg-card/20 backdrop-blur transition group-hover:bg-terracotta"><ArrowLeft className="size-5" /></span></div>
        </Link>)}
      </div>
      <div className="mt-10 flex items-center justify-center gap-2 text-sm text-muted-foreground"><Camera className="size-4 text-terracotta" />כל תמונה מובילה למתכון שמאחוריה</div>
    </section>
  </main>;
}
