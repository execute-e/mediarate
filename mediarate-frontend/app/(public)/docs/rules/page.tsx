import { RulesPage } from "@/src/views/rules-page";
import { Metadata } from "next";
import { ROUTES } from "@/src/shared/const/routes";
import { SITE_NAME } from "@/src/shared/const/site";

export const metadata: Metadata = {
  title: "Rules and reporting",
  description: `What you can be reported for on ${SITE_NAME}, what happens to reported content, the rating system, and how to appeal.`,
  alternates: { canonical: ROUTES.docsRules() },
};

export default function RulesRoutePage() {
  return <RulesPage />;
}
