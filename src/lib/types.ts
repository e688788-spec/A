export const defaultCategories = [
  "ארוחות ערב",
  "ארוחות בוקר",
  "מרקים",
  "סלטים",
  "מאפים",
  "קינוחים",
] as const;

export const defaultDifficulties = ["קל", "בינוני", "מאתגר"] as const;

export const presetImages = [
  "apple-cake",
  "challah",
  "lentil-soup",
  "meatballs",
  "quinoa-salad",
  "roasted-chicken",
  "shakshuka",
  "vegetable-lasagna",
].map((name) => `/images/${name}.jpg`);

export interface Recipe {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  time: number;
  servings: number;
  image: string;
  ingredients: string[];
  instructions: string[];
  author: string;
  featured: boolean;
  createdAt: string;
  tags?: string[];
  likesBase?: number;
  isCustom?: boolean;
}

export interface RecipeDraft {
  title: string;
  description: string;
  category: string;
  difficulty: string;
  time: number;
  servings: number;
  image: string;
  ingredients: string[];
  instructions: string[];
  tags?: string[];
}

export type SessionRole = "guest" | "user" | "admin";

export const roleLabels: Record<SessionRole, string> = {
  guest: "אורח",
  user: "משתמש רשום",
  admin: "מנהל ראשי",
};

export interface DemoSession {
  email: string;
  role: SessionRole;
}

export interface DemoProfile {
  displayName: string;
  kitchen: string;
  preference: string;
  updates: boolean;
  profileImage: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
