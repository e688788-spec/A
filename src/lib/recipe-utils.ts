import type { Recipe, RecipeDraft } from "./types";

export interface RecipeFilters {
  q?: string;
  category?: string;
  difficulty?: string;
  maxTime?: number;
  tag?: string;
}

export function recipeSearchText(recipe: Recipe): string {
  return `${recipe.title} ${recipe.description} ${(recipe.tags ?? []).join(" ")} ${recipe.ingredients.join(" ")}`.toLocaleLowerCase("he");
}

export function filterRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  const query = filters.q?.trim().toLocaleLowerCase("he") ?? "";
  return recipes.filter((recipe) => {
    const matchesQuery = !query || recipeSearchText(recipe).includes(query);
    const matchesCategory = !filters.category || filters.category === "הכל" || recipe.category === filters.category;
    const matchesDifficulty = !filters.difficulty || filters.difficulty === "הכל" || recipe.difficulty === filters.difficulty;
    const matchesTime = !filters.maxTime || recipe.time <= filters.maxTime;
    const matchesTag = !filters.tag || filters.tag === "הכל" || (recipe.tags ?? []).includes(filters.tag);
    return matchesQuery && matchesCategory && matchesDifficulty && matchesTime && matchesTag;
  });
}

export const timeBuckets = [
  { label: "עד 10 דקות", value: 10 },
  { label: "עד 20 דקות", value: 20 },
  { label: "עד 30 דקות", value: 30 },
  { label: "עד 45 דקות", value: 45 },
] as const;

export interface GeneratedRecipe {
  title: string;
  description: string;
  category: string;
  difficulty: string;
  time: number;
  servings: number;
  image: string;
  ingredients: string[];
  instructions: string[];
  tags: string[];
}

export interface GeneratorOptions {
  ingredients: string[];
  category: string;
  maxTime: number;
}

const pantryBasics = ["מלח ופלפל", "2 כפות שמן זית"];

interface GeneratorTemplate {
  match: (ingredientList: string[]) => boolean;
  build: (ingredients: string[]) => GeneratedRecipe;
}

function picked(available: string[], keys: string[]): string[] {
  return keys.filter((key) => available.some((item) => item.includes(key)));
}

const generatorTemplates: GeneratorTemplate[] = [
  {
    match: (items) => items.some((item) => item.includes("ביצים") || item.includes("ביצה")),
    build: (items) => ({
      title: "חביתה ביתית מהמצרכים שלכם",
      description: "חביתה זהובה שנבנתה ממה שיש עכשיו במקרר — פשוטה, משביעה ומהירה.",
      category: "ארוחות ערב",
      difficulty: "קל",
      time: 15,
      servings: 2,
      image: "/images/shakshuka.jpg",
      ingredients: [...picked(items, ["ביצה", "בצל", "עגבנייה", "גבינה", "פטרוזיליה"]), ...pantryBasics, "2 כפות קמח"],
      instructions: ["טורפים את הביצים עם מלח ופלפל.", "מטגנים את התוספות הקצוצות בשמן זית רגע ומוסיפים לביצים.", "מטגנים מרקובות במחבת חמה משני הצדדים עד זהב ומגישים מיד."],
      tags: ["מהיר", "ארוחת ערב", "צמחוני"],
    }),
  },
  {
    match: (items) => items.some((item) => item.includes("פסטה") || item.includes("אטריות")),
    build: (items) => ({
      title: "פסטה ברוטב מהמקרר",
      description: "פסטה שהורכבה מהמצרכים שסימנתם — רוטב עגבניות פשוט עם כל מה שנשאר.",
      category: "ארוחות ערב",
      difficulty: "קל",
      time: 25,
      servings: 3,
      image: "/images/vegetable-lasagna.jpg",
      ingredients: [...picked(items, ["פסטה", "עגבנייה", "שום", "גבינה", "בצל"]), ...pantryBasics, "1 כוס מי בישול"],
      instructions: ["מבשלים את הפסטה לפי ההוראות ושומרים כוס מי בישול.", "מטגנים את הירקות והשום בשמן זית, מוסיפים עגבניות ומבשלים 10 דקות.", "מעבירים את הפסטה לרוטב עם מי הבישול, מערבבים דקה ומגישים עם גבינה."],
      tags: ["מהיר", "ארוחת ערב", "צמחוני"],
    }),
  },
  {
    match: (items) => items.some((item) => item.includes("עגבנייה") || item.includes("מלפפון") || item.includes("חסה")),
    build: (items) => ({
      title: "סלט רענן מהיר",
      description: "סלט צבעוני מהמצרכים הטריים שבידכם — קליל, עסיסי ומוכן בעשר דקות.",
      category: "סלטים",
      difficulty: "קל",
      time: 10,
      servings: 3,
      image: "/images/quinoa-salad.jpg",
      ingredients: [...picked(items, ["עגבנייה", "מלפפון", "חסה", "בצל", "אבוקדו", "טונה", "ביצה"]), ...pantryBasics, "מיץ חצי לימון"],
      instructions: ["קוצצים את הירקות לקוביות ומעבירים לקערה.", "מתבלים בשמן זית, לימון, מלח ופלפל.", "מערבבים בעדינות ומגישים מיד לצד כל מנה."],
      tags: ["מהיר", "סלט", "ללא אפייה", "צמחוני"],
    }),
  },
  {
    match: (items) => items.some((item) => item.includes("תפוח אדמה") || item.includes("תפוחי אדמה")),
    build: (items) => ({
      title: "תבשיל תפוחי אדמה ביתי",
      description: "תפוחי אדמה זהובים עם התוספות שיש לכם בבית — תבשיל אחד שמספיק לארוחה.",
      category: "ארוחות ערב",
      difficulty: "קל",
      time: 40,
      servings: 4,
      image: "/images/roasted-chicken.jpg",
      ingredients: [...picked(items, ["תפוח", "בצל", "גזר", "פלפל"]), ...pantryBasics, "1 כפית פפריקה"],
      instructions: ["מחממים תנור ל־210 מעלות וקוצצים את כל הירקות לקוביות.", "מערבבים עם שמן זית, פפריקה, מלח ופלפל ומסדרים בתבנית.", "אופים 30–35 דקות עד זהב, מערבבים פעם אחת באמצע ומגישים חם."],
      tags: ["לתנור", "ארוחת ערב", "צמחוני"],
    }),
  },
];

