"use client";
import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { inviteAccount } from "@/actions/accounts";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/fields";
import type { ActionState } from "@/lib/action-state";
import { SignInMessage } from "./sign-in-message";

/** Invite in one step: name and email. The server makes the password. */
export function NewAccountForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(inviteAccount, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      toast.success("Account created");
      form.current?.reset();
    }
  }, [state]);
  return (
    <div className="space-y-4">
      <form ref={form} action={action} className="space-y-3">
        <Field label="Name">
          <Input name="name" required autoComplete="off" />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" required autoComplete="off" />
        </Field>
        <Field label="Role">
          <Select name="role" defaultValue="student">
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </Select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="sendLink" />
          Also email a sign-in link
        </label>
        {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Inviting…" : "Invite"}
        </Button>
      </form>
      {state?.ok && state.message ? <SignInMessage text={state.message} /> : null}
    </div>
  );
}
