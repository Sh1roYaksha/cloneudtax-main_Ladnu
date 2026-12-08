// Staff sign-in for the built-in API (src/app/backend/). Accounts live in the
// STAFF_ACCOUNTS environment variable, one per entry, separated by ";":
//   officer@example.org:<salt>:<hash>
// Make an entry with `npm run hash-password -- <email> <password>`.
// Tokens are HMAC-signed with AUTH_SECRET and expire after TOKEN_HOURS.
import crypto from "node:crypto";

const TOKEN_HOURS = 12;

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  return `${salt}:${crypto.scryptSync(password, salt, 32).toString("hex")}`;
}

function accounts() {
  return (process.env.STAFF_ACCOUNTS || "")
    .split(";")
    .map((entry) => entry.trim().split(":"))
    .filter((parts) => parts.length === 3)
    .map(([email, salt, hash]) => ({ email: email.toLowerCase(), salt, hash }));
}

export function checkPassword(email, password) {
  const account = accounts().find((a) => a.email === String(email).trim().toLowerCase());
  // Hash even for unknown emails so response time does not reveal which exist.
  const salt = account?.salt || "0".repeat(32);
  const actual = Buffer.from(hashPassword(String(password), salt).split(":")[1], "hex");
  const expected = Buffer.from(account?.hash || "", "hex");
  return Boolean(account) && expected.length === actual.length && crypto.timingSafeEqual(actual, expected);
}

const b64 = (value) => Buffer.from(value).toString("base64url");
const sign = (data) => crypto.createHmac("sha256", process.env.AUTH_SECRET).update(data).digest("base64url");

export function issueToken(email) {
  const body = b64(JSON.stringify({ sub: email, exp: Date.now() + TOKEN_HOURS * 3600 * 1000 }));
  return `${body}.${sign(body)}`;
}

export function isConfigured() {
  return Boolean(process.env.AUTH_SECRET) && accounts().length > 0;
}
