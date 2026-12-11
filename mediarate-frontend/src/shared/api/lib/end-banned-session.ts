import { useAuthStore } from "../../auth";
import { ROUTES } from "../../const/routes";
import { nextApi } from "../instances/next-api";

let isEnding = false;

// * the account was banned while logged in: drop the cookies and go to the login page
export async function endBannedSession() {
  if (typeof window === "undefined" || isEnding) return;
  isEnding = true;

  await nextApi.post(ROUTES.apiLogout()).catch(() => {});
  useAuthStore.getState().clearAccessToken();
  // * a full page load, so nothing cached for the old session survives
  window.location.assign(ROUTES.authBlocked());
}
