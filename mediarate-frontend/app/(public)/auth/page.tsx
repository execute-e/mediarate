import { AuthPage } from "@/src/views/auth-page";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in or create an account",
  // * nothing to find here for search engines
  robots: { index: false },
};

export default function AuthRoutePage() {
  return <AuthPage />;
}
