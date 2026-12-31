import type { ReactNode } from "react";

/** Text boxes, menus and text areas in our forms. */
export const inputClass =
  "w-full rounded-md border border-fg/20 bg-surface px-4 py-3 text-[16px] text-fg placeholder:text-faint/80 outline-none transition-[border-color,box-shadow] duration-150 hover:border-fg/40 focus:border-walnut focus:shadow-[0_0_0_3px_rgb(176_132_58_/_0.28)] aria-[invalid=true]:border-rose";

/** A labelled field, with room for what's wrong with it. */
export function Field({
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

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-1.5 text-sm text-rose">
      {children}
    </p>
  );
}
