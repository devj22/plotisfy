/**
 * Budget-first qualification shared by the site's enquiry forms (price unlock,
 * homepage hero and enquiry, popup, mobile enquiry, location pages, property
 * brief). /api/leads applies the same rules on the server; the client uses
 * them only to guide the visitor.
 *
 * Most forms use the general ₹2.5 crore+ budget bands. A property listed in
 * PROPERTY_OFFERS uses its own bands instead (e.g. the ₹5.6 crore Anjap offer).
 */
import { BUDGET_OPTIONS } from "@/lib/enquiry";

export const BELOW_BUDGET_MESSAGE =
  "Our current land options start at ₹2.5 crore. We don’t currently have matching inventory for your selected budget.";

export const QUALIFIER_TEXT = "Land purchase budgets ₹2.5 crore and above";

export interface BudgetChoice {
  value: string;
  label: string;
  eligible: boolean;
}

export interface BudgetRules {
  options: readonly BudgetChoice[];
  belowMessage: string;
  qualifierText: string;
}

export const GENERAL_BUDGET_RULES: BudgetRules = {
  options: BUDGET_OPTIONS,
  belowMessage: BELOW_BUDGET_MESSAGE,
  qualifierText: QUALIFIER_TEXT,
};

export interface PropertyOffer {
  budget: BudgetRules;
  /** Copy for the enquiry section at the top of the property page. */
  hero: {
    eyebrow: string;
    headline: string;
    priceLine: string;
    priceNote: string;
    cta: string;
    formHeading: string;
    successMessage: string;
  };
}

/** Property-specific offers, keyed by property id. */
export const PROPERTY_OFFERS: Record<string, PropertyOffer> = {
  // 3.5 Acre Green Zone Land for Sale in Anjap, Karjat (PLT-MV9HM2FR)
  "6ad0c069c6d69b896f224e29": {
    budget: {
      options: [
        { value: "below-5.6cr", label: "Below ₹5.6 crore", eligible: false },
        { value: "5.6-7cr", label: "₹5.6–7 crore", eligible: true },
        { value: "7cr-plus", label: "Above ₹7 crore", eligible: true },
      ],
      belowMessage:
        "This property has an indicative asking price of ₹5.6 crore. Your selected budget does not match this offer.",
      qualifierText: "₹5.6 crore indicative total asking price – land only",
    },
    hero: {
      eyebrow: "Karjat land enquiry",
      headline: "3.5 acres in Anjap, Karjat.",
      priceLine: "₹5.6 crore",
      priceNote: "Indicative total asking price – land only",
      cta: "Request the Karjat property brief",
      formHeading: "Tell us what you need",
      successMessage:
        "Thank you. Plotzify has received your Karjat property enquiry. Our team will contact you to discuss the property.",
    },
  },
};

export function propertyOffer(propertyId?: string | null): PropertyOffer | undefined {
  return propertyId ? PROPERTY_OFFERS[propertyId] : undefined;
}

/** Budget bands that apply to an enquiry about this property (or a general enquiry). */
export function budgetRulesFor(propertyId?: string | null): BudgetRules {
  return propertyOffer(propertyId)?.budget ?? GENERAL_BUDGET_RULES;
}

export const PURPOSE_OPTIONS = [
  { value: "investment", label: "Investment" },
  { value: "development", label: "Development" },
  { value: "personal-use", label: "Personal use" },
  { value: "representing-buyer", label: "Representing a buyer" },
] as const;

export const AREA_UNITS = [
  { value: "acres", label: "Acres" },
  { value: "guntha", label: "Guntha" },
] as const;

export interface QualifierInput {
  budget: string;
  purpose: string;
  areaValue: string;
  areaUnit: string;
  areaGuidance: boolean;
  /** Property the enquiry is about; selects property-specific budget bands. */
  propertyId?: string | null;
}

export type QualifierResult =
  | { ok: true; budgetLabel: string; purposeLabel: string; landArea: string }
  | { ok: false; reason: "below_budget" | "validation"; field?: keyof QualifierInput; message: string };

export function checkQualifier(input: QualifierInput): QualifierResult {
  const rules = budgetRulesFor(input.propertyId);
  const budget = rules.options.find((b) => b.value === input.budget);
  if (!budget) return { ok: false, reason: "validation", field: "budget", message: "Please choose your land purchase budget." };
  if (!budget.eligible) return { ok: false, reason: "below_budget", field: "budget", message: rules.belowMessage };

  const purpose = PURPOSE_OPTIONS.find((p) => p.value === input.purpose);
  if (!purpose) return { ok: false, reason: "validation", field: "purpose", message: "Please choose the purpose of purchase." };

  let landArea = "Need guidance";
  if (!input.areaGuidance) {
    const n = Number(input.areaValue);
    const unit = AREA_UNITS.find((u) => u.value === input.areaUnit);
    if (!input.areaValue.trim() || !Number.isFinite(n) || n <= 0 || n > 100000) {
      return { ok: false, reason: "validation", field: "areaValue", message: "Please enter the land area you need, or tick “Need guidance”." };
    }
    if (!unit) return { ok: false, reason: "validation", field: "areaUnit", message: "Please choose acres or guntha." };
    landArea = `${+n.toFixed(2)} ${unit.value}`;
  }

  return { ok: true, budgetLabel: budget.label, purposeLabel: purpose.label, landArea };
}
