import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  type DocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";

import type { User } from "firebase/auth";
import { db } from "../config/firebase";

export type Role = "client" | "lawyer";

export type UserProfile = {
  uid: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
  phone?: string;
  /** Short client number shown on invoices and when contacting support. */
  memberId: string;
  plan: string;
  /** "client" gets the find-a-lawyer app; "lawyer" gets the practice-management workspace. */
  role: Role;
  /** Supreme Court Number / bar roll number, for lawyers. */
  barNo?: string;
};

export const DEFAULT_PLAN = "Standard";

export const userRef = (uid: string) => doc(db, "users", uid);

/* ------------------------------ generators ------------------------------- */

const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");

// NOTE: random, not guaranteed unique. Issue real client numbers from a server in production.
export const generateMemberId = () => "DKT-" + digits(5);

/* -------------------------------- mapping -------------------------------- */

export function toProfile(snap: DocumentSnapshot): UserProfile | null {
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    uid: snap.id,
    email: d.email,
    displayName: d.displayName,
    photoURL: d.photoURL,
    phone: d.phone ?? d.phoneNumber ?? "",
    memberId: d.memberId ?? "",
    plan: d.plan ?? DEFAULT_PLAN,
    role: d.role === "lawyer" ? "lawyer" : "client",
    barNo: d.barNo,
  };
}

/* ------------------------------ operations ------------------------------- */

/**
 * Idempotent: creates the client record for a new user and repairs records that are missing
 * fields (including records created by older app versions). Safe to call on every sign-in.
 */
export async function ensureUserAccount(
  user: User,
  extra: { displayName?: string; phone?: string; role?: Role; barNo?: string } = {},
): Promise<void> {
  const ref = userRef(user.uid);
  const displayName = extra.displayName?.trim() || user.displayName || undefined;

  await runTransaction(db, async (t) => {
    const snap = await t.get(ref);

    if (!snap.exists()) {
      t.set(ref, {
        uid: user.uid,
        ...(user.email ? { email: user.email } : {}),
        ...(displayName ? { displayName } : {}),
        ...(user.photoURL ? { photoURL: user.photoURL } : {}),
        phone: extra.phone?.trim() ?? "",
        memberId: generateMemberId(),
        plan: extra.role === "lawyer" ? "Practice" : DEFAULT_PLAN,
        role: extra.role ?? "client",
        ...(extra.barNo?.trim() ? { barNo: extra.barNo.trim() } : {}),
        createdAt: Date.now(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const d = snap.data();
    const patch: Record<string, unknown> = {};
    if (!d.memberId) patch.memberId = generateMemberId();
    if (!d.plan) patch.plan = DEFAULT_PLAN;
    if (!d.role) patch.role = extra.role ?? "client";
    if (!d.phone && d.phoneNumber) patch.phone = d.phoneNumber;
    if (extra.displayName?.trim() && d.displayName !== extra.displayName.trim()) patch.displayName = extra.displayName.trim();
    if (extra.phone?.trim() && d.phone !== extra.phone.trim()) patch.phone = extra.phone.trim();
    if (!d.email && user.email) patch.email = user.email;

    if (Object.keys(patch).length) t.set(ref, { ...patch, updatedAt: serverTimestamp() }, { merge: true });
  });
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  return onSnapshot(userRef(uid), (snap) => onData(toProfile(snap)), onError);
}

/** Only fields a client may change directly. */
export async function updateUserProfile(uid: string, patch: Partial<Pick<UserProfile, "displayName" | "phone" | "role">>) {
  await setDoc(userRef(uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
}
