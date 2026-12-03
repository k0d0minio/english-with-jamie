"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { neonAuth } from "@/lib/neon-auth";
import { makePassword } from "@/lib/password";
import type { ActionState } from "@/lib/action-state";

// A password made here goes back to the teacher's page one time, in the action's reply.
// It is never logged and never stored outside Neon Auth.

const Invite = z.object({
  name: z.string().trim().min(1, "Give the account a name."),
  email: z.string().trim().toLowerCase().pipe(z.email("That email doesn't look right.")),
  role: z.enum(["student", "teacher"]).default("student"),
  sendLink: z.literal("on").optional(),
});

/** The address of this site, from the request (production or a preview). */
async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "englishwith.jamienisbet.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function signInMessage(greeting: string, site: string, email: string, password: string) {
  return [greeting, `Sign in at ${site}/login`, `Email: ${email}`, `Password: ${password}`].join("\n");
}

/**
 * Teacher-only: make an account with a password made by the server. The reply holds a
 * message to copy with the site address, the email and the password. Optionally, Neon Auth
 * also emails the new user a sign-in link.
 */
export async function inviteAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("teacher");
  const parsed = Invite.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  const { name, email, role, sendLink } = parsed.data;
  const password = makePassword();
  const { error } = await neonAuth().admin.createUser({
    name,
    email,
    password,
    role: role === "teacher" ? "admin" : "user",
  });
  if (error) {
    const exists = /exist/i.test(error.message ?? "") || error.status === 422;
    return { error: exists ? "That email already has an account. Use Set password on its row." : error.message || "Couldn't create that account." };
  }
  revalidatePath("/teach/accounts");

  const site = await siteUrl();
  const message = signInMessage(`Hi ${name}, your account for English with Jamie is ready.`, site, email, password);
  if (!sendLink) return { ok: true, message };
  const sent = await neonAuth()
    .signIn.magicLink({ email, callbackURL: `${site}/login` })
    .then((r) => !r.error)
    .catch(() => false);
  return sent ? { ok: true, message } : { ok: true, message, error: "The account is ready, but the sign-in link was not sent. Send the message instead." };
}

const SetPassword = z.object({ userId: z.string().min(1), name: z.string().optional(), email: z.string().optional() });

/** True when Neon Auth has a password for the user. Null when the check cannot run. */
async function hasPassword(userId: string): Promise<boolean | null> {
  try {
    const { rows } = await db.execute(
      sql`select 1 from neon_auth.account where "userId"::text = ${userId} and "providerId" = 'credential' and "password" is not null limit 1`,
    );
    return rows.length > 0;
  } catch {
    return null;
  }
}

/**
 * Teacher-only: give an account a new password made by the server, the teacher's own too.
 * Neon Auth makes the password account when the user has only signed in with a link.
 */
export async function setAccountPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole("teacher");
  const parsed = SetPassword.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Couldn't tell which account to change." };
  const { userId, name, email } = parsed.data;
  const password = makePassword();
  const { error } = await neonAuth().admin.setUserPassword({ userId, newPassword: password });
  if (error) return { error: error.message || "Couldn't set the password." };
  if ((await hasPassword(userId)) === false) {
    return { error: "Neon Auth did not save a password for this account. Sign in with an email link instead." };
  }
  const site = await siteUrl();
  const greeting = name ? `Hi ${name}, here is your new password for English with Jamie.` : "Your new password for English with Jamie.";
  return { ok: true, message: signInMessage(greeting, site, email ?? "", password) };
}
