import type { AppNotification, ChatMessage, Consultation, LegalCase, LegalDocument } from "./legal";

const MIN = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export const makeId = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const makeRef = (p: string) => `${p}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

export type LegalState = {
  consultations: Consultation[];
  cases: LegalCase[];
  documents: LegalDocument[];
  threads: Record<string, ChatMessage[]>;
  notifications: AppNotification[];
  saved: string[];
};

export const emptyState = (): LegalState => ({
  consultations: [],
  cases: [],
  documents: [],
  threads: {},
  notifications: [],
  saved: [],
});

const atHour = (daysFromNow: number, hour: number, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, min, 0, 0);
  return d.getTime();
};

/** Welcome notification every new account gets, even with demo data switched off. */
export const welcomeNotification = (firstName?: string): AppNotification => ({
  id: "welcome",
  title: firstName ? `Welcome to Docket, ${firstName}` : "Welcome to Docket",
  desc: "Find a lawyer and book your first consultation.",
  detail:
    "Your secure workspace is ready. Browse verified lawyers by practice area, book a consultation, and keep every document, message and case update in one place.",
  icon: "sparkles-outline",
  type: "Appointments",
  ts: Date.now(),
  unread: true,
  action: { label: "Find a lawyer", route: "/(tabs)/lawyers" },
});

/** Sample workspace so every screen has something to show. Times are relative to "now". */
export function demoState(firstName?: string): LegalState {
  const now = Date.now();

  const cases: LegalCase[] = [
    {
      id: "c1",
      ref: "DKT-2026-4127",
      title: "Lekki Phase 1 plot dispute",
      area: "property",
      lawyerId: "l1",
      stage: 3,
      status: "active",
      opened: now - 74 * DAY,
      summary: "Disputed ownership of a 600sqm plot following a double sale. Seeking confirmation of title and damages.",
      nextEvent: { label: "Case management hearing, Lagos High Court", ts: atHour(9, 9, 30) },
      timeline: [
        { id: "e1", ts: now - 2 * DAY, title: "Defence documents received", desc: "Opposing counsel filed a statement of defence. Adaeze is reviewing it." },
        { id: "e2", ts: now - 19 * DAY, title: "Discovery opened", desc: "Both sides have 30 days to exchange relevant documents." },
        { id: "e3", ts: now - 41 * DAY, title: "Claim filed", desc: "Originating summons filed at the Lagos High Court registry." },
        { id: "e4", ts: now - 58 * DAY, title: "Case reviewed", desc: "Title documents verified and a strategy agreed." },
        { id: "e5", ts: now - 74 * DAY, title: "Case opened", desc: "Intake completed and Adaeze Okonkwo assigned." },
      ],
    },
    {
      id: "c2",
      ref: "DKT-2026-3380",
      title: "Employment contract review",
      area: "employment",
      lawyerId: "l5",
      stage: 1,
      status: "active",
      opened: now - 9 * DAY,
      summary: "Review of a senior role offer, including non-compete and severance clauses, before signing.",
      nextEvent: { label: "Redlined contract due back", ts: atHour(2, 17) },
      timeline: [
        { id: "e6", ts: now - 1 * DAY, title: "Redlines in progress", desc: "Three clauses flagged for renegotiation." },
        { id: "e7", ts: now - 9 * DAY, title: "Case opened", desc: "Contract uploaded and Funmilayo Adeyemi assigned." },
      ],
    },
    {
      id: "c3",
      ref: "DKT-2025-9012",
      title: "Business name registration",
      area: "corporate",
      lawyerId: "l2",
      stage: 5,
      status: "closed",
      opened: now - 140 * DAY,
      summary: "Incorporation of a limited liability company and trademark clearance.",
      timeline: [
        { id: "e8", ts: now - 96 * DAY, title: "Case closed", desc: "Certificate of incorporation delivered. Matter concluded." },
        { id: "e9", ts: now - 140 * DAY, title: "Case opened", desc: "Name search and incorporation started." },
      ],
    },
  ];

  const consultations: Consultation[] = [
    { id: "k1", lawyerId: "l1", ts: atHour(1, 10, 30), mode: "video", topic: "Review of defence documents and next steps before the hearing", status: "upcoming", fee: 35000, reference: "CON-2026-5521" },
    { id: "k2", lawyerId: "l5", ts: atHour(-6, 14), mode: "phone", topic: "Questions about the non-compete clause", status: "completed", fee: 28000, reference: "CON-2026-4410" },
    { id: "k3", lawyerId: "l2", ts: atHour(-120, 12), mode: "video", topic: "Incorporating a new company", status: "completed", fee: 45000, reference: "CON-2025-8803" },
  ];

  const documents: LegalDocument[] = [
    { id: "d1", name: "Engagement letter, Lekki plot", kind: "Letter", caseId: "c1", size: "212 KB", ts: now - 3 * DAY, status: "needs-signature" },
    { id: "d2", name: "Certificate of Occupancy (copy)", kind: "Evidence", caseId: "c1", size: "3.4 MB", ts: now - 70 * DAY, status: "shared" },
    { id: "d3", name: "Statement of claim", kind: "Court filing", caseId: "c1", size: "486 KB", ts: now - 41 * DAY, status: "signed", signedBy: "You", signedAt: now - 42 * DAY },
    { id: "d4", name: "Offer letter and contract", kind: "Contract", caseId: "c2", size: "1.1 MB", ts: now - 9 * DAY, status: "shared" },
    { id: "d5", name: "Redline notes (draft)", kind: "Letter", caseId: "c2", size: "98 KB", ts: now - 1 * DAY, status: "draft" },
    { id: "d6", name: "National ID card", kind: "Identity", size: "820 KB", ts: now - 80 * DAY, status: "shared" },
    { id: "d7", name: "Mandate to act, signed", kind: "Contract", caseId: "c2", size: "164 KB", ts: now - 8 * DAY, status: "needs-signature" },
  ];

  const threads: Record<string, ChatMessage[]> = {
    l1: [
      { id: "m1", from: "lawyer", text: "Good morning. The other side's defence has come in. I'll walk you through it tomorrow.", ts: now - 2 * DAY },
      { id: "m2", from: "me", text: "Thank you. Should I prepare anything beforehand?", ts: now - 2 * DAY + 20 * MIN },
      { id: "m3", from: "lawyer", text: "Please sign the engagement letter in your Documents tab and bring the original survey plan if you have it.", ts: now - 2 * DAY + 55 * MIN },
    ],
    l5: [
      { id: "m4", from: "lawyer", text: "I've flagged three clauses. Happy to discuss, but nothing to worry about yet.", ts: now - 1 * DAY - 3 * HOUR },
    ],
  };

  const notifications: AppNotification[] = [
    {
      id: "n1",
      title: "Consultation tomorrow, 10:30",
      desc: "Video call with Adaeze Okonkwo.",
      detail: "Your video consultation with Adaeze Okonkwo starts tomorrow at 10:30. Join from your Consultations screen a few minutes early.",
      icon: "videocam-outline",
      type: "Appointments",
      ts: now - 1 * HOUR,
      unread: true,
      action: { label: "View consultation", route: "/consultation/k1" },
    },
    {
      id: "n2",
      title: "Signature needed",
      desc: "Engagement letter, Lekki plot.",
      detail: "Adaeze has asked you to sign the engagement letter for your property matter so work on the case can continue.",
      icon: "create-outline",
      type: "Documents",
      ts: now - 3 * HOUR,
      unread: true,
      action: { label: "Review & sign", route: "/documents/d1" },
    },
    {
      id: "n3",
      title: "Update on your case",
      desc: "Defence documents received.",
      detail: "Opposing counsel filed a statement of defence in Lekki Phase 1 plot dispute. Your lawyer is reviewing it and will brief you.",
      icon: "briefcase-outline",
      type: "Cases",
      ts: now - 2 * DAY,
      unread: false,
      action: { label: "Open case", route: "/cases/c1" },
    },
    { ...welcomeNotification(firstName), ts: now - 5 * DAY, unread: false },
  ];

  return { consultations, cases, documents, threads, notifications, saved: ["l1", "l2"] };
}
