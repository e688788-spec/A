import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, ChefHat, Clock3, Coffee, CookingPot, Heart, Leaf, Plus, Salad, Soup, Sparkles, Star, Timer, Wand2 } from "lucide-react";
import { useAppStore } from "@/lib/app-store";
import { RecipeCard } from "@/components/recipe-card";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("בית", "ברוכים הבאים ליהודית בטעמים — מתכונים ביתיים, מנות משפחתיות וטעמים שעוברים מדור לדור."),
  component: HomePage,
});

const categoryCards = [
  { name: "ארוחות ערב", text: "מנות שכולם אוהבים", icon: CookingPot },
  { name: "ארוחות בוקר", text: "פתיחה טעימה ליום", icon: Coffee },
  { name: "מאפים", text: "ריח של בית מהתנור", icon: ChefHat },
  { name: "קינוחים", text: "משהו מתוק לסוף", icon: Sparkles },
] as const;

function HomePage() {
  const { recipes, favoriteIds } = useAppStore();
  const featured = recipes.filter((recipe) => recipe.featured).slice(0, 3);
  const quickEvening = recipes.filter((recipe) => recipe.category === "ארוחות ערב" && recipe.time <= 30).slice(0, 3);
  const lightSalads = recipes.filter((recipe) => recipe.category === "סלטים").slice(0, 3);
  const recommended = recipes.filter((recipe) => favoriteIds.includes(recipe.id) && !recipe.featured).slice(0, 3);
  return (
    <main>
      <section className="relative overflow-hidden bg-secondary/55">
        <div className="absolute -right-20 -top-20 size-72 rounded-full border-[55px] border-gold/10" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 md:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-24">
          <div className="relative z-10 animate-fade-up">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/75 px-4 py-2 text-sm font-bold text-primary shadow-sm">
              <Leaf className="size-4 text-terracotta" />המטבח הביתי של יהודית
            </div>
            <h1 className="font-display text-5xl font-bold leading-[1.08] tracking-tight text-primary sm:text-6xl lg:text-7xl">טעם של בית.<br /><span className="text-terracotta">סיפור בכל מנה.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">מתכונים פשוטים ומדויקים, שכתובים באהבה ומלווים אתכם מהמצרך הראשון ועד שהכול מגיע לשולחן.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/recipes" className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 font-bold text-primary-foreground shadow-soft transition hover:-translate-y-0.5 hover:bg-primary/90">מה מבשלים היום?<ArrowLeft className="size-5" /></Link>
              <Link to="/add-recipe" className="inline-flex h-13 items-center gap-2 rounded-full border border-primary/25 bg-card/70 px-6 font-bold text-primary transition hover:bg-card"><Plus className="size-5" />יש לכם מתכון?</Link>
              <Link to="/generator" className="inline-flex h-13 items-center gap-2 rounded-full border border-terracotta/40 bg-terracotta/10 px-6 font-bold text-terracotta transition hover:bg-terracotta/20"><Wand2 className="size-5" />מה יש במקרר?</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><strong className="font-display text-2xl text-primary">{recipes.length}</strong>מתכונים מלאים</span>
              <span className="flex items-center gap-2"><strong className="font-display text-2xl text-primary">6</strong>קטגוריות</span>
              <span className="flex items-center gap-2"><strong className="font-display text-2xl text-primary">100%</strong>ביתי</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-2xl lg:mx-0">
            <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] bg-terracotta/15" />
            <div className="relative overflow-hidden rounded-[2rem] rounded-tr-[7rem] border-8 border-card shadow-soft">
              <img src="/images/roasted-chicken.jpg" alt="עוף צלוי בלימון עם תפוחי אדמה על שולחן ביתי" fetchPriority="high" className="aspect-[4/3] h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-foreground/75 to-transparent px-6 pb-6 pt-20 text-primary-foreground">
                <p className="text-xs font-bold text-gold">המתכון שכדאי לנסות השבוע</p>
                <Link to="/recipes/$id" params={{ id: "roasted-chicken" }} className="mt-1 flex items-center justify-between font-display text-2xl font-bold">עוף צלוי בלימון ושמיר<ArrowLeft className="size-6" /></Link>
              </div>
            </div>
            <div className="absolute -bottom-7 -right-3 flex animate-float items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:-right-7">
              <span className="relative grid size-11 place-items-center rounded-full bg-secondary text-primary"><ChefHat className="size-6" /><i className="absolute right-3 top-0 h-3 w-px animate-steam bg-terracotta" /><i className="absolute right-5 top-0 h-3 w-px animate-steam bg-terracotta [animation-delay:400ms]" /></span>
              <div><p className="text-xs text-muted-foreground">ישב בתנור, עכשיו</p><p className="font-bold text-primary">מוכן לארוחת שישי</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><p className="text-sm font-bold text-terracotta">קל למצוא, כיף לבשל</p><h2 className="mt-2 font-display text-3xl font-bold text-primary sm:text-4xl">מה מתחשק לכם היום?</h2></div>
            <Link to="/recipes" className="hidden items-center gap-2 text-sm font-bold text-primary hover:text-terracotta sm:flex">לכל הקטגוריות<ArrowLeft className="size-4" /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map(({ name, text, icon: Icon }) => (
              <Link key={name} to="/recipes" search={{ category: name }} className="group flex items-center gap-4 rounded-3xl border border-border/70 bg-card p-5 shadow-card transition hover:-translate-y-1 hover:border-terracotta/40">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-primary transition group-hover:bg-terracotta group-hover:text-terracotta-foreground"><Icon className="size-7" strokeWidth={1.6} /></span>
                <span><strong className="block font-display text-xl text-foreground">{name}</strong><span className="mt-1 block text-sm text-muted-foreground">{text}</span></span>
                <ArrowLeft className="mr-auto size-4 shrink-0 text-muted-foreground transition group-hover:-translate-x-1 group-hover:text-terracotta" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><p className="flex items-center gap-2 text-sm font-bold text-terracotta"><Timer className="size-4" />מהיר לערב, סלטים קלילים</p><h2 className="mt-2 font-display text-3xl font-bold text-primary sm:text-4xl">בלי יום שלם במטבח</h2><p className="mt-2 max-w-2xl text-muted-foreground">מנות פשוטות ומוכרות שמוכנות בדקות — לערב עמוס או לתוספת רעננה.</p></div>
            <Link to="/recipes" search={{ maxTime: 30 }} className="hidden items-center gap-2 text-sm font-bold text-primary hover:text-terracotta sm:flex">לכל המהירים<ArrowLeft className="size-4" /></Link>          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[...quickEvening, ...lightSalads].slice(0, 6).map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div>
        </div>
      </section>

      {recommended.length ? (
        <section className="border-y border-border/70 bg-muted/45 section-space">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="mb-8"><p className="flex items-center gap-2 text-sm font-bold text-terracotta"><Heart className="size-4 fill-current" />בשבילכם</p><h2 className="mt-2 font-display text-3xl font-bold text-primary sm:text-4xl">כי סימנתם את אלה במועדפים</h2><p className="mt-2 text-muted-foreground">המלצות קטנות לפי הטעם שלכם — מתוך המתכונים שכבר אהבתם.</p></div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{recommended.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div>
          </div>
        </section>
      ) : null}

      <section className="border-y border-border/70 bg-muted/45 section-space">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><p className="flex items-center gap-2 text-sm font-bold text-terracotta"><Star className="size-4 fill-current" />הבחירות של יהודית</p><h2 className="mt-2 font-display text-3xl font-bold text-primary sm:text-4xl">המתכונים שהכי שווה להכיר</h2><p className="mt-2 text-muted-foreground">מנות מנוסות, עם כל הפרטים הקטנים שעושים את ההבדל.</p></div>
            <Link to="/recipes" className="hidden shrink-0 items-center gap-2 text-sm font-bold text-primary hover:text-terracotta md:flex">עוד מתכונים<ArrowLeft className="size-4" /></Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{featured.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div>
        </div>
      </section>

      <section className="section-space">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:px-10">
          <div className="rounded-[2rem] bg-primary p-8 text-primary-foreground sm:p-10">
            <BookOpen className="size-9 text-gold" strokeWidth={1.5} />
            <h2 className="mt-6 font-display text-3xl font-bold">מדריך קטן למטבח רגוע</h2>
            <p className="mt-4 leading-8 text-primary-foreground/75">בוחרים רמה שמתאימה לזמן ולמצב הרוח. אין כאן מבחנים — רק מתכונים ברורים, טיפים שימושיים וסיבה להתכנס.</p>
            <Link to="/about" className="mt-7 inline-flex items-center gap-2 font-bold text-gold">להכיר את הסיפור<ArrowLeft className="size-4" /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[{ level: "קל", time: "עד 30 דקות", text: "לערב עמוס או להתחלה", icon: Clock3 }, { level: "בינוני", time: "קצת סבלנות", text: "לאפייה ולבישול נינוח", icon: Soup }, { level: "מאתגר", time: "בישול של שבת", text: "כשבא לכם להשקיע", icon: Salad }].map(({ level, time, text, icon: Icon }) => (
              <Link key={level} to="/recipes" search={{ difficulty: level }} className="group flex flex-col justify-between rounded-[2rem] border border-border bg-card p-6 shadow-card transition hover:border-terracotta/40">
                <Icon className="size-8 text-terracotta" strokeWidth={1.5} />
                <div className="mt-8"><p className="text-xs font-bold text-muted-foreground">{time}</p><h3 className="mt-1 font-display text-2xl font-bold text-primary">{level}</h3><p className="mt-2 text-sm text-muted-foreground">{text}</p></div>
                <ArrowLeft className="mt-5 size-4 text-terracotta transition group-hover:-translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8 md:pb-24 lg:px-10">
        <div className="texture-paper relative mx-auto overflow-hidden rounded-[2rem] bg-accent/55 px-6 py-12 text-center sm:px-12">
          <Heart className="mx-auto size-8 text-terracotta" fill="currentColor" />
          <h2 className="mt-4 font-display text-3xl font-bold text-primary sm:text-4xl">יש מתכון שתמיד מבקשים מכם?</h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">זה המקום לשמור אותו, לסדר את השלבים ולחזור אליו בכל פעם שרוצים לבשל שוב.</p>
          <Link to="/add-recipe" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-terracotta px-7 font-bold text-terracotta-foreground shadow-card transition hover:-translate-y-0.5"><Plus className="size-5" />שומרים את המתכון שלי</Link>
        </div>
      </section>
    </main>
  );
}
