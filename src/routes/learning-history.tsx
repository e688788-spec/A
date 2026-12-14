import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { learningService } from "@/lib/learning-service";
import { useLearningSession } from "@/lib/learning-session";
import type { PromptWithNames } from "@/lib/learning-types";
import { PageHero } from "@/components/page-hero";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/learning-history")({
  head: () => pageHead("היסטוריית הלמידה", "כל השיעורים שהפקתם, שמורים וזמינים לחזרה."),
  component: LearningHistoryPage,
});

function LearningHistoryPage() {
  const { user, hydrated } = useLearningSession();
  const [items, setItems] = useState<PromptWithNames[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    let active = true;
    learningService.getHistory(user.id).then((data) => {
      if (!active) return;
      setItems(data);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user]);

  if (hydrated && !user) {
    return (
      <main>
        <PageHero eyebrow="היסטוריית הלמידה" title="קודם נכנסים לחשבון" description="ההיסטוריה פרטית — כניסה בשם ובטלפון תציג את השיעורים שלכם." />
        <section className="mx-auto max-w-7xl px-5 py-12 text-center sm:px-8 lg:px-10">
          <GraduationCap className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
          <Link to="/learning-login" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">להתחברות</Link>
        </section>
      </main>
    );
  }

  return (
    <main>
      <PageHero eyebrow="האוסף האישי" title="היסטוריית הלמידה שלי" description="כל שיעור שהפקתם נשמר כאן, עם התאריך, הנושא והתוכן המלא." />
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:px-10">
        {loading ? <p className="text-muted-foreground">טוענים את ההיסטוריה...</p> : items.length ? (
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.id} className="rounded-3xl border border-border/70 bg-card shadow-card">
                <button type="button" onClick={() => setOpenId((current) => current === item.id ? null : item.id)} aria-expanded={openId === item.id} className="flex w-full items-start gap-4 p-5 text-start">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary"><BookOpen className="size-5 text-primary" /></span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-foreground">{item.prompt}</strong>
                    <span className="mt-1 block text-xs text-muted-foreground">{item.category_name} · {item.sub_category_name} · {new Date(item.created_at).toLocaleDateString("he-IL")}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">{openId === item.id ? "סגירה" : "צפייה"}</span>
                </button>
                {openId === item.id ? <div className="border-t border-border/70 p-5"><div className="space-y-3 text-sm leading-7 text-foreground">{item.response.split("\n").map((line, index) => line.trim() ? <p key={index}>{line}</p> : null)}</div></div> : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl border border-dashed border-input bg-muted/40 px-6 py-16 text-center">
            <BookOpen className="mx-auto size-12 text-terracotta" strokeWidth={1.3} />
            <h2 className="mt-4 font-display text-3xl font-bold text-primary">עדיין לא הפקתם שיעורים</h2>
            <p className="mt-2 text-muted-foreground">השיעור הראשון מחכה רק לשאלה שלכם.</p>
            <Link to="/learn" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">לשיעור הראשון</Link>
          </div>
        )}
      </section>
    </main>
  );
}
