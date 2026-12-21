import { Resend } from "resend";

// Lazy so importing this module never requires RESEND_API_KEY to be present
// — see lib/db.js for why (Next.js build-time page-data-collection).
let resend;
function getResend() {
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}
const FROM = process.env.RESEND_FROM || "Jen Voyage <noreply@jenvoyage.com>";
const BASE = process.env.NEXT_PUBLIC_BASE_URL;
// Explicit on every send, rather than relying on replies falling back to
// FROM by default — stays correct even if FROM is ever changed to a
// different (e.g. branded @jenvoyage.com) address later.
const REPLY_TO = "jenvoyageyourway@gmail.com";

// Only needed for admin-authored free text (personalMessage below) dropped
// into an HTML email body — everywhere else interpolates fixed form fields.
function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendConfirmation(email, firstName, destinationName) {
  await getResend().emails.send({
    from: FROM,
    to: email,
    reply_to: REPLY_TO,
    subject: `We've received your brief - Jen Voyage`,
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1C1A17">
        <p style="font-size:0.75rem;letter-spacing:0.3em;text-transform:uppercase;color:#B8962E">Jen Voyage</p>
        <h1 style="font-size:1.8rem;font-weight:300">Thank you, ${firstName}.</h1>
        <p style="font-size:1rem;line-height:1.8;color:#4A3F35">
          We've received your brief for ${destinationName} and we're on it.
          Your personalised itinerary will be ready within 48 hours.
        </p>
        <p style="font-size:1rem;line-height:1.8;color:#4A3F35">
          Once it's ready, you'll receive a link to view and download your full itinerary.
          If you have anything to add in the meantime, just reply to this email.
        </p>
        <p style="font-size:0.9rem;color:#C8BFB0;margin-top:2rem">Jen</p>
      </div>
    `,
  });
}

export async function sendMagicLink(email, token) {
  const link = `${BASE}/api/auth/verify?token=${token}`;
  await getResend().emails.send({
    from: FROM,
    to: email,
    reply_to: REPLY_TO,
    subject: `Your Jen Voyage login link`,
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1C1A17">
        <p style="font-size:0.75rem;letter-spacing:0.3em;text-transform:uppercase;color:#B8962E">Jen Voyage</p>
        <h1 style="font-size:1.8rem;font-weight:300">Your login link</h1>
        <p style="font-size:1rem;line-height:1.8;color:#4A3F35">
          Click the button below to access your Jen Voyage portal. This link expires in 7 days and can only be used once.
        </p>
        <a href="${link}" style="display:inline-block;background:#1C1A17;color:#FDFBF8;font-family:system-ui,sans-serif;font-size:0.8rem;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;padding:0.9rem 2rem;text-decoration:none;margin:1rem 0">
          View my itinerary →
        </a>
        <p style="font-size:0.8rem;color:#C8BFB0;margin-top:1.5rem">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

export async function sendDealCheckResponse(email, name, message, token) {
  const link = `${BASE}/deal-check/view/${token}`;
  const messageBlock = message ? `
        <div style="background:#F2EDE4;border-left:3px solid #B8962E;padding:1rem 1.25rem;margin:1.5rem 0;font-size:0.95rem;line-height:1.8;color:#4A3F35;white-space:pre-wrap">${escapeHtml(message)}</div>
  ` : "";
  await getResend().emails.send({
    from: FROM,
    to: email,
    reply_to: REPLY_TO,
    subject: `Your Deal Check results - Jen Voyage`,
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1C1A17">
        <p style="font-size:0.75rem;letter-spacing:0.3em;text-transform:uppercase;color:#B8962E">Jen Voyage</p>
        <h1 style="font-size:1.8rem;font-weight:300">I've had a look, ${name}.</h1>
        <p style="font-size:1rem;line-height:1.8;color:#4A3F35">
          I've reviewed the deal you sent over. Click below to see my notes and any alternatives I'd suggest.
        </p>${messageBlock}
        <a href="${link}" style="display:inline-block;background:#1C1A17;color:#FDFBF8;font-family:system-ui,sans-serif;font-size:0.8rem;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;padding:0.9rem 2rem;text-decoration:none;margin:1rem 0">
          View my Deal Check →
        </a>
        <p style="font-size:0.9rem;color:#C8BFB0;margin-top:2rem">Jen</p>
      </div>
    `,
  });
}

