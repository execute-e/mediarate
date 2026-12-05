import { ForgotPasswordPage } from "@/src/views/forgot-password-page";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false },
};

export default function ForgotPasswordRoutePage() {
  return <ForgotPasswordPage />;
}
