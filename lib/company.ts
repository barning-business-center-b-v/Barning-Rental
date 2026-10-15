// Single source of truth for company/contact data.
// Used by the contact page, the footer and the LocalBusiness JSON-LD.
// Values marked TODO are unknown and must be filled in before launch.

type OpeningHours = {
  /** schema.org day codes, e.g. ["Mo", "Tu"] */
  days: readonly ("Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su")[];
  /** Dutch label shown on the site */
  label: string;
  opens: string;
  closes: string;
};

type Company = {
  name: string;
  legalName: string;
  url: string;
  phone: { display: string; href: string; e164: string };
  email: string;
  address: {
    street: string;
    postalCode: string;
    city: string;
    country: string;
  };
  /** null until known; the map is hidden while this is null */
  geo: { latitude: number; longitude: number } | null;
  kvk: string;
  btw: string;
  iban: string;
  openingHours: readonly OpeningHours[];
  /** Expected response time for email, shown on the contact page. null = not shown. */
  emailResponseTime: string | null;
};

export const company: Company = {
  name: "Barning Rental",
  legalName: "Barning", // TODO: confirm the legal entity name registered under the KvK number
  url: "https://www.barningrental.nl",
  phone: {
    display: "070-5142222",
    href: "tel:+31705142222",
    e164: "+31705142222",
  },
  email: "verkoop@barning.nl",
  address: {
    street: "De Roysloot 2",
    postalCode: "2231 NZ",
    city: "Rijnsburg",
    country: "NL",
  },
  geo: null, // TODO: add coordinates, e.g. { latitude: 52.xxxx, longitude: 4.xxxx }
  kvk: "27195419",
  btw: "NL8099.27.846.B01",
  iban: "NL21INGB0693434600",
  openingHours: [
    {
      days: ["Mo", "Tu", "We", "Th", "Fr"],
      label: "Maandag t/m vrijdag",
      opens: "09:00",
      closes: "17:30",
    },
  ],
  emailResponseTime: null, // TODO: e.g. "binnen 1 werkdag"
};

export const fullAddress = `${company.address.street}, ${company.address.postalCode} ${company.address.city}`;
