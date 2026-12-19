"use client";

import { useId, useRef, type ReactNode } from "react";
import { Button } from "./button";
import { Heading } from "./typography";

export function Dialog({ trigger, title, children }: { trigger: string; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const triggerId = useId();
  const titleId = useId();

  return (
    <>
      <Button id={triggerId} variant="outline" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {trigger}
      </Button>
      <dialog className="sg-dialog" ref={dialog} aria-labelledby={titleId} onClose={() => {
        document.getElementById(triggerId)?.focus();
      }}>
        <Heading as="h3" size="title" id={titleId}>{title}</Heading>
        <div className="sg-dialog-content">{children}</div>
        <form method="dialog"><Button type="submit" variant="outline">Kapat</Button></form>
      </dialog>
    </>
  );
}
