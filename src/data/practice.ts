import type { IconName } from "@/components/ui";
import type { PracticeArea } from "./legal";

/* --------------------------------- Clients --------------------------------- */

export type Client = {
  id: string;
  name: string;
  type: "individual" | "business";
  email: string;
  phone: string;
  address?: string;
  notes?: string;
  since: number;
};

/* --------------------------------- Matters --------------------------------- */

export type MatterStatus = "active" | "pending" | "closed";

export const matterStatusLabel: Record<MatterStatus, string> = {
  active: "Active",
  pending: "Pending",
  closed: "Closed",
};

export type Matter = {
  id: string;
  ref: string;
  title: string;
  clientId: string;
  area: PracticeArea;
  status: MatterStatus;
  /** index into CASE_STAGES */
  stage: number;
  court?: string;
  suitNo?: string;
  opposing?: string;
  /** agreed fee / claim value in naira */
  value?: number;
  opened: number;
  notes: string;
};

/* --------------------------------- Hearings -------------------------------- */

export type HearingStatus = "scheduled" | "held" | "adjourned" | "cancelled";

export const hearingStatusLabel: Record<HearingStatus, string> = {
  scheduled: "Scheduled",
  held: "Held",
  adjourned: "Adjourned",
  cancelled: "Cancelled",
};

export type Hearing = {
  id: string;
  matterId: string;
  ts: number;
  court: string;
  purpose: string;
  status: HearingStatus;
  outcome?: string;
};

export const COURTS = [
  "Lagos High Court, Ikeja",
  "Lagos High Court, Tafawa Balewa Sq.",
  "Federal High Court, Lagos",
  "Court of Appeal, Lagos",
  "FCT High Court, Abuja",
  "Magistrate Court, Yaba",
  "National Industrial Court",
  "Customary Court",
];

/* -------------------------------- Reminders -------------------------------- */

export type Reminder = {
  id: string;
  title: string;
  ts: number;
  matterId?: string;
  priority: "normal" | "high";
  done: boolean;
};

/* --------------------------------- Records --------------------------------- */

export type RecordKind = "Pleading" | "Judgment" | "Contract" | "Correspondence" | "Evidence" | "File note";
export const recordKinds: RecordKind[] = ["Pleading", "Judgment", "Contract", "Correspondence", "Evidence", "File note"];

export const recordKindIcon: Record<RecordKind, IconName> = {
  Pleading: "document-text-outline",
  Judgment: "ribbon-outline",
  Contract: "reader-outline",
  Correspondence: "mail-outline",
  Evidence: "attach-outline",
  "File note": "create-outline",
};

export type LegalRecord = {
  id: string;
  title: string;
  kind: RecordKind;
  matterId?: string;
  clientId?: string;
  ts: number;
  summary: string;
};

/* -------------------------------- Enquiries -------------------------------- */

/** A prospective client asking this lawyer to take their matter. */
export type Enquiry = {
  id: string;
  name: string;
  area: PracticeArea;
  message: string;
  ts: number;
  status: "new" | "accepted" | "declined";
  email: string;
  phone: string;
};
