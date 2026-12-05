import { VerifyEmailPage } from "@/src/views/verify-email-page";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false },
};

// * the link from the confirmation email: /auth/verify?token=...
export default async function VerifyEmailRoutePage({
  searchParams,
}: PageProps<"/auth/verify">) {
  const { token } = await searchParams;

  return (
    <VerifyEmailPage token={typeof token === "string" ? token : undefined} />
  );
}
