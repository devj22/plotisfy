"use client";

import { useRef, useState } from "react";
import { captureAttribution } from "@/lib/attribution";
import { reportLeadSubmitted } from "@/lib/gtag";
import { BELOW_BUDGET_MESSAGE } from "@/lib/lead-qualifier";

export const LEAD_SAVE_ERROR =
  "We couldn't send your enquiry. Your details are still here. Please try again, or call +91 81696 93894.";

/** sessionStorage: enquiry fingerprint → submission id (survives a page refresh). */
const IDS_KEY = "plotzify_lead_submissions";
/** localStorage: submission ids whose conversion has already been reported. */
const REPORTED_KEY = "plotzify_reported_leads";

function readJson<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode): the in-memory id still covers retries.
  }
}

function fingerprint(source: string, payload: Record<string, string>): string {
  return JSON.stringify([source, ...Object.keys(payload).sort().map((k) => [k, payload[k]])]);
}

/** Records a submission id as reported; returns false if it already was. */
function markReported(id: string): boolean {
  if (typeof localStorage === "undefined") return true;
  const ids = readJson<string[]>(localStorage, REPORTED_KEY, []);
  if (ids.includes(id)) return false;
  writeJson(localStorage, REPORTED_KEY, [...ids, id].slice(-50));
  return true;
}

/**
 * Submits a lead to /api/leads and reports it only once the server confirms
 * the save.
 *
 * Duplicates are prevented on three levels:
 * - a retry after a lost response reuses the same submission id, so the server
 *   returns the existing lead instead of saving a second one;
 * - the same enquiry sent again after a page refresh reuses its id too (kept
 *   in sessionStorage, keyed by the enquiry's contents);
 * - the "Submit lead form" conversion fires at most once per submission id
 *   (remembered in localStorage), and Google Ads also de-duplicates on
 *   transaction_id.
 */
export function useLeadSubmission(source: string) {
  const pendingId = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function submissionIdFor(payload: Record<string, string>): string {
    const fp = fingerprint(source, payload);
    const ids = typeof sessionStorage === "undefined" ? {} : readJson<Record<string, string>>(sessionStorage, IDS_KEY, {});
    const id = ids[fp] ?? pendingId.current ?? crypto.randomUUID();
    pendingId.current = id;
    if (typeof sessionStorage !== "undefined" && ids[fp] !== id) {
      const entries = Object.entries({ ...ids, [fp]: id }).slice(-20);
      writeJson(sessionStorage, IDS_KEY, Object.fromEntries(entries));
    }
    return id;
  }

  async function submit(payload: Record<string, string>, details: Record<string, string> = {}): Promise<boolean> {
    if (loading) return false;
    const submissionId = submissionIdFor(payload);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, source, submissionId, attribution: captureAttribution() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        // A 4xx means nothing was saved: the next attempt may use a fresh id.
        if (res.status >= 400 && res.status < 500) pendingId.current = null;
        setError(
          res.status === 422 ? (typeof data.message === "string" ? data.message : BELOW_BUDGET_MESSAGE)
          : res.status === 400 ? (data.field === "phone" ? "Please check your name and phone number." : "Please complete all the required fields.")
          : LEAD_SAVE_ERROR,
        );
        return false;
      }
      pendingId.current = null;
      // Fire once per saved enquiry, including when the first response was
      // lost and this retry came back as a duplicate of the saved lead.
      if (markReported(data.leadId)) {
        reportLeadSubmitted(data.leadId, { lead_source: source, budget_band: payload.budget ?? "", ...details });
      }
      return true;
    } catch {
      setError(LEAD_SAVE_ERROR);
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { submit, loading, error };
}
