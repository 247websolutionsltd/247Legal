import type { Client, Enquiry, Hearing, LegalRecord, Matter, Reminder } from "./practice";
import { makeId } from "./seed";

const DAY = 86_400_000;
const HOUR = 3_600_000;

export type PracticeState = {
  clients: Client[];
  matters: Matter[];
  hearings: Hearing[];
  reminders: Reminder[];
  records: LegalRecord[];
  enquiries: Enquiry[];
};

export const emptyPractice = (): PracticeState => ({ clients: [], matters: [], hearings: [], reminders: [], records: [], enquiries: [] });

export const newId = makeId;

const at = (daysFromNow: number, hour: number, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, min, 0, 0);
  return d.getTime();
};

/** Sample practice so every screen has content. Dates are relative to "now". */
export function demoPractice(): PracticeState {
  const now = Date.now();

  const clients: Client[] = [
    { id: "cl1", name: "Chinedu Okafor", type: "individual", email: "chinedu.okafor@example.com", phone: "0803 555 0142", address: "14 Admiralty Way, Lekki, Lagos", notes: "Prefers WhatsApp. Available after 4pm.", since: now - 210 * DAY },
    { id: "cl2", name: "Bright Harvest Foods Ltd", type: "business", email: "legal@brightharvest.example", phone: "0802 555 0177", address: "Plot 9, Agbara Industrial Estate, Ogun", notes: "Contact: Mrs. Ngozi Bello, Company Secretary.", since: now - 160 * DAY },
    { id: "cl3", name: "Amina Yusuf", type: "individual", email: "amina.yusuf@example.com", phone: "0805 555 0119", address: "Gwarinpa, Abuja", since: now - 75 * DAY },
    { id: "cl4", name: "Nexa Logistics", type: "business", email: "ops@nexa.example", phone: "0809 555 0164", address: "Apapa, Lagos", notes: "Retainer client. Monthly invoice.", since: now - 300 * DAY },
    { id: "cl5", name: "Ifeoma Nwankwo", type: "individual", email: "ifeoma.n@example.com", phone: "0806 555 0108", since: now - 12 * DAY },
  ];

  const matters: Matter[] = [
    { id: "m1", ref: "MAT-2026-0142", title: "Okafor v. Greenfield Estates", clientId: "cl1", area: "property", status: "active", stage: 4, court: "Lagos High Court, Ikeja", suitNo: "LD/2481/2025", opposing: "Greenfield Estates Ltd", value: 18_500_000, opened: now - 190 * DAY, notes: "Claim for specific performance and refund of ₦18.5m paid for a plot never delivered. Final addresses due before judgment." },
    { id: "m2", ref: "MAT-2026-0158", title: "Bright Harvest shareholder dispute", clientId: "cl2", area: "corporate", status: "active", stage: 3, court: "Federal High Court, Lagos", suitNo: "FHC/L/CS/771/2026", opposing: "Mr. T. Adeleke", value: 45_000_000, opened: now - 120 * DAY, notes: "Petition under CAMA for unfair prejudice. Discovery ongoing; awaiting minutes of the 2024 AGM." },
    { id: "m3", ref: "MAT-2026-0171", title: "Yusuf custody and maintenance", clientId: "cl3", area: "family", status: "active", stage: 2, court: "FCT High Court, Abuja", suitNo: "FCT/HC/CV/1204/2026", opposing: "Mr. K. Yusuf", opened: now - 60 * DAY, notes: "Interim custody order granted. Mediation attempt scheduled before trial." },
    { id: "m4", ref: "MAT-2026-0190", title: "Nexa Logistics, haulage contract review", clientId: "cl4", area: "corporate", status: "pending", stage: 1, opened: now - 8 * DAY, notes: "Reviewing a 3-year haulage agreement for liability and indemnity clauses." },
    { id: "m5", ref: "MAT-2025-0902", title: "Nexa Logistics, tax assessment appeal", clientId: "cl4", area: "tax", status: "closed", stage: 5, court: "Federal High Court, Lagos", suitNo: "FHC/L/TAT/33/2025", value: 6_200_000, opened: now - 280 * DAY, notes: "Assessment reduced by 71%. File closed after final payment." },
  ];

  const hearings: Hearing[] = [
    { id: "h1", matterId: "m1", ts: at(0, 13, 0), court: "Lagos High Court, Ikeja", purpose: "Adoption of final written addresses", status: "scheduled" },
    { id: "h2", matterId: "m2", ts: at(3, 9, 30), court: "Federal High Court, Lagos", purpose: "Hearing of motion for discovery", status: "scheduled" },
    { id: "h3", matterId: "m3", ts: at(6, 10, 0), court: "FCT High Court, Abuja", purpose: "Mediation report", status: "scheduled" },
    { id: "h4", matterId: "m1", ts: at(-21, 10, 0), court: "Lagos High Court, Ikeja", purpose: "Cross-examination of defence witness", status: "adjourned", outcome: "Adjourned at the request of defence counsel to complete cross-examination." },
    { id: "h5", matterId: "m2", ts: at(-35, 11, 0), court: "Federal High Court, Lagos", purpose: "Mention", status: "held", outcome: "Parties ordered to exchange documents within 30 days." },
  ];

  const reminders: Reminder[] = [
    { id: "r1", title: "File final written address for Okafor", ts: at(0, 11, 0), matterId: "m1", priority: "high", done: false },
    { id: "r2", title: "Call Mrs. Bello about AGM minutes", ts: at(0, 15, 30), matterId: "m2", priority: "normal", done: false },
    { id: "r3", title: "Serve hearing notice on opposing counsel", ts: at(2, 10, 0), matterId: "m2", priority: "high", done: false },
    { id: "r4", title: "Send engagement letter to Nexa Logistics", ts: at(1, 9, 0), matterId: "m4", priority: "normal", done: false },
    { id: "r5", title: "Renew practising certificate", ts: at(9, 9, 0), priority: "normal", done: false },
    { id: "r6", title: "Return signed mandate to Amina", ts: at(-1, 16, 0), matterId: "m3", priority: "normal", done: true },
  ];

  const records: LegalRecord[] = [
    { id: "rc1", title: "Statement of claim", kind: "Pleading", matterId: "m1", clientId: "cl1", ts: now - 185 * DAY, summary: "Originating process filed at the Ikeja registry. Claims specific performance, ₦18.5m refund and costs." },
    { id: "rc2", title: "Written address of the defendant", kind: "Pleading", matterId: "m1", clientId: "cl1", ts: now - 9 * DAY, summary: "Defence final address received. Key argument: limitation. Reply to be filed." },
    { id: "rc3", title: "Sale agreement, Plot 22 Lekki", kind: "Contract", matterId: "m1", clientId: "cl1", ts: now - 188 * DAY, summary: "Original agreement executed by the client and Greenfield Estates. Payment schedule at clause 4." },
    { id: "rc4", title: "Ruling on interim custody", kind: "Judgment", matterId: "m3", clientId: "cl3", ts: now - 40 * DAY, summary: "Interim custody granted to the client pending trial; visitation on alternate weekends." },
    { id: "rc5", title: "Letter to opposing counsel, document request", kind: "Correspondence", matterId: "m2", clientId: "cl2", ts: now - 30 * DAY, summary: "Formal request for the 2024 AGM minutes and register of members." },
    { id: "rc6", title: "Meeting note, 12 Oct", kind: "File note", matterId: "m2", clientId: "cl2", ts: now - 22 * DAY, summary: "Client confirms the AGM was never convened. Obtain affidavit from the former secretary." },
  ];

  const enquiries: Enquiry[] = [
    { id: "q1", name: "Tolu Adebayo", area: "employment", message: "I was dismissed without notice after 6 years. I'd like to claim my severance and unpaid leave.", ts: now - 3 * HOUR, status: "new", email: "tolu.a@example.com", phone: "0807 555 0191" },
    { id: "q2", name: "Kelechi Obi", area: "property", message: "Buying land in Epe and the vendor's documents look inconsistent. Need due diligence.", ts: now - 1 * DAY, status: "new", email: "kelechi.obi@example.com", phone: "0810 555 0133" },
  ];

  return { clients, matters, hearings, reminders, records, enquiries };
}
