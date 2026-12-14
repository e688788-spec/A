import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, GraduationCap, LayoutDashboard, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { learningService } from "@/lib/learning-service";
import type { LearningUser, PromptWithNames } from "@/lib/learning-types";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/learning-admin")({
  head: () => pageHead("ניהול פלטפורמת הלמידה", "צפייה בכל המשתמשים והיסטוריית השיעורים, עם חיפוש, סינון ועימוד."),
  component: LearningAdminPage,
});

const PAGE_SIZE = 8;

function LearningAdminPage() {
  const [prompts, setPrompts] = useState<PromptWithNames[]>([]);
  const [users, setUsers] = useState<LearningUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("הכל");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    Promise.all([learningService.getAllPrompts(), learningService.getAllUsers()]).then(([allPrompts, allUsers]) => {
      if (!active) return;
      setPrompts(allPrompts);
      setUsers(allUsers);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const categoryNames = useMemo(() => Array.from(new Set(prompts.map((item) => item.category_name))), [prompts]);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("he");
    return prompts.filter((item) => {
      const matchesQuery = !q || `${item.prompt} ${item.response} ${item.user_name} ${item.user_phone}`.toLocaleLowerCase("he").includes(q);
      const matchesCategory = categoryFilter === "הכל" || item.category_name === categoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [prompts, query, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const stats = [
    { label: "משתמשים רשומים", value: users.length },
    { label: "סך השיעורים", value: prompts.length },
    { label: "תחומי לימוד", value: categoryNames.length },
  ];

  return (
    <main>
      <PageHero eyebrow="ניהול הפלטפורמה" title="לוח הניהול" description="תמונת מצב של כל הלומדים והשיעורים שהופקו, עם חיפוש, סינון לפי תחום ועימוד." />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {stats.map((item) => (
            <div key={item.label} className="rounded-3xl border border-border/70 bg-card p-5 shadow-card"><p className="text-sm text-muted-foreground">{item.label}</p><strong className="mt-1 block font-display text-3xl text-primary">{item.value}</strong></div>
          ))}
        </div>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">חיפוש בהיסטוריה</span>
            <Search className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} type="search" placeholder="חיפוש לפי שאלה, תשובה, שם או טלפון..." className="h-12 w-full rounded-2xl border border-input bg-background pr-12 pl-4 text-sm outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><span>תחום</span>
            <select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1); }} className="h-12 rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-hidden focus:border-terracotta">
              <option>הכל</option>
              {categoryNames.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
        </div>
        {loading ? <p className="text-muted-foreground">טוענים נתונים...</p> : pageItems.length ? (
          <>
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-card">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border/70 bg-secondary/50 text-start">
                  <th className="p-4 text-start font-bold text-primary">משתמש</th>
                  <th className="p-4 text-start font-bold text-primary">תחום ונושא</th>
                  <th className="hidden p-4 text-start font-bold text-primary md:table-cell">שאלה</th>
                  <th className="hidden p-4 text-start font-bold text-primary lg:table-cell">תאריך</th>
                </tr></thead>
                <tbody>
                  {pageItems.map((item) => (
                    <tr key={item.id} className="border-b border-border/50 last:border-0">
                      <td className="p-4"><strong className="block text-foreground">{item.user_name}</strong><span className="text-xs text-muted-foreground" dir="ltr">{item.user_phone}</span></td>
                      <td className="p-4 text-muted-foreground">{item.category_name} · {item.sub_category_name}</td>
                      <td className="hidden max-w-xs truncate p-4 text-muted-foreground md:table-cell">{item.prompt}</td>
                      <td className="hidden p-4 text-muted-foreground lg:table-cell">{new Date(item.created_at).toLocaleDateString("he-IL")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex items-center justify-center gap-4">
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage === 1} aria-label="עמוד קודם" className="grid size-10 place-items-center rounded-full border border-input text-primary transition hover:bg-secondary disabled:opacity-40"><ChevronRight className="size-4" /></button>
              <span className="text-sm font-bold text-muted-foreground">עמוד {safePage} מתוך {totalPages}</span>
              <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={safePage === totalPages} aria-label="עמוד הבא" className="grid size-10 place-items-center rounded-full border border-input text-primary transition hover:bg-secondary disabled:opacity-40"><ChevronLeft className="size-4" /></button>
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center">
            <GraduationCap className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
            <h2 className="mt-4 font-display text-2xl font-bold text-primary">{prompts.length ? "לא נמצאו תוצאות לחיפוש" : "עדיין אין פעילות למידה"}</h2>
            <p className="mt-2 text-muted-foreground">{prompts.length ? "כדאי לנסות מילת חיפוש אחרת או לנקות את הסינון." : "כשמשתמש ראשון יפיק שיעור, הוא יופיע כאן."}</p>
            <Link to="/learn" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"><LayoutDashboard className="size-4" />לשיעור ראשון</Link>
          </div>
        )}
      </section>
    </main>
  );
}
