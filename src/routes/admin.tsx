import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutDashboard, Plus, ShieldCheck, Tag, Trash2, Wrench } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAppStore } from "@/lib/app-store";
import { roleLabels } from "@/lib/types";
import { DemoNotice } from "@/components/demo-notice";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("פאנל ניהול", "ניהול קטגוריות ורמות קושי באתר."),
  component: AdminPage,
});

interface TaxonomyListProps {
  title: string;
  icon: typeof Tag;
  items: string[];
  usage: (item: string) => number;
  onAdd: (name: string) => boolean;
  onDelete: (name: string) => boolean;
}

function TaxonomyList({ title, icon: Icon, items, usage, onAdd, onDelete }: TaxonomyListProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!onAdd(name)) {
      setError(name.trim() ? "השם הזה כבר קיים ברשימה" : "צריך להזין שם");
      return;
    }
    setName("");
    setError("");
  };

  const remove = (item: string) => {
    if (!onDelete(item)) setError("אי אפשר למחוק את האחרון ברשימה");
  };

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="size-5" /></span>
        <h2 className="font-display text-2xl font-bold text-primary">{title}</h2>
      </div>
      <form onSubmit={submit} className="mt-5 flex gap-3">
        <input value={name} onChange={(event) => { setName(event.target.value); setError(""); }} type="text" placeholder="שם חדש..." aria-label={`הוספה ל${title}`} className="h-12 flex-1 rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
        <button type="submit" aria-label={`הוספה ל${title}`} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-terracotta text-terracotta-foreground transition hover:bg-terracotta/90"><Plus className="size-5" /></button>
      </form>
      {error ? <p className="mt-2 text-sm font-bold text-destructive" role="alert">{error}</p> : null}
      <ul className="mt-5 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3">
            <span className="font-bold text-foreground">{item}</span>
            <span className="text-xs text-muted-foreground">{usage(item)} מתכונים</span>
            <button type="button" onClick={() => remove(item)} aria-label={`מחיקת ${item}`} className="mr-auto grid size-9 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AdminPage() {
  const { session, categories, difficulties, recipes, addCategory, deleteCategory, addDifficulty, deleteDifficulty, hydrated } = useAppStore();

  if (hydrated && session?.role !== "admin") {
    return (
      <main>
        <PageHero eyebrow="ניהול האתר" title="פאנל ניהול" description="הפאנל זמין למנהל הראשי בלבד." />
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center">
            <ShieldCheck className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
            <h2 className="mt-4 font-display text-3xl font-bold text-primary">רק למנהל הראשי</h2>
            <p className="mt-2 text-muted-foreground">כדי לנהל קטגוריות ורמות קושי, נכנסים כמנהל ראשי בעמוד ההתחברות.</p>
            <Link to="/login" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">לעמוד ההתחברות</Link>
          </div>
        </section>
      </main>
    );
  }

  const usage = (item: string) => recipes.filter((recipe) => recipe.category === item || recipe.difficulty === item).length;

  return (
    <main>
      <PageHero eyebrow="ניהול ההדגמה" title="פאנל ניהול" description="הוספה, עריכה ומחיקה של הקטגוריות ורמות הקושי שמופיעות בכל הטפסים והסינונים באתר." />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">מתכונים באתר</p><strong className="mt-1 block font-display text-3xl text-primary">{recipes.length}</strong></div>
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">קטגוריות</p><strong className="mt-1 block font-display text-3xl text-primary">{categories.length}</strong></div>
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">רמות קושי</p><strong className="mt-1 block font-display text-3xl text-primary">{difficulties.length}</strong></div>
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <TaxonomyList title="קטגוריות" icon={Tag} items={categories} usage={usage} onAdd={addCategory} onDelete={deleteCategory} />
          <TaxonomyList title="רמות קושי" icon={Wrench} items={difficulties} usage={usage} onAdd={addDifficulty} onDelete={deleteDifficulty} />
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link to="/recipes" className="inline-flex items-center gap-2 text-sm font-bold text-terracotta"><LayoutDashboard className="size-4" />בדיקת התוצאה בעמוד המתכונים</Link>
          <DemoNotice>קטגוריה או רמת קושי חדשה מופיעה מיד בסינון עמוד המתכונים ובטופס הוספת המתכון.</DemoNotice>
        </div>
      </section>
    </main>
  );
}
