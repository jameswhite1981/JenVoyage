import { createVoucher } from "../../../lib/storage.js";
import { getStripe } from "../../../lib/stripe.js";
import { generateVoucherCode } from "../../../lib/voucher.js";
import { isRateLimited, clientIp } from "../../../lib/rateLimit.js";

const MIN_GBP = 10;
const MAX_GBP = 500;
// Generous on purpose — a voucher that quietly expires before anyone gets
// around to using a Christmas gift is a worse outcome than one that sits
// unredeemed a little too long.
const VALIDITY_MONTHS = 24;

function randomLetters(n) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function POST(request) {
  if (isRateLimited(`gift-voucher:${clientIp(request)}`, 5, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const { amountGBP, purchaserName, purchaserEmail, recipientName, message } = await request.json().catch(() => ({}));

  const amount = Number.parseInt(amountGBP, 10);
  if (!Number.isInteger(amount) || amount < MIN_GBP || amount > MAX_GBP) {
    return Response.json({ error: `Please choose an amount between £${MIN_GBP} and £${MAX_GBP}.` }, { status: 400 });
  }
  if (!purchaserName?.trim() || !purchaserEmail?.trim()) {
    return Response.json({ error: "Please fill in your name and email." }, { status: 400 });
  }

  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + VALIDITY_MONTHS);

  try {
    // Created unpaid up front so the webhook has something to mark paid —
    // the code only gets emailed once that actually happens, so an
    // abandoned Checkout session never results in a voucher nobody paid for.
    const voucher = await createVoucher({
      code: generateVoucherCode(),
      amount_gbp: amount,
      purchaser_name: purchaserName.trim(),
      purchaser_email: purchaserEmail.trim(),
      recipient_name: recipientName?.trim() || null,
      message: message?.trim() || null,
      expires_at: expiresAt.toISOString(),
    });

    const base = process.env.NEXT_PUBLIC_BASE_URL;
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [{
        price_data: {
          currency: "gbp",
          unit_amount: amount * 100,
          product_data: {
            name: `Jen Voyage gift voucher — £${amount}`,
            description: "Redeemable against any Jen Voyage itinerary-planning package.",
          },
        },
        quantity: 1,
      }],
      customer_email: purchaserEmail.trim(),
      metadata: { voucher_id: voucher.id },
      success_url: `${base}/gift-voucher?payment=success`,
      cancel_url: `${base}/gift-voucher?payment=cancelled`,
      integration_identifier: `jenvoyage-checkout-${randomLetters(8)}`,
    });

    return Response.json({ ok: true, url: session.url });
  } catch (err) {
    console.error("[gift-voucher] failed to start purchase —", err?.message || err);
    return Response.json({ error: "Could not start payment. Please try again." }, { status: 500 });
  }
}
