import { bookingHref } from "@/content/site";
import { NEEDS, TIMELINES, labelFor, type Inquiry } from "./inquiry";

/**
 * The details Layeron's booking form fills in from a link, and the longest each can be. They go
 * after the "#" (www.mortiseandco.com/book#name=Jordan&email=…), so they stay in the visitor's
 * browser and are never sent to a server.
 */
export const PREFILL_FIELDS = { name: 100, email: 200, phone: 40, notes: 1000, address: 200 } as const;

/** Keeps only the details Layeron reads from a link's "#…" part, each cut to length. "" if there are none. */
export function cleanPrefill(hash: string): string {
  const given = new URLSearchParams(hash.replace(/^#/, ""));
  const kept = new URLSearchParams();
  for (const [field, max] of Object.entries(PREFILL_FIELDS)) {
    const value = given.get(field)?.trim().slice(0, max);
    if (value) kept.set(field, value);
  }
  return kept.toString();
}

/** The booking page with the notes already filled in, or "" when booking isn't set up. */
export function bookingLink(notes: string) {
  return bookingHref && `${bookingHref.split("#")[0]}#${new URLSearchParams({ notes: notes.slice(0, PREFILL_FIELDS.notes) })}`;
}

/** The longest link we make, so it stays on one line in an email. The message is shortened to fit. */
const MAX_LINK_LENGTH = 900;

/**
 * A booking link for someone who sent the contact form, with their name, email and project
 * details already filled in. Pass the site's address as `origin` for a link sent by email; leave
 * it out for a link on the site itself. Returns "" when booking isn't set up.
 */
export function prefilledBookingUrl(inquiry: Inquiry, origin = ""): string {
  if (!bookingHref) return "";
  const base = bookingHref.startsWith("/") ? origin + bookingHref : bookingHref.split("#")[0];
  const summary = [
    `Looking for: ${labelFor(NEEDS, inquiry.need)}`,
    inquiry.business ? `Business: ${inquiry.business}` : "",
    inquiry.timeline ? `Timeline: ${labelFor(TIMELINES, inquiry.timeline)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  let message = inquiry.message;
  for (;;) {
    const notes = (message ? `${summary}\n\n${message}` : summary).slice(0, PREFILL_FIELDS.notes);
    const details = new URLSearchParams({
      name: inquiry.name.slice(0, PREFILL_FIELDS.name),
      email: inquiry.email.slice(0, PREFILL_FIELDS.email),
      notes,
    });
    const url = `${base}#${details}`;
    if (url.length <= MAX_LINK_LENGTH || !message) return url;
    // Too long: keep the first 80% of the message and try again.
    message = message.length > 40 ? `${message.slice(0, Math.floor(message.length * 0.8)).trimEnd()}…` : "";
  }
}