const fallbackTemplate: GeneratorTemplate = {
  match: () => true,
  build: (items) => ({
    title: "קערת ירקות מוקפצים מהמקרר",
    description: "הצעה גמישה מהמצרכים שסימנתם: הקפצה מהירה במחבת עם רוטב לימון־סויה.",
    category: "ארוחות ערב",
    difficulty: "קל",
    time: 20,
    servings: 2,
    image: "/images/quinoa-salad.jpg",
    ingredients: [...items, ...pantryBasics, "1 כפות רוטב סויה", "מיץ חצי לימון"],
    instructions: ["קוצצים את כל המצרכים לגודל ביס אחיד.", "מקפיצים במחבת חמה בשמן זית 6–8 דקות, לפי סוג המצרך.", "מתבלים בסויה, לימון, מלח ופלפל ומגישים לבד או עם אורז."],
    tags: ["מהיר", "ארוחת ערב", "צמחוני"],
  }),
};

export function generateRecipe(options: GeneratorOptions): GeneratedRecipe {
  const items = options.ingredients.map((item) => item.trim()).filter(Boolean);
  const template = generatorTemplates.find((candidate) => candidate.match(items)) ?? fallbackTemplate;
  const built = template.build(items);
  return {
    ...built,
    category: options.category || built.category,
    time: Math.min(built.time, options.maxTime || built.time),
  };
}

export function validateRecipeDraft(draft: RecipeDraft): string[] {
  const errors: string[] = [];
  if (draft.title.trim().length < 2) errors.push("צריך להזין שם מתכון");
  if (draft.description.trim().length < 10) errors.push("צריך להוסיף תקציר של לפחות 10 תווים");
  if (draft.time < 1) errors.push("זמן ההכנה חייב להיות גדול מאפס");
  if (draft.servings < 1) errors.push("צריך לציין לפחות מנה אחת");
  if (draft.ingredients.filter((item) => item.trim()).length < 2) errors.push("צריך להוסיף לפחות שני מצרכים");
  if (draft.instructions.filter((item) => item.trim()).length < 2) errors.push("צריך להוסיף לפחות שני שלבי הכנה");
  return errors;
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function scaleIngredient(item: string, factor: number): string {
  if (factor === 1) return item;
  const match = item.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*/);
  if (!match) return item;
  const raw = match[1]?.replace(",", ".");
  if (!raw) return item;
  let value: number;
  if (raw.includes("/")) {
    const [numerator, denominator] = raw.split("/").map((part) => Number(part.trim()));
    if (numerator === undefined || denominator === undefined || !Number.isFinite(numerator / denominator)) return item;
    value = numerator / denominator;
  } else {
    value = Number(raw);
  }
  if (!Number.isFinite(value)) return item;
  const scaled = value * factor;
  const rounded = Math.round(scaled * 100) / 100;
  const pretty = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return item.replace(match[0], `${pretty} `);
}
