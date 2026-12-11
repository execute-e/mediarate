import { AuthWidget } from "@/src/widgets/auth-widget";

export function AuthPage({ wasBlocked }: { wasBlocked?: boolean }) {
  return (
    <div className="w-full my-10 sm:my-20 flex items-center justify-center">
      <AuthWidget wasBlocked={wasBlocked} />
    </div>
  );
}
