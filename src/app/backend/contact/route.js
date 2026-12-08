// POST /backend/contact/  (multipart form from the "Contact us" dialog)
// Emails the enquiry to the municipal office through Resend (resend.com).
// Needs RESEND_API_KEY, CONTACT_EMAIL_TO and CONTACT_EMAIL_FROM (a sender on
// a domain verified in Resend).
import municipality from "@/config/municipality";

const MAX_ATTACHMENT = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB
const FIELDS = {
  first_name: "First name",
  last_name: "Last name",
  property_uuid: "Property UID",
  contact_no: "Mobile number",
  email: "Email",
  query_type: "Query type",
  remarks: "Details",
};

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export async function POST(request) {
  const { RESEND_API_KEY, CONTACT_EMAIL_TO, CONTACT_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_EMAIL_TO || !CONTACT_EMAIL_FROM) {
    return Response.json({ detail: "Online enquiries are not set up yet. Please call or visit the municipal office." }, { status: 503 });
  }

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ detail: "The enquiry could not be read." }, { status: 400 });
  const value = (key) => String(form.get(key) || "").trim().slice(0, 2000);
  if (!value("property_uuid") || !value("contact_no")) {
    return Response.json({ detail: "Enter the Property UID and a mobile number." }, { status: 400 });
  }

  const attachments = [];
  const file = form.get("attachment");
  if (file && typeof file === "object" && file.size > 0) {
    if (file.size > MAX_ATTACHMENT) {
      return Response.json({ detail: "The attachment is larger than 4 MB." }, { status: 413 });
    }
    attachments.push({ filename: file.name, content: Buffer.from(await file.arrayBuffer()).toString("base64") });
  }

  const rows = Object.entries(FIELDS)
    .map(([key, label]) => `<tr><th align="left">${label}</th><td>${escape(value(key) || "-")}</td></tr>`)
    .join("");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_EMAIL_FROM,
      to: CONTACT_EMAIL_TO.split(",").map((s) => s.trim()),
      reply_to: value("email") || undefined,
      subject: `${municipality.shortName} enquiry: ${value("query_type") || "General Inquiry"} - ${value("property_uuid")}`,
      html: `<p>New enquiry from the ${escape(municipality.name)} portal.</p><table cellpadding="4">${rows}</table>`,
      attachments,
    }),
  });
  if (!res.ok) {
    console.error("Resend error", res.status, await res.text());
    return Response.json({ detail: "The enquiry could not be sent. Please try again later." }, { status: 502 });
  }
  return Response.json({ sent: true });
}
