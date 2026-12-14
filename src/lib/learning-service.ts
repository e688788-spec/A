import { createClient } from "@supabase/supabase-js";
import type { LearningCategory, LearningPrompt, LearningSubCategory, LearningUser, PromptWithNames, ServiceResult } from "./learning-types";

const env = import.meta.env as Record<string, string | undefined>;
const supabaseUrl = env["VITE_SUPABASE_URL"];
const supabaseAnonKey = env["VITE_SUPABASE_ANON_KEY"];

export const isBackendConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isBackendConfigured && supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const LOCAL_KEYS = {
  users: "learning-users",
  categories: "learning-categories",
  subCategories: "learning-sub-categories",
  prompts: "learning-prompts",
};

function readLocal<T>(key: string): T[] {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, items: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Storage full or blocked; the session still works in memory.
  }
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

function localCategories(): LearningCategory[] {
  return readLocal<{ id: string; name: string }>(LOCAL_KEYS.categories);
}

function localSubCategories(): LearningSubCategory[] {
  return readLocal<LearningSubCategory>(LOCAL_KEYS.subCategories).map(({ id, name, category_id }) => ({ id, name, category_id }));
}

function localUsers(): LearningUser[] {
  return readLocal<LearningUser>(LOCAL_KEYS.users).map((user) => ({ ...user, created_at: user.created_at ?? new Date().toISOString() }));
}

function localPrompts(): LearningPrompt[] {
  return readLocal<LearningPrompt>(LOCAL_KEYS.prompts);
}

export const defaultCategoriesSeed: Array<{ name: string; subs: string[] }> = [
  { name: "מתמטיקה", subs: ["חשבון בסיסי", "אלגברה", "גיאומטריה"] },
  { name: "פיזיקה", subs: ["מכניקה קלאסית", "חשמל ומגנטיות"] },
  { name: "תכנות", subs: ["יסודות השפה", "מבני נתונים", "פיתוח ווב"] },
  { name: "אנגלית", subs: ["דקדוק", "אוצר מילים", "שיחה"] },
  { name: "היסטוריה", subs: ["העת העתיקה", "ההיסטוריה של ישראל"] },
];

function ensureLocalSeed() {
  if (readLocal(LOCAL_KEYS.categories).length) return;
  const categories = defaultCategoriesSeed.map((item) => ({ id: makeId(), name: item.name }));
  const subs = defaultCategoriesSeed.flatMap((item) => {
    const category = categories.find((entry) => entry.name === item.name);
    return item.subs.map((sub) => ({ id: makeId(), name: sub, category_id: category?.id ?? "" }));
  });
  writeLocal(LOCAL_KEYS.categories, categories);
  writeLocal(LOCAL_KEYS.subCategories, subs);
}

const lessonIntro = "שיעור קצר בנושא";

const mockLessonSections = [
  "רקע קצר: נתחיל מהמושג המרכזי ונבין למה הוא חשוב.",
  "הסבר בשלבים: נפרק את הרעיון לשלושה חלקים פשוטים ונראה איך הם מתחברים.",
  "דוגמה מהחיים: נראה את העיקרון בפעולה על מקרה מוכר משגרת היום־יום.",
  "טעות נפוצה: נציין את המלכודת שכמעט כולם נופלים בה ואיך להימנע ממנה.",
  "תרגול קצר: שתי שאלות קטנות לבדיקה עצמית של ההבנה.",
];

function buildMockLesson(prompt: string, categoryName: string, subCategoryName: string, isMock: boolean): string {
  const header = isMock ? "שיעור הדגמה (נוצר מקומית ללא מפתח OpenAI)" : "שיעור אישי";
  return [
    `${header}: ${lessonIntro} "${prompt}" ב${categoryName} — ${subCategoryName}.`,
    "",
    ...mockLessonSections.map((section, index) => `${index + 1}. ${section}`),
    "",
    "סיכום: חזרו על הדוגמה בעצמכם, ואם משהו לא ברור — שאלו שוב בניסוח אחר ונפרק אותו מחדש.",
  ].join("\n");
}

