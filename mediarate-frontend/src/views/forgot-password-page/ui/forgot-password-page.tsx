import { ForgotPasswordForm } from "@/src/features/reset-password";
import { Typography } from "@/src/shared/components/typography";
import { Card, CardContent, CardHeader } from "@/src/shared/components/ui/card";

export function ForgotPasswordPage() {
  return (
    <div className="w-full my-10 sm:my-20 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Typography variant={"h2"}>Reset your password</Typography>
        </CardHeader>
        <CardContent>
          <ForgotPasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
