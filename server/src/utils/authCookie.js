export const AUTH_COOKIE_NAME = "hiresense_token";

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}
