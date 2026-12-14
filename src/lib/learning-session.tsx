import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { LearningUser } from "./learning-types";

const SESSION_KEY = "learning-session-user";

interface LearningSession {
  user: LearningUser | null;
  hydrated: boolean;
  signIn: (user: LearningUser) => void;
  signOut: () => void;
}

const LearningSessionContext = createContext<LearningSession | null>(null);

export function LearningSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LearningUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as LearningUser);
    } catch {
      // Stay signed out on corrupt data.
    }
    setHydrated(true);
  }, []);

  const value = useMemo<LearningSession>(() => ({
    user,
    hydrated,
    signIn: (nextUser) => {
      setUser(nextUser);
      try {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      } catch {
        // Session only in memory if storage is blocked.
      }
    },
    signOut: () => {
      setUser(null);
      try {
        window.localStorage.removeItem(SESSION_KEY);
      } catch {
        // Ignore.
      }
    },
  }), [user, hydrated]);

  return <LearningSessionContext.Provider value={value}>{children}</LearningSessionContext.Provider>;
}

export function useLearningSession() {
  const value = useContext(LearningSessionContext);
  if (!value) throw new Error("useLearningSession must be used inside LearningSessionProvider");
  return value;
}
