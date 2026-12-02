import type { IconName } from "@/components/ui";

/* ------------------------------ Practice areas ----------------------------- */

export type PracticeArea = "family" | "corporate" | "criminal" | "property" | "employment" | "immigration" | "ip" | "tax";

export const areaMeta: Record<PracticeArea, { label: string; short: string; icon: IconName }> = {
  family: { label: "Family & Divorce", short: "Family", icon: "people-outline" },
  corporate: { label: "Business & Corporate", short: "Business", icon: "briefcase-outline" },
  criminal: { label: "Criminal Defence", short: "Criminal", icon: "shield-outline" },
  property: { label: "Property & Land", short: "Property", icon: "home-outline" },
  employment: { label: "Employment", short: "Employment", icon: "id-card-outline" },
  immigration: { label: "Immigration", short: "Immigration", icon: "airplane-outline" },
  ip: { label: "Intellectual Property", short: "IP", icon: "bulb-outline" },
  tax: { label: "Tax & Finance", short: "Tax", icon: "calculator-outline" },
};

export const areaOrder: PracticeArea[] = ["family", "corporate", "criminal", "property", "employment", "immigration", "ip", "tax"];

/* --------------------------------- Lawyers --------------------------------- */

export type Lawyer = {
  id: string;
  name: string;
  title: string;
  areas: PracticeArea[];
  city: string;
  years: number;
  rating: number;
  reviews: number;
  casesWon: number;
  /** Fee for a 30 minute consultation, in naira. */
  fee: number;
  languages: string[];
  bio: string;
  online: boolean;
  barNo: string;
};

export const lawyers: Lawyer[] = [
  {
    id: "l1",
    name: "Adaeze Okonkwo",
    title: "Senior Partner",
    areas: ["family", "property"],
    city: "Lagos",
    years: 16,
    rating: 4.9,
    reviews: 214,
    casesWon: 480,
    fee: 35000,
    languages: ["English", "Igbo"],
    bio: "Adaeze leads the family and property practice, guiding clients through divorce, custody and land disputes with a settlement-first approach. She is known for explaining every step in plain language.",
    online: true,
    barNo: "SCN/09214",
  },
  {
    id: "l2",
    name: "Tunde Balogun",
    title: "Corporate Counsel",
    areas: ["corporate", "tax", "ip"],
    city: "Lagos",
    years: 12,
    rating: 4.8,
    reviews: 167,
    casesWon: 310,
    fee: 45000,
    languages: ["English", "Yoruba"],
    bio: "Tunde advises start-ups and growing companies on incorporation, shareholder agreements, contracts and regulatory compliance. He has structured more than 90 funding rounds.",
    online: true,
    barNo: "SCN/11873",
  },
  {
    id: "l3",
    name: "Hauwa Ibrahim",
    title: "Criminal Defence Advocate",
    areas: ["criminal"],
    city: "Abuja",
    years: 14,
    rating: 4.9,
    reviews: 188,
    casesWon: 395,
    fee: 40000,
    languages: ["English", "Hausa"],
    bio: "Hauwa represents individuals at every stage of a criminal matter, from police custody and bail applications to trial and appeal. Available for urgent same-day consultations.",
    online: false,
    barNo: "SCN/10455",
  },
  {
    id: "l4",
    name: "Emeka Eze",
    title: "Property Lawyer",
    areas: ["property", "corporate"],
    city: "Port Harcourt",
    years: 9,
    rating: 4.7,
    reviews: 96,
    casesWon: 150,
    fee: 25000,
    languages: ["English", "Igbo"],
    bio: "Emeka handles title searches, conveyancing, tenancy disputes and developer agreements. Clients value his thorough due diligence before any purchase.",
    online: true,
    barNo: "SCN/15302",
  },
  {
    id: "l5",
    name: "Funmilayo Adeyemi",
    title: "Employment Law Specialist",
    areas: ["employment", "corporate"],
    city: "Ibadan",
    years: 11,
    rating: 4.8,
    reviews: 132,
    casesWon: 240,
    fee: 28000,
    languages: ["English", "Yoruba"],
    bio: "Funmilayo supports employees and employers with contracts, wrongful dismissal, severance and workplace investigations.",
    online: true,
    barNo: "SCN/13340",
  },
  {
    id: "l6",
    name: "Chidi Nwosu",
    title: "Immigration Attorney",
    areas: ["immigration", "family"],
    city: "Abuja",
    years: 8,
    rating: 4.6,
    reviews: 74,
    casesWon: 120,
    fee: 30000,
    languages: ["English", "French"],
    bio: "Chidi helps individuals and families with visas, residence permits, citizenship applications and appeals across the UK, Canada and the EU.",
    online: false,
    barNo: "SCN/17120",
  },
  {
    id: "l7",
    name: "Zainab Musa",
    title: "Intellectual Property Counsel",
    areas: ["ip", "corporate"],
    city: "Lagos",
    years: 10,
    rating: 4.9,
    reviews: 109,
    casesWon: 205,
    fee: 42000,
    languages: ["English", "Hausa"],
    bio: "Zainab protects creators and brands: trademark registration, copyright licensing, music and film contracts, and infringement takedowns.",
    online: true,
    barNo: "SCN/14088",
  },
  {
    id: "l8",
    name: "Obinna Chukwu",
    title: "Tax Advisor & Lawyer",
    areas: ["tax", "corporate"],
    city: "Enugu",
    years: 13,
    rating: 4.7,
    reviews: 88,
    casesWon: 175,
    fee: 32000,
    languages: ["English", "Igbo"],
    bio: "Obinna resolves tax assessments and audits, structures businesses efficiently and represents clients before the tax appeal tribunal.",
    online: false,
    barNo: "SCN/12667",
  },
];

