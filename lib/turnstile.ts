// Server-side check of a Cloudflare Turnstile token.
// Env: TURNSTILE_SECRET (widget secret) and TURNSTILE_HOSTNAMES
// (comma-separated frontend hostnames, e.g. "www.barningrental.nl").

/** Must match the `action` the widget is rendered with */
export const TURNSTILE_ACTION = "aanvraag";

type SiteverifyResponse = {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
};

export async function verifyTurnstile(
  token: unknown,
  remoteIp: string | null,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) throw new Error("TURNSTILE_SECRET is not set");
  if (typeof token != "string" || token.length == 0 || token.length > 2048) {
    return false;
  }

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body },
  );
  if (!response.ok) return false;
  const result: SiteverifyResponse = await response.json();

  const hostnames = (process.env.TURNSTILE_HOSTNAMES ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);

  return (
    result.success &&
    result.action == TURNSTILE_ACTION &&
    result.hostname != null &&
    hostnames.includes(result.hostname)
  );
}
