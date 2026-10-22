"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { z } from "zod";

const STORAGE_KEY = "barning-inquiry";

export type InquiryItem = { slug: string; quantity: number };

// Older saves were a plain list of slugs
const storedItemsSchema = z.array(
  z.union([
    z.string().min(1),
    z.object({ slug: z.string().min(1), quantity: z.number().int().min(1) }),
  ]),
);

/** The saved list, or an empty one when nothing (valid) is saved. */
function parseItems(raw: string | null): InquiryItem[] {
  if (!raw) return [];
  try {
    const result = storedItemsSchema.safeParse(JSON.parse(raw));
    if (!result.success) return [];
    return result.data.map((i) =>
      typeof i == "string" ? { slug: i, quantity: 1 } : i,
    );
  } catch {
    return [];
  }
}

// The item list lives in localStorage, read through useSyncExternalStore so
// the server render (nothing loaded yet) and the client agree on hydration.
const listeners = new Set<() => void>();
let lastRaw: string | null | undefined;
// Also the fallback when localStorage is blocked; a stable reference per value
let memoryItems: InquiryItem[] = [];

function getStoredItems() {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return memoryItems;
  }
  if (raw !== lastRaw) {
    lastRaw = raw;
    memoryItems = parseItems(raw);
  }
  return memoryItems;
}

function setStoredItems(items: InquiryItem[]) {
  memoryItems = items;
  try {
    const raw = JSON.stringify(items);
    localStorage.setItem(STORAGE_KEY, raw);
    lastRaw = raw;
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps other tabs in sync
  const onStorage = (event: StorageEvent) => {
    if (event.key == STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const updateItems = (update: (prev: InquiryItem[]) => InquiryItem[]) =>
  setStoredItems(update(getStoredItems()));

/** Dates as YYYY-MM-DD, empty until picked. */
export type RentalPeriod = { startDate: string; endDate: string };

const emptyPeriod: RentalPeriod = { startDate: "", endDate: "" };

type InquiryContextValue = {
  items: InquiryItem[];
  loaded: boolean;
  // Shared so the summary can price the period picked in the form
  period: RentalPeriod;
  setPeriod: (period: RentalPeriod) => void;
  // Delivery option id from lib/delivery, empty until picked
  delivery: string;
  setDelivery: (delivery: string) => void;
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const InquiryContext = createContext<InquiryContextValue | null>(null);

export function InquiryProvider({ children }: { children: ReactNode }) {
  // null on the server and during hydration: localStorage isn't read yet
  const stored = useSyncExternalStore(subscribe, getStoredItems, () => null);
  const items = stored ?? [];
  const loaded = stored != null;
  const [period, setPeriod] = useState<RentalPeriod>(emptyPeriod);
  const [delivery, setDelivery] = useState("");

  const value: InquiryContextValue = {
    items,
    loaded,
    period,
    setPeriod,
    delivery,
    setDelivery,
    has: (slug) => items.some((i) => i.slug == slug),
    toggle: (slug) =>
      updateItems((prev) =>
        prev.some((i) => i.slug == slug)
          ? prev.filter((i) => i.slug != slug)
          : [...prev, { slug, quantity: 1 }],
      ),
    setQuantity: (slug, quantity) =>
      updateItems((prev) =>
        quantity < 1
          ? prev.filter((i) => i.slug != slug)
          : prev.map((i) => (i.slug == slug ? { ...i, quantity } : i)),
      ),
    remove: (slug) => updateItems((prev) => prev.filter((i) => i.slug != slug)),
    clear: () => {
      setStoredItems([]);
      setPeriod(emptyPeriod);
      setDelivery("");
    },
  };

  return (
    <InquiryContext.Provider value={value}>{children}</InquiryContext.Provider>
  );
}

export function useInquiry() {
  const ctx = useContext(InquiryContext);
  if (!ctx) throw new Error("useInquiry must be used inside <InquiryProvider>");
  return ctx;
}
