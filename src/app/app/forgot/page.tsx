import type { Metadata } from "next";
import { AuthShell } from "../login/auth-shell";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Forgot password" lead="For client dashboard logins. We email you a link to set a new one.">
      <ForgotForm />
    </AuthShell>
  );
}