export const getLawyer = (id?: string) => lawyers.find((l) => l.id === id);

/* ------------------------------- Consultations ----------------------------- */

export type ConsultMode = "video" | "phone" | "chat" | "in-person";

export const modeMeta: Record<ConsultMode, { label: string; icon: IconName; hint: string }> = {
  video: { label: "Video", icon: "videocam-outline", hint: "Face to face online" },
  phone: { label: "Phone", icon: "call-outline", hint: "Voice call" },
  chat: { label: "Secure chat", icon: "chatbubble-ellipses-outline", hint: "Written, encrypted" },
  "in-person": { label: "In person", icon: "business-outline", hint: "At the lawyer's office" },
};

export type Consultation = {
  id: string;
  lawyerId: string;
  ts: number;
  mode: ConsultMode;
  topic: string;
  status: "upcoming" | "completed" | "cancelled";
  fee: number;
  reference: string;
};

/** Daily consultation slots (24h "HH:MM"). */
export const SLOTS = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"];

/** Deterministic "already booked" slots so availability looks real but is stable between renders. */
export function isSlotTaken(lawyerId: string, dayStart: number, slot: string) {
  let h = 0;
  for (const c of `${lawyerId}${dayStart}${slot}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 4 === 0;
}

/* ---------------------------------- Cases ---------------------------------- */

export const CASE_STAGES = ["Intake", "Review", "Filing", "Discovery", "Hearing", "Resolution"] as const;

export type CaseEvent = { id: string; ts: number; title: string; desc: string };

export type LegalCase = {
  id: string;
  ref: string;
  title: string;
  area: PracticeArea;
  lawyerId: string;
  /** index into CASE_STAGES of the current stage */
  stage: number;
  status: "active" | "closed";
  opened: number;
  summary: string;
  nextEvent?: { label: string; ts: number };
  timeline: CaseEvent[];
};

/* -------------------------------- Documents -------------------------------- */

export type DocKind = "Contract" | "Identity" | "Court filing" | "Evidence" | "Letter";
export const docKinds: DocKind[] = ["Contract", "Identity", "Court filing", "Evidence", "Letter"];

export const docKindIcon: Record<DocKind, IconName> = {
  Contract: "document-text-outline",
  Identity: "id-card-outline",
  "Court filing": "business-outline",
  Evidence: "attach-outline",
  Letter: "mail-outline",
};

export type DocStatus = "draft" | "shared" | "needs-signature" | "signed";

export const docStatusLabel: Record<DocStatus, string> = {
  draft: "Draft",
  shared: "Shared",
  "needs-signature": "Needs signature",
  signed: "Signed",
};

export type LegalDocument = {
  id: string;
  name: string;
  kind: DocKind;
  caseId?: string;
  size: string;
  ts: number;
  status: DocStatus;
  signedBy?: string;
  signedAt?: number;
};

/* --------------------------------- Messages -------------------------------- */

export type ChatMessage = { id: string; from: "me" | "lawyer"; text: string; ts: number };

/* ------------------------------- Notifications ----------------------------- */

export type NotificationType = "Appointments" | "Cases" | "Documents";

export type AppNotification = {
  id: string;
  title: string;
  desc: string;
  detail: string;
  icon: IconName;
  type: NotificationType;
  ts: number;
  unread: boolean;
  action?: { label: string; route: string };
};
