// Mail settings shared by the routes that send email.

/** The mail settings, or null (and a log line) when one is missing. */
export function mailEnv() {
  const env = {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.MAIL_FROM,
    to: process.env.MAIL_TO,
  };
  const missing = Object.entries({
    RESEND_API_KEY: env.apiKey,
    MAIL_FROM: env.from,
    MAIL_TO: env.to,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) {
    console.error(`Missing environment variable(s): ${missing.join(", ")}`);
    return null;
  }
  return env as { apiKey: string; from: string; to: string };
}
