import { Typography } from "@/src/shared/components/typography";
import { ROUTES } from "@/src/shared/const/routes";
import { ChevronRight, Flag, Scale } from "lucide-react";
import Link from "next/link";

const TABS = [
  {
    label: "Reports",
    description: "Complaints about media, reviews, lists and profiles",
    href: ROUTES.adminReports(),
    Icon: Flag,
  },
  {
    label: "Appeals",
    description: "Requests from banned users to lift the ban",
    href: ROUTES.adminAppeals(),
    Icon: Scale,
  },
];

export function AdminHome() {
  return (
    <div className="flex flex-col gap-4">
      <Typography variant={"h2"}>Admin</Typography>

      <ul className="grid gap-3 sm:grid-cols-2">
        {TABS.map(({ label, description, href, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-muted"
            >
              <Icon className="size-5 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{label}</span>
                <span className="text-sm text-muted-foreground">
                  {description}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
