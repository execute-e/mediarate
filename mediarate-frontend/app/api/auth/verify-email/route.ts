import { NextRequest, NextResponse } from "next/server";
import { Schema } from "@/src/shared/api/lib/api-types";
import { proxyAuthSession } from "@/src/shared/api/lib/auth-session";

// * opening the link from the email logs the user in, so the session cookies are set here
export async function POST(req: NextRequest) {
  let dto: Schema<"VerifyEmailDto">;
  try {
    dto = await req.json();
  } catch {
    return NextResponse.json(
      { statusCode: 400, message: "Invalid JSON body", error: "Bad Request" },
      { status: 400 },
    );
  }

  return proxyAuthSession("auth/verify-email", dto, req.headers);
}
