// Prints a STAFF_ACCOUNTS entry for one staff member:
//   npm run hash-password -- officer@example.org "their password"
// Join several entries with ";" in the STAFF_ACCOUNTS environment variable.
// Must match hashPassword() in src/lib/staffAuth.js (scrypt, 32-byte key).
import crypto from "node:crypto";

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: npm run hash-password -- <email> "<password>"');
  process.exit(1);
}
const salt = crypto.randomBytes(16).toString("hex");
const hash = crypto.scryptSync(password, salt, 32).toString("hex");
console.log(`${email.trim().toLowerCase()}:${salt}:${hash}`);
