"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { safeNext } from "@/lib/safe-next";

type LoginState = { error?: string; email?: string };

const LOGIN_ERROR = "Email or password is incorrect, or the account is locked. Try again in 15 minutes.";

export async function loginAction(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "");
  try {
    await signIn("credentials", { email, password: String(fd.get("password") ?? ""), redirectTo: safeNext(fd.get("next")) });
    return {};
  } catch (e) {
    // signIn signals success by throwing a redirect; only credential failures are AuthErrors.
    if (e instanceof AuthError) return { error: LOGIN_ERROR, email };
    throw e;
  }
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/admin/login" });
}
