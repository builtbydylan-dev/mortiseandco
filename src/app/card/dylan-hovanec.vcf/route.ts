import { readFileSync } from "node:fs";
import { join } from "node:path";
import { card } from "@/content/card";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** These have a meaning of their own in a contact file. */
const plain = (text: string) => text.replace(/[\\,;]/g, "\\$&");

/** A line can have 75 letters. What's left goes on in the next one, after a space. */
const fold = (line: string) => line.match(/^.{1,75}|.{1,74}/g)!.join("\r\n ");

/** What "Save my contact" on the card opens: everything a phone wants to know about Dylan. */
export function GET() {
  const [first, last] = card.name.split(" ");
  const photo = readFileSync(join(process.cwd(), "public", site.avatar), "base64");
  const { CARD_EMAIL, CARD_PHONE } = process.env;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${last};${first};;;`,
    `FN:${card.name}`,
    `ORG:${plain(site.name)}`,
    "TITLE:Founder",
    // Only if they're set in Vercel, so that they're in neither the code nor the page.
    CARD_EMAIL && `EMAIL;TYPE=WORK:${CARD_EMAIL}`,
    CARD_PHONE && `TEL;TYPE=WORK:${CARD_PHONE}`,
    `URL:${siteUrl}`,
    ...site.social.map(({ name, href }) => `X-SOCIALPROFILE;TYPE=${name.toLowerCase()}:${href}`),
    `NOTE:${plain(card.note)}`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
    "END:VCARD",
  ];
  return new Response(
    `${lines
      .filter(Boolean)
      .map((line) => fold(line!))
      .join("\r\n")}\r\n`,
    {
      headers: {
        "Content-Type": "text/vcard; charset=utf-8",
        "Content-Disposition": 'inline; filename="dylan-hovanec.vcf"',
      },
    },
  );
}