export async function sendVoucherEmail(email, purchaserName, code, amountGBP, recipientName, message, expiresAt) {
  const expiry = new Date(expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const messageBlock = message ? `
        <div style="background:#F2EDE4;border-left:3px solid #B8962E;padding:1rem 1.25rem;margin:1.5rem 0;font-size:0.95rem;line-height:1.8;color:#4A3F35;white-space:pre-wrap">${escapeHtml(message)}</div>
  ` : "";
  await getResend().emails.send({
    from: FROM,
    to: email,
    reply_to: REPLY_TO,
    subject: `Your Jen Voyage gift voucher is ready`,
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1C1A17">
        <p style="font-size:0.75rem;letter-spacing:0.3em;text-transform:uppercase;color:#B8962E">Jen Voyage</p>
        <h1 style="font-size:1.8rem;font-weight:300">Thank you, ${purchaserName}.</h1>
        <p style="font-size:1rem;line-height:1.8;color:#4A3F35">
          ${recipientName ? `Your gift voucher for ${escapeHtml(recipientName)} is ready — forward this email on, or just copy the code below.` : "Your gift voucher is ready — forward this email on to whoever you're gifting it to, or just copy the code below."}
        </p>${messageBlock}
        <div style="border:2px dashed #B8962E;padding:1.5rem;margin:1.5rem 0;text-align:center">
          <p style="font-size:0.72rem;letter-spacing:0.2em;text-transform:uppercase;color:#B8962E;margin:0 0 0.5rem">Gift voucher</p>
          <p style="font-size:2rem;font-weight:300;margin:0 0 0.5rem;color:#1C1A17">£${amountGBP}</p>
          <p style="font-family:system-ui,sans-serif;font-size:1.3rem;font-weight:600;letter-spacing:0.08em;margin:0 0 0.5rem;color:#1C1A17">${code}</p>
          <p style="font-size:0.78rem;color:#4A3F35;margin:0">Valid until ${expiry}</p>
        </div>
        <p style="font-size:0.92rem;line-height:1.8;color:#4A3F35">
          To redeem: start a trip brief at jenvoyage.com, and enter this code at the payment step. It can be used against any of our planning packages — if the package costs more than the voucher, the rest is paid as normal; vouchers can't be exchanged for cash and are valid for one trip only.
        </p>
        <p style="font-size:0.9rem;color:#C8BFB0;margin-top:2rem">Jen</p>
      </div>
    `,
  });
}

export async function sendItineraryReady(email, firstName, destinationName, token, personalMessage, pdfBuffer) {
  const link = `${BASE}/api/auth/verify?token=${token}`;
  const messageBlock = personalMessage ? `
        <div style="background:#F2EDE4;border-left:3px solid #B8962E;padding:1rem 1.25rem;margin:1.5rem 0;font-size:0.95rem;line-height:1.8;color:#4A3F35;white-space:pre-wrap">${escapeHtml(personalMessage)}</div>
  ` : "";
  await getResend().emails.send({
    from: FROM,
    to: email,
    reply_to: REPLY_TO,
    subject: `Your ${destinationName} itinerary is ready - Jen Voyage`,
    attachments: pdfBuffer ? [{ filename: `${destinationName} Itinerary.pdf`, content: pdfBuffer }] : undefined,
    html: `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1C1A17">
        <p style="font-size:0.75rem;letter-spacing:0.3em;text-transform:uppercase;color:#B8962E">Jen Voyage</p>
        <h1 style="font-size:1.8rem;font-weight:300">Your itinerary is ready, ${firstName}.</h1>
        <p style="font-size:1rem;line-height:1.8;color:#4A3F35">
          Your bespoke ${destinationName} itinerary is ready${pdfBuffer ? " — your PDF copy is attached to this email" : ""}. Click below to see your full day-by-day plan online.
        </p>${messageBlock}
        <a href="${link}" style="display:inline-block;background:#1C1A17;color:#FDFBF8;font-family:system-ui,sans-serif;font-size:0.8rem;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;padding:0.9rem 2rem;text-decoration:none;margin:1rem 0">
          View my itinerary →
        </a>
        <p style="font-size:0.9rem;color:#C8BFB0;margin-top:2rem">Jen</p>
      </div>
    `,
  });
}
