import { Brand } from "@/constants/brand";
import { PracticeArea } from "@/data/legal";
import { Client, Enquiry, Hearing, HearingStatus, LegalRecord, Matter, MatterStatus, RecordKind, Reminder } from "@/data/practice";
import { demoPractice, emptyPractice, newId, PracticeState } from "@/data/practice-seed";
import { makeRef } from "@/data/seed";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./PageContext";

/**
 * Practice management for lawyers: clients, matters, court appearances, reminders and records.
 * Persisted on the device per user (AsyncStorage). To move to a backend, replace `load`/persist.
 */

export type NewClient = Omit<Client, "id" | "since">;
export type NewMatter = { title: string; clientId: string; area: PracticeArea; court?: string; suitNo?: string; opposing?: string; value?: number; notes?: string };
export type NewHearing = { matterId: string; ts: number; court: string; purpose: string };
export type NewReminder = { title: string; ts: number; matterId?: string; priority: "normal" | "high" };
export type NewRecord = { title: string; kind: RecordKind; matterId?: string; clientId?: string; summary: string };

type PracticeContextType = PracticeState & {
  openMatters: Matter[];
  upcomingHearings: Hearing[];
  pendingReminders: Reminder[];
  newEnquiries: Enquiry[];

  addClient: (c: NewClient) => Client;
  addMatter: (m: NewMatter) => Matter;
  updateMatter: (id: string, patch: Partial<Pick<Matter, "status" | "stage" | "notes">>) => void;
  addHearing: (h: NewHearing) => Hearing;
  /** Finds a scheduled hearing at (nearly) the same time, for clash warnings. */
  findClash: (ts: number, ignoreId?: string) => Hearing | undefined;
  updateHearing: (id: string, patch: { status: HearingStatus; outcome?: string; nextTs?: number }) => void;
  addReminder: (r: NewReminder) => Reminder;
  toggleReminder: (id: string) => void;
  removeReminder: (id: string) => void;
  addRecord: (r: NewRecord) => LegalRecord;
  removeRecord: (id: string) => void;
  respondEnquiry: (id: string, accept: boolean) => void;
};

const PracticeContext = createContext<PracticeContextType | undefined>(undefined);
const key = (uid: string) => `docket:practice:v1:${uid}`;

async function load(uid: string): Promise<PracticeState> {
  try {
    const raw = await AsyncStorage.getItem(key(uid));
    if (raw) return { ...emptyPractice(), ...(JSON.parse(raw) as Partial<PracticeState>) };
  } catch (e) {
    console.error("[practice] couldn't read saved data", e);
  }
  return Brand.seedDemoData ? demoPractice() : emptyPractice();
}

