/**
 * A link to the contact form with the message (and what they need) already filled in. The details go after
 * the "#", so they stay in the visitor's browser until they send the form. contact-form.tsx reads them.
 */
export function contactLink(message: string, need?: string) {
  return `/contact#${new URLSearchParams({ message, ...(need ? { need } : {}) })}`;
}
