import { useSyncExternalStore } from "react";

export type OpRecord = Record<string, string> & { _id: string; _savedAt: string };

let records: Record<string, OpRecord[]> = {};
let counter = 1000;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function nextNumber(prefix: string) {
  counter += 1;
  return `${prefix}${counter}`;
}

export function saveRecord(screen: string, data: Record<string, string>, id?: string) {
  const list = records[screen] ?? [];
  const rec: OpRecord = { ...data, _id: id ?? nextNumber("R"), _savedAt: new Date().toLocaleString("en-IN") };
  const next = id ? list.map((r) => (r._id === id ? rec : r)) : [rec, ...list];
  records = { ...records, [screen]: next };
  emit();
  return rec;
}

export function deleteRecord(screen: string, id: string) {
  records = { ...records, [screen]: (records[screen] ?? []).filter((r) => r._id !== id) };
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const empty: OpRecord[] = [];
export function useRecords(screen: string) {
  return useSyncExternalStore(subscribe, () => records[screen] ?? empty, () => empty);
}

/** Patients registered in the Registration screen, searchable by name, MR no or mobile. */
export function findPatients(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return (records["registration"] ?? []).filter((r) =>
    [r["firstName"], r["lastName"], r["mrNo"], r["mobile"]].some((v) => (v ?? "").toLowerCase().includes(s)),
  );
}