async function callOpenAI(prompt: string, categoryName: string, subCategoryName: string): Promise<string | null> {
  const apiKey = env["VITE_OPENAI_API_KEY"];
  if (!apiKey) return null;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: `אתה מורה פרטי בעברית בתחום ${categoryName}, נושא ${subCategoryName}. כתוב שיעור קצר, ברור ומסודר עם כותרות, דוגמה ותרגיל קצר.` },
          { role: "user", content: prompt },
        ],
        temperature: 0.6,
      }),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const text = payload?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch {
    return null;
  }
}

export interface SignInResult {
  user: LearningUser;
  created: boolean;
}

export interface SubmitPromptInput {
  userId: string;
  categoryId: string;
  subCategoryId: string;
  prompt: string;
}

function validatePromptText(prompt: string): string | null {
  if (!prompt || prompt.trim().length < 3) return "צריך לתאר את מה שרוצים ללמוד (לפחות 3 תווים)";
  if (prompt.length > 500) return "תיאור הלמידה ארוך מדי (עד 500 תווים)";
  return null;
}

function validatePhone(phone: string): string | null {
  if (!/^\d{9,10}$/.test(normalizePhone(phone))) return "מספר טלפון לא תקין — יש להזין 9-10 ספרות";
  return null;
}

function validateName(name: string): string | null {
  if (!name || name.trim().length < 2) return "צריך להזין שם מלא";
  return null;
}

interface JoinedPromptRow {
  id: string;
  user_id: string;
  category_id: string;
  sub_category_id: string;
  prompt: string;
  response: string;
  created_at: string;
  categories: { name: string } | null;
  sub_categories: { name: string } | null;
  users: { name: string; phone: string } | null;
}

function toPromptWithNames(row: JoinedPromptRow): PromptWithNames {
  return {
    id: row.id,
    user_id: row.user_id,
    category_id: row.category_id,
    sub_category_id: row.sub_category_id,
    prompt: row.prompt,
    response: row.response,
    created_at: row.created_at,
    category_name: row.categories?.name ?? "",
    sub_category_name: row.sub_categories?.name ?? "",
    user_name: row.users?.name ?? "",
    user_phone: row.users?.phone ?? "",
  };
}

