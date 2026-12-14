"use client"; // knows whether its form is still saving, which needs the browser

// A form button that, while the form is saving:
//   • shows a spinner and a "busy" label (e.g. "Saving…")
//   • is disabled, so a second click can't send the same action twice
// Put it inside any <form action={...}> instead of a plain <button>.

import { useFormStatus } from "react-dom";

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
    />
  );
}

export default function SubmitButton({
  children,
  busyLabel,
  className = "",
  ariaLabel,
}: {
  children: React.ReactNode;
  busyLabel?: string; // what to show while saving; defaults to the normal label
  className?: string;
  ariaLabel?: string;
}) {
  const { pending } = useFormStatus(); // true from click until the server replies

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-2 disabled:cursor-wait disabled:opacity-60 ${className}`}
    >
      {pending && <Spinner />}
      {pending && busyLabel ? busyLabel : children}
    </button>
  );
}
