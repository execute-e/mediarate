import { VerifyEmailStatus } from "@/src/features/verify-email";
import { Typography } from "@/src/shared/components/typography";
import { Card, CardContent, CardHeader } from "@/src/shared/components/ui/card";

interface VerifyEmailPageProps {
  token: string | undefined;
}

export function VerifyEmailPage({ token }: VerifyEmailPageProps) {
  return (
    <div className="w-full my-10 sm:my-20 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Typography variant={"h2"}>Confirm your email</Typography>
        </CardHeader>
        <CardContent>
          <VerifyEmailStatus token={token} />
        </CardContent>
      </Card>
    </div>
  );
}
