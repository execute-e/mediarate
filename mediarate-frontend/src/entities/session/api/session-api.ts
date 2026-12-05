import { nestApi } from "@/src/shared/api/instances/nest-api";
import { nextApi } from "@/src/shared/api/instances/next-api";
import { useAuthStore } from "@/src/shared/auth";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { ROUTES } from "@/src/shared/const/routes";
import {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  ResetPasswordPayload,
  SessionUser,
} from "../../../shared/api/types/types";

// * no session yet: the account works after the link from the email is opened
export async function register(payload: RegisterPayload) {
  return nestApi.post<RegisterResponse>(BACKEND_ROUTES.register(), {
    json: payload,
  });
}

// * through next: the session cookies are set there, as on login
export async function verifyEmail(token: string): Promise<SessionUser> {
  const { user, accessToken } = await nextApi.post<AuthResponse>(
    ROUTES.apiVerifyEmail(),
    { json: { token } },
  );
  useAuthStore.getState().setAccessToken(accessToken);
  return user;
}

export async function resendVerification(username: string) {
  return nestApi.post<void>(BACKEND_ROUTES.resendVerification(), {
    json: { username },
  });
}

// * the answer is the same whether the email is registered or not
export async function requestPasswordReset(email: string) {
  return nestApi.post<void>(BACKEND_ROUTES.forgotPassword(), {
    json: { email },
  });
}

// * through next: the new password logs in, so the session cookies are set there
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<SessionUser> {
  const { user, accessToken } = await nextApi.post<AuthResponse>(
    ROUTES.apiResetPassword(),
    { json: payload },
  );
  useAuthStore.getState().setAccessToken(accessToken);
  return user;
}

export async function login(payload: LoginPayload): Promise<SessionUser> {
  const { user, accessToken } = await nextApi.post<AuthResponse>(
    ROUTES.apiLogin(),
    {
      json: payload,
    },
  );
  useAuthStore.getState().setAccessToken(accessToken);
  return user;
}

export async function logout() {
  await nextApi.post(ROUTES.apiLogout());
  useAuthStore.getState().clearAccessToken();
}

export async function getSession(): Promise<SessionUser | null> {
  return nestApi.get<SessionUser>(BACKEND_ROUTES.getMe());
}
