"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { sendInquiry } from "@/app/actions";
import { LIMITS, NEEDS, TIMELINES, type InquiryField, type InquiryState } from "@/lib/inquiry";
import { site } from "@/content/site";
import { ArrowRight, buttonClass, Check } from "./ui";

const initialState: InquiryState = { status: "idle" };

const FIELD_ORDER: InquiryField[] = ["name", "email", "business", "need", "timeline", "message"];

const inputClass =
  "w-full rounded-md border border-fg/20 bg-surface px-4 py-3 text-[16px] text-fg placeholder:text-faint/80 outline-none transition-[border-color,box-shadow] duration-150 hover:border-fg/40 focus:border-walnut focus:shadow-[0_0_0_3px_rgb(176_132_58_/_0.28)] aria-[invalid=true]:border-rose";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendInquiry, initialState);
  const startedRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  /** The message the last link brought. */
  const broughtRef = useRef("");

  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  const values = state.status === "error" ? (state.values ?? {}) : {};

  // Timestamp used by the server's "submitted too fast" bot check.
  useEffect(() => {
    if (startedRef.current && !startedRef.current.value) startedRef.current.value = String(Date.now());
  }, []);

  // Filled in from a link (src/lib/contact-link.ts). The address is cleaned up after, so a reload starts fresh.
  useEffect(() => {
    const given = new URLSearchParams(window.location.hash.slice(1));
    const [message, need] = [given.get("message"), given.get("need")];
    const form = formRef.current;
    if (!form || (!message && !need)) return;
    const box = form.querySelector<HTMLTextAreaElement>("#message");
    if (message && box && !box.value.includes(message)) {
      // It takes the place of an earlier one, and goes under anything they wrote themselves.
      const earlier = broughtRef.current;
      const text =
        earlier && box.value.includes(earlier)
          ? box.value.replace(earlier, () => message)
          : [box.value, message].filter(Boolean).join("\n\n");
      box.value = text.slice(0, LIMITS.message);
      broughtRef.current = message;
    }
    const choice = NEEDS.findIndex((n) => n.value === need);
    if (choice !== -1) form.querySelectorAll<HTMLInputElement>("[name=need]")[choice].checked = true;
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // Move focus to the first field with a problem.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = FIELD_ORDER.find((f) => state.errors?.[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div role="status" className="py-4">
        <p className="flex items-center gap-2 text-[14px] font-medium text-muted">
          <Check className="size-4 text-walnut" /> Message sent
        </p>
        <p className="heading mt-4 text-[clamp(1.9rem,3vw,2.5rem)]">Thanks, we’ve got it.</p>
        <p className="mt-3 max-w-md text-[17px] leading-relaxed text-muted">
          We’ll write back to <span className="font-semibold text-fg">{state.email}</span> {site.replyTime}.
        </p>
        {state.bookingUrl ? (
          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[17px] font-semibold text-fg">Already know what you want?</p>
            <p className="mt-2 max-w-md text-[16px] leading-relaxed text-muted">
              Pick your package and a time for your free intro call now. We’ve filled in your details for you.
            </p>
            {/* A full page load, so the booking page can pass the details in the link on to Layeron. */}
            <a href={state.bookingUrl} className={buttonClass("secondary", "mt-5")}>
              Book it now <ArrowRight />
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  const errorProps = (field: InquiryField) =>
    errors[field] ? { "aria-invalid": true as const, "aria-describedby": `${field}-error` } : {};

  // With JS, submit inside a transition so React doesn't auto-reset the form and wipe
  // what the visitor typed when there's an error. Without JS, `action` still works.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  };

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className="grid gap-5">
      {state.status === "error" ? (
        <p role="alert" className="rounded-md border border-rose/30 bg-rose/5 px-4 py-3 text-[15px] text-rose">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            defaultValue={values.name}
            placeholder="Jordan Smith"
            className={inputClass}
            {...errorProps("name")}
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
            defaultValue={values.email}
            placeholder="jordan@company.com"
            className={inputClass}
            {...errorProps("email")}
          />
        </Field>
      </div>

      <Field id="business" label="Business, church or organization" optional error={errors.business}>
        <input
          id="business"
          name="business"
          type="text"
          autoComplete="organization"
          maxLength={LIMITS.business}
          defaultValue={values.business}
          placeholder="Smith & Co. Bakery"
          className={inputClass}
          {...errorProps("business")}
        />
      </Field>

      <fieldset {...(errors.need ? { "aria-describedby": "need-error" } : {})}>
        <legend className="mb-2 text-[15px] font-semibold text-fg">What do you need?</legend>
        <div className="grid grid-cols-1 gap-2 min-[440px]:grid-cols-2">
          {NEEDS.map((n, i) => (
            <label
              key={n.value}
              className="flex cursor-pointer items-center gap-3 rounded-md border border-fg/20 bg-surface px-4 py-3 text-[15px] text-fg transition-colors hover:border-fg/40 has-[:checked]:border-walnut has-[:checked]:bg-accent-soft has-[:focus-visible]:shadow-[0_0_0_3px_rgb(176_132_58_/_0.35)]"
            >
              <input
                type="radio"
                name="need"
                value={n.value}
                required={i === 0}
                defaultChecked={values.need === n.value}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-fg/35 peer-checked:border-walnut peer-checked:[&>span]:scale-100"
              >
                <span className="size-2 scale-0 rounded-full bg-walnut transition-transform" />
              </span>
              {n.label}
            </label>
          ))}
        </div>
        {errors.need ? <FieldError id="need-error">{errors.need}</FieldError> : null}
      </fieldset>

      <Field id="timeline" label="Timeline" optional error={errors.timeline}>
        <div className="relative">
          <select
            id="timeline"
            name="timeline"
            defaultValue={values.timeline ?? ""}
            className={`${inputClass} appearance-none pr-11`}
            {...errorProps("timeline")}
          >
            <option value="">Choose one…</option>
            {TIMELINES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
            fill="none"
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Field>

      <Field id="message" label="Tell us about your project" error={errors.message}>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          minLength={LIMITS.messageMin}
          maxLength={LIMITS.message}
          defaultValue={values.message}
          placeholder="What does your business or ministry do, and what should the website help with?"
          className={`${inputClass} resize-y leading-relaxed`}
          {...errorProps("message")}
        />
      </Field>

      {/* Spam traps: hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={startedRef} type="hidden" name="started_at" defaultValue="" />

      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={pending} className={buttonClass("primary", "disabled:cursor-wait disabled:opacity-70")}>
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              Send message <ArrowRight />
            </>
          )}
        </button>
        <p className="text-sm text-muted">We reply {site.replyTime}.</p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-[15px] font-semibold text-fg">
        {label}
        {optional ? <span className="text-sm font-normal text-faint">Optional</span> : null}
      </label>
      {children}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-1.5 text-sm text-rose">
      {children}
    </p>
  );
}
