import { site } from "@/content/site";

/**
 * mortiseandco.com/start, a short link to send people. It forwards to the Layeron signup page
 * (`site.signupUrl`), or to the contact page while that's empty.
 */
export function GET(request: Request) {
  return Response.redirect(new URL(site.signupUrl || "/contact", request.url), 307);
}
