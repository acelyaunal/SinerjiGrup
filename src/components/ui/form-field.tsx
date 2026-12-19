import type { ComponentPropsWithoutRef } from "react";

type Common = { id: string; label: string; hint?: string; error?: string };
type Props = Common & (
  | ({ multiline: true } & ComponentPropsWithoutRef<"textarea">)
  | ({ multiline?: false } & ComponentPropsWithoutRef<"input">)
);

export function FormField({ id, label, hint, error, ...control }: Props) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const { multiline, ...props } = control;
  const shared = {
    id,
    "aria-invalid": error ? true as const : props["aria-invalid"],
    "aria-describedby": [props["aria-describedby"], hintId, errorId].filter(Boolean).join(" ") || undefined,
  };

  return (
    <div className="sg-field">
      <label htmlFor={id}>{label}{props.required && <span aria-hidden="true"> *</span>}</label>
      {multiline
        ? <textarea {...props as ComponentPropsWithoutRef<"textarea">} {...shared} />
        : <input {...props as ComponentPropsWithoutRef<"input">} {...shared} />}
      {hint && <p id={hintId}>{hint}</p>}
      {error && <p id={errorId} className="sg-field-error">{error}</p>}
    </div>
  );
}