export const learningService = {
  async signIn(name: string, phone: string): Promise<ServiceResult<SignInResult>> {
    const nameError = validateName(name);
    if (nameError) return { data: null, error: nameError };
    const phoneError = validatePhone(phone);
    if (phoneError) return { data: null, error: phoneError };
    const cleanName = name.trim();
    const cleanPhone = normalizePhone(phone);

    if (supabase) {
      const { data: existing } = await supabase.from("users").select("*").eq("name", cleanName).eq("phone", cleanPhone).maybeSingle();
      if (existing) return { data: { user: existing as LearningUser, created: false }, error: null };
      const { data: phoneOwner } = await supabase.from("users").select("*").eq("phone", cleanPhone).maybeSingle();
      if (phoneOwner) return { data: null, error: "המספר הזה כבר רשום בשם אחר" };
      const { data, error } = await supabase.from("users").insert({ name: cleanName, phone: cleanPhone }).select().single();
      if (error) return { data: null, error: "ההרשמה נכשלה, נסו שוב" };
      return { data: { user: data as LearningUser, created: true }, error: null };
    }

    ensureLocalSeed();
    const users = localUsers();
    const existing = users.find((user) => user.name === cleanName && normalizePhone(user.phone) === cleanPhone);
    if (existing) return { data: { user: existing, created: false }, error: null };
    const newUser: LearningUser = { id: makeId(), name: cleanName, phone: cleanPhone, created_at: new Date().toISOString() };
    writeLocal(LOCAL_KEYS.users, [...users, newUser]);
    return { data: { user: newUser, created: true }, error: null };
  },

  async getCategories(): Promise<LearningCategory[]> {
    if (supabase) {
      const { data } = await supabase.from("categories").select("*").order("created_at");
      return (data ?? []) as LearningCategory[];
    }
    ensureLocalSeed();
    return localCategories();
  },

  async getSubCategories(categoryId: string): Promise<LearningSubCategory[]> {
    if (supabase) {
      const { data } = await supabase.from("sub_categories").select("*").eq("category_id", categoryId).order("created_at");
      return (data ?? []) as LearningSubCategory[];
    }
    ensureLocalSeed();
    return localSubCategories().filter((sub) => sub.category_id === categoryId);
  },

  async submitPrompt({ userId, categoryId, subCategoryId, prompt }: SubmitPromptInput): Promise<ServiceResult<LearningPrompt>> {
    const promptError = validatePromptText(prompt);
    if (promptError) return { data: null, error: promptError };

    const categories = await this.getCategories();
    const subs = await this.getSubCategories(categoryId);
    const category = categories.find((item) => item.id === categoryId);
    const sub = subs.find((item) => item.id === subCategoryId);
    if (!category || !sub) return { data: null, error: "בחרו קטגוריה ותת־קטגוריה" };

    const direct = await callOpenAI(prompt, category.name, sub.name);
    const isMock = !direct;
    const response = direct ?? buildMockLesson(prompt, category.name, sub.name, true);

    if (supabase) {
      const { data, error } = await supabase.from("prompts").insert({ user_id: userId, category_id: categoryId, sub_category_id: subCategoryId, prompt: prompt.trim(), response }).select().single();
      if (error) return { data: null, error: "שמירת השיעור נכשלה, נסו שוב" };
      return { data: data as LearningPrompt, error: null };
    }

    const record: LearningPrompt = { id: makeId(), user_id: userId, category_id: categoryId, sub_category_id: subCategoryId, prompt: prompt.trim(), response, created_at: new Date().toISOString() };
    writeLocal(LOCAL_KEYS.prompts, [record, ...localPrompts()]);
    return { data: record, error: null };
  },

  async getHistory(userId: string): Promise<PromptWithNames[]> {
    if (supabase) {
      const { data } = await supabase
        .from("prompts")
        .select("*, categories(name), sub_categories(name), users(name, phone)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return ((data ?? []) as JoinedPromptRow[]).map(toPromptWithNames);
    }
    const categories = localCategories();
    const subs = localSubCategories();
    const users = localUsers();
    return localPrompts().filter((item) => item.user_id === userId).map((item) => {
      const category = categories.find((entry) => entry.id === item.category_id);
      const sub = subs.find((entry) => entry.id === item.sub_category_id);
      const user = users.find((entry) => entry.id === item.user_id);
      return { ...item, category_name: category?.name ?? "", sub_category_name: sub?.name ?? "", user_name: user?.name ?? "", user_phone: user?.phone ?? "" };
    });
  },

  async getAllPrompts(): Promise<PromptWithNames[]> {
    if (supabase) {
      const { data } = await supabase
        .from("prompts")
        .select("*, categories(name), sub_categories(name), users(name, phone)")
        .order("created_at", { ascending: false });
      return ((data ?? []) as JoinedPromptRow[]).map(toPromptWithNames);
    }
    const categories = localCategories();
    const subs = localSubCategories();
    const users = localUsers();
    return localPrompts().map((item) => {
      const category = categories.find((entry) => entry.id === item.category_id);
      const sub = subs.find((entry) => entry.id === item.sub_category_id);
      const user = users.find((entry) => entry.id === item.user_id);
      return { ...item, category_name: category?.name ?? "", sub_category_name: sub?.name ?? "", user_name: user?.name ?? "", user_phone: user?.phone ?? "" };
    });
  },

  async getAllUsers(): Promise<LearningUser[]> {
    if (supabase) {
      const { data } = await supabase.from("users").select("*").order("created_at", { ascending: false });
      return (data ?? []) as LearningUser[];
    }
    ensureLocalSeed();
    return localUsers();
  },
};

export function buildMockLessonPreview(prompt: string, categoryName: string, subCategoryName: string): string {
  return buildMockLesson(prompt, categoryName, subCategoryName, true);
}
