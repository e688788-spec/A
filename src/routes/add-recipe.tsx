import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAppStore } from "@/lib/app-store";
import { validateRecipeDraft } from "@/lib/recipe-utils";
import { presetImages, type RecipeDraft } from "@/lib/types";
import { DemoNotice } from "@/components/demo-notice";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

interface EditSearch {
  edit?: string | undefined;
}

export const Route = createFileRoute("/add-recipe")({
  validateSearch: (search: Record<string, unknown>): EditSearch => ({ edit: typeof search["edit"] === "string" ? search["edit"] : undefined }),
  head: () => pageHead("הוספת מתכון", "הוספת מתכון ביתי חדש ליהודית בטעמים."),
  component: AddRecipePage,
});

const emptyDraft = (category: string | undefined, difficulty: string | undefined): RecipeDraft => ({
  title: "",
  description: "",
  category: category ?? "ארוחות ערב",
  difficulty: difficulty ?? "קל",
  time: 45,
  servings: 4,
  image: presetImages[0] ?? "",
  ingredients: ["", ""],
  instructions: ["", ""],
});

function AddRecipePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { categories, difficulties, customRecipes, addRecipe, updateRecipe, hydrated } = useAppStore();
  const editing = search.edit ? customRecipes.find((recipe) => recipe.id === search.edit) : undefined;
  const [draft, setDraft] = useState<RecipeDraft>(() => emptyDraft(categories[0], difficulties[0]));
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (editing) {
      setDraft({
        title: editing.title,
        description: editing.description,
        category: editing.category,
        difficulty: editing.difficulty,
        time: editing.time,
        servings: editing.servings,
        image: editing.image,
        ingredients: [...editing.ingredients],
        instructions: [...editing.instructions],
      });
    }
  }, [editing]);

  if (hydrated && search.edit && !editing) {
    return (
      <main>
        <PageHero eyebrow="המטבח שלכם" title="המתכון לא נמצא" description="אולי הוא נמחק כבר מהמכשיר הזה." />
        <section className="mx-auto max-w-7xl px-5 py-12 text-center sm:px-8 lg:px-10">
          <Link to="/my-recipes" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">למתכונים שלי<ArrowLeft className="size-4" /></Link>
        </section>
      </main>
    );
  }

  const set = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const setListItem = (list: "ingredients" | "instructions", index: number, value: string) => setDraft((current) => ({ ...current, [list]: current[list].map((item, itemIndex) => itemIndex === index ? value : item) }));
  const addListItem = (list: "ingredients" | "instructions") => setDraft((current) => ({ ...current, [list]: [...current[list], ""] }));
  const removeListItem = (list: "ingredients" | "instructions", index: number) => setDraft((current) => ({ ...current, [list]: current[list].filter((_, itemIndex) => itemIndex !== index) }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const prepared: RecipeDraft = {
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      ingredients: draft.ingredients.map((item) => item.trim()).filter(Boolean),
      instructions: draft.instructions.map((item) => item.trim()).filter(Boolean),
    };
    const problems = validateRecipeDraft(prepared);
    if (problems.length) {
      setErrors(problems);
      return;
    }
    if (editing) {
      updateRecipe(editing.id, prepared);
    } else {
      addRecipe(prepared);
    }
    setErrors([]);
    setSaved(true);
    window.setTimeout(() => navigate({ to: "/my-recipes" }), 700);
  };

  const fieldClass = "h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15";
  const listConfig = [
    { key: "ingredients" as const, label: "מצרכים", placeholder: "למשל: 2 כוסות קמח" },
    { key: "instructions" as const, label: "שלבי הכנה", placeholder: "למשל: מחממים תנור ל־180 מעלות" },
  ];

  return (
    <main>
      <PageHero eyebrow={editing ? "עריכת מתכון" : "המטבח שלכם"} title={editing ? `עריכת "${editing.title}"` : "הוספת מתכון"} description={editing ? "מעדכנים את הפרטים ושומרים — השינויים מופיעים מיד באתר." : "ממלאים את הפרטים והמתכון מתפרסם מיד באתר, שמור במכשיר הזה."} />
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:px-10">
        {errors.length ? (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4" role="alert">
            <p className="font-bold text-destructive">לפני שמירה צריך לתקן:</p>
            <ul className="mt-1 list-inside list-disc text-sm text-destructive">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
          </div>
        ) : null}
        <form onSubmit={submit} className="space-y-8 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-foreground">שם המתכון</span>
            <input value={draft.title} onChange={(event) => set("title", event.target.value)} type="text" placeholder="למשל: עוגת שמרים של סבתא" className={fieldClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-foreground">תקציר קצר</span>
            <textarea value={draft.description} onChange={(event) => set("description", event.target.value)} rows={3} placeholder="כמה מילים שיגרמו לכולם לרצות לטעום..." className="w-full rounded-2xl border border-input bg-background p-4 text-sm leading-6 outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">קטגוריה</span>
              <select value={draft.category} onChange={(event) => set("category", event.target.value)} className={fieldClass}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">רמת קושי</span>
              <select value={draft.difficulty} onChange={(event) => set("difficulty", event.target.value)} className={fieldClass}>{difficulties.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">זמן הכנה (דקות)</span>
              <input value={draft.time} onChange={(event) => set("time", Number(event.target.value) || 0)} type="number" min={1} className={fieldClass} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-foreground">מספר מנות</span>
              <input value={draft.servings} onChange={(event) => set("servings", Number(event.target.value) || 0)} type="number" min={1} className={fieldClass} />
            </label>
          </div>
          <fieldset>
            <legend className="mb-3 block text-sm font-bold text-foreground">תמונת המתכון</legend>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
              {presetImages.map((image) => (
                <button key={image} type="button" onClick={() => set("image", image)} aria-pressed={draft.image === image} className={`relative overflow-hidden rounded-2xl ring-2 transition ${draft.image === image ? "ring-terracotta" : "ring-transparent hover:ring-secondary"}`}>
                  <img src={image} alt="" className="aspect-square w-full object-cover" />
                  {draft.image === image ? <span className="absolute inset-0 grid place-items-center bg-terracotta/40"><Check className="size-6 text-white" /></span> : null}
                </button>
              ))}
            </div>
          </fieldset>
          {listConfig.map((config) => (
            <fieldset key={config.key}>
              <legend className="mb-3 text-sm font-bold text-foreground">{config.label}</legend>
              <ul className="space-y-3">
                {draft[config.key].map((item, index) => (
                  <li key={`${config.key}-${index}`} className="flex gap-2">
                    <input value={item} onChange={(event) => setListItem(config.key, index, event.target.value)} type="text" placeholder={config.placeholder} aria-label={`${config.label} ${index + 1}`} className={fieldClass} />
                    {draft[config.key].length > 1 ? <button type="button" onClick={() => removeListItem(config.key, index)} aria-label={`הסרת ${config.label} ${index + 1}`} className="grid size-12 shrink-0 place-items-center rounded-2xl text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button> : null}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => addListItem(config.key)} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-terracotta hover:underline"><Plus className="size-4" />הוספת {config.key === "ingredients" ? "מצרך" : "שלב"}</button>
            </fieldset>
          ))}
          <div className="flex flex-wrap items-center gap-4 border-t border-border/70 pt-6">
            <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-terracotta px-8 font-bold text-terracotta-foreground transition hover:bg-terracotta/90">
              {editing ? "שמירת השינויים" : "פרסום המתכון"}
            </button>
            {saved ? <span className="inline-flex items-center gap-2 text-sm font-bold text-terracotta" role="status"><Check className="size-4" />נשמר! עוברים למתכונים שלי...</span> : null}
            <Link to="/my-recipes" className="text-sm font-bold text-muted-foreground hover:text-primary">חזרה למתכונים שלי</Link>
          </div>
        </form>
        <div className="mt-6"><DemoNotice>המתכון נשמר במכשיר הזה ומופיע מיד בעמוד כל המתכונים ובמועדפים.</DemoNotice></div>
      </section>
    </main>
  );
}
