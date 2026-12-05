import { ResetPasswordForm } from "@/src/features/reset-password";
import { Typography } from "@/src/shared/components/typography";
import { Card, CardContent, CardHeader } from "@/src/shared/components/ui/card";

interface ResetPasswordPageProps {
  token: string | undefined;
}

export function ResetPasswordPage({ token }: ResetPasswordPageProps) {
  return (
    <div className="w-full my-10 sm:my-20 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Typography variant={"h2"}>Set a new password</Typography>
        </CardHeader>
        <CardContent>
          <ResetPasswordForm token={token} />
        </CardContent>
      </Card>
    </div>
  );
}
