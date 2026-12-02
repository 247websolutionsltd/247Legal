import { Brand } from "@/constants/brand";
import {
  AppNotification,
  ChatMessage,
  Consultation,
  ConsultMode,
  DocKind,
  getLawyer,
  LegalCase,
  LegalDocument,
  PracticeArea,
} from "@/data/legal";
import { demoState, emptyState, LegalState, makeId, makeRef, welcomeNotification } from "@/data/seed";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./PageContext";

/**
 * Everything a client sees about their legal matters lives here: consultations, cases, documents,
 * secure messages, notifications and saved lawyers.
 *
 * Data is persisted on the device (AsyncStorage, keyed by user). To move it to your backend,
 * replace `load` / `persist` below with API or Firestore calls; screens only talk to this context.
 */

export type BookInput = { lawyerId: string; ts: number; mode: ConsultMode; topic: string };
export type NewCaseInput = { title: string; area: PracticeArea; summary: string; lawyerId: string };
export type NewDocInput = { name: string; kind: DocKind; caseId?: string };

type LegalContextType = {
  consultations: Consultation[];
  cases: LegalCase[];
  documents: LegalDocument[];
  threads: Record<string, ChatMessage[]>;
  notifications: AppNotification[];
  saved: string[];
  /** consultations that haven't happened yet, soonest first */
  upcoming: Consultation[];
  unreadNotifications: number;
  needsSignature: LegalDocument[];

  bookConsultation: (input: BookInput) => Consultation;
  cancelConsultation: (id: string) => void;
  openCase: (input: NewCaseInput) => LegalCase;
  addDocument: (input: NewDocInput) => LegalDocument;
  signDocument: (id: string, signer: string) => void;
  removeDocument: (id: string) => void;
  sendMessage: (lawyerId: string, text: string) => void;
  toggleSaved: (lawyerId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
};

const LegalContext = createContext<LegalContextType | undefined>(undefined);

const storageKey = (uid: string) => `docket:data:v1:${uid}`;

async function load(uid: string, firstName?: string): Promise<LegalState> {
  try {
    const raw = await AsyncStorage.getItem(storageKey(uid));
    if (raw) return { ...emptyState(), ...(JSON.parse(raw) as Partial<LegalState>) };
  } catch (e) {
    console.error("[legal] couldn't read saved data", e);
  }
  if (Brand.seedDemoData) return demoState(firstName);
  return { ...emptyState(), notifications: [welcomeNotification(firstName)] };
}

export function LegalProvider({ children }: { children: ReactNode }) {
  const { uid, owner } = useAuth();
  const [state, setState] = useState<LegalState>(emptyState);
  const loadedFor = useRef<string | null>(null);
  const firstName = owner.name.split(" ")[0] || undefined;

  // Load (or seed) this user's data when they sign in; clear it when they sign out.
  useEffect(() => {
    if (!uid) {
      loadedFor.current = null;
      setState(emptyState());
      return;
    }
    let cancelled = false;
    load(uid, firstName).then((s) => {
      if (cancelled) return;
      loadedFor.current = uid;
      setState(s);
    });
    return () => {
      cancelled = true;
    };
    // firstName intentionally omitted: it only matters for the very first seed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  // Persist every change.
  useEffect(() => {
    if (!uid || loadedFor.current !== uid) return;
    AsyncStorage.setItem(storageKey(uid), JSON.stringify(state)).catch((e) => console.error("[legal] couldn't save", e));
  }, [state, uid]);

  const update = useCallback((fn: (s: LegalState) => LegalState) => setState((s) => fn(s)), []);

  const notify = (n: Omit<AppNotification, "id" | "ts" | "unread">): AppNotification => ({ ...n, id: makeId("n"), ts: Date.now(), unread: true });

  const bookConsultation: LegalContextType["bookConsultation"] = (input) => {
    const lawyer = getLawyer(input.lawyerId);
    const consultation: Consultation = {
      id: makeId("k"),
      lawyerId: input.lawyerId,
      ts: input.ts,
      mode: input.mode,
      topic: input.topic.trim() || "General consultation",
      status: "upcoming",
      fee: lawyer?.fee ?? 0,
      reference: makeRef("CON"),
    };
    update((s) => ({
      ...s,
      consultations: [consultation, ...s.consultations],
      notifications: [
        notify({
          title: "Consultation confirmed",
          desc: `${lawyer?.name ?? "Your lawyer"} · ${new Date(input.ts).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`,
          detail: `Your ${input.mode} consultation with ${lawyer?.name ?? "your lawyer"} is confirmed. Reference ${consultation.reference}. You'll get a reminder before it starts.`,
          icon: "calendar-outline",
          type: "Appointments",
          action: { label: "View consultation", route: `/consultation/${consultation.id}` },
        }),
        ...s.notifications,
      ],
    }));
    return consultation;
  };

  const cancelConsultation: LegalContextType["cancelConsultation"] = (id) =>
    update((s) => ({ ...s, consultations: s.consultations.map((c) => (c.id === id ? { ...c, status: "cancelled" } : c)) }));

  const openCase: LegalContextType["openCase"] = (input) => {
    const now = Date.now();
    const lawyer = getLawyer(input.lawyerId);
    const legalCase: LegalCase = {
      id: makeId("c"),
      ref: makeRef("DKT"),
      title: input.title.trim(),
      area: input.area,
      lawyerId: input.lawyerId,
      stage: 0,
      status: "active",
      opened: now,
      summary: input.summary.trim(),
      timeline: [
        {
          id: makeId("e"),
          ts: now,
          title: "Case opened",
          desc: `Intake started${lawyer ? ` and ${lawyer.name} was notified` : ""}. Expect a first response within one working day.`,
        },
      ],
    };
    update((s) => ({
      ...s,
      cases: [legalCase, ...s.cases],
      notifications: [
        notify({
          title: "Case opened",
          desc: legalCase.title,
          detail: `Your case "${legalCase.title}" (${legalCase.ref}) is open and ${lawyer?.name ?? "a lawyer"} will review it shortly.`,
          icon: "briefcase-outline",
          type: "Cases",
          action: { label: "Open case", route: `/cases/${legalCase.id}` },
        }),
        ...s.notifications,
      ],
    }));
    return legalCase;
  };

  const addDocument: LegalContextType["addDocument"] = (input) => {
    const d: LegalDocument = {
      id: makeId("d"),
      name: input.name.trim(),
      kind: input.kind,
      caseId: input.caseId,
      size: "Pending upload",
      ts: Date.now(),
      status: "draft",
    };
    update((s) => ({ ...s, documents: [d, ...s.documents] }));
    return d;
  };

  const signDocument: LegalContextType["signDocument"] = (id, signer) =>
    update((s) => ({
      ...s,
      documents: s.documents.map((d) => (d.id === id ? { ...d, status: "signed", signedBy: signer, signedAt: Date.now() } : d)),
    }));

  const removeDocument: LegalContextType["removeDocument"] = (id) =>
    update((s) => ({ ...s, documents: s.documents.filter((d) => d.id !== id) }));

  const sendMessage: LegalContextType["sendMessage"] = (lawyerId, text) => {
    const clean = text.trim();
    if (!clean) return;
    const msg: ChatMessage = { id: makeId("m"), from: "me", text: clean, ts: Date.now() };
    update((s) => ({ ...s, threads: { ...s.threads, [lawyerId]: [...(s.threads[lawyerId] ?? []), msg] } }));
  };

  const toggleSaved: LegalContextType["toggleSaved"] = (lawyerId) =>
    update((s) => ({ ...s, saved: s.saved.includes(lawyerId) ? s.saved.filter((x) => x !== lawyerId) : [lawyerId, ...s.saved] }));

  const markNotificationRead: LegalContextType["markNotificationRead"] = (id) =>
    update((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)) }));

  const markAllRead = () => update((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, unread: false })) }));

  const upcoming = useMemo(
    () => state.consultations.filter((c) => c.status === "upcoming" && c.ts > Date.now() - 30 * 60_000).sort((a, b) => a.ts - b.ts),
    [state.consultations],
  );
  const needsSignature = useMemo(() => state.documents.filter((d) => d.status === "needs-signature"), [state.documents]);
  const unreadNotifications = state.notifications.filter((n) => n.unread).length;

  const value: LegalContextType = {
    ...state,
    upcoming,
    unreadNotifications,
    needsSignature,
    bookConsultation,
    cancelConsultation,
    openCase,
    addDocument,
    signDocument,
    removeDocument,
    sendMessage,
    toggleSaved,
    markNotificationRead,
    markAllRead,
  };

  return <LegalContext.Provider value={value}>{children}</LegalContext.Provider>;
}

export function useLegal() {
  const ctx = useContext(LegalContext);
  if (!ctx) throw new Error("useLegal must be used inside a LegalProvider");
  return ctx;
}