export function PracticeProvider({ children }: { children: ReactNode }) {
  const { uid } = useAuth();
  const [s, setS] = useState<PracticeState>(emptyPractice);
  const loadedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!uid) {
      loadedFor.current = null;
      setS(emptyPractice());
      return;
    }
    let cancelled = false;
    load(uid).then((st) => {
      if (cancelled) return;
      loadedFor.current = uid;
      setS(st);
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  useEffect(() => {
    if (!uid || loadedFor.current !== uid) return;
    AsyncStorage.setItem(key(uid), JSON.stringify(s)).catch((e) => console.error("[practice] couldn't save", e));
  }, [s, uid]);

  const addClient: PracticeContextType["addClient"] = (c) => {
    const client: Client = { ...c, id: newId("cl"), since: Date.now(), name: c.name.trim() };
    setS((p) => ({ ...p, clients: [client, ...p.clients] }));
    return client;
  };

  const addMatter: PracticeContextType["addMatter"] = (m) => {
    const matter: Matter = {
      id: newId("m"),
      ref: makeRef("MAT"),
      title: m.title.trim(),
      clientId: m.clientId,
      area: m.area,
      status: "active",
      stage: 0,
      court: m.court?.trim() || undefined,
      suitNo: m.suitNo?.trim() || undefined,
      opposing: m.opposing?.trim() || undefined,
      value: m.value,
      opened: Date.now(),
      notes: m.notes?.trim() ?? "",
    };
    setS((p) => ({ ...p, matters: [matter, ...p.matters] }));
    return matter;
  };

  const updateMatter: PracticeContextType["updateMatter"] = (id, patch) =>
    setS((p) => ({ ...p, matters: p.matters.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));

  const addHearing: PracticeContextType["addHearing"] = (h) => {
    const hearing: Hearing = { id: newId("h"), matterId: h.matterId, ts: h.ts, court: h.court.trim(), purpose: h.purpose.trim(), status: "scheduled" };
    setS((p) => ({ ...p, hearings: [...p.hearings, hearing] }));
    return hearing;
  };

  const findClash: PracticeContextType["findClash"] = (ts, ignoreId) =>
    s.hearings.find((h) => h.id !== ignoreId && h.status === "scheduled" && Math.abs(h.ts - ts) < 60 * 60_000);

  const updateHearing: PracticeContextType["updateHearing"] = (id, patch) =>
    setS((p) => {
      const old = p.hearings.find((h) => h.id === id);
      if (!old) return p;
      const hearings = p.hearings.map((h) => (h.id === id ? { ...h, status: patch.status, outcome: patch.outcome?.trim() || h.outcome } : h));
      // An adjournment with a new date automatically books the next appearance.
      if (patch.status === "adjourned" && patch.nextTs) {
        hearings.push({ id: newId("h"), matterId: old.matterId, ts: patch.nextTs, court: old.court, purpose: `Continuation: ${old.purpose}`, status: "scheduled" });
      }
      return { ...p, hearings };
    });

  const addReminder: PracticeContextType["addReminder"] = (r) => {
    const reminder: Reminder = { id: newId("r"), title: r.title.trim(), ts: r.ts, matterId: r.matterId, priority: r.priority, done: false };
    setS((p) => ({ ...p, reminders: [...p.reminders, reminder] }));
    return reminder;
  };
  const toggleReminder: PracticeContextType["toggleReminder"] = (id) =>
    setS((p) => ({ ...p, reminders: p.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)) }));
  const removeReminder: PracticeContextType["removeReminder"] = (id) => setS((p) => ({ ...p, reminders: p.reminders.filter((r) => r.id !== id) }));

  const addRecord: PracticeContextType["addRecord"] = (r) => {
    const rec: LegalRecord = { id: newId("rc"), title: r.title.trim(), kind: r.kind, matterId: r.matterId, clientId: r.clientId, ts: Date.now(), summary: r.summary.trim() };
    setS((p) => ({ ...p, records: [rec, ...p.records] }));
    return rec;
  };
  const removeRecord: PracticeContextType["removeRecord"] = (id) => setS((p) => ({ ...p, records: p.records.filter((r) => r.id !== id) }));

  const respondEnquiry: PracticeContextType["respondEnquiry"] = (id, accept) =>
    setS((p) => {
      const q = p.enquiries.find((e) => e.id === id);
      if (!q) return p;
      const enquiries = p.enquiries.map((e) => (e.id === id ? { ...e, status: accept ? ("accepted" as const) : ("declined" as const) } : e));
      if (!accept) return { ...p, enquiries };
      const client: Client = { id: newId("cl"), name: q.name, type: "individual", email: q.email, phone: q.phone, notes: `Enquiry: ${q.message}`, since: Date.now() };
      return { ...p, enquiries, clients: [client, ...p.clients] };
    });

  const openMatters = useMemo(() => s.matters.filter((m) => m.status !== "closed"), [s.matters]);
  const upcomingHearings = useMemo(
    () => s.hearings.filter((h) => h.status === "scheduled" && h.ts > Date.now() - 2 * 3_600_000).sort((a, b) => a.ts - b.ts),
    [s.hearings],
  );
  const pendingReminders = useMemo(() => s.reminders.filter((r) => !r.done).sort((a, b) => a.ts - b.ts), [s.reminders]);
  const newEnquiries = useMemo(() => s.enquiries.filter((e) => e.status === "new"), [s.enquiries]);

  const value: PracticeContextType = {
    ...s,
    openMatters,
    upcomingHearings,
    pendingReminders,
    newEnquiries,
    addClient,
    addMatter,
    updateMatter,
    addHearing,
    findClash,
    updateHearing,
    addReminder,
    toggleReminder,
    removeReminder,
    addRecord,
    removeRecord,
    respondEnquiry,
  };
  return <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>;
}

export function usePractice() {
  const ctx = useContext(PracticeContext);
  if (!ctx) throw new Error("usePractice must be used inside a PracticeProvider");
  return ctx;
}

export type { MatterStatus };
