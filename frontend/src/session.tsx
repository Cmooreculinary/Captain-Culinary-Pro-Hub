import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

const STORAGE_KEY = "captain-culinary-pro-session";

export type Session = {
  name: string;
  lessonReviewed: boolean;
  /** Ids of classes whose quiz was passed in this browser. */
  classesPassed: string[];
  enrolled: boolean;
  paid: boolean;
  methodLabel: string;
  receiptId: string;
  paidAt: string;
};

const emptySession: Session = {
  name: "",
  lessonReviewed: false,
  classesPassed: [],
  enrolled: false,
  paid: false,
  methodLabel: "",
  receiptId: "",
  paidAt: "",
};

type SessionContextValue = {
  session: Session;
  signIn: (name: string) => void;
  reviewLesson: () => void;
  passClass: (id: string) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function readSession(): Session {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptySession;
    const parsed = JSON.parse(raw) as Partial<Session>;
    return {
      ...emptySession,
      name: typeof parsed.name === "string" ? parsed.name : "",
      lessonReviewed: Boolean(parsed.lessonReviewed),
      classesPassed: Array.isArray(parsed.classesPassed) ? parsed.classesPassed.filter((id) => typeof id === "string") : [],
      enrolled: Boolean(parsed.enrolled),
      paid: Boolean(parsed.paid),
      methodLabel: typeof parsed.methodLabel === "string" ? parsed.methodLabel : "",
      receiptId: typeof parsed.receiptId === "string" ? parsed.receiptId : "",
      paidAt: typeof parsed.paidAt === "string" ? parsed.paidAt : "",
    };
  } catch {
    return emptySession;
  }
}

function writeSession(session: Session) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Private mode or a full store: the session lasts until the tab closes.
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(readSession);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      signIn: (name) => {
        const next = { ...session, name: name.trim() || "Chef" };
        setSession(next);
        writeSession(next);
      },
      reviewLesson: () => {
        const next = { ...session, lessonReviewed: true };
        setSession(next);
        writeSession(next);
      },
      passClass: (id) => {
        const next = { ...session, classesPassed: [...new Set([...session.classesPassed, id])] };
        setSession(next);
        writeSession(next);
      },
      signOut: () => {
        setSession(emptySession);
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Storage is blocked, so there is nothing saved to remove.
        }
      },
    }),
    [session],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("SessionProvider is missing");
  return value;
}
