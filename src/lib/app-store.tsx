import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { demoMessages, quickRecipes, seedRecipes } from "./recipes";
import { toggleId } from "./recipe-utils";
import { defaultCategories, defaultDifficulties, type ContactMessage, type DemoProfile, type DemoSession, type Recipe, type RecipeDraft, type SessionRole } from "./types";

const KEYS = {
  recipes: "yehudit-custom-recipes",
  favorites: "yehudit-favorites",
  messages: "yehudit-contact-messages",
  session: "yehudit-demo-session",
  profile: "yehudit-demo-profile",
  categories: "yehudit-categories",
  difficulties: "yehudit-difficulties",
  likes: "yehudit-likes",
  notes: "yehudit-notes",
  shoppingList: "yehudit-shopping-list",
};

const defaultProfile: DemoProfile = {
  displayName: "אורחת בטעמים",
  kitchen: "מטבח ביתי",
  preference: "מגוון",
  updates: true,
  profileImage: "",
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The interface still works for this session when storage is full or unavailable.
  }
}

function removeItem<T>(items: T[], item: T): T[] {
  return items.filter((current) => current !== item);
}

interface AppStore {
  recipes: Recipe[];
  customRecipes: Recipe[];
  favoriteIds: string[];
  messages: ContactMessage[];
  session: DemoSession | null;
  profile: DemoProfile;
  categories: string[];
  difficulties: string[];
  allTags: string[];
  likes: string[];
  notes: Record<string, string>;
  shoppingList: string[];
  hydrated: boolean;
  addRecipe: (draft: RecipeDraft) => Recipe;
  updateRecipe: (id: string, draft: RecipeDraft) => void;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addMessage: (message: Omit<ContactMessage, "id" | "createdAt">) => void;
  deleteMessage: (id: string) => void;
  login: (email: string, role: SessionRole) => void;
  register: (name: string, email: string) => void;
  logout: () => void;
  updateProfile: (profile: DemoProfile) => void;
  toggleLike: (id: string) => void;
  saveNote: (id: string, note: string) => void;
  addToShoppingList: (items: string[]) => void;
  clearShoppingList: () => void;
  addCategory: (name: string) => boolean;
  deleteCategory: (name: string) => boolean;
  addDifficulty: (name: string) => boolean;
  deleteDifficulty: (name: string) => boolean;
}

