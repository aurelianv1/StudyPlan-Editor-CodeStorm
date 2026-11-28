import type { PlanData } from "./types";

export interface StoredPlan {
  fileName: string;
  uploadedAt: string;
  data: PlanData;
}

const STORAGE_KEY = "studyplan.plan.v1";
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedPlan: StoredPlan | null = null;

function parse(raw: string | null): StoredPlan | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return value && typeof value.fileName === "string" && value.data ? value : null;
  } catch {
    return null;
  }
}

function read(): StoredPlan | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPlan = parse(raw);
  }
  return cachedPlan;
}

export const planStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  },

  getSnapshot: read,

  getServerSnapshot: (): StoredPlan | null => null,

  set(plan: StoredPlan | null): void {
    try {
      if (plan) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      cachedRaw = plan ? JSON.stringify(plan) : null;
      cachedPlan = plan;
    }
    listeners.forEach((listener) => listener());
  },
};
