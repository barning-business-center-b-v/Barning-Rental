"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "barning-inquiry";

export type InquiryItem = { slug: string; quantity: number };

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
  const [items, setItems] = useState<InquiryItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [period, setPeriod] = useState<RentalPeriod>(emptyPeriod);
  const [delivery, setDelivery] = useState("");

  // Load once on the client (localStorage doesn't exist on the server)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // Older saves were a plain list of slugs
        const parsed: (string | InquiryItem)[] = JSON.parse(raw);
        setItems(
          parsed.map((i) =>
            typeof i == "string" ? { slug: i, quantity: 1 } : i,
          ),
        );
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const value: InquiryContextValue = {
    items,
    loaded,
    period,
    setPeriod,
    delivery,
    setDelivery,
    has: (slug) => items.some((i) => i.slug == slug),
    toggle: (slug) =>
      setItems((prev) =>
        prev.some((i) => i.slug == slug)
          ? prev.filter((i) => i.slug != slug)
          : [...prev, { slug, quantity: 1 }],
      ),
    setQuantity: (slug, quantity) =>
      setItems((prev) =>
        quantity < 1
          ? prev.filter((i) => i.slug != slug)
          : prev.map((i) => (i.slug == slug ? { ...i, quantity } : i)),
      ),
    remove: (slug) => setItems((prev) => prev.filter((i) => i.slug != slug)),
    clear: () => {
      setItems([]);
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
