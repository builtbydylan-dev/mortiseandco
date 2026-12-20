import { prefilledBookingUrl } from "./booking-link";
import { NEEDS, TIMELINES, labelFor, type Inquiry } from "./inquiry";
import { siteUrl } from "./site-url";

/**
 * Sends a new project inquiry to your inbox through Resend (https://resend.com).
 *
 * Env vars (set in Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY      API key from the Resend dashboard
 *   CONTACT_TO_EMAIL    where inquiries should land
 *   CONTACT_FROM_EMAIL  optional sender. Defaults to Resend's built-in test sender,
 *                       which works without owning a domain but only delivers to the
 *                       email address your Resend account was created with. Once you
 *                       own and verify a domain in Resend, set this to e.g.
 *                       "Mortise & Co. <inquiries@yourdomain.com>".
 *
 * Without RESEND_API_KEY in development, inquiries are logged to the terminal instead.
 */
const DEFAULT_FROM = "Mortise & Co. <onboarding@resend.dev>";

export async function sendInquiryEmail(inquiry: Inquiry) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM;

  if (!apiKey || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.info("\n[contact] Email isn’t configured, so here’s the inquiry:\n" + formatText(inquiry));
      return;
    }
    throw new Error("Contact form email is not configured: set RESEND_API_KEY and CONTACT_TO_EMAIL.");
  }

  const subject = `New inquiry: ${inquiry.name}${inquiry.business ? ` (${inquiry.business})` : ""}`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      reply_to: inquiry.email,
      subject: subject.slice(0, 200),
      text: formatText(inquiry),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend responded ${res.status}: ${detail.slice(0, 500)}`);
  }
}

function formatText(i: Inquiry) {
  const bookingUrl = prefilledBookingUrl(i, siteUrl);
  return [
    `Name:      ${i.name}`,
    `Email:     ${i.email}`,
    `Business:  ${i.business || "Not specified"}`,
    `Needs:     ${labelFor(NEEDS, i.need)}`,
    `Timeline:  ${labelFor(TIMELINES, i.timeline)}`,
    "",
    i.message,
    "",
    "—",
    "Sent from the contact form on the Mortise & Co. website. Reply to this email to answer directly.",
    ...(bookingUrl
      ? [
          "",
          "When they’re ready to book, send them this link. Their name, email and project details are already filled in:",
          bookingUrl,
        ]
      : []),
  ].join("\n");
}
