import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChefHat, Clock3, Heart, ListPlus, Printer, Send, StickyNote, Trash2, Volume2, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/app-store";
import { scaleIngredient } from "@/lib/recipe-utils";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recipes/$id")({
  head: () => pageHead("מתכון מלא", "מתכון ביתי מפורט עם מצרכים, שלבי הכנה, התאמת מנות, רשימת קניות והערות אישיות."),
  component: RecipeDetailPage,
});

const servingFactors = [0.5, 1, 1.5, 2];

function RecipeDetailPage() {
  const { id } = Route.useParams();
  const { recipes, favoriteIds, toggleFavorite, likes, toggleLike, notes, saveNote, addToShoppingList, shoppingList, clearShoppingList, hydrated } = useAppStore();
  const recipe = recipes.find((item) => item.id === id);
  const [factor, setFactor] = useState(1);
  const [haveList, setHaveList] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (recipe) setNoteDraft(notes[recipe.id] ?? "");
  }, [recipe?.id]);

  if (!recipe) {
    return <main className="grid min-h-[60vh] place-items-center px-5 py-20 text-center">{hydrated ? <div><ChefHat className="mx-auto size-12 text-terracotta" /><h1 className="mt-4 font-display text-4xl font-bold text-primary">המתכון לא נמצא</h1><p className="mt-3 text-muted-foreground">ייתכן שהוא נמחק מהמכשיר או שהקישור אינו נכון.</p><Link to="/recipes" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">לכל המתכונים</Link></div> : <p className="text-muted-foreground">מסדרים את המתכון...</p>}</main>;
  }

  const favorite = favoriteIds.includes(recipe.id);
  const liked = likes.includes(recipe.id);
  const likeCount = (recipe.likesBase ?? 0) + (liked ? 1 : 0);
  const scaledIngredients = recipe.ingredients.map((item) => scaleIngredient(item, factor));
  const missing = scaledIngredients.filter((_, index) => !haveList.includes(index));

  const readAloud = () => {
    if (!speechSupported) return;
    const text = `${recipe.title}. ${recipe.description}. מצרכים: ${scaledIngredients.join(", ")}. אופן ההכנה: ${recipe.instructions.map((step, index) => `שלב ${index + 1}. ${step}`).join(" ")}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "he-IL";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const stopReading = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const copyMissing = async () => {
    const text = `רשימת קניות ל${recipe.title}:\n${missing.map((item) => `• ${item}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be blocked; the list still renders on screen.
    }
    addToShoppingList(missing);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const shareRecipe = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text: recipe.description, url });
        return;
      } catch {
        // User dismissed the share sheet; fall through to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be blocked; ignore.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const persistNote = () => {
    saveNote(recipe.id, noteDraft.trim());
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 2500);
  };

  return (
    <main>
      <div className="mx-auto max-w-7xl px-5 pt-7 sm:px-8 lg:px-10">
        <Link to="/recipes" className="no-print inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary"><ArrowRight className="size-4" />חזרה לכל המתכונים</Link>
      </div>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-secondary shadow-soft">
          <img src={recipe.image} alt={recipe.title} fetchPriority="high" className="aspect-[4/3] h-full w-full object-cover" />
          <span className="absolute right-5 top-5 rounded-full bg-card/95 px-4 py-2 text-sm font-bold text-primary shadow-sm">{recipe.category}</span>
        </div>
        <div>
          <p className="text-sm font-bold text-terracotta">מהמטבח של {recipe.author}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-primary sm:text-5xl">{recipe.title}</h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">{recipe.description}</p>
          {recipe.tags?.length ? <div className="mt-4 flex flex-wrap gap-2">{recipe.tags.map((item) => <span key={item} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">{item}</span>)}</div> : null}
          <div className="mt-7 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-secondary p-4 text-center"><Clock3 className="mx-auto size-5 text-terracotta" /><strong className="mt-2 block text-primary">{recipe.time} דקות</strong><span className="text-xs text-muted-foreground">זמן הכנה</span></div>
            <div className="rounded-2xl bg-secondary p-4 text-center"><ChefHat className="mx-auto size-5 text-terracotta" /><strong className="mt-2 block text-primary">{recipe.difficulty}</strong><span className="text-xs text-muted-foreground">רמת קושי</span></div>
            <div className="rounded-2xl bg-secondary p-4 text-center"><UsersRound className="mx-auto size-5 text-terracotta" /><strong className="mt-2 block text-primary">{recipe.servings}</strong><span className="text-xs text-muted-foreground">מנות</span></div>
          </div>
          <div className="no-print mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={() => toggleFavorite(recipe.id)} aria-pressed={favorite} className={`flex h-12 items-center gap-2 rounded-full px-6 font-bold transition ${favorite ? "bg-terracotta text-terracotta-foreground" : "border border-terracotta/40 bg-card text-terracotta hover:bg-accent"}`}><Heart className="size-5" fill={favorite ? "currentColor" : "none"} />{favorite ? "נשמר במועדפים" : "שמירה למועדפים"}</button>
            <button type="button" onClick={() => toggleLike(recipe.id)} aria-pressed={liked} aria-label="לייק למתכון" className={`flex h-12 items-center gap-2 rounded-full px-5 font-bold transition ${liked ? "bg-primary text-primary-foreground" : "border border-input bg-card text-primary hover:bg-secondary"}`}><Heart className="size-5" fill={liked ? "currentColor" : "none"} />{likeCount}</button>
            <button type="button" onClick={shareRecipe} className="flex h-12 items-center gap-2 rounded-full border border-input bg-card px-5 font-bold text-primary hover:bg-secondary"><Send className="size-5" />שיתוף</button>
            <button type="button" onClick={() => window.print()} className="flex h-12 items-center gap-2 rounded-full border border-input bg-card px-5 font-bold text-primary hover:bg-secondary"><Printer className="size-5" />הדפסה</button>
          </div>
        </div>
      </section>
      <section className="border-t border-border/70 bg-card">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-16">
          <div>
            <p className="text-sm font-bold text-terracotta">קודם מסדרים על השיש</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-primary">מצרכים</h2>
            <div className="no-print mt-5 rounded-2xl border border-border/70 bg-background p-4">
              <p className="text-sm font-bold text-foreground">התאמת כמות</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {servingFactors.map((value) => (
                  <button key={value} type="button" aria-pressed={factor === value} onClick={() => setFactor(value)} className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${factor === value ? "bg-terracotta text-terracotta-foreground" : "bg-muted text-muted-foreground hover:bg-secondary hover:text-primary"}`}>
                    ×{value}
                  </button>
                ))}
                <span className="mr-auto flex items-center gap-1 text-sm text-muted-foreground"><UsersRound className="size-4" />{Math.round(recipe.servings * factor)} מנות</span>
              </div>
            </div>
            <ul className="mt-6 space-y-1">
              {scaledIngredients.map((ingredient, index) => {
                const have = haveList.includes(index);
                return <li key={`${ingredient}-${index}`}><button type="button" onClick={() => setHaveList((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index])} className="flex w-full items-center gap-3 border-b border-border/70 py-3 text-start"><span className={`grid size-5 shrink-0 place-items-center rounded-md border ${have ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>{have ? <Check className="size-3.5" /> : null}</span><span className={have ? "text-muted-foreground line-through" : ""}>{ingredient}</span></button></li>;
              })}
            </ul>
            <div className="no-print mt-5 rounded-2xl bg-secondary/60 p-4">
              <p className="text-sm font-bold text-foreground">רשימת קניות</p>
              <p className="mt-1 text-sm text-muted-foreground">{missing.length ? `סימנתם ${haveList.length} מצרכים שיש — נשארו ${missing.length} לקנייה.` : "מסמנים מה כבר יש ומעתיקים את השאר לרשימה."}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={copyMissing} disabled={!missing.length} className="inline-flex h-10 items-center gap-2 rounded-full bg-terracotta px-4 text-sm font-bold text-terracotta-foreground transition hover:bg-terracotta/90 disabled:opacity-50"><ListPlus className="size-4" />העתקת חסרים לרשימה</button>
                {copied ? <span className="inline-flex items-center gap-1.5 text-sm font-bold text-terracotta" role="status"><Check className="size-4" />הועתק! אפשר לשתף בוואטסאפ</span> : null}
              </div>
            </div>
            {shoppingList.length ? (
              <div className="no-print mt-3 rounded-2xl border border-border/70 bg-background p-4">
                <div className="flex items-center justify-between"><p className="text-sm font-bold text-foreground">הרשימה השמורה ({shoppingList.length})</p><button type="button" onClick={clearShoppingList} className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" />ניקוי</button></div>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">{shoppingList.slice(0, 6).map((item) => <li key={item}>• {item}</li>)}{shoppingList.length > 6 ? <li>...ועוד {shoppingList.length - 6}</li> : null}</ul>
              </div>
            ) : null}
          </div>
          <div>
            <p className="text-sm font-bold text-terracotta">צעד אחרי צעד</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-primary">אופן ההכנה</h2>
            <ol className="mt-7 space-y-7">
              {recipe.instructions.map((instruction, index) => <li key={`${instruction}-${index}`} className="grid grid-cols-[auto_1fr] gap-4"><span className="grid size-10 place-items-center rounded-full bg-secondary font-display text-xl font-bold text-primary">{index + 1}</span><div><h3 className="font-bold text-foreground">שלב {index + 1}</h3><p className="mt-1 leading-7 text-muted-foreground">{instruction}</p></div></li>)}
            </ol>
            <div className="no-print mt-8 flex flex-wrap gap-3">
              {speaking ? <button type="button" onClick={stopReading} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"><Volume2 className="size-4" />עצירת ההקראה</button> : <button type="button" onClick={readAloud} disabled={!speechSupported} title={speechSupported ? "" : "הדפדפן אינו תומך בהקראה קולית"} className="inline-flex h-11 items-center gap-2 rounded-full border border-input bg-card px-5 text-sm font-bold text-primary transition hover:bg-secondary disabled:opacity-50"><Volume2 className="size-4" />הקראת המתכון</button>}
            </div>
            {!speechSupported ? <p className="no-print mt-2 text-xs text-muted-foreground">ההקראה הקולית לא נתמכת בדפדפן הזה.</p> : null}
            <div className="no-print mt-8 rounded-2xl border border-terracotta/20 bg-accent/40 p-5">
              <p className="flex items-center gap-2 font-display text-xl font-bold text-primary"><StickyNote className="size-5 text-terracotta" />ההערה האישית שלי</p>
              <p className="mt-1 text-sm text-muted-foreground">רעיונות לפעם הבאה: מה שיניתם, מה שהקפיץ את הילדים, מה חסר.</p>
              <textarea value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} rows={3} placeholder="למשל: הוספתי כמון נוסף ופחות מלח..." className="mt-3 w-full rounded-2xl border border-input bg-background p-4 text-sm leading-6 outline-hidden transition focus:border-terracotta focus:ring-3 focus:ring-ring/15" />
              <div className="mt-3 flex items-center gap-3">
                <button type="button" onClick={persistNote} className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">שמירת ההערה</button>
                {noteSaved ? <span className="text-sm font-bold text-terracotta" role="status">נשמר</span> : null}
              </div>
            </div>
            <div className="mt-10 hidden rounded-2xl border border-terracotta/20 bg-accent/40 p-5 print:block"><p className="font-display text-xl font-bold text-primary">הטיפ הקטן של יהודית</p><p className="mt-2 text-sm leading-6 text-muted-foreground">טועמים לפני ההגשה ומתקנים תיבול בהתאם.</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}
