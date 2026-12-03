"use client";
import { useActionState } from "react";
import { setAccountPassword } from "@/actions/accounts";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-state";
import { SignInMessage } from "./sign-in-message";

/** Give one account a new password made by the server, and show it one time. */
export function SetPasswordButton({ userId, name, email }: { userId: string; name: string; email: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setAccountPassword, undefined);
  return (
    <div className="space-y-2">
      <form
        action={action}
        onSubmit={(e) => {
          if (!window.confirm(`Give ${name} a new password? The old password stops working.`)) e.preventDefault();
        }}
      >
        <input type="hidden" name="userId" value={userId} />
        <input type="hidden" name="name" value={name} />
        <input type="hidden" name="email" value={email} />
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          {pending ? "Setting…" : "Set password"}
        </Button>
      </form>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      {state?.ok && state.message ? <SignInMessage text={state.message} /> : null}
    </div>
  );
}
