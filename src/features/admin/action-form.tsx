"use client";
import { useActionState, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

export type ActionResult = { message?: string; ok?: boolean; token?: string; rows?: string[][] };

export function ActionForm({ action, children, submit = "Kaydet", confirm }: {
  action: (state: ActionResult, form: FormData) => Promise<ActionResult>;
  children?: ReactNode;
  submit?: string;
  confirm?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  const dialog = useRef<HTMLDialogElement>(null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return <>
    <form action={dispatch}><fieldset className="admin-form" disabled={!ready}>
      {children}
      {confirm ? <>
        <Button variant="outline" onClick={() => dialog.current?.showModal()} disabled={pending}>{submit}</Button>
        <dialog className="sg-dialog" ref={dialog} aria-label="İşlemi onayla">
          <p>{confirm}</p><div className="admin-toolbar">
            <Button variant="outline" onClick={() => dialog.current?.close()}>Vazgeç</Button>
            <Button type="submit" onClick={() => dialog.current?.close()} disabled={pending}>Onayla</Button>
          </div>
        </dialog>
      </> : <Button type="submit" disabled={pending}>{pending ? "İşleniyor…" : submit}</Button>}
    </fieldset></form>
    {state.message && <p className={state.ok ? "admin-toast" : "admin-notice"} role="status">{state.message}</p>}
  </>;
}
