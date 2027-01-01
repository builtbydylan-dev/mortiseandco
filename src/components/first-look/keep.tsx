"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { sendInquiry } from "@/app/actions";
import { site } from "@/content/site";
import { LIMITS, type InquiryField, type InquiryState } from "@/lib/inquiry";
import { usd } from "@/lib/money";
import type { Rates } from "@/lib/rates";
import { Field, inputClass } from "../field";
import { ArrowRight, buttonClass, Plus } from "../ui";
import type { FirstLook } from "./address";
import { kinds } from "./kinds";
import { labelOf } from "./looks";
import { describe } from "./tune";

const choices = (rates: Rates) => [
  {
    need: "one-page-site",
    title: "One page, like this",
    price: `${usd(rates.onePage)}, plus ${usd(rates.onePageCare)} a month for hosting and small updates`,
  },
  {
    need: "new-site",
    title: "A full website",
    price: `From ${usd(rates.full)}, with up to ${rates.pagesIncluded} pages`,
  },
];

/** For someone who wants the website they're looking at. It reaches us the same way the contact form does. */
export function Keep({
  open,
  onClose,
  view,
  path,
  rates,
}: {
  open: boolean;
  onClose: () => void;
  view: FirstLook;
  /** The address of what they're looking at, so we can see it too. */
  path: string;
  rates: Rates;
}) {
  const [state, send, pending] = useActionState<InquiryState, FormData>(sendInquiry, { status: "idle" });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const startedRef = useRef<HTMLInputElement>(null);

  // For the server's "submitted too fast" bot check. The page has been open since then.
  useEffect(() => {
    if (startedRef.current) startedRef.current.value ||= String(Date.now());
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  useEffect(() => {
    if (state.status !== "error") return;
    const first = (["name", "email"] as const).find((field) => state.errors?.[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
  }, [state]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const note = String(data.get("note") ?? "").trim();
    const settings = describe(view.tune);
    data.delete("note");
    data.set("business", view.name);
    data.set(
      "message",
      `${note || "I’d like a website like this one."}\n\n` +
        `First look: ${labelOf(view.look, view.kind)} (${kinds[view.kind].label})\n` +
        (settings && `Made their own: ${settings}\n`) +
        `${window.location.origin}${path}`,
    );
    startTransition(() => send(data));
  };

  const fault = (field: InquiryField) =>
    errors[field] ? { "aria-invalid": true as const, "aria-describedby": `${field}-error` } : {};

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="keep-title"
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[min(560px,calc(100vw-24px))] max-w-none rounded-xl border border-line-strong bg-bg text-fg shadow-[0_30px_80px_-20px_rgb(28_21_16_/_0.6)] backdrop:bg-ink/55"
    >
      <div className="relative px-6 pt-7 pb-7 sm:px-9 sm:pt-9 sm:pb-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-md text-muted hover:bg-raised hover:text-fg"
        >
          <Plus className="size-6 rotate-45" />
        </button>

        {state.status === "success" ? (
          <div role="status">
            <h2 id="keep-title" className="heading pr-10 text-[34px]">
              Thanks, we’ve got it.
            </h2>
            <p className="mt-3 text-[17px] leading-relaxed text-muted">
              We’ll write back to <span className="font-semibold text-fg">{state.email}</span> {site.replyTime}.
            </p>
            {state.bookingUrl ? (
              <p className="mt-3 text-[17px] leading-relaxed text-muted">
                Rather talk first? Pick a time for a free call. Your details are filled in already.
              </p>
            ) : null}
            <div className="mt-7 flex flex-wrap gap-3">
              {state.bookingUrl ? (
                // A full page load, so the booking page can pass the details in the link on to Layeron.
                <a href={state.bookingUrl} className={buttonClass("primary")}>
                  Pick a time <ArrowRight />
                </a>
              ) : null}
              <button type="button" onClick={onClose} className={buttonClass("secondary", "cursor-pointer")}>
                Back to the website
              </button>
            </div>
          </div>
        ) : (
          <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-5">
            <div>
              <h2 id="keep-title" className="heading pr-10 text-[34px]">
                Want it for real?
              </h2>
              <p className="mt-2.5 text-[17px] leading-relaxed text-muted">
                It gets your own words, photos, colors and web address.
              </p>
            </div>

            {state.status === "error" ? (
              <p role="alert" className="rounded-md border border-rose/30 bg-rose/5 px-4 py-3 text-[15px] text-rose">
                {state.message}
              </p>
            ) : null}

            <fieldset className="grid gap-2">
              <legend className="sr-only">What would you like?</legend>
              {choices(rates).map(({ need, title, price }, i) => (
                <label
                  key={need}
                  className="flex cursor-pointer items-start gap-3.5 rounded-md border border-fg/20 bg-surface px-4 py-3 transition-colors hover:border-fg/40 has-[:checked]:border-walnut has-[:checked]:bg-accent-soft"
                >
                  <input
                    type="radio"
                    name="need"
                    value={need}
                    defaultChecked={!i}
                    className="mt-1 size-[18px] shrink-0 accent-walnut"
                  />
                  <span>
                    <span className="block text-[16px] font-semibold">{title}</span>
                    <span className="block text-[15px] text-muted">{price}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Your name" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={LIMITS.name}
                  className={inputClass}
                  {...fault("name")}
                />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={LIMITS.email}
                  className={inputClass}
                  {...fault("email")}
                />
              </Field>
            </div>

            <Field id="note" label="Anything you’d change?" optional error={errors.message}>
              <textarea
                id="note"
                name="note"
                rows={2}
                maxLength={2000}
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </Field>

            {/* Spam traps: hidden from people and assistive tech. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="website">Leave this field empty</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <input ref={startedRef} type="hidden" name="started_at" defaultValue="" />

            <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={pending}
                className={buttonClass("primary", "shrink-0 cursor-pointer disabled:cursor-wait disabled:opacity-70")}
              >
                {pending ? "Sending…" : "Send it to us"} <ArrowRight />
              </button>
              <p className="text-[14px] leading-snug text-muted">
                Nothing to pay now. We’ll write back {site.replyTime}.
              </p>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
