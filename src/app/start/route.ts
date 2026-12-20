import { bookingHref } from "@/content/site";

/**
 * mortiseandco.com/start, a short link to send people. It forwards to the booking page (/book),
 * or straight to Layeron, or to the contact page when neither is set up (see `bookingHref`).
 */
export function GET(request: Request) {
  return Response.redirect(new URL(bookingHref || "/contact", request.url), 307);
}
