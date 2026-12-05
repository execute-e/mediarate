import { ResetPasswordPage } from "@/src/views/reset-password-page";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false },
};

// * the link from the password reset email: /auth/reset-password?token=...
export default async function ResetPasswordRoutePage({
  searchParams,
}: PageProps<"/auth/reset-password">) {
  const { token } = await searchParams;

  return (
    <ResetPasswordPage token={typeof token === "string" ? token : undefined} />
  );
}