const AppStoreContext = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(["shakshuka", "apple-cake"]);
  const [messages, setMessages] = useState<ContactMessage[]>(demoMessages);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [profile, setProfile] = useState<DemoProfile>(defaultProfile);
  const [categories, setCategories] = useState<string[]>([...defaultCategories]);
  const [difficulties, setDifficulties] = useState<string[]>([...defaultDifficulties]);
  const [likes, setLikes] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [shoppingList, setShoppingList] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCustomRecipes(readLocal<Recipe[]>(KEYS.recipes, []));
    setFavoriteIds(readLocal<string[]>(KEYS.favorites, ["shakshuka", "apple-cake"]));
    setMessages(readLocal<ContactMessage[]>(KEYS.messages, demoMessages));
    setSession(readLocal<DemoSession | null>(KEYS.session, null));
    setProfile(readLocal<DemoProfile>(KEYS.profile, defaultProfile));
    setCategories(readLocal<string[]>(KEYS.categories, [...defaultCategories]));
    setDifficulties(readLocal<string[]>(KEYS.difficulties, [...defaultDifficulties]));
    setLikes(readLocal<string[]>(KEYS.likes, []));
    setNotes(readLocal<Record<string, string>>(KEYS.notes, {}));
    setShoppingList(readLocal<string[]>(KEYS.shoppingList, []));
    setHydrated(true);
  }, []);

  const value = useMemo<AppStore>(() => {
    const recipes = [...customRecipes, ...seedRecipes, ...quickRecipes];
    const allTags = Array.from(new Set(recipes.flatMap((recipe) => recipe.tags ?? [])));
    return {
      recipes,
      customRecipes,
      favoriteIds,
      messages,
      session,
      profile,
      categories,
      difficulties,
      allTags,
      likes,
      notes,
      shoppingList,
      hydrated,
      addRecipe: (draft) => {
        const recipe: Recipe = {
          ...draft,
          id: `my-${Date.now()}`,
          author: profile.displayName,
          featured: false,
          isCustom: true,
          createdAt: new Date().toISOString(),
        };
        setCustomRecipes((current) => {
          const next = [recipe, ...current];
          writeLocal(KEYS.recipes, next);
          return next;
        });
        return recipe;
      },
      updateRecipe: (id, draft) => {
        setCustomRecipes((current) => {
          const next = current.map((recipe) => recipe.id === id ? { ...recipe, ...draft } : recipe);
          writeLocal(KEYS.recipes, next);
          return next;
        });
      },
      deleteRecipe: (id) => {
        setCustomRecipes((current) => {
          const next = current.filter((recipe) => recipe.id !== id);
          writeLocal(KEYS.recipes, next);
          return next;
        });
        setFavoriteIds((current) => {
          const next = current.filter((favoriteId) => favoriteId !== id);
          writeLocal(KEYS.favorites, next);
          return next;
        });
      },
      toggleFavorite: (id) => {
        setFavoriteIds((current) => {
          const next = toggleId(current, id);
          writeLocal(KEYS.favorites, next);
          return next;
        });
      },
      addMessage: (message) => {
        const item: ContactMessage = { ...message, id: `message-${Date.now()}`, createdAt: new Date().toISOString() };
        setMessages((current) => {
          const next = [item, ...current];
          writeLocal(KEYS.messages, next);
          return next;
        });
      },
      deleteMessage: (id) => {
        setMessages((current) => {
          const next = current.filter((message) => message.id !== id);
          writeLocal(KEYS.messages, next);
          return next;
        });
      },
      login: (email, role) => {
        const next = { email, role } satisfies DemoSession;
        setSession(next);
        writeLocal(KEYS.session, next);
      },
      register: (name, email) => {
        const nextProfile = { ...profile, displayName: name.trim() || profile.displayName };
        const nextSession: DemoSession = { email, role: "user" };
        setProfile(nextProfile);
        setSession(nextSession);
        writeLocal(KEYS.profile, nextProfile);
        writeLocal(KEYS.session, nextSession);
      },
      logout: () => {
        setSession(null);
        try {
          window.localStorage.removeItem(KEYS.session);
        } catch {
          // Session resets to signed-out for this session only.
        }
      },
      updateProfile: (nextProfile) => {
        setProfile(nextProfile);
        writeLocal(KEYS.profile, nextProfile);
      },
      toggleLike: (id) => {
        setLikes((current) => {
          const next = toggleId(current, id);
          writeLocal(KEYS.likes, next);
          return next;
        });
      },
      saveNote: (id, note) => {
        setNotes((current) => {
          const next = { ...current, [id]: note };
          if (!note) delete next[id];
          writeLocal(KEYS.notes, next);
          return next;
        });
      },
      addToShoppingList: (items) => {
        setShoppingList((current) => {
          const next = Array.from(new Set([...current, ...items]));
          writeLocal(KEYS.shoppingList, next);
          return next;
        });
      },
      clearShoppingList: () => {
        setShoppingList([]);
        writeLocal(KEYS.shoppingList, []);
      },
      addCategory: (name) => {
        const next = name.trim();
        if (!next || categories.includes(next)) return false;
        const updated = [...categories, next];
        setCategories(updated);
        writeLocal(KEYS.categories, updated);
        return true;
      },
      deleteCategory: (name) => {
        if (!categories.includes(name) || categories.length <= 1) return false;
        const updated = removeItem(categories, name);
        setCategories(updated);
        writeLocal(KEYS.categories, updated);
        return true;
      },
      addDifficulty: (name) => {
        const next = name.trim();
        if (!next || difficulties.includes(next)) return false;
        const updated = [...difficulties, next];
        setDifficulties(updated);
        writeLocal(KEYS.difficulties, updated);
        return true;
      },
      deleteDifficulty: (name) => {
        if (!difficulties.includes(name) || difficulties.length <= 1) return false;
        const updated = removeItem(difficulties, name);
        setDifficulties(updated);
        writeLocal(KEYS.difficulties, updated);
        return true;
      },
    };
  }, [customRecipes, favoriteIds, messages, session, profile, categories, difficulties, likes, notes, shoppingList, hydrated]);

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const value = useContext(AppStoreContext);
  if (!value) throw new Error("useAppStore must be used inside AppStoreProvider");
  return value;
}
