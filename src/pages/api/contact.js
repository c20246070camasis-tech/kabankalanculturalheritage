import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";
// This route runs on the server every time someone submits the form.
export const prerender = false;
export async function POST({ request, redirect }) {
const formData = await request.formData();
// 1. Honeypot: real visitors never see this field. Many bots fill it in.
if (formData.get("website")) {
return redirect("/thanks", 303);
}
// 2. Read the fields and trim extra spaces
const name = (formData.get("name") || "").toString().trim();
const email = (formData.get("email") || "").toString().trim();
const message = (formData.get("message") || "").toString().trim();
// 3. Validate on the server. The browser's checks can be skipped.
const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

if (!name || !emailLooksValid || !message || name.length > 100 ||
message.length > 2000) {
return redirect("/error", 303);
}
// 4. The secrets must exist
if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
return redirect("/error", 303);
}
// 5. Send the email. "await" means: wait here until Resend answers.
const resend = new Resend(RESEND_API_KEY);
const { error } = await resend.emails.send({
from: "Portfolio Contact <onboarding@resend.dev>",
to: CONTACT_TO_EMAIL,
replyTo: email,
subject: "New message from your portfolio",
text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
});
if (error) {
console.error(error);
return redirect("/error", 303);
}
return redirect("/thanks", 303);
}