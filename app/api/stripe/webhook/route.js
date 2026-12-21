import { getStripe } from "../../../../lib/stripe.js";
import { updateEnquiry, getVoucher, updateVoucher, redeemVoucher } from "../../../../lib/storage.js";
import { sendVoucherEmail } from "../../../../lib/email.js";
import { notifyVoucherPurchased } from "../../../../lib/discord.js";

// Signature verification needs the raw request body, so this must run on
// the Node.js runtime (not Edge) and must never let Next.js auto-parse the
// body as JSON before we see it.
export const runtime = "nodejs";

// Fulfillment happens here, not on the success page — a customer isn't
// guaranteed to land back on the success page (they could lose their
// connection right after paying), so anything driven only by that page
// would silently drop payments. checkout.session.completed and
// checkout.session.async_payment_succeeded are both handled, gated on
// payment_status, because delayed-notification payment methods fire
// "completed" while the session is still unpaid.
export async function POST(request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();

  let event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe] webhook signature verification failed —", err?.message || err);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const enquiryId = session.metadata?.enquiry_id;
    const voucherId = session.metadata?.voucher_id;

    if (session.payment_status === "unpaid") {
      return Response.json({ received: true });
    }

    if (enquiryId) {
      try {
        await updateEnquiry(enquiryId, {
          paid_at: new Date().toISOString(),
          stripe_session_id: session.id,
          amount_paid: session.amount_total, // pence
          ...(voucherId ? { voucher_id: voucherId } : {}),
        });
        // A partial voucher applied alongside a Stripe top-up for the remainder —
        // the full-cover case never reaches Stripe at all, so this only fires here.
        if (voucherId) await redeemVoucher(voucherId, enquiryId);
      } catch (err) {
        console.error("[stripe] failed to mark enquiry paid for", enquiryId, "—", err?.message || err);
        // Returning 500 makes Stripe retry the webhook rather than silently losing the payment record.
        return new Response("Failed to record payment", { status: 500 });
      }
    } else if (voucherId) {
      // A standalone gift-voucher purchase (no enquiry involved yet).
      try {
        const voucher = await updateVoucher(voucherId, {
          paid_at: new Date().toISOString(),
          stripe_session_id: session.id,
        });
        await sendVoucherEmail(
          voucher.purchaser_email,
          voucher.purchaser_name,
          voucher.code,
          voucher.amount_gbp,
          voucher.recipient_name,
          voucher.message,
          voucher.expires_at
        );
        await notifyVoucherPurchased({
          code: voucher.code,
          amount_gbp: voucher.amount_gbp,
          purchaser_name: voucher.purchaser_name,
          purchaser_email: voucher.purchaser_email,
          recipient_name: voucher.recipient_name,
        });
      } catch (err) {
        console.error("[stripe] failed to fulfil voucher purchase for", voucherId, "—", err?.message || err);
        return new Response("Failed to record voucher payment", { status: 500 });
      }
    }
  } else if (event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object;
    console.error("[stripe] async payment failed for session", session.id, "enquiry", session.metadata?.enquiry_id);
  }

  return Response.json({ received: true });
}
